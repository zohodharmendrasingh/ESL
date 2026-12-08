'use strict';

/* ═══════════════════════════════════════════════════════════════
   Users, roles and sign-in for the Quote Maker

   Sign-in is two steps: email + password, then a 6-digit code emailed to the
   user. New users are invited by an Admin and set their own password from the email
   link; "forgot password" emails a reset link.

   ─── TABLES ───
   App_Users
     username Text | email Text | full_name Text | role Text | status Text
     password_hash Text | failed_logins BigInt | locked_until BigInt | last_login BigInt

   Auth_Tokens                       one row per invite / reset link, OTP or session
     user_id BigInt | kind Text | token_hash Text | secret_hash Text
     expires_at BigInt | attempts BigInt

   Nothing secret is stored in clear: passwords are scrypt-hashed, every token and OTP
   is stored as a SHA-256 hash, and the session lives in an HttpOnly cookie.

   ─── ENVIRONMENT (catalyst-config.json → env_variables) ───
   MAIL_FROM   sender address verified in Catalyst Mail (invites, OTPs, resets)

   ─── FIRST RUN ───
   While App_Users is empty, the sign-in page shows "First-time setup": name, email and
   password create the first Admin, who is signed in straight away. The moment one user
   exists, setup is refused for good.

   ─── WITHOUT EMAIL (MAIL_FROM not set) ───
   Sign-in is password-only, and invite / reset links are handed to the Admin to pass on
   instead of being emailed. Setting MAIL_FROM switches on the emailed code and emails.
═══════════════════════════════════════════════════════════════ */

const crypto = require('crypto');

const USERS  = 'App_Users';
const TOKENS = 'Auth_Tokens';
const ROLES_T = 'App_Roles';     /* name Text | description Text | permissions Text | is_system Boolean */

/* Every permission the app knows about. Roles are any combination of these. */
const PERMISSION_LIST = [
  { key: 'quotes.read',    group: 'Quotes',      label: 'View quotes & print PDF' },
  { key: 'quotes.write',   group: 'Quotes',      label: 'Create & edit quotes' },
  { key: 'quotes.delete',  group: 'Quotes',      label: 'Delete quotes' },
  { key: 'products.read',  group: 'Products',    label: 'View Products' },
  { key: 'products.write', group: 'Products',    label: 'Add, edit, delete & import Products' },
  { key: 'items.read',     group: 'Item Master', label: 'View Item Master' },
  { key: 'items.write',    group: 'Item Master', label: 'Add, edit, delete & import items' },
  { key: 'users.manage',   group: 'Users',       label: 'Manage users & roles' },
];
const ALL_PERMISSIONS = PERMISSION_LIST.map(p => p.key);
const ADMIN_ROLE = 'Admin';      /* built-in, always has every permission, cannot be changed or deleted */

/* Seeded into App_Roles the first time it is read empty */
const DEFAULT_ROLES = [
  { name: 'Admin',   description: 'Full access, including users and roles', permissions: ALL_PERMISSIONS },
  { name: 'Manager', description: 'All quotes, Products and Item Master',
    permissions: ['quotes.read', 'quotes.write', 'quotes.delete', 'products.read', 'products.write', 'items.read', 'items.write'] },
  { name: 'Sales',   description: 'Creates and edits quotes',
    permissions: ['quotes.read', 'quotes.write', 'products.read', 'items.read'] },
  { name: 'Viewer',  description: 'Read-only',
    permissions: ['quotes.read', 'products.read', 'items.read'] },
];

const MIN  = 60 * 1000;
const TTL  = { invite: 7 * 24 * 60 * MIN, reset: 60 * MIN, otp: 10 * MIN, session: 12 * 60 * MIN };
const MAX_OTP_ATTEMPTS   = 5;
const MAX_FAILED_LOGINS  = 5;
const LOCK_MINUTES       = 15;
const COOKIE = 'qm_session';
const COOKIE_PATH = '/server/quote_maker_function';

/* ── helpers ─────────────────────────────────────────────── */

