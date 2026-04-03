// Thin async wrappers around chrome.storage.sync.
// Falls back to chrome.storage.local on quota errors.

function storageGet(keys) {
  return new Promise((resolve) => {
    chrome.storage.sync.get(keys, (result) => {
      if (chrome.runtime.lastError) {
        chrome.storage.local.get(keys, resolve);
      } else {
        resolve(result);
      }
    });
  });
}

function storageSet(obj) {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.set(obj, () => {
      if (chrome.runtime.lastError) {
        // Quota exceeded — fall back to local storage
        chrome.storage.local.set(obj, () => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  });
}

async function getSettings() {
  const result = await storageGet([STORAGE_KEYS.SETTINGS, STORAGE_KEYS.DEFAULT_SALARY]);
  return {
    ...(result[STORAGE_KEYS.SETTINGS] || {}),
    defaultSalary: result[STORAGE_KEYS.DEFAULT_SALARY] || DEFAULT_SALARY,
    currency: (result[STORAGE_KEYS.SETTINGS] || {}).currency || DEFAULT_CURRENCY,
    workingHoursPerYear:
      (result[STORAGE_KEYS.SETTINGS] || {}).workingHoursPerYear || DEFAULT_WORKING_HOURS_PER_YEAR,
    orgDomain: (result[STORAGE_KEYS.SETTINGS] || {}).orgDomain || '',
    showBreakdown: (result[STORAGE_KEYS.SETTINGS] || {}).showBreakdown || false,
  };
}

async function saveSettings(settings) {
  const { defaultSalary, ...rest } = settings;
  const ops = [storageSet({ [STORAGE_KEYS.SETTINGS]: rest })];
  if (defaultSalary !== undefined) {
    ops.push(storageSet({ [STORAGE_KEYS.DEFAULT_SALARY]: defaultSalary }));
  }
  await Promise.all(ops);
}

async function getRates() {
  const result = await storageGet([STORAGE_KEYS.RATES]);
  return result[STORAGE_KEYS.RATES] || {};
}

async function saveRates(rates) {
  await storageSet({ [STORAGE_KEYS.RATES]: rates });
}

async function getSalaryForEmail(email, rates, defaultSalary) {
  const key = email.toLowerCase().trim();
  const entry = rates[key];
  if (entry && entry.salary != null) {
    return { salary: entry.salary, usedDefault: false };
  }
  return { salary: defaultSalary, usedDefault: true };
}
