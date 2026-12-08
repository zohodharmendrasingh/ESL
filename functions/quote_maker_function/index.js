'use strict';

/* ═══════════════════════════════════════════════════════════════
   ESL Quote Maker – API  |  ElitBuzz Technologies DMCC

   Quotes are persisted in the Catalyst Data Store across four tables that mirror the
   quote's real shape:

     Quotes  1──*  Quote_Sections  1──*  Quote_Products  1──*  Quote_Sub_Items
     (client,      (grouping:            (Description for       (ESL code, unit rate,
      device,       Tech study,           Quotation — the        units, print flag —
      totals)       Sampling …)           MAIN ITEM)             the SUB ITEMS)

   Every field is its own column, so the data is queryable: you can ask which quotes
   used code #244, total the petrol lines, or report revenue per grouping. A product
   still has no price column — its price is always Σ(qty × unit_rate) of its sub items,
   recomputed on read and write so the number can never drift from the lines.

   ─── REQUIRED TABLES (create once in the Catalyst console → Data Store) ───

   Quotes
     quote_number Text 255 | revision BigInt | quote_date Text 32 | expiry_date Text 32
     status Text 50 | account_name Text 255 | account_address Text 500
     contact_name Text 255 | contact_role Text 255 | contact_phone Text 50
     contact_email Text 255 | subject Text 1000 | cert_standard Text 500
     device_type Text 500 | cert_scheme Text 255 | factory_locations Text 255
     incentive_type Text 100 | incentive_pct Double | vat_enabled Boolean
     annual_fee Double | notes Text 5000 | prepared_by Text 255 | reviewed_by Text 255
     subtotal Double | incentive_amount Double | vat_amount Double | grand_total Double
     presentation Text 20000        ← print-only overrides (JSON, never queried)

   Quote_Sections
     quote_id BigInt | title Text 255 | position BigInt | presentation Text 5000

   Quote_Products                                    ← the MAIN ITEMS
     quote_id BigInt | section_id BigInt | name Text 1000 | position BigInt
     presentation Text 500

   Quote_Sub_Items                                   ← the SUB ITEMS
     quote_id BigInt | product_id BigInt | code Text 20 | name Text 1000
     category Text 100 | unit Text 50 | qty Double | unit_rate Double
     show_on_pdf Boolean | is_external Boolean | position BigInt

   Index quote_id on the three child tables — every read and delete filters on it.

   ─── ROUTES ───
     GET    /api/health
     GET    /api/quotes        → list (quote-level only; fast dashboard render)
     GET    /api/quotes/:id    → one, with its full section/product/sub-item tree
     POST   /api/quotes        → create
     PUT    /api/quotes/:id    → update
     DELETE /api/quotes/:id    → delete (children first)
     GET    /api/catalog       → the product catalog (groups → master items → sub items)
     PUT    /api/catalog       → replace the product catalog

   ─── PRODUCT CATALOG TABLES (the Products page) ───

     Catalog_Groups  1──*  Catalog_Master_Items  1──*  Catalog_Sub_Items

   Linked by short codes (G01, M001) rather than ROWIDs, so the tables can be filled by
   CSV import and read by hand. A save from the app rewrites all three tables.

   Catalog_Groups
     group_code Text 20 | name Text 255 | position BigInt

   Catalog_Master_Items
     master_item_code Text 20 | group_code Text 20 | name Text 1000 | position BigInt

   Catalog_Sub_Items
     master_item_code Text 20 | code Text 20 | name Text 1000 | category Text 100
     unit Text 50 | qty Double | unit_rate Double | show_on_pdf Boolean
     is_external Boolean | position BigInt

   ─── ITEM MASTER (the Item Master page — every individual sub item / ESL code) ───

   Item_Master
     code Text 20 | name Text 1000 | category Text 100 | unit Text 50
     unit_rate Double | is_external Boolean | position BigInt

     GET    /api/items         → all items, in position order
     PUT    /api/items         → replace the item master
═══════════════════════════════════════════════════════════════ */

