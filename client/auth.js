/* ═══════════════════════════════════════════════════════════════
   Sign-in, roles and user management  |  Quote Maker
   Loaded after main.js. The server enforces every permission; hiding buttons here only
   keeps the screen tidy for what the user's role allows.
═══════════════════════════════════════════════════════════════ */

const AUTH_API  = '/server/quote_maker_function/api/auth';
const USERS_API = '/server/quote_maker_function/api/users';

const Auth = {
  user:    null,
  pending: null,     /* sign-in in progress, waiting for the emailed code */
  linkToken: null,   /* invite / reset token from the URL */

  can(permission) { return !!(this.user && (this.user.permissions || []).includes(permission)); },

  async post(path, body) {
    return Store._call(AUTH_API + path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}),
    });
  },

  /* Returns true when a signed-in user can use the app; otherwise shows the right screen */
  async start() {
    const m = /^#(invite|reset)=([A-Za-z0-9_-]+)$/.exec(location.hash);
    if (m) {
      this.linkToken = m[2];
      history.replaceState(null, '', location.pathname);   /* keep the token out of history */
      await this.showSetPassword();
      return false;
    }
    try {
      const d = await Store._call(AUTH_API + '/me');
      this.user = d.user;
      this.showApp();
      return true;
    } catch (e) {
      if (e.status && e.status !== 401) { this.showScreen('login', 'The server could not be reached. Please try again.'); return false; }
      let needsSetup = false;
      try { needsSetup = (await Store._call(AUTH_API + '/status')).needsSetup; } catch (_) { /* fall back to login */ }
      this.showScreen(needsSetup ? 'setup' : 'login');
      return false;
    }
  },

  /* ── screens ── */
  showScreen(name, message, isError = true) {
    document.getElementById('screen-ui').style.display = 'none';
    document.getElementById('auth-screen').style.display = 'flex';
    document.querySelectorAll('.auth-panel').forEach(p => { p.style.display = p.dataset.panel === name ? '' : 'none'; });
    this.message(message, isError);
    const first = document.querySelector(`.auth-panel[data-panel="${name}"] input`);
    if (first) setTimeout(() => first.focus(), 50);
  },

  message(text, isError = true) {
    const el = document.getElementById('auth-msg');
    el.textContent = text || '';
    el.className = 'auth-msg' + (text ? (isError ? ' error' : ' ok') : '');
  },

  showApp() {
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('screen-ui').style.display = '';
    const u = this.user;
    const display  = u.name || u.email;
    const initials = display.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
    const chip = document.getElementById('user-chip');
    chip.title = `${display} · ${u.email} · ${u.role}`;
    chip.innerHTML =
      `<span class="user-avatar">${ESLQ.escHtml(initials)}</span>
       <span class="user-name"><strong>${ESLQ.escHtml(display)}</strong>
         <span class="role-badge">${ESLQ.escHtml(u.role)}</span></span>`;
  },

  signedOut(message) {
    this.user = null;
    this.showScreen('login', message || 'Your session has ended. Please sign in again.');
  },

  busy(form, on) {
    form.querySelectorAll('button, input').forEach(el => { el.disabled = !!on; });
    document.body.style.cursor = on ? 'progress' : '';
  },

  async run(form, fn) {
    this.busy(form, true);
    try { await fn(); }
    catch (e) { this.message(e.message || 'Something went wrong.'); }
    finally { this.busy(form, false); }
  },

  /* ── step 1: email + password ── */
  async login(form) {
    await this.run(form, async () => {
      const d = await this.post('/login', { login: form.login.value.trim(), password: form.password.value });
      form.password.value = '';
      /* Email not configured on the server → the password alone signs in */
      if (d.user) { this.user = d.user; await ESLQ.init(); return; }
      this.pending = d.pending;
      document.getElementById('otp-to').textContent = d.sentTo;
      this.showScreen('otp', `A 6-digit code has been sent to ${d.sentTo}.`, false);
    });
  },

  /* ── step 2: emailed code ── */
  async verifyOtp(form) {
    await this.run(form, async () => {
      try {
        const d = await this.post('/verify-otp', { pending: this.pending, code: form.code.value.trim() });
        this.user = d.user;
        this.pending = null;
        form.code.value = '';
        await ESLQ.init();
      } catch (e) {
        if (/sign in again/i.test(e.message)) { this.pending = null; this.showScreen('login', e.message); return; }
        throw e;
      }
    });
  },

  async forgot(form) {
    await this.run(form, async () => {
      const d = await this.post('/forgot', { email: form.email.value.trim() });
      form.email.value = '';
      this.showScreen('login', d.message, false);
    });
  },

  async showSetPassword() {
    try {
      const d = await this.post('/link', { token: this.linkToken });
      document.getElementById('setpw-title').textContent = d.kind === 'invite' ? 'Set up your account' : 'Choose a new password';
      document.getElementById('setpw-user').textContent = `${d.name || ''} (${d.email})`;
      this.showScreen('setpw');
    } catch (e) {
      this.linkToken = null;
      this.showScreen('login', e.message);
    }
  },

  async setPassword(form) {
    if (form.password.value !== form.confirm.value) { this.message('The two passwords do not match.'); return; }
    await this.run(form, async () => {
      const d = await this.post('/set-password', { token: this.linkToken, password: form.password.value });
      this.linkToken = null;
      form.reset();
      this.showScreen('login', `Password saved. Sign in with ${d.email}.`, false);
      document.querySelector('.auth-panel[data-panel="login"] input[name="login"]').value = d.email;
    });
  },

  /* First run: create the first Admin with a password and go straight in */
  async setup(form) {
    if (form.password.value !== form.confirm.value) { this.message('The two passwords do not match.'); return; }
    await this.run(form, async () => {
      const d = await this.post('/bootstrap', {
        name: form.name.value.trim(), email: form.email.value.trim(), password: form.password.value,
      });
      form.reset();
      this.user = d.user;
      await ESLQ.init();
    });
  },

  async logout() {
    try { await this.post('/logout'); } catch (e) { /* signed out either way */ }
    this.user = null;
    location.hash = '';
    this.showScreen('login', 'You have signed out.', false);
  },
};

