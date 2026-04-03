// Storage keys
const STORAGE_KEYS = {
  RATES: 'mc_rates',
  DEFAULT_SALARY: 'mc_default_salary',
  SETTINGS: 'mc_settings',
};

// Defaults
const DEFAULT_SALARY = 60000;
const DEFAULT_WORKING_HOURS_PER_YEAR = 2080;
const DEFAULT_CURRENCY = '$';

// Overlay DOM IDs / classes
const OVERLAY_ID = 'meetingcost-overlay';
const BADGE_CLASS = 'meetingcost-badge';

// Google Calendar DOM selectors — update here when Google changes their UI
const SELECTORS = {
  // The event detail popup/dialog
  DIALOG: '[role="dialog"]',

  // Time range text — we rely on regex parsing of visible text.
  // AM/PM is optional on the start time (Google often writes "8:00 – 9:30am").
  TIME_RANGE_PATTERN: /(\d{1,2}:\d{2}(?:\s?(?:AM|PM))?)\s*[–—\-]\s*(\d{1,2}:\d{2}\s?(?:AM|PM))/i,

  // All-day event indicator (no time shown in the dialog header area)
  ALL_DAY_PATTERN: /all.?day/i,

  // Attendee/guest email selectors — tried in priority order
  GUEST_EMAIL_ATTR: '[data-email]',
  GUEST_MAILTO: 'a[href^="mailto:"]',

  // Logged-in user email — used to auto-detect org domain
  USER_EMAIL_ATTR: '[data-email]', // profile chip in top-right header
  USER_HEADER: 'a[aria-label*="@"]',
};