const catalyst = require('zcatalyst-sdk-node');
const { handleAuth, requirePermission } = require('./auth');

const QUOTES   = 'Quotes';
const SECTIONS = 'Quote_Sections';
const PRODUCTS = 'Quote_Products';
const ITEMS    = 'Quote_Sub_Items';

const CAT_GROUPS  = 'Catalog_Groups';
const CAT_MASTERS = 'Catalog_Master_Items';
const CAT_SUBS    = 'Catalog_Sub_Items';
const ITEM_MASTER = 'Item_Master';
/* An earlier build kept the catalog as a hidden Quotes row with this status — keep it off the dashboard */
const CATALOG_STATUS = 'Catalog';

const CHUNK     = 100;   /* Data Store caps bulk inserts per call */
const ZCQL_PAGE = 300;   /* ZCQL returns at most 300 rows per query */

/* ── helpers ─────────────────────────────────────────────── */

const num  = v => Number(v) || 0;
const str  = (v, max) => String(v == null ? '' : v).slice(0, max);
/* Booleans may come back as text from a CSV import — "false" must stay false */
const bool = v => v === true || v === 1 || /^(true|1|yes)$/i.test(String(v == null ? '' : v).trim());

const json = (res, code, body) => {
  res.setHeader('Content-Type', 'application/json');
  res.writeHead(code);
  res.write(JSON.stringify(body));
  res.end();
};

const readBody = req => new Promise((resolve, reject) => {
  let body = '';
  req.on('data', c => {
    body += c;
    if (body.length > 5e6) reject(new Error('Payload too large'));
  });
  req.on('end', () => resolve(body));
  req.on('error', reject);
});

/* ZCQL caps each query at 300 rows, so page until the table is drained */
async function queryAll(app, sql) {
  const out = [];
  for (let offset = 1; ; offset += ZCQL_PAGE) {
    const page = await app.zcql().executeZCQLQuery(`${sql} LIMIT ${offset}, ${ZCQL_PAGE}`);
    page.forEach(r => out.push(r));
    if (page.length < ZCQL_PAGE) return out;
  }
}

async function insertAll(table, rows) {
  const out = [];
  for (let i = 0; i < rows.length; i += CHUNK) {
    const res = await table.insertRows(rows.slice(i, i + CHUNK));
    res.forEach(r => out.push(r));
  }
  return out;
}

/* The quote's money is ALWAYS derived from its sub items — a client is never trusted to
   send a total that matches the lines it is billing for. */
function totalsOf(quote) {
  const sections = Array.isArray(quote.sections) ? quote.sections : [];
  const sectionTotal = s => (s.products || []).reduce((st, p) =>
    st + (p.items || []).reduce((pt, it) => pt + num(it.qty) * num(it.unitRate), 0), 0);

  const subtotal = sections.reduce((tot, s) => tot + sectionTotal(s), 0);

  /* Summed per service: a service may carry its own credit (or none) instead of the
     quote-level percentage. Must mirror withTotals() in the client exactly, or the
     dashboard amount and the PDF's grand total disagree. */
  const on  = quote.incentiveType && quote.incentiveType !== 'None';
  const pct = on ? num(quote.incentivePct) : 0;
  const incentiveAmount = on
    ? sections.reduce((t, s) => t + (s.incentiveAmount != null
        ? num(s.incentiveAmount)
        : sectionTotal(s) * pct / 100), 0)
    : 0;

  const vatAmount = quote.vatEnabled ? (subtotal - incentiveAmount) * 0.05 : 0;
  return { subtotal, incentiveAmount, vatAmount, grandTotal: subtotal - incentiveAmount + vatAmount };
}

/* ── row ⇄ quote mapping ─────────────────────────────────── */

