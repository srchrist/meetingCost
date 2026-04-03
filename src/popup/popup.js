// Popup logic — quick-add a person's salary and link to settings.

function chromeGet(keys) {
  return new Promise((resolve) => chrome.storage.sync.get(keys, resolve));
}

function chromeSet(obj) {
  return new Promise((resolve) => chrome.storage.sync.set(obj, resolve));
}

async function init() {
  const stored = await chromeGet(['mc_default_salary', 'mc_settings']);
  const defaultSalary = stored.mc_default_salary ?? 60000;
  const currency = (stored.mc_settings || {}).currency || '$';

  document.getElementById('defaultSalaryDisplay').textContent =
    `${currency}${Number(defaultSalary).toLocaleString()}/yr`;

  // Open Google Calendar link
  document.getElementById('openCalendar').addEventListener('click', (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: 'https://calendar.google.com' });
  });
}

document.getElementById('quickAddForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('quickEmail').value.trim().toLowerCase();
  const salary = parseInt(document.getElementById('quickSalary').value, 10);
  const name = document.getElementById('quickName').value.trim();

  if (!email || !salary) return;

  const stored = await chromeGet(['mc_rates']);
  const rates = stored.mc_rates || {};
  rates[email] = { name, salary };

  await chromeSet({ mc_rates: rates });

  // Notify any open Calendar tabs to refresh their overlay
  chrome.tabs.query({ url: 'https://calendar.google.com/*' }, (tabs) => {
    for (const tab of tabs) {
      chrome.tabs.sendMessage(tab.id, { type: 'ratesUpdated' }).catch(() => {});
    }
  });

  // Reset form and show confirmation
  document.getElementById('quickAddForm').reset();
  const status = document.getElementById('saveStatus');
  status.textContent = `Saved ${email}`;
  status.classList.add('visible');
  setTimeout(() => status.classList.remove('visible'), 2000);
});

document.getElementById('openOptions').addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

init();