/* A permission refused by the server (403) always explains itself */
window.addEventListener('unhandledrejection', e => {
  const err = e.reason;
  if (err && err.status === 403) { e.preventDefault(); alert(err.message); }
  if (err && err.status === 401) { e.preventDefault(); }
});

/* ══ Role-aware screen + Users page — added onto the main app object ══ */
Object.assign(ESLQ, {

  /* Hide whatever the signed-in role can't use. Elements opt in with data-perm="…". */
  applyPermissions(root) {
    (root || document).querySelectorAll('[data-perm]').forEach(el => {
      el.style.display = Auth.can(el.dataset.perm) ? '' : 'none';
    });
  },

  /* ── Users page (Admin): two tabs, Users and Roles & Permissions ── */
  usersTab(tab) {
    state.usersTab = tab;
    this.renderUsers();
  },

  async renderUsers() {
    const tab = state.usersTab || 'users';
    document.querySelectorAll('#view-users .tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    const add = document.getElementById('users-add-btn');
    add.innerHTML = tab === 'roles' ? '<i class="fas fa-plus"></i> Add Role' : '<i class="fas fa-user-plus"></i> Invite User';
    add.onclick = () => (tab === 'roles' ? this.editRole(null) : this.inviteUser());
    if (tab === 'roles') return this.renderRoles();

    const wrap = document.getElementById('users-list');
    wrap.innerHTML = '<div class="empty-state"><i class="fas fa-spinner fa-spin"></i><p>Loading users…</p></div>';
    let d;
    try { d = await Store._call(USERS_API); }
    catch (e) { wrap.innerHTML = `<div class="empty-state"><p>${this.escHtml(e.message)}</p></div>`; return; }
    if ((state.usersTab || 'users') !== 'users') return;   /* the user switched tabs while this loaded */
    state.users = d.users;
    state.roles = d.roles;
    const h = s => this.escHtml(s);
    const fmt = ms => ms ? new Date(ms).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
    const me = Auth.user && Auth.user.id;

    document.getElementById('users-sub').textContent =
      `${d.users.length} user${d.users.length === 1 ? '' : 's'} · roles: ${d.roles.join(', ')} — ` +
      `change what each role can do under Roles & Permissions`;
    wrap.innerHTML = `
      <div class="card" style="padding:0">
        <table class="prod-tbl">
          <thead><tr>
            <th>Name</th><th>Email</th><th style="width:150px">Role</th>
            <th style="width:110px">Status</th><th style="width:170px">Last sign-in</th><th style="width:150px"></th>
          </tr></thead>
          <tbody>${d.users.map((u, i) => `
            <tr>
              <td><strong>${h(u.name)}</strong>${u.id === me ? ' <span class="optional">(you)</span>' : ''}</td>
              <td style="font-size:12px">${h(u.email)}</td>
              <td>
                <select class="role-select" ${u.id === me ? 'disabled title="You cannot change your own role"' : ''}
                  onchange="ESLQ.updateUser(${i}, { role: this.value })">
                  ${d.roles.map(r => `<option value="${h(r)}" ${r === u.role ? 'selected' : ''}>${h(r)}</option>`).join('')}
                </select>
              </td>
              <td><span class="status-badge status-${h(u.status)}">${h(u.status)}</span></td>
              <td style="font-size:12px;color:var(--muted)">${fmt(u.lastLogin)}</td>
              <td style="white-space:nowrap;text-align:right">
                ${u.status === 'invited' ? `<button class="btn-sm info" title="New invite link" onclick="ESLQ.resendInvite(${i})"><i class="fas fa-paper-plane"></i></button>` : ''}
                ${u.status === 'active' ? `<button class="btn-sm" title="Password reset link" onclick="ESLQ.resetLink(${i})"><i class="fas fa-key"></i></button>` : ''}
                ${u.id !== me && u.status === 'active'   ? `<button class="btn-sm" title="Disable (signs them out)" onclick="ESLQ.updateUser(${i}, { status: 'disabled' })"><i class="fas fa-user-slash"></i></button>` : ''}
                ${u.id !== me && u.status === 'disabled' ? `<button class="btn-sm info" title="Enable" onclick="ESLQ.updateUser(${i}, { status: 'active' })"><i class="fas fa-user-check"></i></button>` : ''}
                ${u.id !== me ? `<button class="btn-sm danger" title="Delete" onclick="ESLQ.deleteUser(${i})"><i class="fas fa-trash"></i></button>` : ''}
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  },

  async updateUser(i, change) {
    const u = state.users[i];
    if (!u) return;
    if (change.status === 'disabled' && !confirm(`Disable ${u.name}? They will be signed out and cannot sign in until enabled again.`)) {
      return this.renderUsers();
    }
    try {
      await Store._call(USERS_API + '/' + u.id, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(change),
      });
    } catch (e) { alert(e.message); }
    this.renderUsers();
  },

  async resendInvite(i) {
    const u = state.users[i];
    try {
      const d = await Store._call(USERS_API + '/' + u.id + '/resend-invite', { method: 'POST' });
      if (d.inviteLink) this.showLink(`Invite link for ${u.name}`, d.inviteLink,
        `Send this link to ${u.name}. It lets them set their password and is valid for 7 days. Any earlier invite link stops working.`);
      else alert(`Invitation sent again to ${u.email}.`);
    } catch (e) { alert(e.message); }
  },

  async resetLink(i) {
    const u = state.users[i];
    try {
      const d = await Store._call(USERS_API + '/' + u.id + '/reset-link', { method: 'POST' });
      this.showLink(`Password reset link for ${u.name}`, d.resetLink,
        `Send this link to ${u.name}. It lets them choose a new password and is valid for 1 hour. Their current password keeps working until they use it.`);
    } catch (e) { alert(e.message); }
  },

  /* Show a one-time link for the Admin to pass on (used while email is not configured) */
  showLink(title, link, note) {
    document.getElementById('catalog-modal-title').textContent = title;
    document.getElementById('catalog-modal-body').innerHTML = `
      <p class="auth-hint" style="margin-bottom:10px">${this.escHtml(note)}</p>
      <div style="display:flex;gap:8px">
        <input id="link-box" class="modal-search-input" readonly value="${this.escHtml(link)}" onclick="this.select()">
        <button class="btn-primary" onclick="ESLQ.copyLink()"><i class="fas fa-copy"></i> Copy</button>
      </div>
      <p id="link-copied" class="auth-hint" style="margin-top:8px"></p>
      <p class="auth-hint" style="margin-top:10px"><i class="fas fa-shield-halved"></i>
        Treat this link like a password: send it only to this person.</p>`;
    const save = document.getElementById('catalog-modal-save');
    save.innerHTML = '<i class="fas fa-check"></i> Done';
    save.onclick = () => this.closeCatalogModal();
    document.getElementById('catalog-modal').style.display = 'flex';
  },

  async copyLink() {
    const box = document.getElementById('link-box');
    try { await navigator.clipboard.writeText(box.value); }
    catch (e) { box.select(); document.execCommand('copy'); }
    document.getElementById('link-copied').textContent = 'Copied to clipboard.';
  },

  async deleteUser(i) {
    const u = state.users[i];
    if (!u || !confirm(`Delete the user ${u.name} (${u.email})? This cannot be undone.`)) return;
    try { await Store._call(USERS_API + '/' + u.id, { method: 'DELETE' }); }
    catch (e) { alert(e.message); }
    this.renderUsers();
  },

  inviteUser() {
    const roles = state.roles || ['Admin', 'Manager', 'Sales', 'Viewer'];
    document.getElementById('catalog-modal-title').textContent = 'Invite User';
    document.getElementById('catalog-modal-body').innerHTML = `
      <div class="item-form">
        <div class="item-form-wide"><label class="cat-lbl">Full name <span class="req">*</span></label>
          <input id="iu-name" class="modal-search-input" placeholder="e.g. Faheemuddin Mohammed"></div>
        <div class="item-form-wide"><label class="cat-lbl">Role <span class="req">*</span></label>
          <select id="iu-role" class="modal-search-input">
            ${roles.map(r => `<option value="${this.escHtml(r)}" ${r === 'Sales' ? 'selected' : ''}>${this.escHtml(r)}</option>`).join('')}
          </select></div>
        <div class="item-form-wide"><label class="cat-lbl">Email (used to sign in) <span class="req">*</span></label>
          <input id="iu-email" class="modal-search-input" type="email" placeholder="name@company.com"></div>
        <p class="item-form-wide optional" style="margin-top:10px">
          You will get an invite link to send them; they use it to set their own password (valid 7 days).</p>
      </div>`;
    const save = document.getElementById('catalog-modal-save');
    save.innerHTML = '<i class="fas fa-paper-plane"></i> Send Invitation';
    save.onclick = () => this.sendInvite();
    document.getElementById('catalog-modal').style.display = 'flex';
    setTimeout(() => document.getElementById('iu-name').focus(), 100);
  },

  async sendInvite() {
    const v = id => document.getElementById(id).value.trim();
    const btn = document.getElementById('catalog-modal-save');
    btn.disabled = true;
    try {
      const d = await Store._call(USERS_API, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: v('iu-name'), email: v('iu-email'), role: v('iu-role') }),
      });
      this.closeCatalogModal();
      this.renderUsers();
      if (d.inviteLink) this.showLink(`Invite link for ${d.user.name}`, d.inviteLink,
        `${d.user.name} has been added as ${d.user.role}. Send them this link — it lets them set their password and is valid for 7 days.`);
      else alert(d.warning || `Invitation sent to ${d.user.email}.`);
    } catch (e) {
      alert(e.message);
    } finally {
      btn.disabled = false;
    }
  },
});

