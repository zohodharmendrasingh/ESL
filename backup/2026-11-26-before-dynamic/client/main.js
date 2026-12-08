/* ═══════════════════════════════════════════════════════════════
   ESL Quote Maker  |  ElitBuzz Technologies DMCC
   main.js  |  POC UI  |  Section → Main Product → Price Sub-Items
═══════════════════════════════════════════════════════════════ */

/* ─────────────────────────────────────────────
   PRODUCT CATALOG  (ESL May 2026 Price List – real prices)
───────────────────────────────────────────── */
const PRODUCTS = [
  /* ── CERTIFICATION ── */
  { code:  1,  name: 'Basic Certification Fee – Category A',                  category: 'Certification',             unit: 'per certificate',  unitRate: 1550 },
  { code:  2,  name: 'Basic Certification Fee – Category B',                  category: 'Certification',             unit: 'per certificate',  unitRate: 3000 },
  { code:  3,  name: 'Basic Certification Fee – Category C',                  category: 'Certification',             unit: 'per certificate',  unitRate: 3900 },
  { code:  4,  name: 'Basic Certification Fee – Category D',                  category: 'Certification',             unit: 'per certificate',  unitRate: 5100 },
  { code:  5,  name: 'Basic Certification Fee – Category E',                  category: 'Certification',             unit: 'per certificate',  unitRate: 6300 },
  { code: 30,  name: 'COC for UAE Market – Issue',                            category: 'Certification',             unit: 'per COC',          unitRate:  470 },
  { code: 31,  name: 'COC for UAE Market – Update',                           category: 'Certification',             unit: 'per COC',          unitRate:  185 },
  { code: 32,  name: 'Witnessing – WRI (Regular In-Person, 1 test)',          category: 'Certification',             unit: 'per session',      unitRate:  800 },
  { code: 33,  name: 'Witnessing – WRR (Standard Remote, 1 test)',            category: 'Certification',             unit: 'per session',      unitRate:  550 },
  { code: 34,  name: 'Witnessing – WEI (Extended In-Person, 2 tests)',        category: 'Certification',             unit: 'per session',      unitRate: 1370 },
  { code: 35,  name: 'Witnessing – WER (Extended Remote, 2 tests)',           category: 'Certification',             unit: 'per session',      unitRate: 1050 },
  { code: 36,  name: 'Analysis of Historical Audit Report & Suppl. MCC Docs', category: 'Certification',             unit: 'per report',       unitRate:  300 },
  { code: 37,  name: 'Right to Use ESL Conformity Mark',                      category: 'Certification',             unit: 'per cycle',        unitRate:  720 },
  { code: 92,  name: 'Technical Document Study – Second Standard (Cat A, Reduced)', category: 'Certification',       unit: 'per standard',     unitRate:  155 },

  /* ── AUDIT & SAMPLING ── */
  { code: 224, name: 'Sampling / Verification – Uncomplicated (SU/VU)',       category: 'Audit & Sampling',          unit: 'per sample',       unitRate:  800 },
  { code: 225, name: 'Sampling / Verification – Standard (SS/VS)',            category: 'Audit & Sampling',          unit: 'per sample',       unitRate: 1160 },
  { code: 226, name: 'Sampling / Verification – Advanced (SA/VA)',            category: 'Audit & Sampling',          unit: 'per sample',       unitRate: 1630 },
  { code: 227, name: 'Supplementary Sampling/Verification – Uncomplicated (SUS/VUS)', category: 'Audit & Sampling',  unit: 'per verification', unitRate:  260 },
  { code: 228, name: 'Supplementary Sampling/Verification – Standard (SSS/VSS)',      category: 'Audit & Sampling',  unit: 'per verification', unitRate:  330 },
  { code: 229, name: 'Supplementary Sampling/Verification – Advanced (SAS/VAS)',      category: 'Audit & Sampling',  unit: 'per verification', unitRate:  400 },
  { code: 244, name: 'Audit – Category A (≤5 product types, 1 technical area)',       category: 'Audit & Sampling',  unit: 'per factory',      unitRate: 1950 },
  { code: 245, name: 'Audit – Category B (≤10 product types, ≤2 technical areas)',    category: 'Audit & Sampling',  unit: 'per factory',      unitRate: 2550 },
  { code: 246, name: 'Audit – Category C (≤15 products, ≤3 technical areas)',         category: 'Audit & Sampling',  unit: 'per factory',      unitRate: 3750 },
  { code: 247, name: 'Audit – Category D (>15 products OR >3 technical areas)',       category: 'Audit & Sampling',  unit: 'per factory',      unitRate: 4650 },
  { code: 250, name: 'Supplemental Supervision Audit Fee',                    category: 'Audit & Sampling',          unit: 'per factory',      unitRate:   80 },
  { code: 255, name: 'Supplementary Fee – Overseas Audit [Engineer]',         category: 'Audit & Sampling',          unit: 'per trip',         unitRate:  550 },
  { code: 256, name: 'Supplementary Fee – Overseas Audit [Principal]',        category: 'Audit & Sampling',          unit: 'per trip',         unitRate:  800 },

  /* ── TESTING & WITNESSING ── */
  { code: 310, name: 'External Lab Testing – Category 1',                     category: 'Testing & Witnessing',      unit: 'per test',         unitRate: 1500, isExternal: true },
  { code: 311, name: 'External Lab Testing – Category 2',                     category: 'Testing & Witnessing',      unit: 'per test',         unitRate: 2500, isExternal: true },
  { code: 312, name: 'External Lab Testing – Category 3',                     category: 'Testing & Witnessing',      unit: 'per test',         unitRate: 3500, isExternal: true },
  { code: 320, name: 'Test Report Technical Review',                          category: 'Testing & Witnessing',      unit: 'per report',       unitRate:  600 },
  { code: 321, name: 'Additional Test Sample Review',                         category: 'Testing & Witnessing',      unit: 'per sample',       unitRate:  400 },

  /* ── TECHNICAL CHANGE REQUESTS ── */
  { code: 401, name: 'Technical Change Request – Administrative',             category: 'Technical Change Requests', unit: 'per request',      unitRate:  300 },
  { code: 402, name: 'Technical Change – Level 1, Category A',                category: 'Technical Change Requests', unit: 'per request',      unitRate:  800 },
  { code: 403, name: 'Technical Change – Level 1, Category B',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 1000 },
  { code: 404, name: 'Technical Change – Level 1, Category C',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 1400 },
  { code: 405, name: 'Technical Change – Level 1, Category D',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 1800 },
  { code: 406, name: 'Technical Change – Level 1, Category E',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 2200 },
  { code: 410, name: 'Technical Change – Level 2, Category A',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 1200 },
  { code: 411, name: 'Technical Change – Level 2, Category B',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 1600 },
  { code: 412, name: 'Technical Change – Level 2, Category C',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 2000 },
  { code: 413, name: 'Technical Change – Level 2, Category D',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 2500 },
  { code: 414, name: 'Technical Change – Level 2, Category E',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 3000 },
  { code: 415, name: 'Technical Change – Level 3, Category A',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 1800 },
  { code: 416, name: 'Technical Change – Level 3, Category B',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 2200 },
  { code: 417, name: 'Technical Change – Level 3, Category C',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 2800 },
  { code: 418, name: 'Technical Change – Level 3, Category D',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 3500 },
  { code: 419, name: 'Technical Change – Level 3, Category E',                category: 'Technical Change Requests', unit: 'per request',      unitRate: 4000 },

  /* ── HOURLY RATE ── */
  { code: 587, name: 'Certification Manhour Rate',                            category: 'Hourly Rate',               unit: 'per hour',         unitRate:  150 },
];

/* Pass-through / at-cost sub-items are not in the ESL price list */
const CUSTOM_CODE = '@cost';

/* A price sub-item taken from the ESL catalog: code + units + rate */
const cat = (code, name, qty, rate) => {
  const p = PRODUCTS.find(x => x.code === code) || {};
  return {
    code, name: name || p.name, category: p.category || '',
    unit: p.unit || '', qty, unitRate: rate != null ? rate : p.unitRate,
    isExternal: p.isExternal || false,
  };
};
/* A pass-through sub-item with no ESL code (petrol, shipment, mark-up, rounding) */
const cost = (name, qty, rate) =>
  ({ code: CUSTOM_CODE, name, category: 'At cost', unit: '', qty, unitRate: rate, isExternal: false });

/* ─────────────────────────────────────────────
   REFERENCE SCENARIO  —  the ESL quotation sheet, transcribed

   Single source of truth. "Load Demo" clones this, and the product picker and the
   price-item shortlists are DERIVED from it below, so a suggestion can never drift
   away from what the sheet actually records.

   Section (grouping) → Product ("Description for Quotation") → sub-items (price items).
───────────────────────────────────────────── */
const SHEET_SCENARIO = [
  { title: 'Tech study', products: [
    { name: 'Technical document study – Assessment of test results and manufacturing control conditions', showItems: true, items: [
      cat(1,   'Technical document study (for first standard – Cat A)', 1, 1550),
      cat(92,  'Technical document study (for second standard – Cat A, reduced)', 1, 155),
      cost('Increase by 10% on second-standard document study', 1, 15.50),
      cat(587, 'Extra hours for studying the documents (4 hours)', 4, 150),
    ]},
  ]},

  { title: 'Sampling', products: [
    { name: 'In-person Sampling in one factory located in UAE (assumed 1-day activity)', showItems: false, items: [
      cat(225, 'Sampling Processes – regular (not more than 6 working hours)', 1, 1160),
      cat(587, 'Extra hours for sampling (1 hour)', 1, 150),
      cat(256, 'Supplementary fee – additional charges for audits carried out in-country', 1, 800),
      cost('Cost of petrol (estimated) – 150 km × 1.53 AED/km', 150, 1.53),
    ]},
    { name: 'In-person Sampling in one factory located in India (assumed 1-day activity)', showItems: true, items: [
      cat(226, 'Sampling Processes – advanced (not more than 8 working hours)', 1, 1630),
      cat(256, 'Supplementary fee – additional charges for audits carried out overseas', 1, 800),
    ]},
    { name: 'In-person Sampling in one factory located in Germany (assumed 2-day activity)', showItems: true, items: [
      cat(225, 'Sampling Processes – regular (not more than 6 working hours)', 1, 1160),
      cat(587, 'Extra sampling day (8 hours)', 8, 150),
      cat(255, 'Supplementary fee – additional charges for audits carried out overseas', 1, 550),
    ]},
  ]},

  { title: 'Verification', products: [
    { name: 'Verification of historical sample information', showItems: true, items: [
      cat(227, 'Verification of the test reports no XXX, YYY, ZZZ from AAA laboratory', 1, 260),
      cat(227, 'Verification of the test reports no TTT, WWW, PPP from BBB laboratory', 1, 260),
    ]},
  ]},

  { title: 'Factory Audit', products: [
    { name: 'In-person Factory Audit in one factory located in China (factory does not operate an ISO 9001-certified quality system)', showItems: true, items: [
      cat(244, 'Audit, Category A (up to 5 product types and one technical area)', 1, 1950),
      cat(255, 'Supplementary fee – additional charges for audits carried out overseas', 1, 550),
      cat(256, 'Supplementary fee – additional charges for audits carried out overseas', 1, 800),
      cost('Cost of petrol (estimated) – 150 km × 1.53 AED/km', 150, 1.53),
    ]},
    { name: 'In-person Factory Audit in one factory located in India (factory does not operate an ISO 9001-certified quality system)', showItems: true, items: [
      cat(244, 'Audit, Category A (up to 5 product types and one technical area)', 1, 1950),
      cat(255, 'Supplementary fee – additional charges for audits carried out overseas', 1, 550),
      cat(256, 'Supplementary fee – additional charges for audits carried out overseas', 1, 800),
    ]},
    { name: 'In-person Factory Audit in one factory located in Germany (factory does not operate an ISO 9001-certified quality system)', showItems: true, items: [
      cat(245, 'Audit, Category B (up to 10 product types and one technical area)', 1, 2550),
      cat(255, 'Supplementary fee – additional charges for audits carried out overseas', 1, 550),
      cat(256, 'Supplementary fee – additional charges for audits carried out overseas', 1, 800),
    ]},
  ]},

  { title: 'Workshop Audit', products: [
    { name: 'In-person Workshop Audit in one location in UAE (assumed 1-day activity)', showItems: true, items: [
      cat(244, 'Audit, Category A (up to 5 product types and one technical area)', 1, 1950),
      cost('Cost of petrol (estimated) – 220 km × 1.53 AED/km', 220, 1.53),
    ]},
  ]},

  { title: 'UAE COC', products: [
    { name: 'Preparation of three UAE CoCs for product licensing by Civil Defence', showItems: true, items: [
      cat(30, 'Preparation of three UAE CoCs', 3, 470),
    ]},
  ]},

  { title: 'DXB COC', products: [
    { name: 'Preparation of DXB-CoC for product licensing by Dubai Civil Defence', showItems: true, items: [
      cost('Preparation of one DXB-CoC – service provided with UAE CoC, hence not charged', 0, 800),
    ]},
  ]},

  { title: 'Fingerprinting', products: [
    { name: 'Fingerprinting (FTIR analysis)', showItems: true, items: [
      cost('Fingerprinting of the sample (external lab)', 1, 700),
      cost('ESL mark-up (10%)', 1, 70),
      cost('Estimated shipment charges to the lab', 1, 260),
    ]},
  ]},

  { title: 'Right to use', products: [
    { name: 'Right to use the ESL Certification Mark for the entire certificate validity', showItems: true, items: [
      cat(37, 'Right to use ESL certification mark for entire certificate validity', 1, 720),
    ]},
  ]},

  { title: 'Addition', products: [
    { name: 'Box for adding additional comments, notes in the field', showItems: true, items: [
      cost('Adjustment (for rounding of the value up or down)', 1, 17.10),
    ]},
  ]},
];