/* Presentation overrides — a fixed template's verbatim wording, highlights, per-service
   credits and authored page breaks. Stored as JSON in one `presentation` column rather
   than a dozen scalar columns: unlike the quote's data, none of it is ever queried, and
   the set grows whenever the printed form changes. */
/* Returns { presentation: json } to spread into a row, or {} when there is nothing to
   store — so a quote with no overrides never names the column at all, and the app keeps
   working on a Data Store where `presentation` has not been added yet. */
const packPresentation = (obj) => {
  const kept = {};
  Object.keys(obj).forEach(k => { if (obj[k] !== undefined) kept[k] = obj[k]; });
  return Object.keys(kept).length ? { presentation: JSON.stringify(kept) } : {};
};
const unpackPresentation = (raw) => {
  if (!raw) return {};
  try { return JSON.parse(raw) || {}; } catch (e) { return {}; }
};

function quoteToRow(q) {
  const t = totalsOf(q);
  return {
    ...packPresentation({
      summary: q.summary, formRows: q.formRows, numbered: q.numbered,
      scopeList: q.scopeList, eslContact: q.eslContact,
      eslContactPhone: q.eslContactPhone, eslContactEmail: q.eslContactEmail,
    }),
    quote_number:      str(q.quoteNumber, 255),
    revision:          num(q.revision),
    quote_date:        str(q.date, 32),
    expiry_date:       str(q.expiryDate, 32),
    status:            str(q.status || 'Draft', 50),
    account_name:      str(q.accountName, 255),
    account_address:   str(q.accountAddress, 500),
    contact_name:      str(q.contactName, 255),
    contact_role:      str(q.contactRole, 255),
    contact_phone:     str(q.contactPhone, 50),
    contact_email:     str(q.contactEmail, 255),
    subject:           str(q.subject, 1000),
    cert_standard:     str(q.certStandard, 500),
    device_type:       str(q.deviceType, 500),
    cert_scheme:       str(q.certScheme, 255),
    factory_locations: str((q.factoryLocations || []).join(', '), 255),
    incentive_type:    str(q.incentiveType || 'None', 100),
    incentive_pct:     num(q.incentivePct),
    vat_enabled:       bool(q.vatEnabled),
    annual_fee:        num(q.annualFee),
    notes:             str(q.notes, 5000),
    prepared_by:       str(q.preparedBy, 255),
    reviewed_by:       str(q.reviewedBy, 255),
    subtotal:          t.subtotal,
    incentive_amount:  t.incentiveAmount,
    vat_amount:        t.vatAmount,
    grand_total:       t.grandTotal,
  };
}

function rowToQuote(r) {
  return Object.assign(unpackPresentation(r.presentation), {
    id:               String(r.ROWID),
    quoteNumber:      r.quote_number || '',
    revision:         num(r.revision),
    date:             r.quote_date || '',
    expiryDate:       r.expiry_date || '',
    status:           r.status || 'Draft',
    accountName:      r.account_name || '',
    accountAddress:   r.account_address || '',
    contactName:      r.contact_name || '',
    contactRole:      r.contact_role || '',
    contactPhone:     r.contact_phone || '',
    contactEmail:     r.contact_email || '',
    subject:          r.subject || '',
    certStandard:     r.cert_standard || '',
    deviceType:       r.device_type || '',
    certScheme:       r.cert_scheme || '',
    factoryLocations: r.factory_locations ? String(r.factory_locations).split(',').map(s => s.trim()).filter(Boolean) : [],
    incentiveType:    r.incentive_type || 'None',
    incentivePct:     num(r.incentive_pct),
    vatEnabled:       bool(r.vat_enabled),
    annualFee:        num(r.annual_fee),
    notes:            r.notes || '',
    preparedBy:       r.prepared_by || '',
    reviewedBy:       r.reviewed_by || '',
    subtotal:         num(r.subtotal),
    incentiveAmount:  num(r.incentive_amount),
    vatAmount:        num(r.vat_amount),
    grandTotal:       num(r.grand_total),
    sections:         [],
  });
}

