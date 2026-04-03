// Pure cost calculation logic — no DOM access.

/**
 * Calculate the total cost of a meeting.
 *
 * @param {Array<{name: string, email: string}>} attendees
 * @param {number} durationMinutes
 * @param {Object} rates  - { [email]: { name, salary } }
 * @param {number} defaultSalary - annual salary in $ for unknown attendees
 * @param {number} workingHoursPerYear - default 2080
 * @param {string} orgDomain - only count attendees from this domain
 * @returns {{ totalCost: number, isEstimate: boolean, internalCount: number, externalCount: number, breakdown: Array }}
 */
function calculateMeetingCost(attendees, durationMinutes, rates, defaultSalary, workingHoursPerYear, orgDomain) {
  const hoursPerYear = workingHoursPerYear || DEFAULT_WORKING_HOURS_PER_YEAR;

  // Separate internal vs external attendees
  const internal = [];
  const external = [];

  for (const a of attendees) {
    const email = (a.email || '').toLowerCase().trim();
    if (!email) continue;

    // Skip Google resource calendars
    if (email.endsWith('@resource.calendar.google.com')) continue;

    if (orgDomain && !email.endsWith('@' + orgDomain.toLowerCase())) {
      external.push(a);
    } else {
      internal.push(a);
    }
  }

  let totalCost = 0;
  let isEstimate = false;
  const breakdown = [];

  for (const a of internal) {
    const email = a.email.toLowerCase().trim();
    const entry = rates[email];
    let salary, usedDefault;

    if (entry && entry.salary != null) {
      salary = entry.salary;
      usedDefault = false;
    } else {
      salary = defaultSalary;
      usedDefault = true;
      isEstimate = true;
    }

    const hourlyRate = salary / hoursPerYear;
    const cost = (hourlyRate / 60) * durationMinutes;
    totalCost += cost;

    breakdown.push({
      name: a.name || (entry && entry.name) || email,
      email,
      salary,
      hourlyRate,
      cost,
      usedDefault,
    });
  }

  return {
    totalCost,
    isEstimate,
    internalCount: internal.length,
    externalCount: external.length,
    breakdown,
  };
}

/**
 * Format a dollar amount as a currency string.
 * Uses abbreviated format for amounts >= $1000 in badge contexts.
 */
function formatCurrency(amount, currency, abbreviated) {
  const sym = currency || DEFAULT_CURRENCY;
  if (abbreviated && amount >= 1000) {
    return sym + (amount / 1000).toFixed(1) + 'k';
  }
  return sym + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Parse two time strings into a duration in minutes.
 * Handles cases where start time has no AM/PM (e.g. "8:00 – 9:30am").
 * Infers start period from the end period when missing.
 */
function parseDurationMinutes(startStr, endStr) {
  const clean = (s) => s.trim().toUpperCase().replace(/\u202F/g, ' ');

  const parseTimeWithPeriod = (str, period) => {
    const match = str.match(/(\d{1,2}):(\d{2})/);
    if (!match) return null;
    let h = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    if (period === 'AM' && h === 12) h = 0;
    if (period === 'PM' && h !== 12) h += 12;
    return h * 60 + m;
  };

  const endClean = clean(endStr);
  const endPeriodMatch = endClean.match(/(AM|PM)/);
  if (!endPeriodMatch) return null;
  const endPeriod = endPeriodMatch[1];
  const end = parseTimeWithPeriod(endClean, endPeriod);
  if (end == null) return null;

  const startClean = clean(startStr);
  const startPeriodMatch = startClean.match(/(AM|PM)/);

  let start;
  if (startPeriodMatch) {
    // Start has explicit AM/PM
    start = parseTimeWithPeriod(startClean, startPeriodMatch[1]);
  } else {
    // No AM/PM on start — try same period as end first, then the opposite
    const candidate = parseTimeWithPeriod(startClean, endPeriod);
    if (candidate != null && candidate < end) {
      start = candidate;
    } else {
      // Try the opposite period (meeting spans AM→PM, e.g. 11:00am – 12:30pm)
      const altPeriod = endPeriod === 'AM' ? 'PM' : 'AM';
      start = parseTimeWithPeriod(startClean, altPeriod);
    }
  }

  if (start == null) return null;

  let diff = end - start;
  if (diff <= 0) diff += 24 * 60; // crosses midnight
  return diff;
}
