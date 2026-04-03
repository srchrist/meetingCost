chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'openOptions') {
    chrome.runtime.openOptionsPage();
  }
});

chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') {
    chrome.storage.sync.set({
      mc_rates: {},
      mc_default_salary: 60000,
      mc_settings: {
        currency: '$',
        workingHoursPerYear: 2080,
        orgDomain: '',
        showBreakdown: false,
      },
    });
  }
});
