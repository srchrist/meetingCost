// Options page logic — CRUD for attendee salaries and global settings.

const DEFAULT_HOURS = 2080;

let allRates = {}; // { email: { name, salary } }
let settings = {};

// ── Initialization ──────────────────────────────────────────────────────────

async function init() {
  const stored = await chromeGet([
    'mc_rates',
    'mc_default_salary',
    'mc_settings',
  ]);

  allRates = stored.mc_rates || {};
  const defaultSalary = stored.mc_default_salary ?? 60000;
  settings = stored.mc_settings || {};

  // Populate global settings fields
  document.getElementById('orgDomain').value = settings.orgDomain || '';
  document.getElementById('defaultSalary').value = defaultSalary;
  document.getElementById('workingHours').value = settings.workingHoursPerYear || DEFAULT_HOURS;
  document.getElementById('currency').value = settings.currency || '$';
  document.getElementById('showBreakdown').checked = settings.showBreakdown || false;

  renderTable(allRates);
}

// ── Storage helpers ──────────────────────────────────────────────────────────

function chromeGet(keys) {
  return new Promise((resolve) => chrome.storage.sync.get(keys, resolve));
}

function chromeSet(obj) {
  return new Promise((resolve) => chrome.storage.sync.set(obj, resolve));
}

// ── Global settings ──────────────────────────────────────────────────────────

document.getElementById('saveGlobal').addEventListener('click', async () => {
  const orgDomain = document.getElementById('orgDomain').value.trim().toLowerCase().replace(/^@/, '');
  const defaultSalary = parseInt(document.getElementById('defaultSalary').value, 10) || 60000;
  const workingHoursPerYear = parseInt(document.getElementById('workingHours').value, 10) || DEFAULT_HOURS;
  const currency = document.getElementById('currency').value.trim() || '$';
  const showBreakdown = document.getElementById('showBreakdown').checked;

  settings = { orgDomain, workingHoursPerYear, currency, showBreakdown };

  await chromeSet({
    mc_default_salary: defaultSalary,
    mc_settings: settings,
  });

  // Notify content scripts to refresh
  notifyContentScripts();
  flashStatus('globalStatus', 'Saved!');
});

// ── Attendee salary table ────────────────────────────────────────────────────

function renderTable(rates, filter) {
  const tbody = document.getElementById('ratesBody');
  const workingHours = parseInt(document.getElementById('workingHours').value, 10) || DEFAULT_HOURS;
  const currency = document.getElementById('currency').value.trim() || '$';

  let entries = Object.entries(rates).map(([email, data]) => ({ email, ...data }));

  if (filter) {
    const q = filter.toLowerCase();
    entries = entries.filter(
      (e) => e.email.includes(q) || (e.name || '').toLowerCase().includes(q)
    );
  }

  if (entries.length === 0) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="5">No salaries saved yet.</td></tr>';
    return;
  }

  entries.sort((a, b) => a.email.localeCompare(b.email));

  tbody.innerHTML = entries
    .map((entry) => {
      const hourly = (entry.salary / workingHours).toFixed(2);
      return `
        <tr data-email="${escHtml(entry.email)}">
          <td>${escHtml(entry.email)}</td>
          <td>${escHtml(entry.name || '')}</td>
          <td>${currency}${Number(entry.salary).toLocaleString()}/yr</td>
          <td>${currency}${hourly}/hr</td>
          <td>
            <div class="action-btns">
              <button class="edit-btn" data-email="${escHtml(entry.email)}">Edit</button>
              <button class="delete-btn" data-email="${escHtml(entry.email)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  tbody.querySelectorAll('.edit-btn').forEach((btn) => {
    btn.addEventListener('click', () => openEditForm(btn.dataset.email));
  });

  tbody.querySelectorAll('.delete-btn').forEach((btn) => {
    btn.addEventListener('click', () => deletePerson(btn.dataset.email));
  });
}

// Search
document.getElementById('searchRates').addEventListener('input', (e) => {
  renderTable(allRates, e.target.value);
});

// ── Add person form ──────────────────────────────────────────────────────────

document.getElementById('addPersonBtn').addEventListener('click', () => {
  document.getElementById('addPersonForm').style.display = 'flex';
  document.getElementById('newEmail').value = '';
  document.getElementById('newName').value = '';
  document.getElementById('newSalary').value = '';
  document.getElementById('newEmail').focus();
});

document.getElementById('cancelPersonBtn').addEventListener('click', () => {
  document.getElementById('addPersonForm').style.display = 'none';
});

document.getElementById('savePersonBtn').addEventListener('click', async () => {
  const email = document.getElementById('newEmail').value.trim().toLowerCase();
  const name = document.getElementById('newName').value.trim();
  const salary = parseInt(document.getElementById('newSalary').value, 10);

  if (!email || !email.includes('@')) {
    document.getElementById('newEmail').focus();
    return;
  }
  if (!salary || salary <= 0) {
    document.getElementById('newSalary').focus();
    return;
  }

  allRates[email] = { name, salary };
  await chromeSet({ mc_rates: allRates });
  notifyContentScripts();
  document.getElementById('addPersonForm').style.display = 'none';
  renderTable(allRates, document.getElementById('searchRates').value);
});

function openEditForm(email) {
  const entry = allRates[email];
  if (!entry) return;
  document.getElementById('addPersonForm').style.display = 'flex';
  document.getElementById('newEmail').value = email;
  document.getElementById('newName').value = entry.name || '';
  document.getElementById('newSalary').value = entry.salary;
  document.getElementById('newEmail').focus();
}

async function deletePerson(email) {
  if (!confirm(`Remove ${email}?`)) return;
  delete allRates[email];
  await chromeSet({ mc_rates: allRates });
  notifyContentScripts();
  renderTable(allRates, document.getElementById('searchRates').value);
}

// ── CSV Import / Export ──────────────────────────────────────────────────────

document.getElementById('exportBtn').addEventListener('click', () => {
  const rows = [['email', 'name', 'annual_salary']];
  for (const [email, data] of Object.entries(allRates)) {
    rows.push([email, data.name || '', data.salary]);
  }
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'meetingcost-salaries.csv';
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('importBtn').addEventListener('click', () => {
  document.getElementById('csvFile').click();
});

document.getElementById('csvFile').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (evt) => {
    const lines = evt.target.result.split('\n').map((l) => l.trim()).filter(Boolean);
    let imported = 0;
    for (let i = 1; i < lines.length; i++) { // skip header
      const cols = parseCSVLine(lines[i]);
      if (cols.length < 3) continue;
      const [email, name, salaryStr] = cols;
      const salary = parseInt(salaryStr, 10);
      if (!email || !email.includes('@') || !salary) continue;
      allRates[email.toLowerCase()] = { name: name || '', salary };
      imported++;
    }
    await chromeSet({ mc_rates: allRates });
    notifyContentScripts();
    renderTable(allRates);
    alert(`Imported ${imported} record${imported !== 1 ? 's' : ''}.`);
    e.target.value = '';
  };
  reader.readAsText(file);
});

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

// ── Utilities ────────────────────────────────────────────────────────────────

function flashStatus(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.classList.add('visible');
  setTimeout(() => el.classList.remove('visible'), 2000);
}

function notifyContentScripts() {
  chrome.tabs.query({ url: 'https://calendar.google.com/*' }, (tabs) => {
    for (const tab of tabs) {
      chrome.tabs.sendMessage(tab.id, { type: 'ratesUpdated' }).catch(() => {});
    }
  });
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

init();