function itemToRow(it, quoteId, productId, position) {
  return {
    quote_id:    quoteId,
    product_id:  productId,
    code:        str(it.code, 20),
    name:        str(it.name, 1000),
    category:    str(it.category, 100),
    unit:        str(it.unit, 50),
    qty:         num(it.qty),
    unit_rate:   num(it.unitRate),
    show_on_pdf: bool(it.show),
    is_external: bool(it.isExternal),
    position,
  };
}

function rowToItem(r) {
  const code = r.code || '';
  return {
    /* numeric ESL codes come back as numbers; '@cost' stays a string */
    code:       /^\d+$/.test(code) ? Number(code) : code,
    name:       r.name || '',
    category:   r.category || '',
    unit:       r.unit || '',
    qty:        num(r.qty),
    unitRate:   num(r.unit_rate),
    show:       bool(r.show_on_pdf),
    isExternal: bool(r.is_external),
  };
}

/* ── tree read / write ───────────────────────────────────── */

/* Write a quote's whole tree. Sections must land before products (products need their
   section ROWID) and products before sub items — so those levels are sequential, but
   every row within a level goes in one bulk call. */
async function writeTree(app, quoteId, sections) {
  const secRows = (sections || []).map((s, i) => ({
    quote_id: quoteId, title: str(s.title, 255), position: i,
    ...packPresentation({
      label: s.label, includesLabel: s.includesLabel, highlight: s.highlight,
      footNote: s.footNote, incentiveAmount: s.incentiveAmount,
    }),
  }));
  if (!secRows.length) return;
  const savedSecs = await insertAll(app.datastore().table(SECTIONS), secRows);

  const prodRows = [];
  (sections || []).forEach((s, si) => {
    (s.products || []).forEach((p, pi) => {
      prodRows.push({
        quote_id:   quoteId,
        section_id: savedSecs[si].ROWID,
        name:       str(p.name, 1000),
        position:   pi,
        ...packPresentation({ breakAfter: p.breakAfter }),
        _items:     p.items || [],
      });
    });
  });
  if (!prodRows.length) return;

  const savedProds = await insertAll(
    app.datastore().table(PRODUCTS),
    prodRows.map(({ _items, ...row }) => row)
  );

  const itemRows = [];
  prodRows.forEach((p, i) => {
    p._items.forEach((it, ii) => itemRows.push(itemToRow(it, quoteId, savedProds[i].ROWID, ii)));
  });
  if (itemRows.length) await insertAll(app.datastore().table(ITEMS), itemRows);
}

async function readTree(app, quote) {
  const id = quote.id;
  const [secs, prods, items] = await Promise.all([
    /* SELECT * rather than naming columns: `presentation` is optional, and naming a
       column the table doesn't have fails the whole query. */
    queryAll(app, `SELECT * FROM ${SECTIONS} WHERE quote_id = ${id} ORDER BY position`),
    queryAll(app, `SELECT * FROM ${PRODUCTS} WHERE quote_id = ${id} ORDER BY position`),
    queryAll(app, `SELECT * FROM ${ITEMS} WHERE quote_id = ${id} ORDER BY position`),
  ]);

  const itemsByProduct = new Map();
  items.forEach(r => {
    const row = r[ITEMS];
    const key = String(row.product_id);
    if (!itemsByProduct.has(key)) itemsByProduct.set(key, []);
    itemsByProduct.get(key).push(rowToItem(row));
  });

  const prodsBySection = new Map();
  prods.forEach(r => {
    const row = r[PRODUCTS];
    const key = String(row.section_id);
    if (!prodsBySection.has(key)) prodsBySection.set(key, []);
    prodsBySection.get(key).push(Object.assign(unpackPresentation(row.presentation), {
      id:      'p-' + row.ROWID,
      name:    row.name || '',
      items:   itemsByProduct.get(String(row.ROWID)) || [],
      suggest: [],
    }));
  });

  quote.sections = secs.map(r => {
    const row = r[SECTIONS];
    return Object.assign(unpackPresentation(row.presentation), {
      id:       's-' + row.ROWID,
      title:    row.title || '',
      expanded: true,
      products: prodsBySection.get(String(row.ROWID)) || [],
    });
  });
  return quote;
}

