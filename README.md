# meetingCost

A Google Chrome extension that overlays the real cost of a meeting directly in Google Calendar — calculated from your team's salaries and the meeting's duration.

---

## How it works

When you click any event in Google Calendar, meetingCost injects a cost card at the top of the event detail panel. It:

1. Reads the attendee list and meeting duration from the event
2. Looks up each internal attendee's annual salary (configured by you)
3. Calculates `(salary ÷ 2,080 hrs) × meeting duration` per person
4. Displays the total cost and a per-person breakdown

Only attendees from your organization's domain are counted — external guests are excluded automatically.

All salary data is stored locally on your device. No data is ever sent to any server.

---

## Installation

### From the Chrome Web Store
*Coming soon.*

### Manual (developer mode)
1. Clone or download this repository
2. Open `chrome://extensions` in Chrome
3. Enable **Developer mode** (toggle in the top-right corner)
4. Click **Load unpacked** and select the project folder
5. Navigate to [Google Calendar](https://calendar.google.com) and click any event

---

## Setup

On first use, meetingCost will try to detect your organization's domain from your logged-in Google account. You can confirm or change this in settings.

### Configure salaries

**Quick add** — click the meetingCost icon in the Chrome toolbar, enter an email and annual salary, and hit Save.

**Full settings** — click the ⚙ gear icon in any cost overlay, or right-click the extension icon → *Options*. From here you can:
- Set your organization's domain (e.g. `acme.com`)
- Set a default salary for attendees without a saved record (default: $60,000/yr)
- Add, edit, or delete individual attendee salaries
- Import or export salaries as a CSV file
- Configure working hours per year (default: 2,080)
- Change the currency symbol

### Salary persistence

Salaries are saved by email address and persist across all meetings. Once you save `john@yourcompany.com` at $95,000/yr, that salary is applied to every future meeting John attends — no re-entry needed. Salaries sync across your Chrome instances via your Google account's built-in sync.

---

## Cost calculation

```
hourly rate  = annual salary ÷ working hours per year
per-person   = hourly rate ÷ 60 × duration in minutes
total cost   = sum of all internal attendees' per-person costs
```

If any attendee doesn't have a saved salary, the configured default salary is used and the total is shown as `~$X est.` to indicate an estimate.

---

## Privacy

- **No backend.** This extension has no server, no account system, and no analytics.
- **No data leaves your device.** Salary data and settings are stored in `chrome.storage.sync`, which is managed entirely by your own Google account.
- **Read-only.** The extension reads event details from Google Calendar's UI but never modifies, sends, or records any calendar data.

See the full [Privacy Policy](docs/privacy-policy.md).

---

## Permissions

| Permission | Why it's needed |
|---|---|
| `storage` | Save salary data and settings locally |
| `tabs` | Refresh the cost overlay when you update a salary in settings |
| `calendar.google.com` | Inject the cost overlay into Google Calendar |

---

## Contributing

Pull requests welcome. The most useful contribution is keeping the Google Calendar DOM selectors up to date — Google changes their UI periodically. All selectors live in [`src/shared/constants.js`](src/shared/constants.js) so they can be patched in one place.

---

## License

MIT
