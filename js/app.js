/* CITERNEX - Démonstrateur front-end statique avec API tables + fallback localStorage */
const STORAGE_PREFIX = 'citernex_';
const currency = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 });
const liters = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const viewsMeta = {
  dashboard: ['Tableau de bord', 'Vue d’ensemble financière, commerciale et logistique.'],
  treasury: ['Trésorerie — Caisse', 'Entrées, sorties, solde et journal de caisse.'],
  bank: ['Banque', 'Comptes bancaires, dépôts, retraits, virements et rapprochement.'],
  stocks: ['Stocks citernes', 'Suivi en temps réel des volumes carburant et seuils d’alerte.'],
  suppliers: ['Fournisseurs', 'Fiches fournisseurs, conditions commerciales et soldes.'],
  customers: ['Clients', 'Fiches clients, contacts et créances.'],
  purchases: ['Achats', 'Commandes, approvisionnements, factures et paiements fournisseurs.'],
  sales: ['Ventes', 'Ventes carburant, livraisons et encaissements clients.'],
  vehicles: ['Véhicules', 'Parc véhicules, chauffeurs et documents administratifs.'],
  reports: ['Rapports & statistiques', 'États financiers, commerciaux et opérationnels.'],
  users: ['Utilisateurs & rôles', 'Création de comptes, rôles et activation.'],
  audit: ['Journaux', 'Historique des actions et connexions.']
};

const state = {
  currentUser: null,
  currentView: 'dashboard',
  tables: {},
  charts: {},
  apiAvailable: true
};

const tableNames = ['users','suppliers','customers','cash_operations','bank_accounts','bank_operations','fuel_tanks','purchases','sales','vehicles','audit_logs','login_logs'];
const roleAccess = {
  Administrateur: Object.keys(viewsMeta),
  Gestionnaire: ['dashboard','stocks','suppliers','customers','purchases','sales','vehicles','reports'],
  Comptable: ['dashboard','treasury','bank','reports','customers','suppliers'],
  Opérateur: ['dashboard','stocks','sales','vehicles']
};

const seedData = {
  users: [
    { id: 'u-admin', full_name: 'Administrateur CITERNEX', username: 'admin', password: 'admin123', role: 'Administrateur', active: true, last_login: '' },
    { id: 'u-gest', full_name: 'Gestionnaire Dépôt', username: 'gestion', password: 'gestion123', role: 'Gestionnaire', active: true, last_login: '' },
    { id: 'u-comp', full_name: 'Comptable', username: 'compta', password: 'compta123', role: 'Comptable', active: true, last_login: '' },
    { id: 'u-op', full_name: 'Opérateur Livraison', username: 'operateur', password: 'op123', role: 'Opérateur', active: true, last_login: '' }
  ],
  suppliers: [
    { id: 's-1', name: 'PETRO AFRICA SARL', contact: 'M. Diallo', phone: '+221 77 000 11 22', email: 'contact@petro-africa.example', address: 'Zone industrielle', terms: 'Paiement 15 jours', fuel_type: 'Gasoil', balance: 1250000 },
    { id: 's-2', name: 'ENERGIE PLUS', contact: 'Mme Ndiaye', phone: '+221 76 222 33 44', email: 'vente@energie-plus.example', address: 'Port autonome', terms: 'Paiement comptant', fuel_type: 'Essence', balance: 0 }
  ],
  customers: [
    { id: 'c-1', name: 'TRANSPORTS SAHEL', contact: 'M. Ba', phone: '+221 78 555 44 33', email: 'achats@sahel.example', address: 'Route nationale', balance: 480000 },
    { id: 'c-2', name: 'CHANTIER MODERNE', contact: 'Mme Fall', phone: '+221 70 888 99 00', email: 'admin@chantier.example', address: 'Lot 23', balance: 0 }
  ],
  fuel_tanks: [
    { id: 't-1', name: 'Citerne Gasoil A', fuel_type: 'Gasoil', capacity_liters: 50000, current_liters: 31800, alert_threshold: 10000, location: 'Dépôt principal' },
    { id: 't-2', name: 'Citerne Essence B', fuel_type: 'Essence', capacity_liters: 30000, current_liters: 7200, alert_threshold: 8000, location: 'Dépôt principal' }
  ],
  bank_accounts: [
    { id: 'b-1', bank_name: 'Banque Atlantique', account_number: 'SN-001-987654', currency: 'XOF', balance: 3500000, active: true }
  ],
  cash_operations: [
    { id: 'co-1', date: new Date().toISOString(), type: 'Entrée', category: 'Vente', amount: 850000, description: 'Encaissement vente carburant', created_by: 'admin' },
    { id: 'co-2', date: new Date().toISOString(), type: 'Sortie', category: 'Dépense', amount: 95000, description: 'Frais opérationnels', created_by: 'admin' }
  ],
  bank_operations: [
    { id: 'bo-1', date: new Date().toISOString(), account_id: 'b-1', type: 'Dépôt', amount: 1200000, description: 'Dépôt recettes', reconciled: false }
  ],
  purchases: [
    { id: 'p-1', date: new Date().toISOString(), supplier_id: 's-1', fuel_type: 'Gasoil', quantity_liters: 15000, unit_price: 690, status: 'Réceptionnée', invoice_number: 'FA-2026-001', paid_amount: 7000000 }
  ],
  sales: [
    { id: 'v-1', date: new Date().toISOString(), customer_id: 'c-1', fuel_type: 'Gasoil', quantity_liters: 5000, unit_price: 780, delivery_status: 'Livrée', paid_amount: 3420000 }
  ],
  vehicles: [
    { id: 'vh-1', plate_number: 'DK-4567-AB', brand_model: 'Mercedes Actros', driver: 'Ousmane Diop', insurance_expiry: addDays(45), technical_visit_expiry: addDays(20), status: 'Disponible' }
  ],
  audit_logs: [],
  login_logs: []
};

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