async function deleteTree(app, quoteId) {
  /* Children first — an orphaned sub item would still answer catalogue queries */
  await app.zcql().executeZCQLQuery(`DELETE FROM ${ITEMS} WHERE quote_id = ${quoteId}`);
  await app.zcql().executeZCQLQuery(`DELETE FROM ${PRODUCTS} WHERE quote_id = ${quoteId}`);
  await app.zcql().executeZCQLQuery(`DELETE FROM ${SECTIONS} WHERE quote_id = ${quoteId}`);
}

/* ── product catalog ─────────────────────────────────────── */

/* Returns [{ title, products: [{ name, items: [...] }] }] — the shape the client renders */
async function readCatalog(app) {
  const [groups, masters, subs] = await Promise.all([
    queryAll(app, `SELECT * FROM ${CAT_GROUPS} ORDER BY position`),
    queryAll(app, `SELECT * FROM ${CAT_MASTERS} ORDER BY position`),
    queryAll(app, `SELECT * FROM ${CAT_SUBS} ORDER BY position`),
  ]);
  const key = v => String(v == null ? '' : v).trim();

  const itemsByMaster = new Map();
  subs.forEach(r => {
    const s = r[CAT_SUBS];
    const k = key(s.master_item_code);
    if (!itemsByMaster.has(k)) itemsByMaster.set(k, []);
    itemsByMaster.get(k).push(rowToItem(s));          /* same columns as Quote_Sub_Items */
  });

  const mastersByGroup = new Map();
  masters.forEach(r => {
    const m = r[CAT_MASTERS];
    const k = key(m.group_code);
    if (!mastersByGroup.has(k)) mastersByGroup.set(k, []);
    mastersByGroup.get(k).push({ name: m.name || '', items: itemsByMaster.get(key(m.master_item_code)) || [] });
  });

  return groups.map(r => {
    const g = r[CAT_GROUPS];
    return { title: g.name || '', products: mastersByGroup.get(key(g.group_code)) || [] };
  });
}

async function clearTable(app, name) {
  const rows = await queryAll(app, `SELECT ROWID FROM ${name} ORDER BY ROWID`);
  const ids = rows.map(r => r[name].ROWID);
  const table = app.datastore().table(name);
  for (let i = 0; i < ids.length; i += CHUNK) await table.deleteRows(ids.slice(i, i + CHUNK));
}

/* Replace the whole catalog. Codes are regenerated in display order (G01…, M001…). */
async function writeCatalog(app, sections) {
  const groups = [], masters = [], subs = [];
  sections.forEach((s, gi) => {
    const group_code = 'G' + String(gi + 1).padStart(2, '0');
    groups.push({ group_code, name: str(s.title, 255), position: gi });
    (s.products || []).forEach((p, pi) => {
      const master_item_code = 'M' + String(masters.length + 1).padStart(3, '0');
      masters.push({ master_item_code, group_code, name: str(p.name, 1000), position: pi });
      (p.items || []).forEach((it, ii) => {
        const { quote_id, product_id, ...row } = itemToRow(it, null, null, ii);
        subs.push(Object.assign({ master_item_code }, row));
      });
    });
  });

  /* Children first, so a failure part-way never leaves sub items pointing at nothing new */
  await clearTable(app, CAT_SUBS);
  await clearTable(app, CAT_MASTERS);
  await clearTable(app, CAT_GROUPS);
  if (groups.length)  await insertAll(app.datastore().table(CAT_GROUPS), groups);
  if (masters.length) await insertAll(app.datastore().table(CAT_MASTERS), masters);
  if (subs.length)    await insertAll(app.datastore().table(CAT_SUBS), subs);
}