/* The sheet's column D ("Show or Not") decides whether a row is printed for the client.
   It lives on each SUB ITEM — every row is individually printable — and the product-level
   flag in the scenario above is just the seed for its rows. `show` is the only source of
   truth for what prints; the product checkbox in the builder is a computed master toggle. */
SHEET_SCENARIO.forEach(s => s.products.forEach(p =>
  p.items.forEach(it => { it.show = p.showItems; })
));

/* Grouping categories offered when creating a section (free text is allowed too) */
const SECTION_PRESETS = SHEET_SCENARIO.map(s => s.title);

/* Standard "Description for Quotation" lines, offered when adding a main product.

   `items` is the shortlist the price-item picker leads with — the actual sub-item rows
   the sheet uses for that description, carrying the internal wording, the units and the
   rate (not just a bare ESL code, whose catalog name is generic: "#587 Certification
   Manhour Rate" vs. the sheet's "extra hours for studying the documents (4 hours)").
   Pass-through @cost rows are included, so petrol and mark-ups are one click too.

   Derived from SHEET_SCENARIO, so a suggestion cannot drift from the record. Not a
   restriction: the full ESL catalog stays reachable underneath. */
const PRODUCT_TEMPLATES = SHEET_SCENARIO.flatMap(s =>
  s.products.map(p => ({
    section: s.title,
    name:    p.name,
    items:   p.items.map(it => ({ ...it })),
  }))
);

/* ─────────────────────────────────────────────
   ESL REFERENCE QUOTATION  —  the printed template, transcribed

   The fee table is one numbered row per SERVICE. Service 1 is the certification work,
   priced from the sheet's own sub items; services 2 and 3 are the testing services the
   template quotes alongside it. Loaded by "Load ESL Template" in the builder.
───────────────────────────────────────────── */
const DEVICE   = 'Smoke alarm device, type: Velox-WS365L';
const STANDARD = 'EN 14604:2005';

/* One priced line with no ESL code — testing fees come in from the lab as a lump sum */
const lump = (name, amount) =>
  ({ code: CUSTOM_CODE, name, category: 'Testing', unit: '', qty: 1, unitRate: amount,
     isExternal: false, show: false });

/* Pull one main item's sub items out of the sheet, hidden (the client document lists the
   services, not the internal costing). Keeps the template priced off the real ESL codes
   instead of a retyped lump sum, so its 26,713.20 still ties back to the price list. */
const sheetItems = (sectionTitle, index = 0) => {
  const s = SHEET_SCENARIO.find(x => x.title === sectionTitle);
  const p = s && s.products[index];
  return p ? p.items.map(it => ({ ...it, show: false })) : [];
};

/* An ISO-9001 caveat the printed template repeats under each factory audit */
const ISO_NOTE = '(In the case where the factory does not operate an ISO 9001-certified ' +
  'quality management system, an additional amount of AED 1,960 per factory will be charged)';

/* The 14 "price includes" bullets, transcribed verbatim from the printed quotation.
   Wording differs from the internal sheet — the template splits the document study into
   two lines and spells out crew sizes — so it is written out rather than derived. */
const TEMPLATE_BULLETS = [
  { name: 'Technical document study',
    items: [...sheetItems('Tech study'), ...sheetItems('Addition')] },
  { name: 'Assessment of test results and manufacturing control conditions', items: [] },
  { name: 'In person Sampling in one factory located in UAE (assumed 1-day activity, 1 representative)',
    items: sheetItems('Sampling', 0) },
  { name: 'In person Sampling in one factory located in India (assumed 1-day activity, 1 representative)',
    items: sheetItems('Sampling', 1) },
  { name: 'In person Sampling in one factory located in Germany (assumed 2-day activity, 1 engineer)',
    items: sheetItems('Sampling', 2) },
  { name: 'Verification of historical sample information',
    items: sheetItems('Verification') },
  { name: `In person Factory Audit in one factory located in China having ISO 9001 certified Quality management system (assumed 1-day activity, 2 auditors)\n${ISO_NOTE}`,
    items: sheetItems('Factory Audit', 0),
    /* The printed quotation breaks here — bullets 8–14 carry to the next page */
    breakAfter: true },
  { name: `In person Factory Audit in one factory located in India having ISO 9001 certified Quality management system (assumed 1-day activity, 2 auditors)\n${ISO_NOTE}`,
    items: sheetItems('Factory Audit', 1) },
  { name: `In person Factory Audit in one factory located in Germany having ISO 9001 certified Quality management system (assumed 1-day activity, 2 auditors)\n${ISO_NOTE}`,
    items: sheetItems('Factory Audit', 2) },
  { name: 'In person Workshop Audit in one location in UAE (assumed 1-day activity, 1 auditor)',
    items: sheetItems('Workshop Audit') },
  { name: 'Preparation of three UAE CoCs for product licensing by Civil Defense (renewed annually upon successful completion of the applicable yearly supervision activities),',
    items: sheetItems('UAE COC') },
  { name: 'Preparation of DXB-CoC for product licensing by Dubai Civil Defense Defense (one-year validity – renewal upon request),',
    items: sheetItems('DXB COC') },
  { name: 'Fingerprinting (FTIR analysis)',
    items: sheetItems('Fingerprinting') },
  { name: 'Right to use the ESL Certification Mark for the entire certificate validity',
    items: sheetItems('Right to use') },
];

const ESL_TEMPLATE_QUOTE = {
  quoteNumber: 'XXXXXXXX-ESTC-R0', revision: 0,
  date: '2026-05-20', expiryDate: '2026-07-19', status: 'Draft',

  accountName: 'ABC Company', accountAddress: 'Warsan 3, Dubai',
  contactName: 'Mr. Nithin', contactRole: 'QA/QC Engineer',
  contactPhone: '+971 xxxxxxx', contactEmail: 'xxxx@yyy.com',

  eslContact: 'Ahmed Yousry, Senior Associate - Business Development',
  eslContactPhone: '+971 4 5201800',
  eslContactEmail: 'ahmed.yousry@eslglobal.com',

  subject: 'Quotation for certification of Interconnected Wireless Smoke and Heat Alarm Devices.',
  summary: 'Quotation for conformity certification and testing services of xxxxxxx, as per the scope described herein.',
  certStandard: STANDARD, deviceType: DEVICE, certScheme: 'CS-GCC - Type 5',
  factoryLocations: ['UAE', 'India', 'Germany', 'China'],

  incentiveType: 'Customer Loyalty Incentive', incentivePct: 5,
  vatEnabled: false, annualFee: 14120,
  formRows: 12,          /* the printed form keeps spare service rows 4–12 */
  numbered: false,       /* the template prints plain dashes, not 1.1 / 1.1.1 numbering */

  /* The printed scope list, verbatim — it repeats the services rather than listing each
     once, so it is transcribed instead of derived from the fee rows. */
  scopeList: [
    `CERTIFICATION OF CONFORMITY – ${DEVICE}; Standard: ${STANDARD}`,
    `TESTING service - ${DEVICE}; Standard: ${STANDARD}`,
    `External Lab TESTING service - ${DEVICE}; Standard: ${STANDARD}`,
    `CERTIFICATION OF CONFORMITY – ${DEVICE}; Standard: ${STANDARD}`,
    `TESTING service - ${DEVICE}; Standard: ${STANDARD}`,
    `CERTIFICATION OF CONFORMITY – ${DEVICE}; Standard: ${STANDARD}`,
    `CERTIFICATION OF CONFORMITY – ${DEVICE}; Standard: ${STANDARD}`,
    `TESTING service - ${DEVICE}; Standard: ${STANDARD}`,
    `CERTIFICATION OF CONFORMITY – ${DEVICE}; Standard: ${STANDARD}`,
    `TESTING service - ${DEVICE}; Standard: ${STANDARD}`,
    `CERTIFICATION OF CONFORMITY – ${DEVICE}; Standard: ${STANDARD}`,
    `TESTING service - ${DEVICE}; Standard: ${STANDARD}`,
  ],

  notes: 'Remote controller will not be certified individually but it will be mentioned as an accessory in Heat and Smoke Alarms certificates.\nxyz\nABC',
  preparedBy: 'Faheemuddin Mohammed, Certification Specialist',
  reviewedBy: 'Tomasz Kielbasa, Certification Manager',

  sections: [
    {
      id: 's-1', title: 'CERTIFICATION OF CONFORMITY', expanded: true,
      label: `CERTIFICATION OF CONFORMITY – ${DEVICE}; Standard: ${STANDARD}`,
      includesLabel: 'Certification processes (CS-GCC - Type 5 certification scheme) - price includes:',
      footNote: 'Space for adding extra comments (Box for adding adidtional comments, notes in the field)',
      incentiveAmount: 155,          /* template quotes a flat credit, not a percentage */
      /* The template's own bullets, still priced from the sheet's sub items → 26,713.20 */
      products: TEMPLATE_BULLETS.map((b, i) => ({
        id: `p-1-${i + 1}`, name: b.name, suggest: [], items: b.items,
        breakAfter: b.breakAfter,
      })),
    },
    {
      id: 's-2', title: 'ESL TESTING service', expanded: true,
      label: `ESL TESTING service - ${DEVICE}; Standard: ${STANDARD}`,
      highlight: 'Input from testing lab',
      includesLabel: false,        /* the template lists no bullets under this service */
      products: [{
        id: 'p-2-1', name: `Full type testing to ${STANDARD}`, suggest: [],
        items: [lump('ESL testing programme (input from testing lab)', 45000)],
      }],
    },
    {
      id: 's-3', title: 'External Lab TESTING service', expanded: true,
      label: `External Lab TESTING service - ${DEVICE}; Standard: ${STANDARD}`,
      includesLabel: '',           /* bullets, but no "price includes" lead-in */
      incentiveAmount: 0,            /* no incentive on pass-through lab charges */
      products: [
        { id: 'p-3-1', name: `Testing to ${STANDARD} standard`, suggest: [],
          items: [lump('External laboratory testing charges', 79566)] },
        { id: 'p-3-2', name: 'Witnessing of testing', suggest: [], items: [] },
      ],
    },
  ],
};

/* Deep-clone the named groupings out of the reference scenario, with fresh ids */
function cloneSections(titles) {
  let pid = 0;
  return SHEET_SCENARIO
    .filter(s => titles.includes(s.title))
    .map((s, i) => ({
      id: 's-' + (i + 1), title: s.title, expanded: true,
      products: s.products.map(p => ({
        id:      'p-' + (++pid),
        name:    p.name,
        suggest: p.items.map(it => ({ ...it })),
        items:   p.items.map(it => ({ ...it })),
      })),
    }));
}

/* A quote's money is always derived from its own sections — never stored as a loose number */
function sumSections(sections) {
  return (sections || []).reduce((tot, s) =>
    tot + s.products.reduce((st, p) =>
      st + p.items.reduce((pt, it) => pt + it.qty * it.unitRate, 0), 0), 0);
}
function withTotals(q) {
  const sub = sumSections(q.sections);
  const on  = q.incentiveType && q.incentiveType !== 'None';
  const pct = on ? (q.incentivePct || 0) : 0;
  /* Summed per service, so a service carrying its own credit (or none) is respected and
     the totals table can never disagree with the fee rows above it. */
  const inc = on
    ? (q.sections || []).reduce((t, s) => {
        if (s.incentiveAmount != null) return t + s.incentiveAmount;
        const st = s.products.reduce((a, p) =>
          a + p.items.reduce((b, it) => b + it.qty * it.unitRate, 0), 0);
        return t + st * pct / 100;
      }, 0)
    : 0;
  const vat = q.vatEnabled ? (sub - inc) * 0.05 : 0;
  q.subtotal = sub; q.incentiveAmount = inc; q.vatAmount = vat; q.grandTotal = sub - inc + vat;
  return q;
}