function uid(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[char]));
}

function toDateInput(value) {
  if (!value) return new Date().toISOString().slice(0, 10);
  return new Date(value).toISOString().slice(0, 10);
}

function displayDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: value.includes?.('T') ? 'short' : undefined }).format(new Date(value));
}

async function api(path, options = {}) {
  if (!state.apiAvailable) throw new Error('API désactivée');
  try {
    const response = await fetch(path, options);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (response.status === 204) return null;
    return await response.json();
  } catch (error) {
    state.apiAvailable = false;
    throw error;
  }
}

function localRead(table) {
  return JSON.parse(localStorage.getItem(STORAGE_PREFIX + table) || '[]');
}
function localWrite(table, rows) {
  localStorage.setItem(STORAGE_PREFIX + table, JSON.stringify(rows));
}

async function loadTable(table) {
  try {
    const result = await api(`tables/${table}?page=1&limit=500`);
    state.tables[table] = result.data || [];
  } catch {
    state.tables[table] = localRead(table);
  }
  return state.tables[table];
}

async function createRecord(table, data) {
  const record = { id: data.id || uid(table.slice(0, 2)), ...data };
  try {
    const saved = await api(`tables/${table}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(record) });
    state.tables[table].push(saved);
    return saved;
  } catch {
    const rows = localRead(table);
    rows.unshift(record);
    localWrite(table, rows);
    state.tables[table] = rows;
    return record;
  }
}

async function patchRecord(table, id, data) {
  try {
    const saved = await api(`tables/${table}/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    state.tables[table] = state.tables[table].map(row => row.id === id ? saved : row);
  } catch {
    const rows = localRead(table).map(row => row.id === id ? { ...row, ...data } : row);
    localWrite(table, rows);
    state.tables[table] = rows;
  }
}

async function deleteRecord(table, id) {
  try {
    await api(`tables/${table}/${id}`, { method: 'DELETE' });
  } catch {
    localWrite(table, localRead(table).filter(row => row.id !== id));
  }
  state.tables[table] = state.tables[table].filter(row => row.id !== id);
  await logAction(table, 'Suppression', `ID : ${id}`);
  renderAll();
}

async function bootstrap() {
  for (const table of tableNames) {
    if (!localStorage.getItem(STORAGE_PREFIX + table)) localWrite(table, seedData[table] || []);
  }
  await Promise.all(tableNames.map(loadTable));

  // Si l'API de tables est disponible mais vide, on injecte les données de démonstration.
  for (const table of tableNames) {
    if (!state.tables[table]?.length && seedData[table]?.length) {
      for (const row of seedData[table]) await createRecord(table, row);
    }
  }

  setDefaultDates();
  bindEvents();
  checkExistingSession();
}

function setDefaultDates() {
  document.querySelectorAll('input[type="date"]').forEach(input => { if (!input.value) input.value = new Date().toISOString().slice(0, 10); });
}

function bindEvents() {
  document.getElementById('login-form').addEventListener('submit', handleLogin);
  document.getElementById('reset-password-button').addEventListener('click', () => showToast('Réinitialisation simulée : contactez l’administrateur.'));
  document.getElementById('logout-button').addEventListener('click', handleLogout);
  document.getElementById('menu-toggle').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));
  document.getElementById('global-search').addEventListener('input', renderAll);
  document.getElementById('print-report-button').addEventListener('click', () => window.print());
  document.querySelectorAll('.nav-link').forEach(button => button.addEventListener('click', () => switchView(button.dataset.view)));
  document.querySelectorAll('[data-view-target]').forEach(button => button.addEventListener('click', () => switchView(button.dataset.viewTarget)));

  bindForm('cash-form', 'cash_operations', data => ({ ...data, amount: Number(data.amount || 0), date: new Date(data.date).toISOString(), created_by: state.currentUser?.username || 'system' }), 'Caisse');
  bindForm('bank-account-form', 'bank_accounts', data => ({ ...data, balance: Number(data.balance || 0), active: true }), 'Banque');
  bindForm('bank-operation-form', 'bank_operations', async data => {
    const amount = Number(data.amount || 0);
    const multiplier = data.type === 'Retrait' ? -1 : 1;
    const account = state.tables.bank_accounts.find(row => row.id === data.account_id);
    if (account) await patchRecord('bank_accounts', account.id, { balance: Number(account.balance || 0) + amount * multiplier });
    return { ...data, amount, date: new Date(data.date).toISOString(), reconciled: false };
  }, 'Banque');
  bindForm('tank-form', 'fuel_tanks', data => ({ ...data, capacity_liters: Number(data.capacity_liters), current_liters: Number(data.current_liters), alert_threshold: Number(data.alert_threshold) }), 'Stocks');
  bindForm('supplier-form', 'suppliers', data => ({ ...data, balance: Number(data.balance || 0) }), 'Fournisseurs');
  bindForm('customer-form', 'customers', data => ({ ...data, balance: Number(data.balance || 0) }), 'Clients');
  bindForm('purchase-form', 'purchases', async data => {
    const record = { ...data, quantity_liters: Number(data.quantity_liters), unit_price: Number(data.unit_price), paid_amount: Number(data.paid_amount || 0), date: new Date(data.date).toISOString() };
    if (record.status === 'Réceptionnée') await adjustTank(record.fuel_type, record.quantity_liters);
    return record;
  }, 'Achats');
  bindForm('sale-form', 'sales', async data => {
    const record = { ...data, quantity_liters: Number(data.quantity_liters), unit_price: Number(data.unit_price), paid_amount: Number(data.paid_amount || 0), date: new Date(data.date).toISOString() };
    if (record.delivery_status === 'Livrée') await adjustTank(record.fuel_type, -record.quantity_liters);
    return record;
  }, 'Ventes');
  bindForm('vehicle-form', 'vehicles', data => ({ ...data, insurance_expiry: data.insurance_expiry ? new Date(data.insurance_expiry).toISOString() : '', technical_visit_expiry: data.technical_visit_expiry ? new Date(data.technical_visit_expiry).toISOString() : '' }), 'Véhicules');
  bindForm('user-form', 'users', data => ({ ...data, active: true, last_login: '' }), 'Utilisateurs');

  document.body.addEventListener('click', async event => {
    const deleteButton = event.target.closest('[data-delete]');
    const reconcileButton = event.target.closest('[data-reconcile]');
    const toggleUser = event.target.closest('[data-toggle-user]');
    if (deleteButton && confirm('Confirmer la suppression ?')) await deleteRecord(deleteButton.dataset.table, deleteButton.dataset.id);
    if (reconcileButton) {
      await patchRecord('bank_operations', reconcileButton.dataset.id, { reconciled: true });
      await logAction('Banque', 'Rapprochement', `Opération ${reconcileButton.dataset.id}`);
      renderAll();
    }
    if (toggleUser) {
      const user = state.tables.users.find(u => u.id === toggleUser.dataset.id);
      await patchRecord('users', user.id, { active: !user.active });
      await logAction('Utilisateurs', 'Activation/Désactivation', user.username);
      renderAll();
    }
  });
}