const httpError = (status, message) => Object.assign(new Error(message), { status });
const now   = () => Date.now();
const sha   = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const token = () => crypto.randomBytes(32).toString('base64url');
const otp   = () => String(crypto.randomInt(0, 1000000)).padStart(6, '0');
const q     = s => "'" + String(s).replace(/'/g, "''") + "'";      /* ZCQL string literal */
const num   = v => Number(v) || 0;

const EMAIL_RE    = /^[^\s@'"<>]+@[^\s@'"<>]+\.[^\s@'"<>]+$/;

function checkPassword(pw) {
  if (typeof pw !== 'string' || pw.length < 8 || pw.length > 128 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) {
    throw httpError(400, 'Password must be 8–128 characters and contain at least one letter and one number.');
  }
}

function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$${salt.toString('base64')}$${hash.toString('base64')}`;
}

function verifyPassword(pw, stored) {
  const [alg, n, salt, hash] = String(stored || '').split('$');
  if (alg !== 'scrypt' || !salt || !hash) return false;
  const expected = Buffer.from(hash, 'base64');
  const actual = crypto.scryptSync(String(pw), Buffer.from(salt, 'base64'), expected.length, { N: Number(n), r: 8, p: 1 });
  return crypto.timingSafeEqual(actual, expected);
}

/* What the client is allowed to see about a user. `roles` = loadRoles() result. */
const publicUser = (u, roles) => ({
  id:          String(u.ROWID),
  email:       u.email || '',
  name:        u.full_name || '',
  role:        u.role || '',
  status:      u.status || 'invited',
  lastLogin:   num(u.last_login) || null,
  permissions: roles ? permissionsOf(roles, u.role) : [],
});

/* ── roles ───────────────────────────────────────────────── */

function parsePermissions(raw) {
  try { const a = JSON.parse(raw || '[]'); return Array.isArray(a) ? a.filter(p => ALL_PERMISSIONS.includes(p)) : []; }
  catch (e) { return []; }
}

const roleRow = r => ({
  id:          String(r.ROWID),
  name:        r.name || '',
  description: r.description || '',
  isSystem:    r.name === ADMIN_ROLE,
  /* Admin always has everything, whatever is stored */
  permissions: r.name === ADMIN_ROLE ? ALL_PERMISSIONS.slice() : parsePermissions(r.permissions),
});

/* All roles (seeding the defaults the first time). Cached on `app` for one request. */
async function loadRoles(app) {
  if (app.__roles) return app.__roles;
  let rows = await app.zcql().executeZCQLQuery(`SELECT * FROM ${ROLES_T} ORDER BY CREATEDTIME LIMIT 1, 300`);
  if (!rows.length) {
    await app.datastore().table(ROLES_T).insertRows(DEFAULT_ROLES.map(r => ({
      name: r.name, description: r.description, permissions: JSON.stringify(r.permissions), is_system: r.name === ADMIN_ROLE,
    })));
    rows = await app.zcql().executeZCQLQuery(`SELECT * FROM ${ROLES_T} ORDER BY CREATEDTIME LIMIT 1, 300`);
  }
  app.__roles = rows.map(r => roleRow(r[ROLES_T]));
  return app.__roles;
}

const permissionsOf = (roles, name) => {
  const r = roles.find(x => x.name === name);
  return r ? r.permissions : [];
};

function cleanRoleInput(b, existing) {
  const out = {};
  if (b.name != null) {
    const name = String(b.name).trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9 &._-]{0,48}$/.test(name)) throw httpError(400, 'Role name: 1–50 letters, numbers, spaces, & . _ -');
    out.name = name;
  }
  if (b.description != null) out.description = String(b.description).trim().slice(0, 255);
  if (b.permissions != null) {
    if (!Array.isArray(b.permissions)) throw httpError(400, 'Permissions must be a list.');
    out.permissions = JSON.stringify(ALL_PERMISSIONS.filter(p => b.permissions.includes(p)));
  }
  if (existing && existing.isSystem && (out.name && out.name !== existing.name || out.permissions)) {
    throw httpError(400, 'The Admin role always has every permission and cannot be renamed.');
  }
  return out;
}

const maskEmail = e => String(e).replace(/^(.)(.*)(@.*)$/, (m, a, b, c) => a + '*'.repeat(Math.min(b.length, 6)) + c);

/* ── data access ─────────────────────────────────────────── */

async function one(app, sql) {
  const rows = await app.zcql().executeZCQLQuery(sql);
  return rows.length ? rows[0][Object.keys(rows[0])[0]] : null;
}

const userById    = (app, id) => one(app, `SELECT * FROM ${USERS} WHERE ROWID = ${Number(id)}`);
/* Users sign in with their email — it is the only login identifier */
const userByLogin = (app, login) => {
  const l = String(login || '').trim().toLowerCase();
  return EMAIL_RE.test(l) ? one(app, `SELECT * FROM ${USERS} WHERE email = ${q(l)}`) : Promise.resolve(null);
};

async function allUsers(app) {
  const rows = await app.zcql().executeZCQLQuery(`SELECT * FROM ${USERS} ORDER BY CREATEDTIME LIMIT 1, 300`);
  return rows.map(r => r[USERS]);
}

async function issueToken(app, userId, kind, secret) {
  const raw = token();
  await app.datastore().table(TOKENS).insertRow({
    user_id: Number(userId), kind, token_hash: sha(raw),
    secret_hash: secret ? sha(secret) : '', expires_at: now() + TTL[kind], attempts: 0,
  });
  return raw;
}

async function findToken(app, raw, kind) {
  if (!raw || typeof raw !== 'string' || raw.length > 200) return null;
  const t = await one(app, `SELECT * FROM ${TOKENS} WHERE token_hash = ${q(sha(raw))}`);
  if (!t || t.kind !== kind) return null;
  if (num(t.expires_at) < now()) { await deleteToken(app, t.ROWID); return null; }
  return t;
}

const deleteToken = (app, rowId) => app.datastore().table(TOKENS).deleteRow(String(rowId));

async function deleteUserTokens(app, userId, kinds) {
  const rows = await app.zcql().executeZCQLQuery(`SELECT ROWID, kind FROM ${TOKENS} WHERE user_id = ${Number(userId)}`);
  const ids = rows.map(r => r[TOKENS]).filter(t => !kinds || kinds.includes(t.kind)).map(t => t.ROWID);
  for (let i = 0; i < ids.length; i += 100) await app.datastore().table(TOKENS).deleteRows(ids.slice(i, i + 100));
}

/* ── email ───────────────────────────────────────────────── */

function appUrl(req) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  return `https://${host}/app/index.html`;
}

