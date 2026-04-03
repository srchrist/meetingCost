// Google Calendar DOM parser.
// All selectors are centralized in SELECTORS (constants.js) for easy patching.

/**
 * Extract attendees from an event detail dialog element.
 * Returns [{name, email}], deduplicated by email.
 */
function parseAttendees(dialogEl) {
  const found = new Map(); // email -> {name, email}

  // Strategy 1: elements with data-email attribute
  dialogEl.querySelectorAll(SELECTORS.GUEST_EMAIL_ATTR).forEach((el) => {
    const email = el.getAttribute('data-email');
    if (email && isValidEmail(email)) {
      const name = el.getAttribute('data-name') || extractDisplayName(el) || '';
      if (!found.has(email.toLowerCase())) {
        found.set(email.toLowerCase(), { name, email: email.toLowerCase() });
      }
    }
  });

  // Strategy 2: mailto: links
  dialogEl.querySelectorAll(SELECTORS.GUEST_MAILTO).forEach((el) => {
    const href = el.getAttribute('href') || '';
    const email = href.replace('mailto:', '').split('?')[0].trim().toLowerCase();
    if (email && isValidEmail(email) && !found.has(email)) {
      const name = el.textContent.trim() || '';
      found.set(email, { name, email });
    }
  });

  // Strategy 3: scan all text nodes for email-shaped strings as a last resort
  if (found.size === 0) {
    const emailPattern = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;
    const walker = document.createTreeWalker(dialogEl, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const matches = node.textContent.match(emailPattern);
      if (matches) {
        matches.forEach((email) => {
          const lower = email.toLowerCase();
          if (!found.has(lower)) {
            found.set(lower, { name: '', email: lower });
          }
        });
      }
    }
  }

  return Array.from(found.values());
}

/**
 * Extract meeting duration from an event detail dialog element.
 * Returns { durationMinutes, isAllDay }.
 */
function parseDuration(dialogEl) {
  const text = dialogEl.textContent || '';

  // Check for all-day
  if (SELECTORS.ALL_DAY_PATTERN.test(text)) {
    return { durationMinutes: null, isAllDay: true };
  }

  // Walk through text content looking for a time range
  const walker = document.createTreeWalker(dialogEl, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const t = node.textContent;
    const match = t.match(SELECTORS.TIME_RANGE_PATTERN);
    if (match) {
      const durationMinutes = parseDurationMinutes(match[1], match[2]);
      if (durationMinutes && durationMinutes > 0) {
        return { durationMinutes, isAllDay: false };
      }
    }
  }

  return { durationMinutes: null, isAllDay: false };
}

/**
 * Try to detect the logged-in user's email domain from the page.
 * Returns the domain string (e.g. "acme.com") or null.
 */
function detectOrgDomain() {
  // Look for account-related aria-labels like "Google Account: Name (email@domain.com)"
  const candidates = document.querySelectorAll('a[aria-label], [data-email]');
  for (const el of candidates) {
    const label = el.getAttribute('aria-label') || el.getAttribute('data-email') || '';
    const match = label.match(/([a-zA-Z0-9._%+\-]+@([a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}))/);
    if (match) {
      return match[2].toLowerCase(); // return just the domain
    }
  }
  return null;
}

/**
 * Extract just the display name from an attendee element.
 * Uses the first short, non-email text node found via depth-first walk,
 * avoiding role/status labels like "Organizer", "Home", location strings.
 */
function extractDisplayName(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const text = node.textContent.trim();
    // A display name is non-empty, doesn't contain @, and is reasonably short
    if (text && !text.includes('@') && text.length <= 60) {
      return text;
    }
  }
  return '';
}

function isValidEmail(str) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);
}