function bindForm(formId, table, mapper, moduleName) {
  document.getElementById(formId).addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const raw = Object.fromEntries(new FormData(form).entries());
    const data = typeof mapper === 'function' ? await mapper(raw) : raw;
    const saved = await createRecord(table, data);
    await logAction(moduleName, 'Création', saved.name || saved.invoice_number || saved.plate_number || saved.type || saved.username || saved.id);
    form.reset();
    setDefaultDates();
    showToast('Enregistrement effectué avec succès.');
    renderAll();
  });
}

async function adjustTank(fuelType, delta) {
  const tank = state.tables.fuel_tanks.find(row => row.fuel_type === fuelType);
  if (!tank) return showToast(`Aucune citerne ${fuelType} trouvée : stock non ajusté.`);
  const next = Math.max(0, Number(tank.current_liters || 0) + delta);
  await patchRecord('fuel_tanks', tank.id, { current_liters: next });
}

async function handleLogin(event) {
  event.preventDefault();
  const username = document.getElementById('username-input').value.trim();
  const password = document.getElementById('password-input').value;
  const user = state.tables.users.find(row => row.username === username && row.password === password && row.active);
  if (!user) {
    await createRecord('login_logs', { date: new Date().toISOString(), username, status: 'Échec', role: '' });
    document.getElementById('login-message').textContent = 'Identifiant ou mot de passe incorrect.';
    return;
  }
  state.currentUser = user;
  sessionStorage.setItem('citernex_session', user.id);
  await patchRecord('users', user.id, { last_login: new Date().toISOString() });
  await createRecord('login_logs', { date: new Date().toISOString(), username, status: 'Succès', role: user.role });
  await logAction('Sécurité', 'Connexion', `${user.full_name} connecté`);
  openApplication();
}

