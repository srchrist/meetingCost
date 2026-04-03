# Chrome Web Store — Listing Copy

Reference document for the meetingCost Chrome Web Store submission.

---

## Extension name

```
meetingCost
```

---

## Short description
*(132 character max — shown in search results)*

```
See the real cost of every meeting, right in Google Calendar. Based on your team's salaries and meeting duration.
```
*(113 characters)*

---

## Long description
*(Up to 16,000 characters — shown on the extension detail page)*

```
meetingCost overlays the estimated dollar cost of a meeting directly in Google Calendar, so you can make smarter decisions about which meetings are worth having.

HOW IT WORKS

Click any event in Google Calendar and meetingCost instantly adds a cost card to the top of the event detail panel showing:

• Total meeting cost in dollars
• Number of internal attendees counted
• Meeting duration
• A per-person breakdown with individual costs

Costs are calculated as: (annual salary ÷ working hours per year) × meeting duration. Simple, honest math.

SETUP IN SECONDS

Click the meetingCost icon in your toolbar and enter a colleague's email and annual salary. That's it — their salary is saved and applied automatically to every future meeting they attend. No re-entry needed.

You can also set a default salary for anyone who doesn't have a saved record. Their cost will be shown as an estimate (~$X est.) so you always know when a number is approximate.

ONLY YOUR ORG COUNTS

meetingCost automatically filters to attendees from your organization's domain. External guests, vendors, and clients are excluded from the cost calculation and shown separately so the numbers stay meaningful.

CONFIGURE YOUR WAY

• Set salaries per person by email — persists forever across all meetings
• Set a default salary for unknown attendees (default: $60,000/yr)
• Adjust working hours per year (default: 2,080)
• Change the currency symbol
• Import and export salaries as a CSV file for easy bulk setup
• Choose whether to show the per-person breakdown expanded or collapsed

COMPLETELY PRIVATE

meetingCost has no backend, no server, and no account. Everything stays on your device. Salary data is stored using Chrome's built-in storage — the same way your browser saves bookmarks and passwords. Nothing is ever transmitted to any third party.

The extension reads attendee information from Google Calendar events displayed in your browser in order to calculate costs. It never modifies your calendar, never records calendar data, and never sends any information anywhere.

KEEPS ITSELF CURRENT

If Google updates the Calendar UI and the extension stops reading attendee data correctly, all DOM selectors are centralized in one file — making it easy to patch quickly. The project is open source on GitHub.

PERMISSIONS EXPLAINED

• Storage: to save your salary data and settings locally
• Tabs: to refresh the cost display when you update a salary in settings, without requiring a page reload
• calendar.google.com: to inject the cost overlay into Google Calendar
```

---

## Category

**Productivity**

---

## Language

**English**

---

## Permissions justification
*(Filled in during submission — Google asks you to justify each permission)*

### `storage`
> meetingCost saves attendee salary data and user settings (default salary, org domain, currency, working hours) locally using chrome.storage.sync. This is the core function of the extension — without storage, no salary data can be persisted between sessions.

### `tabs`
> When the user saves or updates a salary in the extension's settings page or popup, meetingCost sends a message to any open Google Calendar tabs so the cost overlay refreshes immediately without requiring a manual page reload. This provides a seamless experience when the user updates rates mid-session.

### Host permission: `https://calendar.google.com/*`
> meetingCost operates exclusively on Google Calendar. It injects a cost overlay into the event detail panel and reads attendee email addresses and meeting times from the page in order to calculate and display meeting costs. No other sites are accessed.

---

## Privacy practices
*(Checked during submission)*

- [x] This item does not collect or use data related to users' personally identifiable information
- [x] This item does not collect or use data related to financial and payment information

> **Note:** While the extension stores salary data entered by the user, this data never leaves the user's device and is not collected by the developer. Select "The item does not collect user data" and explain in the data use disclosure that salary data is entered voluntarily by the user and stored locally only.

---

## Single-purpose description
*(One sentence describing the single purpose of the extension)*

```
meetingCost calculates and displays the estimated dollar cost of a Google Calendar meeting based on attendee salaries and meeting duration.
```

---

## Store icon

- Required: 128×128 PNG
- Use a clean, simple icon — a calendar with a dollar sign works well
- No text in the icon (too small to read)
- Transparent or white background preferred

## Screenshots (required — minimum 1)

Recommended screenshots:
1. **Main overlay** — an event detail panel with the meetingCost cost card visible at the top, showing a real dollar amount, attendee count, duration, and collapsed breakdown
2. **Breakdown expanded** — the same overlay with the per-person breakdown table open
3. **Settings page** — the options page showing the attendee salary table with a few entries

Screenshot specs: **1280×800** or **640×400** PNG or JPEG

## Promotional tile (optional but recommended)

- Small tile: **440×280** PNG or JPEG
- Text overlay: "Know what your meetings really cost"

---

## Developer information

- **Developer name:** Stephen Christensen
- **Developer email:** *(your email)*
- **Privacy policy URL:** `https://github.com/stephenchristensen/meetingCost/blob/main/docs/privacy-policy.md`
  *(or a GitHub Pages URL if you enable that for the repo)*

---

## Pre-submission checklist

- [ ] Privacy policy is hosted at a public URL
- [ ] Extension loads cleanly on a fresh Chrome profile with no console errors
- [ ] Cost overlay appears correctly on events with attendees
- [ ] Cost overlay handles all-day events gracefully (no dollar amount shown)
- [ ] Settings page saves and loads correctly
- [ ] Popup quick-add form saves a salary and triggers a refresh on open Calendar tabs
- [ ] CSV export produces a valid file; CSV import reads it back correctly
- [ ] Extension icon (128px) is finalized — not the blue placeholder square
- [ ] All three screenshot sizes are prepared
- [ ] Version in `manifest.json` is correct (`"version": "1.0.0"`)
- [ ] Zip file created from the project root (exclude `.git/` and `docs/`)