/* ─────────────────────────────────────────────
   SEED QUOTES  (first-run demo data)

   Each is a COMPLETE quote — every field the PDF renders, plus its own sections.
   Totals are computed from those sections, so the dashboard figure, the fee table
   and the grand total can never disagree.
───────────────────────────────────────────── */
const SEED_QUOTES = [
  withTotals({
    id: 'q-001', quoteNumber: 'OPT-00001-ESTC-R0', revision: 0,
    date: '2026-06-01', expiryDate: '2026-07-31', status: 'Sent',
    accountName: 'Gulf Safety Products LLC', accountAddress: 'Al Quoz Industrial 3, Dubai, UAE',
    contactName: 'Mr. Hassan Al-Rashid', contactRole: 'QA Manager',
    contactPhone: '+971 50 441 2287', contactEmail: 'hassan.rashid@gulfsafety.ae',
    subject: 'Quotation for certification of Fire Detection Panel – Series FD-7',
    certStandard: 'EN 54-2:2021, EN 54-4:2021',
    deviceType: 'Fire detection & alarm control panel, type: FD-7',
    certScheme: 'CS-GCC - Type 5', factoryLocations: ['UAE'],
    incentiveType: 'None', incentivePct: 0, vatEnabled: false, annualFee: 6950,
    notes: 'Panel variants FD-7A and FD-7B are covered under the same certificate.',
    preparedBy: 'Faheemuddin Mohammed, Certification Specialist',
    reviewedBy: 'Tomasz Kielbasa, Certification Manager',
    sections: cloneSections(['Tech study', 'Verification', 'Factory Audit', 'UAE COC', 'Right to use']),
  }),
  withTotals({
    id: 'q-002', quoteNumber: 'OPT-00002-ESTC-R0', revision: 0,
    date: '2026-06-05', expiryDate: '2026-08-04', status: 'Draft',
    accountName: 'Protec Fire & Security', accountAddress: 'Jebel Ali Free Zone, Dubai, UAE',
    contactName: 'Ms. Priya Nair', contactRole: 'Technical Director',
    contactPhone: '+971 55 902 1144', contactEmail: 'priya.nair@protec.ae',
    subject: 'Quotation for certification of Wireless Smoke Alarm – Model PA-3',
    certStandard: 'EN 14604:2005',
    deviceType: 'Wireless smoke alarm device, type: PA-3',
    certScheme: 'CS-GCC - Type 5', factoryLocations: ['UAE', 'India'],
    incentiveType: 'New Customer Incentive', incentivePct: 5, vatEnabled: false, annualFee: 6950,
    notes: '', preparedBy: 'Faheemuddin Mohammed, Certification Specialist',
    reviewedBy: 'Tomasz Kielbasa, Certification Manager',
    sections: cloneSections(['Tech study', 'Sampling', 'UAE COC', 'Right to use']),
  }),
  withTotals({
    id: 'q-003', quoteNumber: 'OPT-00003-ESTC-R1', revision: 1,
    date: '2026-05-20', expiryDate: '2026-07-19', status: 'Accepted',
    accountName: 'Minimax UAE', accountAddress: 'Dubai Investment Park 2, Dubai, UAE',
    contactName: 'Mr. Thomas Weber', contactRole: 'Compliance Engineer',
    contactPhone: '+971 4 885 6600', contactEmail: 'thomas.weber@minimax.ae',
    subject: 'Quotation for certification of Sprinkler System Components',
    certStandard: 'EN 12259-1',
    deviceType: 'Sprinkler system component, type: MX-Series',
    certScheme: 'CS-GCC - Type 5', factoryLocations: ['Germany', 'China'],
    incentiveType: 'Customer Loyalty Incentive', incentivePct: 10, vatEnabled: true, annualFee: 14120,
    notes: 'Quotation covers all listed factory locations under a single certification scheme.',
    preparedBy: 'Faheemuddin Mohammed, Certification Specialist',
    reviewedBy: 'Tomasz Kielbasa, Certification Manager',
    sections: cloneSections(['Tech study', 'Sampling', 'Verification', 'Factory Audit',
                             'Workshop Audit', 'Fingerprinting', 'Right to use']),
  }),
  withTotals({
    id: 'q-004', quoteNumber: 'OPT-00004-ESTC-R0', revision: 0,
    date: '2026-05-10', expiryDate: '2026-07-09', status: 'Declined',
    accountName: 'Hochiki Middle East', accountAddress: 'Airport Free Zone, Dubai, UAE',
    contactName: 'Mr. Kenji Tanaka', contactRole: 'Sales Engineer',
    contactPhone: '+971 4 299 7000', contactEmail: 'k.tanaka@hochiki.ae',
    subject: 'Quotation for certification of Heat Detector & Sounder',
    certStandard: 'EN 54-5, EN 54-3',
    deviceType: 'Heat detector and sounder, type: HD-500',
    certScheme: 'CS-GCC - Type 5', factoryLocations: ['China'],
    incentiveType: 'None', incentivePct: 0, vatEnabled: false, annualFee: 6950,
    notes: '', preparedBy: 'Faheemuddin Mohammed, Certification Specialist',
    reviewedBy: 'Tomasz Kielbasa, Certification Manager',
    sections: cloneSections(['Tech study', 'Factory Audit', 'UAE COC', 'DXB COC', 'Right to use']),
  }),
];

/* The live list the dashboard renders — filled from the Data Store on load */
const SAMPLE_QUOTES = [];

/* ─────────────────────────────────────────────
   STORE  —  Catalyst Data Store, via quote_maker_function

   Quotes are persisted server-side so they survive a refresh (and are shared between
   users, which localStorage could never do).

   If the API can't be reached — opening index.html straight off the disk, function not
   deployed yet, table not created — the app falls back to the seed quotes in memory so
   the POC still demos. That fallback is announced in the UI rather than pretended away:
   an unreachable API must never look like a successful save.
───────────────────────────────────────────── */
const API = '/server/quote_maker_function/api/quotes';

const Store = {
  online: null,          /* null = not yet tried, true = Data Store, false = in-memory */

  async _call(url, opts) {
    const r = await fetch(url, opts);
    if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + r.statusText);
    const d = await r.json();
    if (d && d.success === false) throw new Error(d.error || 'Request failed');
    this.online = true;
    return d;
  },

  _down(err) {
    if (this.online !== false) console.warn('Quote API unavailable — using in-memory demo data.', err);
    this.online = false;
    if (!SAMPLE_QUOTES.length) SEED_QUOTES.forEach(q => SAMPLE_QUOTES.push(withTotals(clone(q))));
  },

  /* Quote-level rows only — the dashboard needs no line items, and fetching every
     tree here would be one query per quote for data nothing on screen shows. */
  async list() {
    try {
      const d = await this._call(API);
      return (d.quotes || []);
    } catch (e) {
      this._down(e);
      return SAMPLE_QUOTES.slice();
    }
  },

  /* The full quote, tree and all — needed to edit it or render its PDF */
  async get(id) {
    try {
      const d = await this._call(API + '/' + encodeURIComponent(id));
      return withTotals(d.quote);
    } catch (e) {
      this._down(e);
      return SAMPLE_QUOTES.find(x => x.id === id) || null;
    }
  },

  async create(q) {
    try {
      const d = await this._call(API, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(q),
      });
      return withTotals(d.quote);
    } catch (e) {
      this._down(e);
      q.id = 'q-' + Date.now();
      SAMPLE_QUOTES.unshift(q);
      return q;
    }
  },

  async update(q) {
    try {
      const d = await this._call(API + '/' + encodeURIComponent(q.id), {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(q),
      });
      return withTotals(d.quote);
    } catch (e) {
      this._down(e);
      const i = SAMPLE_QUOTES.findIndex(x => x.id === q.id);
      if (i >= 0) SAMPLE_QUOTES[i] = q; else SAMPLE_QUOTES.unshift(q);
      return q;
    }
  },

  async remove(id) {
    try {
      await this._call(API + '/' + encodeURIComponent(id), { method: 'DELETE' });
    } catch (e) {
      this._down(e);
      const i = SAMPLE_QUOTES.findIndex(x => x.id === id);
      if (i >= 0) SAMPLE_QUOTES.splice(i, 1);
    }
  },
};

const clone = o => JSON.parse(JSON.stringify(o));

/* ─────────────────────────────────────────────
   APP STATE

   sections[]                       ← column A: grouping only, no price of its own
     └ products[]                   ← column B: "Description for Quotation" (client-visible)
         └ items[]                  ← column C: internal price items (ESL code + unit rate)

   A product never carries a price: its amount is always Σ(item.qty × item.unitRate).
───────────────────────────────────────────── */
const state = {
  view:             'dashboard',
  sections:         [],
  activeSectionId:  null,   // target of the price-item modal
  activeProductId:  null,
  quoteSeq:         5,
  _sidSeq:          10,
  _pidSeq:          10,
  editingId:        null,
  deleteTarget:     null,
  extras:           {},   // document wording with no form field (ESL contact, summary…)
};