function checkExistingSession() {
  const id = sessionStorage.getItem('citernex_session');
  const user = state.tables.users.find(row => row.id === id && row.active);
  if (user) {
    state.currentUser = user;
    openApplication();
  }
}

function openApplication() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');
  document.getElementById('role-badge').textContent = state.currentUser.role;
  applyRoleAccess();
  renderAll();
}

function handleLogout() {
  sessionStorage.removeItem('citernex_session');
  state.currentUser = null;
  document.getElementById('app-shell').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
  showToast('Déconnexion effectuée.');
}

function applyRoleAccess() {
  const allowed = roleAccess[state.currentUser.role] || [];
  document.querySelectorAll('.nav-link').forEach(button => {
    button.hidden = !allowed.includes(button.dataset.view);
  });
  if (!allowed.includes(state.currentView)) switchView(allowed[0] || 'dashboard');
}

function switchView(view) {
  if (!view || (state.currentUser && !(roleAccess[state.currentUser.role] || []).includes(view))) return;
  state.currentView = view;
  document.querySelectorAll('.view').forEach(section => section.classList.remove('active-view'));
  document.getElementById(`${view}-view`)?.classList.add('active-view');
  document.querySelectorAll('.nav-link').forEach(button => button.classList.toggle('active', button.dataset.view === view));
  document.getElementById('view-title').textContent = viewsMeta[view][0];
  document.getElementById('view-subtitle').textContent = viewsMeta[view][1];
  document.getElementById('sidebar').classList.remove('open');
  renderAll();
}

async function logAction(module, action, details) {
  if (!state.currentUser && module !== 'Sécurité') return;
  await createRecord('audit_logs', { date: new Date().toISOString(), user: state.currentUser?.username || 'system', module, action, details });
}

function getSearch() { return document.getElementById('global-search')?.value.trim().toLowerCase() || ''; }
function filterRows(rows) {
  const q = getSearch();
  if (!q) return rows;
  return rows.filter(row => JSON.stringify(row).toLowerCase().includes(q));
}

function renderAll() {
  renderSelects();
  renderDashboard();
  renderCash(); renderBank(); renderTanks(); renderSuppliers(); renderCustomers(); renderPurchases(); renderSales(); renderVehicles(); renderUsers(); renderAudit(); renderReports(); renderAlerts();
}