/* ── item master ─────────────────────────────────────────── */

async function readItems(app) {
  const rows = await queryAll(app, `SELECT * FROM ${ITEM_MASTER} ORDER BY position`);
  return rows.map(r => {
    const it = r[ITEM_MASTER];
    const code = it.code || '';
    return {
      code:       /^\d+$/.test(code) ? Number(code) : code,
      name:       it.name || '',
      category:   it.category || '',
      unit:       it.unit || '',
      unitRate:   num(it.unit_rate),
      isExternal: bool(it.is_external),
    };
  });
}

async function writeItems(app, items) {
  const seen = new Set();
  const rows = [];
  items.forEach(it => {
    const code = String(it.code == null ? '' : it.code).trim();
    if (!code || !String(it.name || '').trim()) return;          /* code and name are required */
    if (seen.has(code.toLowerCase())) return;                      /* codes are unique */
    seen.add(code.toLowerCase());
    rows.push({
      code: str(code, 20), name: str(it.name, 1000), category: str(it.category, 100),
      unit: str(it.unit, 50), unit_rate: num(it.unitRate), is_external: bool(it.isExternal),
      position: rows.length,
    });
  });
  await clearTable(app, ITEM_MASTER);
  if (rows.length) await insertAll(app.datastore().table(ITEM_MASTER), rows);
}

/* ── handler ─────────────────────────────────────────────── */

/* Which permission each data route needs (roles are managed in App_Roles — see auth.js).
   A list means any one of them is enough: building a quote needs to read the Products and
   Item Master pickers even for a role that cannot open those pages. */
function permissionFor(path, method) {
  if (path === '/api/catalog') return method === 'GET' ? ['products.read', 'quotes.write'] : 'products.write';
  if (path === '/api/items')   return method === 'GET' ? ['items.read', 'quotes.write'] : 'items.write';
  if (path === '/api/quotes' || /^\/api\/quotes\/\d+$/.test(path)) {
    return method === 'GET' ? 'quotes.read' : method === 'DELETE' ? 'quotes.delete' : 'quotes.write';
  }
  if (path === '/api/stats') return 'users.manage';
  return null;
}

