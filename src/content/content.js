// Orchestrator: wires parser → calculator → overlay.

async function onDialogOpen(dialogEl) {
  const settings = await getSettings();

  // Auto-detect org domain on first run
  if (!settings.orgDomain) {
    const detected = detectOrgDomain();
    if (detected) {
      settings.orgDomain = detected;
      await saveSettings({ ...settings });
    }
  }

  const attendees = parseAttendees(dialogEl);
  const { durationMinutes, isAllDay } = parseDuration(dialogEl);
  const rates = await getRates();

  const result = calculateMeetingCost(
    attendees,
    durationMinutes,
    rates,
    settings.defaultSalary,
    settings.workingHoursPerYear,
    settings.orgDomain
  );

  result.isAllDay = isAllDay;
  result.durationMinutes = durationMinutes;

  injectOverlay(dialogEl, result, settings);
}

function onDialogClose() {
  removeOverlay();
}

// Handle messages from popup/options (e.g. rates changed — refresh overlay)
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'ratesUpdated') {
    const dialog = document.querySelector(SELECTORS.DIALOG);
    if (dialog) onDialogOpen(dialog);
  }
  if (msg.type === 'openOptions') {
    chrome.runtime.sendMessage({ type: 'openOptions' });
  }
});

initDialogObserver(onDialogOpen, onDialogClose);

// Handle any dialog already open when the content script loads
const existingDialog = document.querySelector(SELECTORS.DIALOG);
if (existingDialog) onDialogOpen(existingDialog);