function renderSelects() {
  fillSelect('purchase-supplier-select', state.tables.suppliers, 'Aucun fournisseur', row => row.name);
  fillSelect('sale-customer-select', state.tables.customers, 'Aucun client', row => row.name);
  fillSelect('bank-account-select', state.tables.bank_accounts, 'Aucun compte', row => `${row.bank_name} — ${row.account_number}`);
}
function fillSelect(id, rows, emptyLabel, label) {
  const select = document.getElementById(id);
  if (!select) return;
  select.innerHTML = rows.length ? rows.map(row => `<option value="${row.id}">${escapeHtml(label(row))}</option>`).join('') : `<option value="">${emptyLabel}</option>`;
}

function renderDashboard() {
  const totalStock = state.tables.fuel_tanks.reduce((sum, row) => sum + Number(row.current_liters || 0), 0);
  const cashBalance = getCashBalance();
  const bankBalance = state.tables.bank_accounts.reduce((sum, row) => sum + Number(row.balance || 0), 0);
  document.getElementById('kpi-stock').textContent = `${liters.format(totalStock)} L`;
  document.getElementById('kpi-cash').textContent = currency.format(cashBalance);
  document.getElementById('kpi-bank').textContent = currency.format(bankBalance);
  document.getElementById('kpi-alerts').textContent = String(computeAlerts().length);
  renderActivityTable('recent-activity-table', state.tables.audit_logs.slice(-7).reverse());
  drawCharts();
}

function getCashBalance() {
  return state.tables.cash_operations.reduce((sum, row) => sum + (row.type === 'Sortie' ? -1 : 1) * Number(row.amount || 0), 0);
}

function renderCash() {
  document.getElementById('cash-balance-label').textContent = `Solde : ${currency.format(getCashBalance())}`;
  document.getElementById('cash-table').innerHTML = filterRows(state.tables.cash_operations).map(row => `
    <tr><td>${displayDate(row.date)}</td><td>${badge(row.type, row.type === 'Entrée' ? 'good' : 'bad')}</td><td>${escapeHtml(row.category)}</td><td>${currency.format(row.amount || 0)}</td><td>${escapeHtml(row.description)}</td><td>${actions('cash_operations', row.id)}</td></tr>`).join('');
}

function renderBank() {
  const total = state.tables.bank_accounts.reduce((sum, row) => sum + Number(row.balance || 0), 0);
  document.getElementById('bank-balance-label').textContent = `Total : ${currency.format(total)}`;
  document.getElementById('bank-table').innerHTML = filterRows(state.tables.bank_operations).map(row => {
    const account = state.tables.bank_accounts.find(acc => acc.id === row.account_id);
    return `<tr><td>${displayDate(row.date)}</td><td>${escapeHtml(account?.bank_name || '—')}</td><td>${escapeHtml(row.type)}</td><td>${currency.format(row.amount || 0)}</td><td>${badge(row.reconciled ? 'Oui' : 'Non', row.reconciled ? 'good' : 'warn')}</td><td>${escapeHtml(row.description)}</td><td class="row-actions">${!row.reconciled ? `<button class="toggle-button" data-reconcile data-id="${row.id}" title="Rapprocher"><i class="fa-solid fa-check"></i></button>` : ''}${actions('bank_operations', row.id)}</td></tr>`;
  }).join('');
}

function renderTanks() {
  document.getElementById('tank-cards').innerHTML = filterRows(state.tables.fuel_tanks).map(row => {
    const capacity = Number(row.capacity_liters || 1);
    const current = Number(row.current_liters || 0);
    const pct = Math.min(100, Math.round((current / capacity) * 100));
    const low = current <= Number(row.alert_threshold || 0);
    return `<article class="tank-card"><h4>${escapeHtml(row.name)}</h4><p>${escapeHtml(row.fuel_type)} — ${escapeHtml(row.location || '')}</p><div class="progress-bar"><span class="progress-fill" style="width:${pct}%; background:${low ? '#d93025' : '#F57C00'}"></span></div><strong>${liters.format(current)} / ${liters.format(capacity)} L</strong><p>${badge(low ? 'Stock bas' : 'Normal', low ? 'bad' : 'good')}</p><div class="row-actions">${actions('fuel_tanks', row.id)}</div></article>`;
  }).join('');
}