const mailEnabled = () => !!process.env.MAIL_FROM;

async function sendMail(app, to, subject, html) {
  const from = process.env.MAIL_FROM;
  if (!from) throw httpError(500, 'Email is not configured (MAIL_FROM is not set).');
  await app.email().sendMail({ from_email: from, to_email: [to], subject, content: html, html_mode: true });
}

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const mailBody = (title, lines, button) => `
  <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#1f2937">
    <h2 style="color:#0d3b6e">${esc(title)}</h2>
    ${lines.map(l => `<p>${l}</p>`).join('')}
    ${button ? `<p style="margin:24px 0"><a href="${esc(button.href)}"
        style="background:#f26b21;color:#fff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:bold">
        ${esc(button.label)}</a></p>
      <p style="font-size:12px;color:#6b7280">Or open this link: ${esc(button.href)}</p>` : ''}
    <p style="font-size:12px;color:#6b7280">If you did not expect this email, you can ignore it.</p>
  </div>`;

/* Creates a fresh invite link. Emails it when mail is configured; otherwise returns it so
   the Admin can pass it on. Returns { link, emailed }. */
async function sendInvite(app, req, user) {
  await deleteUserTokens(app, user.ROWID, ['invite']);
  const raw  = await issueToken(app, user.ROWID, 'invite');
  const link = `${appUrl(req)}#invite=${raw}`;
  if (!mailEnabled()) return { link, emailed: false };
  await sendMail(app, user.email, 'You have been invited to the Quote Maker', mailBody(
    `Welcome, ${user.full_name || user.email}`,
    [`You have been given access to the Quote Maker as <b>${esc(user.role)}</b>.`,
     `You sign in with this email address. Click below to set your password. The link is valid for 7 days.`],
    { label: 'Set my password', href: link }));
  return { link: null, emailed: true };
}

/* A reset link the Admin hands over (used when email is not configured, or on request) */
async function resetLink(app, req, user) {
  await deleteUserTokens(app, user.ROWID, ['reset']);
  const raw = await issueToken(app, user.ROWID, 'reset');
  return `${appUrl(req)}#reset=${raw}`;
}