/* ─────────────────────────────────────────────
   MAIN APP
───────────────────────────────────────────── */
const ESLQ = {

  /* ══ INIT ══ */
  async init() {
    this.showView('dashboard');
    await this.refreshQuotes();
    this.renderDashboard();
  },

  /* Pull the quote list from the Data Store into the live cache */
  async refreshQuotes() {
    const quotes = await Store.list();
    SAMPLE_QUOTES.length = 0;
    quotes.forEach(q => SAMPLE_QUOTES.push(q));
    /* Keep generated quote numbers ahead of what's already stored */
    const highest = SAMPLE_QUOTES.reduce((max, q) => {
      const m = /OPT-(\d+)-/.exec(q.quoteNumber || '');
      return m ? Math.max(max, +m[1]) : max;
    }, 0);
    state.quoteSeq = Math.max(state.quoteSeq, highest + 1);
  },

  /* ══ VIEW MANAGEMENT ══ */
  showView(v) {
    state.view = v;
    ['dashboard', 'builder', 'products'].forEach(id => {
      const el = document.getElementById('view-' + id);
      if (el) el.style.display = (id === v) ? '' : 'none';
    });
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    const nb = document.getElementById('nav-' + v);
    if (nb) nb.classList.add('active');
    if (v === 'dashboard') this.renderDashboard();
    if (v === 'products')  this.renderProducts('');
  },

  /* ══ DASHBOARD ══ */
  renderDashboard(filter) {
    filter = (filter || '').toLowerCase();
    const quotes = SAMPLE_QUOTES;
    const counts = { total: quotes.length, Draft: 0, Sent: 0, Accepted: 0 };
    quotes.forEach(q => { if (counts[q.status] !== undefined) counts[q.status]++; });

    document.getElementById('dash-stats').innerHTML = `
      <div class="stat-card s-total"><div class="stat-label">Total Quotes</div><div class="stat-value">${counts.total}</div></div>
      <div class="stat-card s-draft"><div class="stat-label">Draft</div><div class="stat-value v-draft">${counts.Draft}</div></div>
      <div class="stat-card s-sent"><div class="stat-label">Sent</div><div class="stat-value v-sent">${counts.Sent}</div></div>
      <div class="stat-card s-accepted"><div class="stat-label">Accepted</div><div class="stat-value v-accepted">${counts.Accepted}</div></div>`;

    /* Never let an unreachable Data Store look like everything saved fine */
    const warn = document.getElementById('store-warning');
    if (warn) warn.style.display = Store.online === false ? '' : 'none';

    const filtered = filter
      ? quotes.filter(q => q.quoteNumber.toLowerCase().includes(filter) ||
          q.accountName.toLowerCase().includes(filter) || q.subject.toLowerCase().includes(filter))
      : quotes;

    if (!filtered.length) {
      document.getElementById('quotes-wrap').innerHTML =
        '<div class="empty-state"><i class="fas fa-inbox"></i><p>No quotes found.</p></div>';
      return;
    }
    const rows = filtered.map(q => `
      <tr>
        <td><span class="q-no">${q.quoteNumber}</span></td>
        <td>
          <div class="q-account">${q.accountName}</div>
          <div style="font-size:11px;color:var(--muted)">${q.contactName} · ${q.contactRole}</div>
        </td>
        <td style="white-space:nowrap">${this.fmtDate(q.date)}</td>
        <td style="white-space:nowrap;color:var(--muted)">${this.fmtDate(q.expiryDate)}</td>
        <td class="q-amount">AED ${this.fmtNum(q.grandTotal)}</td>
        <td><span class="badge badge-${q.status}">${q.status}</span></td>
        <td>
          <div style="display:flex;gap:6px">
            <button class="btn-sm info" onclick="ESLQ.editQuote('${q.id}')"><i class="fas fa-edit"></i> Edit</button>
            <button class="btn-sm" onclick="ESLQ.previewQuote('${q.id}')"><i class="fas fa-print"></i> PDF</button>
            <button class="btn-sm danger" onclick="ESLQ.confirmDelete('${q.id}')"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>`).join('');

    document.getElementById('quotes-wrap').innerHTML = `
      <table class="quotes-tbl">
        <thead>
          <tr>
            <th>Quote No.</th><th>Account / Contact</th>
            <th>Date</th><th>Valid Until</th>
            <th>Amount</th><th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>`;
  },

  filterQuotes(text) { this.renderDashboard(text); },

  /* Load a stored quote back into the builder — every field, and its own sections.
     The dashboard list holds no line items, so the tree is fetched here. */
  async editQuote(id) {
    this.busy(true);
    let q;
    try { q = await Store.get(id); } finally { this.busy(false); }
    if (!q) { alert('That quote could not be loaded.'); return; }
    state.editingId = id;
    state.extras = {
      summary: q.summary, formRows: q.formRows, eslContact: q.eslContact,
      eslContactPhone: q.eslContactPhone, eslContactEmail: q.eslContactEmail,
    };

    /* Work on a copy: edits are only committed back to the quote on Save */
    state.sections = (q.sections || []).map(s => ({
      ...s,
      products: s.products.map(p => ({
        ...p,
        suggest: (p.suggest || []).map(it => ({ ...it })),
        items:   p.items.map(it => ({ ...it })),
      })),
    }));
    /* keep the id counters clear of everything we just loaded */
    state._sidSeq = state.sections.length + 10;
    state._pidSeq = state.sections.reduce((n, s) => n + s.products.length, 0) + 10;

    this.showView('builder');
    setTimeout(() => {
      this.fillForm(q);
      document.getElementById('builder-heading').textContent = 'Edit Quote';
      document.getElementById('builder-sub').textContent     = q.quoteNumber;
      this.renderSections();
      this.calculateTotals();
    }, 50);
  },

  /* Write a stored quote into the builder form */
  fillForm(q) {
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val != null ? val : ''; };
    set('f-quoteNumber',  q.quoteNumber);
    set('f-revision',     q.revision);
    set('f-quoteDate',    q.date);
    set('f-expiryDate',   q.expiryDate);
    set('f-accountName',  q.accountName);
    set('f-accountAddress', q.accountAddress);
    set('f-contactName',  q.contactName);
    set('f-contactRole',  q.contactRole);
    set('f-contactPhone', q.contactPhone);
    set('f-contactEmail', q.contactEmail);
    set('f-subject',      q.subject);
    set('f-certStandard', q.certStandard);
    set('f-deviceType',   q.deviceType);
    set('f-certScheme',   q.certScheme);
    set('f-annualFee',    q.annualFee || '');
    set('f-notes',        q.notes);
    set('f-preparedBy',   q.preparedBy);
    set('f-reviewedBy',   q.reviewedBy);

    document.querySelectorAll('#factory-locations input').forEach(cb => {
      cb.checked = (q.factoryLocations || []).includes(cb.value);
    });
    document.getElementById('f-vatToggle').checked = !!q.vatEnabled;
    set('f-incentiveType', q.incentiveType || 'None');
    this.onIncentiveChange();
    set('f-incentivePct', q.incentivePct || 0);
  },

  /* The PDF is built from the quote's own stored data — nothing is fabricated here */
  async previewQuote(id) {
    this.busy(true);
    let q;
    try { q = await Store.get(id); } finally { this.busy(false); }
    if (!q) { alert('That quote could not be loaded.'); return; }
    this.buildPrintZone(withTotals(q));
    window.print();
  },

  confirmDelete(id) {
    state.deleteTarget = id;
    const q = SAMPLE_QUOTES.find(x => x.id === id);
    const label = document.getElementById('confirm-detail');
    if (label) label.textContent = q ? `${q.quoteNumber} — ${q.accountName}` : '';
    document.getElementById('confirm-modal').style.display = 'flex';
    document.getElementById('confirm-yes').onclick = async () => {
      const btn = document.getElementById('confirm-yes');
      btn.disabled = true;
      try {
        await Store.remove(id);
        await this.refreshQuotes();
      } finally {
        btn.disabled = false;
      }
      this.closeConfirm();
      this.renderDashboard();
    };
  },
  closeConfirm() {
    document.getElementById('confirm-modal').style.display = 'none';
    state.deleteTarget = null;
  },

  /* ══ NEW QUOTE ══ */
  newQuote() {
    state.editingId = null;
    state.sections  = [];
    state.extras    = {};
    this.showView('builder');

    const today  = new Date();
    const expiry = new Date(today); expiry.setDate(expiry.getDate() + 60);
    const seq    = String(state.quoteSeq).padStart(5, '0');

    document.getElementById('f-quoteNumber').value = `OPT-${seq}-ESTC-R0`;
    document.getElementById('f-revision').value    = '0';
    document.getElementById('f-quoteDate').value   = this.isoDate(today);
    document.getElementById('f-expiryDate').value  = this.isoDate(expiry);
    document.getElementById('builder-heading').textContent = 'New Quote';
    document.getElementById('builder-sub').textContent     = `OPT-${seq}-ESTC-R0`;

    ['f-accountName','f-accountAddress','f-contactName','f-contactRole',
     'f-contactPhone','f-contactEmail','f-subject','f-certStandard',
     'f-deviceType','f-certScheme','f-notes','f-preparedBy','f-reviewedBy']
      .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    document.getElementById('f-annualFee').value     = '';
    document.getElementById('f-incentiveType').value = 'None';
    document.getElementById('f-vatToggle').checked   = false;
    document.querySelectorAll('#factory-locations input').forEach(cb => cb.checked = false);
    document.getElementById('incentive-pct-group').style.display  = 'none';
    document.getElementById('incentive-calc-group').style.display = 'none';
    document.getElementById('t-incentive-row').style.display      = 'none';

    this.renderSections();
    this.calculateTotals();
  },

  /* ══ LOAD DEMO SCENARIO  (ABC Company / Mr. Nithin) ══ */
  loadDemo() {
    document.getElementById('f-accountName').value    = 'ABC Company LLC';
    document.getElementById('f-accountAddress').value = 'Warsan 3, Industrial Area, Dubai, UAE';
    document.getElementById('f-contactName').value    = 'Mr. Nithin Kumar';
    document.getElementById('f-contactRole').value    = 'QA/QC Engineer';
    document.getElementById('f-contactPhone').value   = '+971 55 123 4567';
    document.getElementById('f-contactEmail').value   = 'nithin.kumar@abccompany.ae';
    document.getElementById('f-quoteDate').value      = '2026-06-16';
    document.getElementById('f-expiryDate').value     = '2026-08-15';
    document.getElementById('f-subject').value        = 'Quotation for Certification of Interconnected Wireless Smoke and Heat Alarm Devices';
    document.getElementById('f-certStandard').value   = 'EN 14604:2005, EN 54-3:2001, BS 5839-6:2019';
    document.getElementById('f-deviceType').value     = 'Velox-WS365L – Interconnected Wireless Smoke & Heat Alarm Device';
    document.getElementById('f-certScheme').value     = 'CS-GCC Type 5';
    document.getElementById('f-preparedBy').value     = 'Dharmendra Singh, Certification Engineer';
    document.getElementById('f-reviewedBy').value     = 'Ahmad Al-Mansoori, Certification Manager';
    document.getElementById('f-annualFee').value      = '6950';
    document.getElementById('f-notes').value          =
      'Remote controller will not be certified individually as it operates in conjunction with the alarm device.\n' +
      'Quotation covers all listed factory locations under a single CS-GCC Type 5 certification scheme.';

    ['UAE','India','Germany','China'].forEach(loc => {
      const cb = document.querySelector(`#factory-locations input[value="${loc}"]`);
      if (cb) cb.checked = true;
    });
    document.querySelector('#factory-locations input[value="Finland"]').checked = false;
    document.querySelector('#factory-locations input[value="Other"]').checked   = false;

    /* Deep-clone the reference scenario so edits in the builder never mutate it */
    state._sidSeq = 0;
    state._pidSeq = 0;
    state.sections = SHEET_SCENARIO.map(sec => ({
      id:       's-' + (++state._sidSeq),
      title:    sec.title,
      expanded: true,
      products: sec.products.map(p => ({
        id:      'p-' + (++state._pidSeq),
        name:    p.name,
        suggest: p.items.map(it => ({ ...it })),
        items:   p.items.map(it => ({ ...it })),
      })),
    }));

    document.getElementById('f-incentiveType').value = 'Customer Loyalty Incentive';
    this.onIncentiveChange();
    document.getElementById('f-incentivePct').value = '10';

    this.renderSections();
    this.calculateTotals();
    document.getElementById('builder-heading').textContent = 'Edit Quote';
    document.getElementById('builder-sub').textContent     = 'Demo: ABC Company – Smoke Alarm Certification';
  },

  /* ══ LOAD THE ESL REFERENCE QUOTATION ══
     Drops the printed template into the builder exactly as issued, so the PDF can be
     compared page for page against the original document.

     No longer on a button — the reference quotation is saved in the Data Store and
     opened from the dashboard like any other quote. Kept because ESL_TEMPLATE_QUOTE is
     still the source for re-seeding it; call ESLQ.loadTemplate() from the console. */
  loadTemplate() {
    const q = clone(ESL_TEMPLATE_QUOTE);
    state.editingId = null;
    state.sections  = q.sections;
    /* Document-level wording the builder form has no field for — carried through to
       the PDF by collectQuote() so Preview renders the template as issued */
    state.extras = {
      summary: q.summary, formRows: q.formRows, eslContact: q.eslContact,
      eslContactPhone: q.eslContactPhone, eslContactEmail: q.eslContactEmail,
      numbered: q.numbered, scopeList: q.scopeList,
    };
    state._sidSeq   = q.sections.length + 10;
    state._pidSeq   = q.sections.reduce((n, s) => n + s.products.length, 0) + 10;

    this.showView('builder');
    setTimeout(() => {
      this.fillForm(q);
      document.getElementById('builder-heading').textContent = 'ESL Reference Quotation';
      document.getElementById('builder-sub').textContent     = q.quoteNumber;
      this.renderSections();
      this.calculateTotals();
    }, 50);
  },

  /* ══ SAVE QUOTE ══ */

  /* Stores the WHOLE quote — every form field plus a snapshot of its sections — so the
     PDF and a later re-open read back exactly what was quoted. */
  async saveQuote(status) {
    const accName = document.getElementById('f-accountName').value.trim();
    if (!accName) { alert('Please enter the Account Name before saving.'); return; }

    const q = this.collectQuote();
    q.status   = status;
    q.revision = +document.getElementById('f-revision').value;
    /* Presentation overrides (a fixed template's wording and authored page breaks) ride
       along so a saved template still prints as issued — the API persists these in a
       `presentation` JSON column on each table. */
    q.sections = state.sections.map(s => ({
      id: s.id, title: s.title, expanded: s.expanded,
      label: s.label, includesLabel: s.includesLabel, highlight: s.highlight,
      footNote: s.footNote, incentiveAmount: s.incentiveAmount,
      products: s.products.map(p => ({
        id: p.id, name: p.name, breakAfter: p.breakAfter,
        suggest: (p.suggest || []).map(it => ({ ...it })),
        items:   p.items.map(it => ({ ...it })),
      })),
    }));
    withTotals(q);

    const editing = state.editingId && SAMPLE_QUOTES.some(x => x.id === state.editingId);
    if (editing) q.id = state.editingId;

    this.busy(true);
    let saved;
    try {
      saved = editing ? await Store.update(q) : await Store.create(q);
      await this.refreshQuotes();
    } finally {
      this.busy(false);
    }

    state.editingId = saved.id;
    if (!editing) state.quoteSeq++;

    alert(Store.online
      ? `Quote "${q.quoteNumber}" saved as "${status}".`
      : `Quote "${q.quoteNumber}" saved as "${status}" — WARNING: the quote API is not reachable, ` +
        `so this is held in memory only and will be lost when you refresh.`);
    this.showView('dashboard');
  },

  /* Disable the save/send buttons while a request is in flight, so a slow network
     can't be double-submitted into two quotes */
  busy(on) {
    document.querySelectorAll('.btn-group button').forEach(b => { b.disabled = !!on; });
    document.body.style.cursor = on ? 'progress' : '';
  },

  updateRevision() {
    const rev  = document.getElementById('f-revision').value;
    const base = document.getElementById('f-quoteNumber').value.replace(/-R\d+$/, '');
    document.getElementById('f-quoteNumber').value = `${base}-R${rev}`;
    document.getElementById('builder-sub').textContent = `${base}-R${rev}`;
  },

  setExpiry() {
    const d = document.getElementById('f-quoteDate').value;
    if (!d) return;
    const exp = new Date(d); exp.setDate(exp.getDate() + 60);
    document.getElementById('f-expiryDate').value = this.isoDate(exp);
  },

  getFactoryLocations() {
    return Array.from(document.querySelectorAll('#factory-locations input:checked')).map(cb => cb.value);
  },

  /* ══ LOOKUPS ══ */
  findSection(sid) { return state.sections.find(s => s.id === sid); },
  findProduct(sid, pid) {
    const s = this.findSection(sid);
    return s ? s.products.find(p => p.id === pid) : null;
  },
  productTotal(p)  { return p.items.reduce((sum, it) => sum + it.qty * it.unitRate, 0); },
  sectionTotal(s)  { return s.products.reduce((sum, p) => sum + this.productTotal(p), 0); },
  quoteSubtotal()  { return state.sections.reduce((sum, s) => sum + this.sectionTotal(s), 0); },

  /* Master-toggle state for a product: are all / none / some of its sub items printed?
     Always derived from the rows — never stored, so it cannot fall out of step. */
  productShowState(p) {
    if (!p.items.length) return 'none';
    const on = p.items.filter(it => it.show).length;
    return on === 0 ? 'none' : on === p.items.length ? 'all' : 'some';
  },

  /* ══ SECTIONS  (column A – grouping) ══ */
  addSection() {
    document.getElementById('section-presets').innerHTML =
      SECTION_PRESETS.map(s => `<option value="${this.attr(s)}"></option>`).join('');
    const inp = document.getElementById('add-section-input');
    inp.value = '';
    document.getElementById('add-section-panel').style.display = 'flex';
    setTimeout(() => inp.focus(), 100);
  },

  confirmAddSection() {
    const title = document.getElementById('add-section-input').value.trim();
    if (!title) return;
    const id = 's-' + (++state._sidSeq);
    state.sections.push({ id, title, expanded: true, products: [] });
    this.closeAddSection();
    this.renderSections();
    this.calculateTotals();
    this.addMainProduct(id);
  },

  closeAddSection() {
    document.getElementById('add-section-panel').style.display = 'none';
  },

  removeSection(sid) {
    if (!confirm('Remove this section, all its products and their sub items?')) return;
    state.sections = state.sections.filter(s => s.id !== sid);
    this.renderSections();
    this.calculateTotals();
  },

  renameSection(sid, title) {
    const s = this.findSection(sid);
    if (s) s.title = title;
  },

  toggleSection(sid) {
    const s = this.findSection(sid);
    if (!s) return;
    s.expanded = !s.expanded;
    this.renderSections();
  },

  /* ══ MAIN PRODUCTS  (description for quotation) ══ */

  /* Pick the client-facing description from the standard list — or write your own */
  addMainProduct(sid) {
    const s = this.findSection(sid);
    if (!s) return;
    state.activeSectionId = sid;
    document.getElementById('desc-target').textContent = s.title;
    document.getElementById('desc-input').value = '';
    this.descFilter('');
    document.getElementById('desc-modal').style.display = 'flex';
    setTimeout(() => document.getElementById('desc-input').focus(), 100);
  },

  closeDescModal() {
    document.getElementById('desc-modal').style.display = 'none';
  },

  /* Descriptions for this section float to the top; the rest stay reachable below */
  descFilter(text) {
    const q = (text || '').toLowerCase().trim();
    const s = this.findSection(state.activeSectionId);
    const secTitle = s ? s.title : '';
    const match = t => !q || t.name.toLowerCase().includes(q);

    const mine   = PRODUCT_TEMPLATES.filter(t => t.section === secTitle && match(t));
    const others = PRODUCT_TEMPLATES.filter(t => t.section !== secTitle && match(t));

    const row = t => `
      <div class="modal-item" onclick="ESLQ.pickProduct(${JSON.stringify(t.name).replace(/"/g, '&quot;')})">
        <div class="modal-item-l">
          <span class="modal-code"><i class="fas fa-box"></i></span>
          <div>
            <div class="modal-name">${t.name}</div>
            <div class="modal-unit">${t.section}</div>
          </div>
        </div>
        <div class="modal-item-r"><button class="modal-add-btn"><i class="fas fa-plus"></i></button></div>
      </div>`;

    let html = `
      <div class="modal-item modal-item-custom" onclick="ESLQ.pickProduct('')">
        <div class="modal-item-l">
          <span class="modal-code"><i class="fas fa-pen"></i></span>
          <div>
            <div class="modal-name">Write a custom description…</div>
            <div class="modal-unit">Adds an empty line you can type into</div>
          </div>
        </div>
      </div>`;

    if (mine.length) {
      html += `<div class="modal-cat-label"><i class="fas fa-tag"></i> ${secTitle}</div>` + mine.map(row).join('');
    }
    if (others.length) {
      html += `<div class="modal-cat-label"><i class="fas fa-ellipsis-h"></i> Other groupings</div>` + others.map(row).join('');
    }
    document.getElementById('desc-list').innerHTML = html;
  },

  pickProduct(name) {
    const s = this.findSection(state.activeSectionId);
    if (!s) { this.closeDescModal(); return; }
    const id  = 'p-' + (++state._pidSeq);
    const tpl = PRODUCT_TEMPLATES.find(t => t.name === name);
    s.products.push({
      id, name, items: [],
      suggest: tpl ? tpl.items.map(it => ({ ...it })) : [],
    });
    this.closeDescModal();
    this.renderSections();
    this.calculateTotals();
    /* Straight into naming it if custom, otherwise straight into pricing it */
    if (name) this.openModal(s.id, id);
    else setTimeout(() => {
      const inp = document.getElementById(`pname-${s.id}-${id}`);
      if (inp) inp.focus();
    }, 50);
  },

  renameProduct(sid, pid, name) {
    const p = this.findProduct(sid, pid);
    if (p) p.name = name;
  },

  removeProduct(sid, pid) {
    const s = this.findSection(sid);
    if (!s) return;
    s.products = s.products.filter(p => p.id !== pid);
    this.renderSections();
    this.calculateTotals();
  },

  /* Master toggle: print all of this product's sub items, or none of them */
  toggleProductShow(sid, pid, checked) {
    const p = this.findProduct(sid, pid);
    if (!p) return;
    p.items.forEach(it => { it.show = checked; });
    this.renderSections();
  },

  /* Print this one sub item on the client PDF, or keep it internal */
  toggleItemShow(sid, pid, idx, checked) {
    const p = this.findProduct(sid, pid);
    if (!p || !p.items[idx]) return;
    p.items[idx].show = checked;
    this.renderSections();
  },

  /* ══ PRICE SUB-ITEMS  (column C – internal description, priced by unit rate) ══ */
  openModal(sid, pid) {
    const p = this.findProduct(sid, pid);
    if (!p) return;
    state.activeSectionId = sid;
    state.activeProductId = pid;
    document.getElementById('modal-target').textContent = p.name || 'Untitled product';
    document.getElementById('modal-input').value = '';
    this.modalFilter('');
    document.getElementById('product-modal').style.display = 'flex';
    setTimeout(() => document.getElementById('modal-input').focus(), 100);
  },

  closeModal() {
    document.getElementById('product-modal').style.display = 'none';
  },

  closeBg(e, id) { if (e.target.id === id) document.getElementById(id).style.display = 'none'; },

  modalFilter(text) {
    const q       = (text || '').toLowerCase().trim();
    const list    = document.getElementById('modal-list');
    const product = this.findProduct(state.activeSectionId, state.activeProductId);
    const suggest = (product && product.suggest) || [];
    const hit     = p => !q || String(p.code).includes(q) || p.name.toLowerCase().includes(q);

    /* The sheet's own sub-item row: its internal wording, its units, its rate */
    const sugRow = (it, i) => `
      <div class="modal-item" onclick="ESLQ.addSuggested(${i})">
        <div class="modal-item-l">
          <span class="modal-code ${it.code === CUSTOM_CODE ? 'td-code-cost' : ''}">${it.code === CUSTOM_CODE ? CUSTOM_CODE : '#' + it.code}</span>
          <div>
            <div class="modal-name">${it.name}</div>
            <div class="modal-unit">${it.qty} × AED ${this.fmtNum(it.unitRate)}${it.unit ? ' · ' + it.unit : ''}</div>
          </div>
        </div>
        <div class="modal-item-r">
          <span class="modal-rate">AED ${this.fmtNum(it.qty * it.unitRate)}</span>
          <button class="modal-add-btn"><i class="fas fa-plus"></i></button>
        </div>
      </div>`;

    /* A raw catalog entry: generic name, rate only, added at 1 unit */
    const catRow = p => `
      <div class="modal-item" onclick="ESLQ.addPriceItem(${p.code})">
        <div class="modal-item-l">
          <span class="modal-code">#${p.code}</span>
          <div>
            <div class="modal-name">${p.name}</div>
            <div class="modal-unit">${p.unit}</div>
          </div>
        </div>
        <div class="modal-item-r">
          <span class="modal-rate">AED ${this.fmtNum(p.unitRate)}</span>
          <button class="modal-add-btn"><i class="fas fa-plus"></i></button>
        </div>
      </div>`;

    let html = '';

    /* Lead with the exact sub-item rows this description is built from */
    const matches = suggest.map((it, i) => ({ it, i })).filter(({ it }) => hit(it));
    if (matches.length) {
      html += `<div class="modal-cat-label sug">
                 <i class="fas fa-wand-magic-sparkles"></i> Typical for this product — adds the full row
               </div>`;
      html += matches.map(({ it, i }) => sugRow(it, i)).join('');
    }

    /* Then the raw catalog, for anything non-standard */
    const rest = PRODUCTS.filter(hit);
    if (rest.length) {
      html += `<div class="modal-cat-label"><i class="fas fa-list"></i> All sub items</div>`;
      [...new Set(rest.map(p => p.category))].forEach(cat => {
        html += `<div class="modal-cat-sub">${cat}</div>`;
        html += rest.filter(p => p.category === cat).map(catRow).join('');
      });
    }

    if (!html) html = '<div class="empty-msg"><i class="fas fa-search"></i><p>No sub items match your search.</p></div>';
    list.innerHTML = html;
  },

  /* Add a suggested row wholesale — internal wording, units and rate included */
  addSuggested(i) {
    const p = this.findProduct(state.activeSectionId, state.activeProductId);
    if (!p || !p.suggest || !p.suggest[i]) { this.closeModal(); return; }
    p.items.push({ ...p.suggest[i] });
    this.closeModal();
    this.renderSections();
    this.calculateTotals();
  },

  addPriceItem(code) {
    const src = PRODUCTS.find(x => x.code === code);
    const p   = this.findProduct(state.activeSectionId, state.activeProductId);
    if (!src || !p) { this.closeModal(); return; }
    p.items.push({
      code: src.code, name: src.name, category: src.category,
      unit: src.unit, qty: 1, unitRate: src.unitRate,
      isExternal: src.isExternal || false, show: true,
    });
    this.closeModal();
    this.renderSections();
    this.calculateTotals();
  },

  /* At-cost / pass-through sub-item (petrol, shipment, mark-up …) — not in the price list */
  addCostItem(sid, pid) {
    const p = this.findProduct(sid, pid);
    if (!p) return;
    p.items.push({
      code: CUSTOM_CODE, name: '', category: 'At cost',
      unit: '', qty: 1, unitRate: 0, isExternal: false, show: true,
    });
    this.renderSections();
    this.calculateTotals();
  },

  removeItem(sid, pid, idx) {
    const p = this.findProduct(sid, pid);
    if (!p) return;
    p.items.splice(idx, 1);
    this.renderSections();
    this.calculateTotals();
  },

  updateItemName(sid, pid, idx, val) {
    const p = this.findProduct(sid, pid);
    if (p && p.items[idx]) p.items[idx].name = val;
  },

  updateQty(sid, pid, idx, val) {
    const p = this.findProduct(sid, pid);
    if (p && p.items[idx]) p.items[idx].qty = Math.max(0, parseFloat(val) || 0);
    this.refreshAmounts(sid, pid);
    this.calculateTotals();
  },

  updateRate(sid, pid, idx, val) {
    const p = this.findProduct(sid, pid);
    if (p && p.items[idx]) p.items[idx].unitRate = parseFloat(val) || 0;
    this.refreshAmounts(sid, pid);
    this.calculateTotals();
  },

  /* Rolls a sub-item edit up: item amount → product price → section subtotal */
  refreshAmounts(sid, pid) {
    const s = this.findSection(sid);
    const p = this.findProduct(sid, pid);
    if (!s || !p) return;
    p.items.forEach((it, i) => {
      const el = document.getElementById(`li-${pid}-${i}`);
      if (el) el.textContent = `AED ${this.fmtNum(it.qty * it.unitRate)}`;
    });
    const pt = document.getElementById(`pt-${pid}`);
    if (pt) pt.textContent = `AED ${this.fmtNum(this.productTotal(p))}`;
    const ps = document.getElementById(`ps-${pid}`);
    if (ps) ps.textContent = `AED ${this.fmtNum(this.productTotal(p))}`;
    const st = document.getElementById(`st-${sid}`);
    if (st) st.textContent = `AED ${this.fmtNum(this.sectionTotal(s))}`;
  },

  /* ══ RENDER: SECTION → PRODUCT → SUB-ITEMS ══ */
  renderSections() {
    const wrap = document.getElementById('line-items-section');

    if (!state.sections.length) {
      wrap.innerHTML = `
        <div class="line-items-empty-full">
          <i class="fas fa-layer-group"></i>
          <p>No sections yet.<br>
             Click <strong>Add Section</strong> to create a grouping (e.g. "CERTIFICATION service"),
             then add the products the client sees, and price each one with ESL sub items.</p>
        </div>`;
      return;
    }

    wrap.innerHTML = state.sections.map((s, si) => `
      <div class="section-card">
        <div class="section-hdr">
          <button class="sec-caret" onclick="ESLQ.toggleSection('${s.id}')" title="Expand / collapse">
            <i class="fas fa-chevron-${s.expanded ? 'down' : 'right'}"></i>
          </button>
          <div class="section-num">${si + 1}</div>
          <input class="section-title-inp" value="${this.attr(s.title)}"
            onchange="ESLQ.renameSection('${s.id}', this.value)"
            placeholder="Section name (e.g. CERTIFICATION service)">
          <div class="section-sum">Section Total <span id="st-${s.id}">AED ${this.fmtNum(this.sectionTotal(s))}</span></div>
          <div class="section-hdr-actions">
            <button class="btn-sm info" onclick="ESLQ.addMainProduct('${s.id}')">
              <i class="fas fa-plus"></i> Add Product
            </button>
            <button class="btn-sm danger" onclick="ESLQ.removeSection('${s.id}')">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
        ${s.expanded ? `<div class="section-body">${
          s.products.length
            ? s.products.map((p, pi) => this.renderProductCard(s, si, p, pi)).join('')
            : `<div class="group-empty">
                 <i class="fas fa-inbox"></i>
                 No products in this section — click <strong>Add Product</strong> to add a client-facing line.
               </div>`
        }</div>` : ''}
      </div>`).join('');

    /* "Print all" shows a dash when only some of a product's sub items are printed —
       indeterminate is a property, not an attribute, so it can't be set in the markup */
    state.sections.forEach(s => s.products.forEach(p => {
      const cb = document.getElementById(`pshow-${p.id}`);
      if (cb) cb.indeterminate = this.productShowState(p) === 'some';
    }));
  },

  renderProductCard(s, si, p, pi) {
    const num = `${si + 1}.${pi + 1}`;
    return `
      <div class="prodline-card">
        <div class="prodline-hdr">
          <div class="prodline-num">${num}</div>
          <input class="prodline-name-inp" id="pname-${s.id}-${p.id}" value="${this.attr(p.name)}"
            onchange="ESLQ.renameProduct('${s.id}', '${p.id}', this.value)"
            placeholder="Description for quotation — what the client sees on this line">
          <div class="prodline-price">
            <span class="prodline-price-lbl">Product Price</span>
            <span class="prodline-price-val" id="pt-${p.id}">AED ${this.fmtNum(this.productTotal(p))}</span>
          </div>
          <div class="prodline-actions">
            <label class="show-toggle" title="Print all of this product's sub items on the client PDF, or none">
              <input type="checkbox" id="pshow-${p.id}" ${this.productShowState(p) === 'all' ? 'checked' : ''}
                onchange="ESLQ.toggleProductShow('${s.id}', '${p.id}', this.checked)"> Print all
            </label>
            <button class="btn-sm info" onclick="ESLQ.openModal('${s.id}', '${p.id}')">
              <i class="fas fa-plus"></i> Sub Item
            </button>
            <button class="btn-sm" onclick="ESLQ.addCostItem('${s.id}', '${p.id}')" title="Pass-through cost (petrol, shipment, mark-up)">
              <i class="fas fa-receipt"></i> At Cost
            </button>
            <button class="btn-sm danger" onclick="ESLQ.removeProduct('${s.id}', '${p.id}')">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
        ${p.items.length ? `
          <table class="tbl">
            <thead>
              <tr>
                <th style="width:46px">#</th>
                <th style="width:54px;text-align:center" title="Print this sub item on the client PDF">Print</th>
                <th style="width:62px">Code</th>
                <th>Internal Description of Sub Item</th>
                <th style="width:96px">Unit</th>
                <th style="width:70px;text-align:center">Units</th>
                <th style="width:120px;text-align:right">Unit Rate (AED)</th>
                <th style="width:120px;text-align:right">Amount (AED)</th>
                <th style="width:36px"></th>
              </tr>
            </thead>
            <tbody>
              ${p.items.map((it, i) => `
                <tr class="${it.show ? '' : 'row-hidden'}">
                  <td style="color:var(--muted);font-size:11px">${num}.${i + 1}</td>
                  <td style="text-align:center">
                    <input type="checkbox" class="print-cb" ${it.show ? 'checked' : ''}
                      title="${it.show ? 'Printed on the client PDF' : 'Internal only — not printed'}"
                      onchange="ESLQ.toggleItemShow('${s.id}', '${p.id}', ${i}, this.checked)">
                  </td>
                  <td class="td-code ${it.code === CUSTOM_CODE ? 'td-code-cost' : ''}">${it.code === CUSTOM_CODE ? CUSTOM_CODE : '#' + it.code}</td>
                  <td>
                    ${it.code === CUSTOM_CODE
                      ? `<input class="item-name-inp" value="${this.attr(it.name)}"
                           placeholder="e.g. Cost of petrol – 150 km × 1.53 AED/km"
                           onchange="ESLQ.updateItemName('${s.id}', '${p.id}', ${i}, this.value)">`
                      : `<div class="td-name">${it.name}${it.isExternal ? '<span class="markup-badge">15% Markup incl.</span>' : ''}</div>
                         <div class="td-cat">${it.category}</div>`}
                  </td>
                  <td style="font-size:11px;color:var(--muted)">${it.unit || '—'}</td>
                  <td style="text-align:center">
                    <input type="number" value="${it.qty}" min="0" step="1"
                      onchange="ESLQ.updateQty('${s.id}', '${p.id}', ${i}, this.value)">
                  </td>
                  <td>
                    <input type="number" value="${it.unitRate}" step="0.01"
                      style="width:100px;text-align:right"
                      onchange="ESLQ.updateRate('${s.id}', '${p.id}', ${i}, this.value)">
                  </td>
                  <td class="td-amount" id="li-${p.id}-${i}">AED ${this.fmtNum(it.qty * it.unitRate)}</td>
                  <td>
                    <button class="btn-sm danger" onclick="ESLQ.removeItem('${s.id}', '${p.id}', ${i})" title="Remove">
                      <i class="fas fa-times"></i>
                    </button>
                  </td>
                </tr>`).join('')}
            </tbody>
            <tfoot>
              <tr class="group-total-row">
                <td colspan="7" style="text-align:right;font-size:12px;padding-right:12px">
                  Sum of sub items = product price:
                </td>
                <td class="td-amount" id="ps-${p.id}">AED ${this.fmtNum(this.productTotal(p))}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>`
        : `<div class="group-empty">
             <i class="fas fa-inbox"></i>
             This product has no sub items, so its price is AED 0.00 — add sub items to build it up.
           </div>`}
      </div>`;
  },

  /* ══ INCENTIVE ══ */
  onIncentiveChange() {
    const type = document.getElementById('f-incentiveType').value;
    const show = type !== 'None';
    document.getElementById('incentive-pct-group').style.display  = show ? '' : 'none';
    document.getElementById('incentive-calc-group').style.display = show ? '' : 'none';
    document.getElementById('t-incentive-row').style.display      = show ? '' : 'none';
    if (show) document.getElementById('t-incentive-label').textContent = type;
    this.calculateTotals();
  },

  /* ══ CALCULATIONS ══ */
  calcGrandTotal() {
    const sub  = this.quoteSubtotal();
    const type = document.getElementById('f-incentiveType').value;
    const pct  = type !== 'None' ? (parseFloat(document.getElementById('f-incentivePct').value) || 0) : 0;
    const inc  = sub * pct / 100;
    const vat  = document.getElementById('f-vatToggle').checked ? (sub - inc) * 0.05 : 0;
    return sub - inc + vat;
  },

  calculateTotals() {
    const sub   = this.quoteSubtotal();
    const type  = document.getElementById('f-incentiveType').value;
    const pct   = type !== 'None' ? (parseFloat(document.getElementById('f-incentivePct').value) || 0) : 0;
    const inc   = sub * pct / 100;
    const after = sub - inc;
    const vat   = document.getElementById('f-vatToggle').checked ? after * 0.05 : 0;
    const grand = after + vat;

    document.getElementById('t-subtotal').textContent = `AED ${this.fmtNum(sub)}`;
    document.getElementById('t-vat').textContent      = `AED ${this.fmtNum(vat)}`;
    document.getElementById('t-grand').textContent    = `AED ${this.fmtNum(grand)}`;

    if (type !== 'None' && inc > 0) {
      document.getElementById('t-incentive').textContent       = `− AED ${this.fmtNum(inc)}`;
      document.getElementById('t-incentive-label').textContent = type;
      document.getElementById('t-incentive-row').style.display = '';
      const cv = document.getElementById('incentive-calc-val');
      if (cv) cv.textContent = `− AED ${this.fmtNum(inc)}`;
    } else {
      document.getElementById('t-incentive-row').style.display = 'none';
    }
  },

  /* ══ CATALOG VIEW — the sub items, grouped by section and by the product they price ══ */
  renderProducts(filter) {
    const q = (filter || '').toLowerCase().trim();
    const ICONS = {
      'Tech study':     'fas fa-file-lines',
      'Sampling':       'fas fa-vial',
      'Verification':   'fas fa-clipboard-check',
      'Factory Audit':  'fas fa-industry',
      'Workshop Audit': 'fas fa-screwdriver-wrench',
      'UAE COC':        'fas fa-certificate',
      'DXB COC':        'fas fa-certificate',
      'Fingerprinting': 'fas fa-flask',
      'Right to use':   'fas fa-stamp',
      'Addition':       'fas fa-plus',
    };
    const hit = it => !q || String(it.code).includes(q) || it.name.toLowerCase().includes(q);
    let html = '', shown = 0;

    SHEET_SCENARIO.forEach(sec => {
      /* keep only the products that still have a matching sub item under this search */
      const prods = sec.products
        .map(p => ({ name: p.name, items: p.items.filter(hit) }))
        .filter(p => p.items.length);
      if (!prods.length) return;

      const count = prods.reduce((n, p) => n + p.items.length, 0);
      shown += count;

      html += `
        <div class="prod-cat-section">
          <div class="prod-cat-title">
            <i class="${ICONS[sec.title] || 'fas fa-tag'}"></i>
            ${sec.title}
            <span class="prod-count">(${count} sub item${count === 1 ? '' : 's'})</span>
          </div>
          <table class="prod-tbl">
            <thead>
              <tr>
                <th style="width:64px">Code</th>
                <th>Internal Description of Sub Item</th>
                <th style="width:70px;text-align:center">Units</th>
                <th style="width:130px;text-align:right">Unit Rate (AED)</th>
                <th style="width:130px;text-align:right">Amount (AED)</th>
              </tr>
            </thead>
            <tbody>
              ${prods.map(p => `
                <tr class="prod-parent-row">
                  <td></td>
                  <td colspan="3">${p.name}</td>
                  <td class="prod-rate">${this.fmtNum(p.items.reduce((s, it) => s + it.qty * it.unitRate, 0))}</td>
                </tr>
                ${p.items.map(it => `
                  <tr>
                    <td class="prod-code ${it.code === CUSTOM_CODE ? 'td-code-cost' : ''}">${it.code === CUSTOM_CODE ? CUSTOM_CODE : '#' + it.code}</td>
                    <td class="prod-subitem">${it.name}</td>
                    <td style="text-align:center;color:var(--muted);font-size:12px">${it.qty}</td>
                    <td class="prod-rate">${this.fmtNum(it.unitRate)}</td>
                    <td class="prod-rate">${this.fmtNum(it.qty * it.unitRate)}</td>
                  </tr>`).join('')}
              `).join('')}
            </tbody>
          </table>
        </div>`;
    });

    if (!html) html = '<div class="empty-state"><i class="fas fa-search"></i><p>No sub items match your search.</p></div>';
    document.getElementById('products-by-cat').innerHTML = html;

    const sub = document.getElementById('catalog-sub');
    if (sub) sub.textContent =
      `${shown} sub item${shown === 1 ? '' : 's'} across ${SHEET_SCENARIO.length} sections — priced from the ESL May 2026 price list`;
  },

  filterProducts(text) { this.renderProducts(text); },

  /* ══ PDF / PRINT ══ */

  /* Render the document on screen; the same markup is what prints */
  showPreview() {
    this.buildPrintZone(this.collectQuote());
    const zone = document.getElementById('print-zone');
    zone.classList.add('preview');
    document.getElementById('screen-ui').style.display = 'none';
    document.getElementById('preview-bar').style.display = 'flex';
    window.scrollTo(0, 0);
  },

  closePreview() {
    document.getElementById('print-zone').classList.remove('preview');
    document.getElementById('preview-bar').style.display = 'none';
    document.getElementById('screen-ui').style.display   = '';
  },

  /* Read the builder form into a quote object, totals included */
  collectQuote() {
    const q = {
      quoteNumber:      document.getElementById('f-quoteNumber').value,
      date:             document.getElementById('f-quoteDate').value,
      expiryDate:       document.getElementById('f-expiryDate').value,
      accountName:      document.getElementById('f-accountName').value || '—',
      accountAddress:   document.getElementById('f-accountAddress').value,
      contactName:      document.getElementById('f-contactName').value || '—',
      contactRole:      document.getElementById('f-contactRole').value,
      contactPhone:     document.getElementById('f-contactPhone').value,
      contactEmail:     document.getElementById('f-contactEmail').value,
      subject:          document.getElementById('f-subject').value,
      certStandard:     document.getElementById('f-certStandard').value,
      deviceType:       document.getElementById('f-deviceType').value,
      certScheme:       document.getElementById('f-certScheme').value,
      factoryLocations: this.getFactoryLocations(),
      sections:         state.sections,
      incentiveType:    document.getElementById('f-incentiveType').value,
      incentivePct:     parseFloat(document.getElementById('f-incentivePct') && document.getElementById('f-incentivePct').value) || 0,
      vatEnabled:       document.getElementById('f-vatToggle').checked,
      annualFee:        parseFloat(document.getElementById('f-annualFee').value) || 0,
      notes:            document.getElementById('f-notes').value,
      preparedBy:       document.getElementById('f-preparedBy').value,
      reviewedBy:       document.getElementById('f-reviewedBy').value,
    };

    /* Document wording with no form field of its own (ESL contact, summary, form rows) */
    Object.assign(q, state.extras || {}, {
      quoteNumber: document.getElementById('f-quoteNumber').value,
    });
    return withTotals(q);
  },

  showPrint() {
    this.buildPrintZone(this.collectQuote());
    window.print();
  },

  /* Builds the ESL quotation document.

     Each SECTION is one numbered service row (1., 2., 3. …) in the fee table, priced at
     its own section total, with its main items as the "price includes" bullets and each
     item's ticked sub items nested under it. A section carrying an incentive gets an
     "Na." credit row beneath it, mirroring the ESL template's 1a. / 2a. rows. */
  buildPrintZone(q) {
    const fN  = n => this.fmtNum(n);
    const fD  = d => this.fmtDate(d);
    const esc = s => String(s || '');

    const device   = esc(q.deviceType)   || 'the quoted product';
    const standard = esc(q.certStandard) || '—';
    const scheme   = esc(q.certScheme)   || 'CS-GCC – Type 5';
    const serviceTitle = `CERTIFICATION OF CONFORMITY – ${device}; Standard: ${standard}`;

    /* Only sections that actually carry a named product reach the client document */
    const sections = (q.sections || [])
      .map(s => ({ ...s, products: (s.products || []).filter(p => p.name) }))
      .filter(s => s.products.length);

    const sectionTotal = s =>
      s.products.reduce((t, p) => t + p.items.reduce((a, it) => a + it.qty * it.unitRate, 0), 0);
    const pct = q.incentiveType && q.incentiveType !== 'None' ? (q.incentivePct || 0) : 0;

    /* ── Page 1: cover ───────────────────────────────────────── */
    const cover = `
      <section class="pz-page pz-cover">
        ${this.pzBand()}
        <div class="pz-logo-lg">${this.pzLogo()}</div>

        <h1 class="pz-h1">ESL CERTIFICATION &amp; TESTING SERVICES</h1>
        <p class="pz-meta">Quote Number: <strong>${esc(q.quoteNumber)}</strong><br>
           Date: ${fD(q.date)}</p>

        <div class="pz-subject">
          <span class="pz-lbl">Subject:</span>
          <span>${esc(q.subject) || 'Quotation for certification services.'}</span>
        </div>

        <div class="pz-party">
          <div class="pz-lbl">CUSTOMER:</div>
          <p><strong>${esc(q.accountName)}</strong><br>${esc(q.accountAddress).replace(/,\s*/g, '<br>')}</p>
        </div>

        <div class="pz-party">
          <div class="pz-lbl">ATTN:</div>
          <p><strong>${esc(q.contactName)}</strong><br>
             ${esc(q.contactRole)}<br>
             ${q.contactPhone ? 'M: ' + esc(q.contactPhone) + '<br>' : ''}
             ${q.contactEmail ? 'E: ' + esc(q.contactEmail) : ''}</p>
        </div>

        <div class="pz-party">
          <div class="pz-lbl">ESL Contact:</div>
          <p>${esc(q.eslContact || q.preparedBy).replace(/,\s*/g, '<br>') || 'Emirates Safety Laboratory'}<br>
             T. ${esc(q.eslContactPhone) || '+971 4 520 1800'}<br>
             E. <span class="pz-link">${esc(q.eslContactEmail) || 'ask@eslglobal.com'}</span></p>
        </div>

        ${this.pzCorner()}
        ${this.pzFooter(false)}
      </section>`;

    /* ── Page 2+: summary, scope, fee table ──────────────────────
       The fee table grows with the product list and its printed sub items, so it is
       measured and split across as many pages as it needs. */

    /* One main item = one bullet, with the sub items it has ticked for print beneath it.

       Presentation follows the issued ESL quotation: a plain dash, as on the printed
       form. Set `numbered: true` on a quote to label them "2.1" / "2.1.1" instead. The
       products and sub items themselves always come from the quote's own data. */
    const numbered = q.numbered === true;
    const bullet = ({ p, pi, si }) => {
      const no = `${si + 1}.${pi + 1}`;
      const shownItems = p.items.filter(it => it.show);
      const marker = numbered ? no : '–';
      /* A newline in a bullet is a continuation line (e.g. the ISO 9001 caveat) */
      const text = esc(p.name).split('\n').map((ln, i) =>
        i === 0 ? ln : `<span class="pz-li-cont">${ln}</span>`).join('');
      return `<li class="${numbered ? '' : 'pz-li-dash'}">
        <span class="pz-li-no">${marker}</span><span class="pz-li-txt">${text}</span>
        ${shownItems.length ? `
        <table class="pz-subitems">
          ${shownItems.map(it => `
            <tr>
              <td class="pz-si-dash">-</td>
              <td class="pz-si-name">${esc(it.name)}</td>
            </tr>`).join('')}
        </table>` : ''}
      </li>`;
    };


    /* The service line as the client reads it. A section may carry its own `label`
       (verbatim wording from the ESL template); otherwise it's built from the device. */
    const serviceLine = s => s.label
      ? esc(s.label)
      : `${esc(s.title)} – ${device}; Standard: ${standard}`;

    /* One section = one numbered service row. A section split across pages repeats its
       title as "(continued)" and shows its fee only where it starts. */
    const sectionRow = g => {
      const s   = sections[g.si];
      const no  = g.si + 1;
      /* A service may carry its own credit; otherwise the quote-level percentage applies */
      const inc = s.incentiveAmount != null ? s.incentiveAmount
                : pct ? sectionTotal(s) * pct / 100 : 0;
      return `
        <tr>
          <td class="pz-num">${g.startsSection ? no + '.' : ''}</td>
          <td>
            ${g.startsSection
              ? `<strong>${serviceLine(s)}</strong>
                 ${s.highlight ? `<div class="pz-highlight">${esc(s.highlight)}</div>` : ''}
                 ${s.includesLabel === false ? '' : `
                 <div class="pz-includes">
                   ${s.includesLabel === '' ? '' : `<em>${esc(s.includesLabel
                        || `Certification processes (${scheme} certification scheme) – price includes:`)}</em>`}
                   <ul>${g.products.map(bullet).join('')}</ul>
                 </div>`}`
              : `<div class="pz-includes">
                   ${numbered ? `<em>${esc(s.title)} – continued:</em>` : ''}
                   <ul>${g.products.map(bullet).join('')}</ul>
                 </div>`}
            ${g.endsSection && s.footNote ? `<div class="pz-highlight">${esc(s.footNote)}</div>` : ''}
          </td>
          <td class="pz-fee">${g.startsSection ? fN(sectionTotal(s)) : ''}</td>
        </tr>
        ${g.endsSection && inc > 0 ? `
        <tr>
          <td class="pz-num">${no}a.</td>
          <td><strong>${esc(s.title)}</strong> – ${esc(q.incentiveType)}</td>
          <td class="pz-fee">(${fN(inc)})</td>
        </tr>` : ''}`;
    };

    /* The ESL form carries spare numbered rows so services can be added by hand.
       Only drawn on the last fee page, and only if the quote asks for them. */
    const formRows = (from) => {
      const upto = q.formRows || 0;
      let html = '';
      for (let i = from; i <= upto; i++) {
        html += `<tr class="pz-blank"><td class="pz-num">${i}.</td><td></td><td></td></tr>`;
      }
      return html;
    };

    /* Build one fee page from the section-groups packed onto it. `tail` is whatever
       document content flowed into the space left below the table. */
    const feePage = (groups, first, last, tail) => `
      <section class="pz-page">
        ${this.pzBand()}
        ${this.pzHeader(q)}

        ${first ? `
          <h2 class="pz-h2">ESL CERTIFICATION &amp; TESTING SERVICE FEES</h2>

          <div class="pz-lbl2">SUMMARY OF PROJECT:</div>
          <p class="pz-para">${esc(q.summary)
            || `Quotation for conformity certification and testing services of ${device},
                as per the scope described herein.`}</p>

          <div class="pz-lbl2">SCOPE OF SERVICES:</div>
          <p class="pz-para">SERVICE(S):</p>
          <ol class="pz-scope">${
            (q.scopeList && q.scopeList.length)
              ? q.scopeList.map(t => `<li>${esc(t)}</li>`).join('')
              : sections.length
                ? sections.map(s => `<li>${serviceLine(s)}</li>`).join('')
                : `<li>${serviceTitle}</li>`
          }</ol>

          <div class="pz-lbl2">FEES:</div>`
        : `<div class="pz-lbl2">FEES <span class="pz-cont">(continued)</span>:</div>`}

        <table class="pz-fees">
          <thead>
            <tr><th style="width:34px">#</th><th>Product/Service Quoted</th><th style="width:92px">Fees (AED)</th></tr>
          </thead>
          <tbody>
            ${sections.length
              ? groups.map(sectionRow).join('') + (last ? formRows(sections.length + 1) : '')
              : `<tr><td class="pz-num">1.</td><td><em>No services quoted.</em></td><td></td></tr>`}
          </tbody>
        </table>

        ${tail || ''}
        ${this.pzFooter()}
      </section>`;

    /* ── Everything after the fee table, as blocks that FLOW ──────────────────
       These used to be three fixed pages, which wasted whatever space the fee table
       left behind. Now they are measured and packed: the totals start immediately
       under the last fee row if they fit, and the rest follows on. */
    const afterIncentive = q.subtotal - q.incentiveAmount;

    const TERMS = [
      `This quotation is considered to be a confidential document.`,
      `The validity of this quotation is sixty (60) days.`,
      `This is a firm fee based only on the assumptions and interpretations stated in the quotation.`,
      `Services are provided within the framework determined by the Certification Scheme on Global
       Certification of Fire and Life Safety Products – CS-GCC (available online at eslglobal.com).`,
      `Any additional evaluation activities required from ESL beyond the assumptions of the quoted
       services are charged at AED 420 per hour.`,
      `In the event of a change of scope as a result of new or additional information provided by the
       Client, quoted fees may be subject to variation. Also, the fees are based on the single successful
       factory audit by ESL, hence in the event of a high number or severity of nonconformity/ies
       identified, requiring an additional audit activity for audit completion, an additional quote will be
       issued for acceptance prior to any additional audit undertaking by ESL.`,
      `The annual supervision cost for the issued certificate(s) is <strong>AED ${fN(q.annualFee)}</strong>
       which is determined based on the number and location of factory/ies manufacturing certified
       product(s) and the type(s) of the certified product(s) produced there. The specified fee does not
       cover the cost of the audit test required for Type 5 certification, which will be determined
       individually at the beginning of each calendar year following the requirements of the relevant
       Authorities Having Jurisdiction (AHJ). If the factory/ies cease/s to operate or no longer maintain
       an ISO 9001-certified quality management system, an additional charge of AED 1,960 per factory
       will be incurred.`,
      `The fees specified herein do not include costs of business trips (transport, visas, accommodation,
       daily allowances, etc.) by ESL or third-party notified body to perform on-site activities in the
       factory or other location(s), as required for product certification purposes as well as the fee costs
       associated with business travel arrangements requested to be made by ESL or third-party notified
       body (at 20% of the value of these arrangements).`,
      `ESL certificates are issued in electronic format only. For an additional fee, paper copies can be
       provided upon request.`,
      `Please note that additional services requested or costs incurred by ESL related to your product
       certification process shall be billed to you separately.`,
      `ESL reserves the right to amend the pricing due to unforeseen circumstances that affect the
       certification requirements/criteria to be applied, which may from time to time get revised.`,
      `Prices quoted are correct at the date of this quote release. You will be advised of any changes in
       price in advance of an alteration being applied, except for the third-party services, for which the
       modified prices apply as of the date of the notification by ESL to the Client.`,
      `The Client shall pay any taxes, forex gain/loss, and other charges not specified herein.`,
      `Applying or obtaining the product(s) approvals, licenses, or similar from the AHJs (authorities
       having jurisdiction) is not a subject of this quotation.`,
    ];

    /* A block is a chunk of the document that must not be split across a page break.
       `glue` keeps a heading attached to whatever follows it. */
    const blocks = [];
    const B = (html, glue) => blocks.push({ html, glue: !!glue });

    B(`<table class="pz-totals">
         <tr><td class="pz-tot-lbl">Subtotal:</td><td class="pz-fee">${fN(q.subtotal)}</td></tr>
         <tr><td class="pz-tot-lbl">Incentive:</td><td class="pz-fee">${q.incentiveAmount > 0 ? '(' + fN(q.incentiveAmount) + ')' : '—'}</td></tr>
         <tr><td class="pz-tot-lbl">TOTAL [excluding taxes]:</td><td class="pz-fee">${fN(afterIncentive)}</td></tr>
         <tr><td class="pz-tot-lbl">VAT:</td><td class="pz-fee">${q.vatEnabled ? fN(q.vatAmount) : '—'}</td></tr>
         <tr class="pz-tot-grand"><td class="pz-tot-lbl">GRAND TOTAL:</td><td class="pz-fee">${fN(q.grandTotal)}</td></tr>
       </table>`);

    if (q.notes) {
      B(`<div class="pz-lbl2" style="margin-top:14px">Note:</div>`, true);
      B(`<ol class="pz-notes-list">${
        esc(q.notes).split('\n').filter(Boolean).map(n => `<li>${n}</li>`).join('')
      }</ol>`);
    }

    B(`<div class="pz-lbl2" style="margin-top:14px">QUOTATION TERMS &amp; EXCLUSIONS:</div>`, true);
    /* Each term is its own block so the list can break anywhere and keep numbering */
    TERMS.forEach((t, i) =>
      B(`<ol class="pz-terms pz-terms-item" start="${i + 1}"><li>${t}</li></ol>`));

    B(`<div class="pz-lbl2" style="margin-top:14px">PAYMENT TERMS:</div>`, true);
    B(`<p class="pz-para">The fee shall be paid in full by bank transfer prior to the delivery of services.</p>
       <p class="pz-para">All bank charges (including intermediary bank charges) or fees and/or currency
          exchange fees in relation to the transfer of payment to our bank account are the responsibility
          and obligation of the Client and shall not be deducted from the invoice.</p>`);

    B(`<div class="pz-lbl3">Bank details:</div>
       <table class="pz-bank">
         <tr><td>Account Name</td><td>: EMIRATES SAFETY LABORATORY LLC</td></tr>
         <tr><td>Account Number</td><td>: 3708242681104</td></tr>
         <tr><td>IBAN</td><td>: AE280340003708242681104</td></tr>
         <tr><td>Bank Name</td><td>: Emirates Islamic Bank</td></tr>
         <tr><td>Swift Code</td><td>: MEBLAEAD</td></tr>
       </table>`);

    B(`<div class="pz-lbl2" style="margin-top:12px">LIST OF ATTACHMENTS:</div>
       <ol class="pz-terms"><li>ESL Terms and Conditions (ESL/TNC/Rev04/)</li></ol>`);

    B(`<div class="pz-lbl2" style="margin-top:12px">ACCEPTANCE OF QUOTATION:</div>`, true);
    B(`<p class="pz-para">By issuing a Purchase Order (PO/LPO) / Letter of Intent (LOI) in reference to the
          Quotation, you certify that you have read and agreed to the reference terms and conditions and
          that you are authorized to accept this quotation on behalf of the company stated above and
          authorize us to commence work on the services described above.</p>`);

    B(`<div class="pz-sign-row">
         <div class="pz-sign-col">
           <div class="pz-lbl3">PREPARED BY:</div>
           <p>${esc(q.preparedBy).replace(/,\s*/g, '<br>') || '—'}</p>
         </div>
         <div class="pz-sign-col">
           <div class="pz-lbl3">REVIEWED AND APPROVED BY:</div>
           <p>${esc(q.reviewedBy).replace(/,\s*/g, '<br>') || '—'}</p>
         </div>
       </div>`);

    B(`<div class="pz-engage" style="margin-top:12px">
         <p>By my signature below, I hereby engage Emirates Safety Laboratory and its assigned
            representatives to carry out the professional services described above at the rates given and
            agree to all terms and conditions herein or attached hereto directly or by reference.</p>
         <table class="pz-engage-tbl">
           <tr><td class="pz-lbl3">Our Ref.</td><td><strong>${esc(q.quoteNumber)}</strong></td></tr>
           <tr><td class="pz-lbl3">For</td><td><strong>${esc(q.accountName)}</strong></td></tr>
         </table>
         <p style="margin-top:14px">Signature:</p>
         <p class="pz-rule">Name: <span></span></p>
         <p class="pz-rule">Date: <span></span></p>
       </div>`);

    /* A plain continuation page for whatever blocks didn't fit above */
    const tailPage = html => `
      <section class="pz-page">
        ${this.pzBand()}
        ${this.pzHeader(q)}
        ${html}
        ${this.pzFooter()}
      </section>`;

    const feePages = this.layoutPages(sections, bullet, feePage, blocks, tailPage);

    /* Stamp the real page numbers once the page count is known */
    const pages = [cover, ...feePages];
    const total = pages.length;
    document.getElementById('print-zone').innerHTML = pages
      .map((html, i) => html
        .replace(/\{\{PAGE\}\}/g,  i + 1)
        .replace(/\{\{TOTAL\}\}/g, total))
      .join('');
  },

  /* Lay the whole document out by measurement: pack the fee rows onto pages, then flow
     the tail blocks (totals, terms, bank, signature) into whatever space is left —
     starting on the last fee page rather than wasting it.

     Measuring beats hardcoded heights: a section's height swings wildly with how many
     main items and ticked sub items it carries, and a wrong guess would clip rows or
     leave pages half empty. A section too tall for one page is split, and the overflow
     repeats its title as "(continued)". */
  layoutPages(sections, bullet, feePage, blocks, tailPage) {
    /* Each entry keeps its own section/product index so the "2.1" numbering stays put
       no matter which page the bullet lands on */
    const allGroups = sections.map((s, si) => ({
      si,
      products: s.products.map((p, pi) => ({ p, pi, si })),
      startsSection: true, endsSection: true,
    }));

    const host = document.createElement('div');
    host.className = 'pz-measure';
    document.body.appendChild(host);
    const measure = html => { host.innerHTML = html; return host.firstElementChild.offsetHeight; };

    /* Render every section on one page so each bullet wraps at its true cell width */
    host.innerHTML = feePage(allGroups, true, true);
    const lis  = [...host.querySelectorAll('.pz-includes > ul > li')];
    const rows = [...host.querySelectorAll('.pz-fees tbody tr')];

    /* Bullet heights, nested to match sections[si].products[pi]. A service that prints
       no bullet list (includesLabel === false) contributes no <li>, so it must consume
       none either — otherwise every later height is off by one and packing goes wrong. */
    let n = 0;
    const bulletH = sections.map(s => s.products.map(() => {
      if (s.includesLabel === false) return 0;
      const li = lis[n++];
      return li ? li.offsetHeight : 0;
    }));

    /* What a section row costs before any bullets — its title, the "price includes" line
       and the cell padding. Measured off the first row, not guessed. */
    const titleH = rows.length && bulletH.length
      ? Math.max(0, rows[0].offsetHeight - bulletH[0].reduce((a, h) => a + h, 0))
      : 0;

    /* A bullet-less service still occupies its own row (title + any highlight), which
       `titleH` alone under-counts — measure those rows directly. */
    const plainRowH = {};
    sections.forEach((s, si) => {
      if (s.includesLabel !== false) return;
      const r = rows.find(x => {
        const c = x.querySelector('.pz-num');
        return c && c.textContent.trim() === (si + 1) + '.';
      });
      if (r) plainRowH[si] = r.offsetHeight;
    });

    /* A section that ends also emits its "Na." incentive row. Reserve it on every group:
       over-reserving on a continued group costs a little whitespace, under-reserving
       pushes the page past A4. */
    const incRow = rows.find(r => {
      const c = r.querySelector('.pz-num');
      return c && /a\.\s*$/.test(c.textContent || '');
    });
    const headH = titleH + (incRow ? incRow.offsetHeight : 0);

    /* Measure each tail block at its real width, inside a real page */
    host.innerHTML = tailPage(blocks.map(b => `<div class="pz-blk">${b.html}</div>`).join(''));
    const blockH = [...host.querySelectorAll('.pz-blk')].map(el => el.offsetHeight);

    /* Packing budgets exclude the trailing form rows (emitted only when last=true) —
       those are charged later against a real measurement of the finished last page. */
    const pageH  = measure('<div style="height:297mm"></div>');
    const firstH = pageH - measure(feePage([], true, false));
    const contH  = pageH - measure(feePage([], false, false));
    const tailH  = pageH - measure(tailPage(''));

    /* Degenerate measurements (hidden tab, zero layout) — fall back to fixed pages */
    if (!(firstH > 0 && contH > 0 && tailH > 0) || n > lis.length || blockH.length !== blocks.length) {
      return [feePage(allGroups, true, true), tailPage(blocks.map(b => b.html).join(''))];
    }

    /* ── 1. pack the fee rows ── */
    const feeSlots = [];
    let page = [], used = 0, first = true;

    sections.forEach((s, si) => {
      let group = null;
      /* A bullet-less service is one indivisible row, priced at its measured height */
      const ownH = plainRowH[si];
      s.products.forEach((p, pi) => {
        const h    = ownH != null ? (pi === 0 ? ownH : 0) : bulletH[si][pi];
        const cost = (group ? 0 : (ownH != null ? 0 : headH)) + h;

        /* Full? close the page. A section that spills marks itself unfinished so the
           overflow renders as "(continued)" and its fee stays on the starting page. */
        if ((page.length || group) && used + cost > (first ? firstH : contH)) {
          if (group) group.endsSection = false;
          feeSlots.push({ groups: page, used });
          page = []; used = 0; first = false; group = null;
        }
        if (!group) {
          group = { si, products: [], startsSection: pi === 0, endsSection: true };
          page.push(group);
          if (ownH == null) used += headH;
        }
        group.products.push({ p, pi, si });
        used += h;

        /* An authored break: a fixed template pins its page breaks rather than letting
           them fall wherever the measurement lands. The section carries on overleaf. */
        if (p.breakAfter && !(si === sections.length - 1 && pi === s.products.length - 1)) {
          group.endsSection = false;
          feeSlots.push({ groups: page, used });
          page = []; used = 0; first = false; group = null;
        }
      });
    });
    if (page.length || !feeSlots.length) feeSlots.push({ groups: page, used });

    const limitOf = i => (i === 0 ? firstH : contH);

    /* From here the packing estimate is no longer good enough. `used` deliberately
       over-reserves (a head allowance per group, an incentive row that may not exist),
       which is safe while packing but would strand the form rows on a page of their own.
       So measure the finished page for real and decide from that. */
    const pageOf = i => feePage(feeSlots[i].groups, i === 0, true);

    const tailIdx = feeSlots.length - 1;
    if (measure(pageOf(tailIdx)) > pageH) {
      feeSlots.push({ groups: [], used: 0 });      /* form rows get their own page */
    }

    /* ── 2. flow the tail blocks, starting in what's left of the last fee page ── */
    let room = pageH - measure(pageOf(feeSlots.length - 1));
    document.body.removeChild(host);
    let i = 0;
    const lastFeeTail = [];
    const tailPages = [];

    /* A "glue" block (a heading) must not be stranded at the foot of a page */
    const fits = (from, space) => {
      let h = 0, j = from;
      do { h += blockH[j]; } while (blocks[j++].glue && j < blocks.length);
      return h <= space;
    };
    const take = (into) => {
      let h = 0;
      do { into.push(blocks[i].html); h += blockH[i]; } while (blocks[i++].glue && i < blocks.length);
      return h;
    };

    while (i < blocks.length && fits(i, room)) room -= take(lastFeeTail);

    while (i < blocks.length) {
      const cur = [];
      let space = tailH;
      while (i < blocks.length && fits(i, space)) space -= take(cur);
      /* A block taller than a whole page still has to go somewhere */
      if (!cur.length) take(cur);
      tailPages.push(tailPage(cur.join('')));
    }

    const feeHtml = feeSlots.map((slot, idx) =>
      feePage(slot.groups, idx === 0, idx === feeSlots.length - 1,
              idx === feeSlots.length - 1 ? lastFeeTail.join('') : ''));

    return [...feeHtml, ...tailPages];
  },

  /* ── Print chrome: shared bits of the ESL letterhead ── */
  pzLogo() {
    return `<span class="pz-mark">&#9745;</span><span class="pz-word">ESL</span>
            <span class="pz-ar">مختبر الإمارات للسلامة</span>`;
  },
  pzBand()   { return `<div class="pz-band"></div>`; },
  pzCorner() { return `<div class="pz-corner"><i class="c1"></i><i class="c2"></i><i class="c3"></i></div>`; },

  pzHeader(q) {
    return `
      <div class="pz-run-hdr">
        <div class="pz-logo-sm">${this.pzLogo()}</div>
        <div class="pz-run-ref">Quote Number: <strong>${String(q.quoteNumber || '')}</strong></div>
      </div>`;
  },

  /* Page numbers aren't known until every page exists, so they're stamped in at the end.
     Pass false for the cover, which carries no number. */
  pzFooter(numbered = true) {
    return `
      <div class="pz-foot">
        ${numbered ? `<div class="pz-foot-top">
            <span>ESL/QT/18Dec2023</span>
            <span>Page {{PAGE}} of {{TOTAL}}</span>
          </div>` : ''}
        <div class="pz-foot-main">
          T: +971 4 520 1800 &nbsp;|&nbsp; E: ask@eslglobal.com &nbsp;|&nbsp; Warsan 3, P.O. Box 231908
          &nbsp;|&nbsp; Dubai, United Arab Emirates
        </div>
        <div class="pz-foot-url">www.eslglobal.com</div>
      </div>`;
  },

  /* ══ UTILS ══ */
  attr(str) { return String(str || '').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); },
  isoDate(d) { return d.toISOString().slice(0, 10); },
  fmtDate(str) {
    if (!str) return '—';
    return new Date(str + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  },
  fmtNum(n) {
    return Number(n || 0).toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  },
};

document.addEventListener('DOMContentLoaded', () => ESLQ.init());