function renderSuppliers() { document.getElementById('suppliers-table').innerHTML = filterRows(state.tables.suppliers).map(row => `<tr><td><strong>${escapeHtml(row.name)}</strong><br><small>${escapeHtml(row.email)}</small></td><td>${escapeHtml(row.contact)}</td><td>${escapeHtml(row.phone)}</td><td>${escapeHtml(row.fuel_type)}</td><td>${currency.format(row.balance || 0)}</td><td>${actions('suppliers', row.id)}</td></tr>`).join(''); }
function renderCustomers() { document.getElementById('customers-table').innerHTML = filterRows(state.tables.customers).map(row => `<tr><td><strong>${escapeHtml(row.name)}</strong></td><td>${escapeHtml(row.contact)}</td><td>${escapeHtml(row.phone)}</td><td>${escapeHtml(row.email)}</td><td>${currency.format(row.balance || 0)}</td><td>${actions('customers', row.id)}</td></tr>`).join(''); }
function renderPurchases() { document.getElementById('purchases-table').innerHTML = filterRows(state.tables.purchases).map(row => { const supplier = state.tables.suppliers.find(s => s.id === row.supplier_id); const total = Number(row.quantity_liters || 0) * Number(row.unit_price || 0); return `<tr><td>${displayDate(row.date)}</td><td>${escapeHtml(supplier?.name || '—')}</td><td>${escapeHtml(row.fuel_type)}</td><td>${liters.format(row.quantity_liters)} L</td><td>${currency.format(total)}</td><td>${badge(row.status, row.status === 'Réceptionnée' ? 'good' : 'warn')}</td><td>${actions('purchases', row.id)}</td></tr>`; }).join(''); }
function renderSales() { document.getElementById('sales-table').innerHTML = filterRows(state.tables.sales).map(row => { const customer = state.tables.customers.find(c => c.id === row.customer_id); const total = Number(row.quantity_liters || 0) * Number(row.unit_price || 0); return `<tr><td>${displayDate(row.date)}</td><td>${escapeHtml(customer?.name || '—')}</td><td>${escapeHtml(row.fuel_type)}</td><td>${liters.format(row.quantity_liters)} L</td><td>${currency.format(total)}</td><td>${badge(row.delivery_status, row.delivery_status === 'Livrée' ? 'good' : 'warn')}</td><td>${actions('sales', row.id)}</td></tr>`; }).join(''); }
function renderVehicles() { document.getElementById('vehicles-table').innerHTML = filterRows(state.tables.vehicles).map(row => `<tr><td><strong>${escapeHtml(row.plate_number)}</strong></td><td>${escapeHtml(row.brand_model)}</td><td>${escapeHtml(row.driver)}</td><td>${displayDate(row.insurance_expiry)}</td><td>${displayDate(row.technical_visit_expiry)}</td><td>${badge(row.status, row.status === 'Disponible' ? 'good' : row.status === 'Maintenance' ? 'bad' : 'warn')}</td><td>${actions('vehicles', row.id)}</td></tr>`).join(''); }
function renderUsers() { document.getElementById('users-table').innerHTML = filterRows(state.tables.users).map(row => `<tr><td>${escapeHtml(row.full_name)}</td><td>${escapeHtml(row.username)}</td><td>${escapeHtml(row.role)}</td><td>${badge(row.active ? 'Oui' : 'Non', row.active ? 'good' : 'bad')}</td><td>${displayDate(row.last_login)}</td><td class="row-actions"><button class="toggle-button" data-toggle-user data-id="${row.id}" title="Activer / désactiver"><i class="fa-solid fa-user-check"></i></button>${actions('users', row.id)}</td></tr>`).join(''); }
function renderAudit() { renderActivityTable('audit-table', filterRows(state.tables.audit_logs).slice().reverse()); document.getElementById('login-log-table').innerHTML = filterRows(state.tables.login_logs).slice().reverse().map(row => `<tr><td>${displayDate(row.date)}</td><td>${escapeHtml(row.username)}</td><td>${badge(row.status, row.status === 'Succès' ? 'good' : 'bad')}</td><td>${escapeHtml(row.role || '—')}</td></tr>`).join(''); }
function renderActivityTable(id, rows) { document.getElementById(id).innerHTML = rows.map(row => `<tr><td>${displayDate(row.date)}</td><td>${escapeHtml(row.user)}</td><td>${escapeHtml(row.module)}</td><td>${escapeHtml(row.action)}</td><td>${escapeHtml(row.details)}</td></tr>`).join('') || '<tr><td colspan="5">Aucune activité enregistrée.</td></tr>'; }