module.exports = async (req, res) => {
  /* Same-origin only: the session cookie is SameSite=Strict, so no CORS headers are sent */
  const method = req.method || 'GET';
  if (method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const path = (req.url || '').split('?')[0].replace(/\/+$/, '') || '/';

  if (path === '/' || path === '') {
    res.setHeader('Content-Type', 'text/html');
    res.writeHead(200);
    res.write('<h2>ESL Quote Maker API – ElitBuzz Technologies DMCC</h2><p>Use the client app to access the quote builder.</p>');
    res.end();
    return;
  }

  if (path === '/api/health' && method === 'GET') {
    return json(res, 200, { status: 'ok', service: 'ESL Quote Maker', version: '2.0.0', store: 'catalyst-datastore' });
  }

  try {
    const app   = catalyst.initialize(req);
    const table = app.datastore().table(QUOTES);

    /* ── SIGN-IN & USERS — /api/auth/*, /api/users* ── */
    if (await handleAuth(app, req, res, path, method, { json, readBody })) return;

    /* ── everything below needs a signed-in user with the right role ── */
    const permission = permissionFor(path, method);
    if (!permission) return json(res, 404, { success: false, error: 'Endpoint not found' });
    await requirePermission(app, req, permission);

    /* Row counts per table (Admin). deleteTree() cascades in code, so this confirms a
       delete left no orphaned sections/products/sub items. ZCQL returns aggregates under
       the literal expression, e.g. { Quotes: { 'COUNT(ROWID)': '4' } }. */
    if (path === '/api/stats') {
      const count = async t => {
        const r = await app.zcql().executeZCQLQuery(`SELECT COUNT(ROWID) FROM ${t}`);
        return Number((r[0] && r[0][t] && r[0][t]['COUNT(ROWID)']) || 0);
      };
      const [quotes, sections, products, items] = await Promise.all([QUOTES, SECTIONS, PRODUCTS, ITEMS].map(count));
      return json(res, 200, {
        success: true,
        rows: { Quotes: quotes, Quote_Sections: sections, Quote_Products: products, Quote_Sub_Items: items },
      });
    }

    /* ── PRODUCT CATALOG — Catalog_Groups → Catalog_Master_Items → Catalog_Sub_Items ── */
    if (path === '/api/catalog' && method === 'GET') {
      return json(res, 200, { success: true, sections: await readCatalog(app) });
    }
    /* ── ITEM MASTER ── */
    if (path === '/api/items' && method === 'GET') {
      return json(res, 200, { success: true, items: await readItems(app) });
    }
    if (path === '/api/items' && method === 'PUT') {
      const body = JSON.parse(await readBody(req));
      await writeItems(app, Array.isArray(body.items) ? body.items : []);
      return json(res, 200, { success: true, items: await readItems(app) });
    }

    if (path === '/api/catalog' && method === 'PUT') {
      const body = JSON.parse(await readBody(req));
      await writeCatalog(app, Array.isArray(body.sections) ? body.sections : []);
      return json(res, 200, { success: true, sections: await readCatalog(app) });
    }

    /* ── LIST — quote-level only; the tree is fetched per quote on demand.
          The hidden catalog row is not a quote, so it never reaches the dashboard. ── */
    if (path === '/api/quotes' && method === 'GET') {
      const rows = await queryAll(app, `SELECT * FROM ${QUOTES} ORDER BY CREATEDTIME DESC`);
      return json(res, 200, {
        success: true,
        quotes: rows.map(r => rowToQuote(r[QUOTES])).filter(q => q.status !== CATALOG_STATUS),
      });
    }

    /* ── CREATE ── */
    if (path === '/api/quotes' && method === 'POST') {
      const q   = JSON.parse(await readBody(req));
      const row = await table.insertRow(quoteToRow(q));
      await writeTree(app, row.ROWID, q.sections);
      return json(res, 201, { success: true, quote: await readTree(app, rowToQuote(row)) });
    }

    const match = path.match(/^\/api\/quotes\/(\d+)$/);
    if (match) {
      const id = match[1];

      /* ── READ ── */
      if (method === 'GET') {
        const row = await table.getRow(id);
        if (!row) return json(res, 404, { success: false, error: 'Quote not found' });
        return json(res, 200, { success: true, quote: await readTree(app, rowToQuote(row)) });
      }

      /* ── UPDATE — replace the tree wholesale.
            Diffing rows would be faster but every edit reorders and renumbers the tree,
            so a rebuild is what actually keeps it consistent. ── */
      if (method === 'PUT') {
        const q = JSON.parse(await readBody(req));
        const row = await table.updateRow(Object.assign({ ROWID: id }, quoteToRow(q)));
        await deleteTree(app, id);
        await writeTree(app, id, q.sections);
        return json(res, 200, { success: true, quote: await readTree(app, rowToQuote(row)) });
      }

      /* ── DELETE ── */
      if (method === 'DELETE') {
        await deleteTree(app, id);
        await table.deleteRow(id);
        return json(res, 200, { success: true, id });
      }
    }

    return json(res, 404, { success: false, error: 'Endpoint not found' });

  } catch (err) {
    if (!err || !err.status || err.status >= 500) console.error('Quote API error:', err);
    const status = err && err.status ? err.status : err instanceof SyntaxError ? 400 : 500;
    return json(res, status, { success: false, error: err && err.message ? err.message : 'Server error' });
  }
};