/* ══ Roles & Permissions tab ══ */
const ROLES_API = '/server/quote_maker_function/api/roles';

Object.assign(ESLQ, {

  async renderRoles() {
    const wrap = document.getElementById('users-list');
    wrap.innerHTML = '<div class="empty-state"><i class="fas fa-spinner fa-spin"></i><p>Loading roles…</p></div>';
    let d;
    try { d = await Store._call(ROLES_API); }
    catch (e) { wrap.innerHTML = `<div class="empty-state"><p>${this.escHtml(e.message)}</p></div>`; return; }
    if (state.usersTab !== 'roles') return;                  /* the user switched tabs while this loaded */
    state.roleList = d.roles;
    state.permissionList = d.permissions;
    const h = s => this.escHtml(s);
    const perms = d.permissions;
    const groups = [...new Set(perms.map(p => p.group))];

    document.getElementById('users-sub').textContent =
      `${d.roles.length} role${d.roles.length === 1 ? '' : 's'} · tick a box to give that role the permission — it saves at once`;

    wrap.innerHTML = `
      <div class="card" style="padding:0;overflow-x:auto">
        <table class="prod-tbl perm-tbl">
          <thead>
            <tr>
              <th rowspan="2" style="min-width:200px">Role</th>
              ${groups.map(g => `<th colspan="${perms.filter(p => p.group === g).length}" class="perm-group">${h(g)}</th>`).join('')}
              <th rowspan="2" style="width:70px;text-align:center">Users</th>
              <th rowspan="2" style="width:90px"></th>
            </tr>
            <tr>${perms.map(p => `<th class="perm-col" title="${h(p.label)}">${h(p.label)}</th>`).join('')}</tr>
          </thead>
          <tbody>${d.roles.map((r, i) => `
            <tr>
              <td><strong>${h(r.name)}</strong>${r.isSystem ? ' <span class="optional">(built-in)</span>' : ''}
                <div style="font-size:11px;color:var(--muted)">${h(r.description)}</div></td>
              ${perms.map(p => `
                <td class="perm-cell">
                  <input type="checkbox" ${r.permissions.includes(p.key) ? 'checked' : ''}
                    ${r.isSystem ? 'disabled title="Admin always has every permission"' : ''}
                    onchange="ESLQ.toggleRolePermission(${i}, '${p.key}', this.checked, this)">
                </td>`).join('')}
              <td style="text-align:center">${r.userCount}</td>
              <td style="white-space:nowrap;text-align:right">
                ${r.isSystem ? '' : `
                  <button class="btn-sm info" title="Rename / edit" onclick="ESLQ.editRole(${i})"><i class="fas fa-edit"></i></button>
                  <button class="btn-sm danger" title="Delete" onclick="ESLQ.deleteRole(${i})"><i class="fas fa-trash"></i></button>`}
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <p class="optional" style="margin-top:10px"><i class="fas fa-circle-info"></i>
        Anyone who can create &amp; edit quotes can also pick from Products and the Item Master while building a quote,
        even without the "View" permission for those pages. Changes apply on each user's next action.</p>`;
  },

  async toggleRolePermission(i, key, on, box) {
    const r = state.roleList[i];
    if (!r) return;
    const permissions = on ? [...new Set([...r.permissions, key])] : r.permissions.filter(p => p !== key);
    box.disabled = true;
    try {
      const d = await Store._call(ROLES_API + '/' + r.id, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ permissions }),
      });
      r.permissions = d.role.permissions;
    } catch (e) {
      box.checked = !on;                      /* put it back: the change did not save */
      alert('Could not save: ' + e.message);
    } finally {
      box.disabled = false;
    }
  },

  /* index = null → new role */
  editRole(index) {
    const r = index != null ? state.roleList[index] : null;
    const perms = state.permissionList || [];
    const h = s => this.escHtml(s);
    document.getElementById('catalog-modal-title').textContent = r ? `Edit role — ${r.name}` : 'Add Role';
    document.getElementById('catalog-modal-body').innerHTML = `
      <div class="item-form">
        <div class="item-form-wide"><label class="cat-lbl">Role name <span class="req">*</span></label>
          <input id="ro-name" class="modal-search-input" value="${h(r ? r.name : '')}" placeholder="e.g. Accounts"></div>
        <div class="item-form-wide"><label class="cat-lbl">Description</label>
          <input id="ro-desc" class="modal-search-input" value="${h(r ? r.description : '')}" placeholder="What this role is for"></div>
        ${r ? '' : `
        <div class="item-form-wide"><label class="cat-lbl">Permissions</label>
          <div class="perm-pick">
            ${perms.map(p => `<label class="check-lbl"><input type="checkbox" class="ro-perm" value="${h(p.key)}">
              <span><strong>${h(p.group)}:</strong> ${h(p.label)}</span></label>`).join('')}
          </div></div>`}
      </div>`;
    const save = document.getElementById('catalog-modal-save');
    save.innerHTML = '<i class="fas fa-save"></i> Save Role';
    save.onclick = () => this.saveRole(r);
    document.getElementById('catalog-modal').style.display = 'flex';
    setTimeout(() => document.getElementById('ro-name').focus(), 100);
  },

  async saveRole(r) {
    const body = {
      name: document.getElementById('ro-name').value.trim(),
      description: document.getElementById('ro-desc').value.trim(),
    };
    if (!r) body.permissions = [...document.querySelectorAll('.ro-perm:checked')].map(c => c.value);
    if (!body.name) { alert('Please enter a role name.'); return; }
    const btn = document.getElementById('catalog-modal-save');
    btn.disabled = true;
    try {
      await Store._call(ROLES_API + (r ? '/' + r.id : ''), {
        method: r ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      this.closeCatalogModal();
      this.renderRoles();
    } catch (e) {
      alert(e.message);
    } finally {
      btn.disabled = false;
    }
  },

  async deleteRole(i) {
    const r = state.roleList[i];
    if (!r || !confirm(`Delete the role "${r.name}"?`)) return;
    try { await Store._call(ROLES_API + '/' + r.id, { method: 'DELETE' }); }
    catch (e) { alert(e.message); }
    this.renderRoles();
  },
});