function renderReports() {
  const purchases = state.tables.purchases.reduce((s, r) => s + Number(r.quantity_liters || 0) * Number(r.unit_price || 0), 0);
  const sales = state.tables.sales.reduce((s, r) => s + Number(r.quantity_liters || 0) * Number(r.unit_price || 0), 0);
  const supplierDebt = state.tables.suppliers.reduce((s, r) => s + Number(r.balance || 0), 0);
  const customerDebt = state.tables.customers.reduce((s, r) => s + Number(r.balance || 0), 0);
  document.getElementById('report-treasury').textContent = currency.format(getCashBalance() + state.tables.bank_accounts.reduce((s, r) => s + Number(r.balance || 0), 0));
  document.getElementById('report-commerce').textContent = `${currency.format(sales)} ventes / ${currency.format(purchases)} achats`;
  document.getElementById('report-supplier-debt').textContent = currency.format(supplierDebt);
  document.getElementById('report-customer-debt').textContent = currency.format(customerDebt);
}

function computeAlerts() {
  const alerts = [];
  state.tables.fuel_tanks.forEach(t => { if (Number(t.current_liters) <= Number(t.alert_threshold)) alerts.push(`Stock bas : ${t.name} (${liters.format(t.current_liters)} L)`); });
  const now = Date.now();
  const limit = 1000 * 60 * 60 * 24 * 30;
  state.tables.vehicles.forEach(v => {
    if (v.insurance_expiry && new Date(v.insurance_expiry).getTime() - now < limit) alerts.push(`Assurance bientôt expirée : ${v.plate_number}`);
    if (v.technical_visit_expiry && new Date(v.technical_visit_expiry).getTime() - now < limit) alerts.push(`Visite technique bientôt expirée : ${v.plate_number}`);
  });
  return alerts;
}
function renderAlerts() { document.getElementById('alert-zone').innerHTML = computeAlerts().map(text => `<article class="alert-item"><i class="fa-solid fa-triangle-exclamation"></i>${escapeHtml(text)}</article>`).join(''); }
function actions(table, id) { return `<button class="delete-button" data-delete data-table="${table}" data-id="${id}" title="Supprimer"><i class="fa-solid fa-trash"></i></button>`; }
function badge(text, tone = '') { return `<span class="status-pill ${tone}">${escapeHtml(text)}</span>`; }

function drawCharts() {
  const ctxFlow = document.getElementById('flow-chart');
  const ctxStock = document.getElementById('stock-chart');
  const ctxFinance = document.getElementById('finance-chart');
  const purchaseTotal = state.tables.purchases.reduce((s, r) => s + Number(r.quantity_liters || 0) * Number(r.unit_price || 0), 0);
  const salesTotal = state.tables.sales.reduce((s, r) => s + Number(r.quantity_liters || 0) * Number(r.unit_price || 0), 0);
  upsertChart('flow', ctxFlow, 'bar', { labels: ['Achats', 'Ventes', 'Caisse', 'Banque'], datasets: [{ label: 'Montant', data: [purchaseTotal, salesTotal, getCashBalance(), state.tables.bank_accounts.reduce((s, r) => s + Number(r.balance || 0), 0)], backgroundColor: ['#1E1E1E', '#F57C00', '#f4b400', '#118a4f'], borderRadius: 12 }] }, { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } });
  upsertChart('stock', ctxStock, 'doughnut', { labels: state.tables.fuel_tanks.map(t => t.name), datasets: [{ data: state.tables.fuel_tanks.map(t => t.current_liters), backgroundColor: ['#F57C00', '#1E1E1E', '#f4b400', '#118a4f'] }] }, { responsive: true, maintainAspectRatio: false });
  upsertChart('finance', ctxFinance, 'bar', { labels: ['Ventes', 'Achats', 'Créances', 'Dettes fournisseurs'], datasets: [{ label: 'XOF', data: [salesTotal, purchaseTotal, state.tables.customers.reduce((s, r) => s + Number(r.balance || 0), 0), state.tables.suppliers.reduce((s, r) => s + Number(r.balance || 0), 0)], backgroundColor: '#F57C00', borderRadius: 10 }] }, { responsive: true, maintainAspectRatio: false });
}
function upsertChart(key, canvas, type, data, options) { if (!canvas || !window.Chart) return; if (state.charts[key]) state.charts[key].destroy(); state.charts[key] = new Chart(canvas, { type, data, options }); }

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

document.addEventListener('DOMContentLoaded', bootstrap);