/* Start a session: cookie + last sign-in time */
async function startSession(app, res, u) {
  const raw = await issueToken(app, u.ROWID, 'session');
  await app.datastore().table(USERS).updateRow({ ROWID: u.ROWID, last_login: now() });
  setSessionCookie(res, raw, TTL.session);
}

/* ── sessions ────────────────────────────────────────────── */

function readCookie(req, name) {
  const m = String(req.headers.cookie || '').split(/;\s*/).find(c => c.startsWith(name + '='));
  return m ? decodeURIComponent(m.slice(name.length + 1)) : '';
}

function setSessionCookie(res, raw, maxAgeMs) {
  res.setHeader('Set-Cookie',
    `${COOKIE}=${raw ? encodeURIComponent(raw) : ''}; Path=${COOKIE_PATH}; HttpOnly; Secure; SameSite=Strict; ` +
    `Max-Age=${Math.floor(maxAgeMs / 1000)}`);
}

/* Returns the signed-in, active user for this request, or null */
async function currentUser(app, req) {
  const t = await findToken(app, readCookie(req, COOKIE), 'session');
  if (!t) return null;
  const u = await userById(app, t.user_id);
  return u && u.status === 'active' ? u : null;
}

/* ── routes ──────────────────────────────────────────────── */

/* Throws 401 / 403 unless the request's user has `permission`. Returns the user. */
async function requirePermission(app, req, permission) {
  const u = await currentUser(app, req);
  if (!u) throw httpError(401, 'Please sign in.');
  /* `permission` may be a list: any one of them is enough */
  const needed = permission ? [].concat(permission) : [];
  const mine = permissionsOf(await loadRoles(app), u.role);
  if (needed.length && !needed.some(p => mine.includes(p))) {
    throw httpError(403, 'You do not have permission to do this.');
  }
  return u;
}

/* Handles /api/auth/* and /api/users*. Returns false when the path is not one of them. */
async function handleAuth(app, req, res, path, method, { json, readBody }) {
  const body = async () => { try { return JSON.parse((await readBody(req)) || '{}'); } catch (e) { throw httpError(400, 'Invalid request.'); } };

  /* ── first run: is there anyone yet? ── */
  if (path === '/api/auth/status' && method === 'GET') {
    const any = await app.zcql().executeZCQLQuery(`SELECT ROWID FROM ${USERS} LIMIT 1, 1`);
    json(res, 200, { success: true, needsSetup: any.length === 0 });
    return true;
  }

  /* ── first run: create the first Admin and sign them in (refused once any user exists) ── */
  if (path === '/api/auth/bootstrap' && method === 'POST') {
    const b = await body();
    const any = await app.zcql().executeZCQLQuery(`SELECT ROWID FROM ${USERS} LIMIT 1, 1`);
    if (any.length) throw httpError(403, 'Setup has already been completed.');
    checkPassword(b.password);
    const created = await createUser(app, { ...b, role: 'Admin' });
    const user = await app.datastore().table(USERS).updateRow({
      ROWID: created.ROWID, password_hash: hashPassword(b.password), status: 'active',
    });
    await startSession(app, res, Object.assign(created, user));
    json(res, 201, { success: true, user: publicUser(Object.assign(created, user), await loadRoles(app)) });
    return true;
  }

  /* ── step 1: email + password → emails a 6-digit code ── */
  if (path === '/api/auth/login' && method === 'POST') {
    const b = await body();
    const fail = () => httpError(401, 'Invalid email or password.');
    const u = await userByLogin(app, b.login);
    if (!u || u.status !== 'active' || !u.password_hash) { if (!u) verifyPassword('x', 'scrypt$16384$AAAA$AAAA'); throw fail(); }
    if (num(u.locked_until) > now()) {
      throw httpError(423, `Too many failed attempts. Try again in ${Math.ceil((num(u.locked_until) - now()) / MIN)} minute(s).`);
    }
    if (!verifyPassword(b.password, u.password_hash)) {
      const failed = num(u.failed_logins) + 1;
      await app.datastore().table(USERS).updateRow({
        ROWID: u.ROWID, failed_logins: failed >= MAX_FAILED_LOGINS ? 0 : failed,
        locked_until: failed >= MAX_FAILED_LOGINS ? now() + LOCK_MINUTES * MIN : 0,
      });
      throw fail();
    }
    await app.datastore().table(USERS).updateRow({ ROWID: u.ROWID, failed_logins: 0, locked_until: 0 });

    /* No email configured → no code to send: the password alone signs in */
    if (!mailEnabled()) {
      await startSession(app, res, u);
      json(res, 200, { success: true, user: publicUser(u, await loadRoles(app)) });
      return true;
    }

    await deleteUserTokens(app, u.ROWID, ['otp']);
    const code = otp();
    const pending = await issueToken(app, u.ROWID, 'otp', code);
    await sendMail(app, u.email, `Your Quote Maker sign-in code: ${code}`, mailBody(
      'Your sign-in code',
      [`Use this code to finish signing in. It expires in 10 minutes.`,
       `<span style="font-size:28px;letter-spacing:6px;font-weight:bold">${code}</span>`]));
    json(res, 200, { success: true, pending, sentTo: maskEmail(u.email) });
    return true;
  }

  /* ── step 2: the emailed code → session cookie ── */
  if (path === '/api/auth/verify-otp' && method === 'POST') {
    const b = await body();
    const t = await findToken(app, b.pending, 'otp');
    if (!t) throw httpError(401, 'This code has expired. Please sign in again.');
    if (!t.secret_hash || sha(String(b.code || '').trim()) !== t.secret_hash) {
      const attempts = num(t.attempts) + 1;
      if (attempts >= MAX_OTP_ATTEMPTS) {
        await deleteToken(app, t.ROWID);
        throw httpError(401, 'Too many wrong codes. Please sign in again.');
      }
      await app.datastore().table(TOKENS).updateRow({ ROWID: t.ROWID, attempts });
      throw httpError(401, `Wrong code. ${MAX_OTP_ATTEMPTS - attempts} attempt(s) left.`);
    }
    await deleteToken(app, t.ROWID);
    const u = await userById(app, t.user_id);
    if (!u || u.status !== 'active') throw httpError(401, 'This account is not active.');
    await startSession(app, res, u);
    json(res, 200, { success: true, user: publicUser(u, await loadRoles(app)) });
    return true;
  }

  if (path === '/api/auth/me' && method === 'GET') {
    const u = await currentUser(app, req);
    if (!u) throw httpError(401, 'Please sign in.');
    json(res, 200, { success: true, user: publicUser(u, await loadRoles(app)) });
    return true;
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    const t = await findToken(app, readCookie(req, COOKIE), 'session');
    if (t) await deleteToken(app, t.ROWID);
    setSessionCookie(res, '', 0);
    json(res, 200, { success: true });
    return true;
  }

  /* ── forgot password: always answers the same, so it can't reveal who has an account ── */
  if (path === '/api/auth/forgot' && method === 'POST') {
    const b = await body();
    if (!mailEnabled()) {
      json(res, 200, { success: true, message: 'Please ask your administrator for a password reset link.' });
      return true;
    }
    const u = EMAIL_RE.test(String(b.email || '').trim()) ? await userByLogin(app, String(b.email).trim()) : null;
    if (u && (u.status === 'active' || u.status === 'invited')) {
      await deleteUserTokens(app, u.ROWID, ['reset']);
      const raw = await issueToken(app, u.ROWID, 'reset');
      await sendMail(app, u.email, 'Reset your Quote Maker password', mailBody(
        'Reset your password',
        [`We received a request to reset the password for <b>${esc(u.email)}</b>. The link is valid for 1 hour.`],
        { label: 'Reset my password', href: `${appUrl(req)}#reset=${raw}` }));
    }
    json(res, 200, { success: true, message: 'If that email belongs to an account, a reset link has been sent.' });
    return true;
  }

  /* ── what is this invite / reset link for? (shown on the set-password screen) ── */
  if (path === '/api/auth/link' && method === 'POST') {
    const b = await body();
    const t = (await findToken(app, b.token, 'invite')) || (await findToken(app, b.token, 'reset'));
    if (!t) throw httpError(400, 'This link is invalid or has expired.');
    const u = await userById(app, t.user_id);
    if (!u || u.status === 'disabled') throw httpError(400, 'This link is invalid or has expired.');
    json(res, 200, { success: true, kind: t.kind, email: u.email, name: u.full_name });
    return true;
  }

  /* ── set a password from an invite or reset link ── */
  if (path === '/api/auth/set-password' && method === 'POST') {
    const b = await body();
    const t = (await findToken(app, b.token, 'invite')) || (await findToken(app, b.token, 'reset'));
    if (!t) throw httpError(400, 'This link is invalid or has expired.');
    checkPassword(b.password);
    const u = await userById(app, t.user_id);
    if (!u || u.status === 'disabled') throw httpError(400, 'This link is invalid or has expired.');
    await app.datastore().table(USERS).updateRow({
      ROWID: u.ROWID, password_hash: hashPassword(b.password), status: 'active', failed_logins: 0, locked_until: 0,
    });
    /* a new password ends every other session and link */
    await deleteUserTokens(app, u.ROWID);
    json(res, 200, { success: true, email: u.email });
    return true;
  }

  /* ── roles & permissions (users.manage) ── */
  const rm = path.match(/^\/api\/roles(?:\/(\d+))?$/);
  if (rm) {
    await requirePermission(app, req, 'users.manage');
    const roles = await loadRoles(app);
    const users = await allUsers(app);
    const withCounts = () => roles.map(r => Object.assign({}, r, { userCount: users.filter(u => u.role === r.name).length }));
    const table = app.datastore().table(ROLES_T);
    const fresh = async () => { app.__roles = null; return loadRoles(app); };

    if (!rm[1] && method === 'GET') {
      json(res, 200, { success: true, roles: withCounts(), permissions: PERMISSION_LIST });
      return true;
    }
    if (!rm[1] && method === 'POST') {
      const input = cleanRoleInput(await body());
      if (!input.name) throw httpError(400, 'Please enter a role name.');
      if (roles.some(r => r.name.toLowerCase() === input.name.toLowerCase())) throw httpError(409, 'A role with that name already exists.');
      const row = await table.insertRow(Object.assign({ description: '', permissions: '[]', is_system: false }, input));
      await fresh();
      json(res, 201, { success: true, role: roleRow(row) });
      return true;
    }
    const role = roles.find(r => r.id === rm[1]);
    if (!role) throw httpError(404, 'Role not found.');

    if (method === 'PUT') {
      const input = cleanRoleInput(await body(), role);
      if (input.name && input.name !== role.name &&
          roles.some(r => r.id !== role.id && r.name.toLowerCase() === input.name.toLowerCase())) {
        throw httpError(409, 'A role with that name already exists.');
      }
      await table.updateRow(Object.assign({ ROWID: role.id }, input));
      /* a rename carries every user on the role with it */
      if (input.name && input.name !== role.name) {
        const moved = users.filter(u => u.role === role.name).map(u => ({ ROWID: u.ROWID, role: input.name }));
        for (let i = 0; i < moved.length; i += 100) await app.datastore().table(USERS).updateRows(moved.slice(i, i + 100));
      }
      const updated = (await fresh()).find(r => r.id === role.id);
      json(res, 200, { success: true, role: updated });
      return true;
    }
    if (method === 'DELETE') {
      if (role.isSystem) throw httpError(400, 'The Admin role cannot be deleted.');
      const n = users.filter(u => u.role === role.name).length;
      if (n) throw httpError(400, `${n} user(s) still have the ${role.name} role. Move them to another role first.`);
      await table.deleteRow(role.id);
      json(res, 200, { success: true, id: role.id });
      return true;
    }
    throw httpError(404, 'Endpoint not found');
  }

  /* ── user management (Admin) ── */
  const m = path.match(/^\/api\/users(?:\/(\d+)(\/resend-invite|\/reset-link)?)?$/);
  if (!m) return false;
  const me = await requirePermission(app, req, 'users.manage');
  const id = m[1];

  if (!id && method === 'GET') {
    const roles = await loadRoles(app);
    json(res, 200, { success: true, users: (await allUsers(app)).map(u => publicUser(u, roles)), roles: roles.map(r => r.name) });
    return true;
  }

  if (!id && method === 'POST') {
    const user = await createUser(app, await body());
    try {
      const inv = await sendInvite(app, req, user);
      json(res, 201, { success: true, user: publicUser(user, await loadRoles(app)), inviteLink: inv.link });
    } catch (e) {
      json(res, 201, { success: true, user: publicUser(user, await loadRoles(app)),
        warning: `User created, but the invitation email could not be sent (${e.message}). Use "Resend invite".` });
    }
    return true;
  }

  const target = id ? await userById(app, id) : null;
  if (!target) throw httpError(404, 'User not found.');
  const isSelf = String(target.ROWID) === String(me.ROWID);

  if (m[2] === '/resend-invite' && method === 'POST') {
    if (target.status !== 'invited') throw httpError(400, 'This user has already set a password.');
    const inv = await sendInvite(app, req, target);
    json(res, 200, { success: true, inviteLink: inv.link });
    return true;
  }

  /* Admin-issued reset link (valid 1 hour) — hand it to the user */
  if (m[2] === '/reset-link' && method === 'POST') {
    if (target.status !== 'active') throw httpError(400, 'Only active users can reset their password.');
    json(res, 200, { success: true, resetLink: await resetLink(app, req, target) });
    return true;
  }

  if (method === 'PUT') {
    const b = await body();
    const update = { ROWID: target.ROWID };
    if (b.name != null) update.full_name = String(b.name).trim().slice(0, 255);
    if (b.role != null) {
      if (!(await loadRoles(app)).some(r => r.name === b.role)) throw httpError(400, 'Unknown role.');
      update.role = b.role;
    }
    if (b.status != null) {
      if (!['active', 'disabled'].includes(b.status)) throw httpError(400, 'Unknown status.');
      if (b.status === 'active' && !target.password_hash) throw httpError(400, 'This user has not set a password yet.');
      update.status = b.status;
    }
    if (isSelf && (update.role && update.role !== 'Admin' || update.status === 'disabled')) {
      throw httpError(400, 'You cannot remove your own Admin access.');
    }
    await ensureAnotherAdmin(app, target, update);
    const saved = await app.datastore().table(USERS).updateRow(update);
    if (update.status === 'disabled') await deleteUserTokens(app, target.ROWID);   /* signs them out */
    json(res, 200, { success: true, user: publicUser(Object.assign({}, target, saved), await loadRoles(app)) });
    return true;
  }

  if (method === 'DELETE') {
    if (isSelf) throw httpError(400, 'You cannot delete your own account.');
    await ensureAnotherAdmin(app, target, { status: 'deleted' });
    await deleteUserTokens(app, target.ROWID);
    await app.datastore().table(USERS).deleteRow(String(target.ROWID));
    json(res, 200, { success: true, id: String(target.ROWID) });
    return true;
  }

  throw httpError(404, 'Endpoint not found');
}

/* Email is the login. The username column simply mirrors it, so there is one identifier. */
async function createUser(app, b) {
  const email = String(b.email || '').trim().toLowerCase();
  const name  = String(b.name || '').trim();
  const role  = b.role;
  if (!EMAIL_RE.test(email) || email.length > 255) throw httpError(400, 'Please enter a valid email address.');
  if (!name) throw httpError(400, 'Please enter the full name.');
  if (!(await loadRoles(app)).some(r => r.name === role)) throw httpError(400, 'Unknown role.');
  if (await userByLogin(app, email)) throw httpError(409, 'A user with that email already exists.');
  return app.datastore().table(USERS).insertRow({
    username: email, email, full_name: name.slice(0, 255), role, status: 'invited',
    password_hash: '', failed_logins: 0, locked_until: 0, last_login: 0,
  });
}

/* Never leave the app without an active Admin */
async function ensureAnotherAdmin(app, target, update) {
  const losesAdmin = target.role === 'Admin' && target.status === 'active' &&
    ((update.role && update.role !== 'Admin') || update.status === 'disabled' || update.status === 'deleted');
  if (!losesAdmin) return;
  const admins = (await allUsers(app)).filter(u => u.role === 'Admin' && u.status === 'active');
  if (admins.length <= 1) throw httpError(400, 'There must always be at least one active Admin.');
}

module.exports = { handleAuth, requirePermission, PERMISSION_LIST, DEFAULT_ROLES, hashPassword, verifyPassword };
