# Privacy Policy — meetingCost

**Last updated: April 3, 2026**

meetingCost is a Google Chrome extension that displays the estimated cost of a meeting based on attendee salaries configured by the user. This policy explains what data the extension accesses, how it is used, and how it is stored.

---

## What data the extension accesses

When you open an event detail panel in Google Calendar, meetingCost reads the following information directly from your browser:

- **Attendee email addresses** — used to look up saved salary records
- **Attendee display names** — used for display in the cost breakdown
- **Meeting start and end times** — used to calculate meeting duration
- **Your logged-in Google account's email domain** — used to identify which attendees belong to your organization

This information is read from the Google Calendar page displayed in your browser. It is processed locally and is never transmitted to any server.

---

## What data you enter

Through the extension's popup and settings page, you may enter:

- **Attendee email addresses and annual salaries** — stored locally so meetingCost can calculate costs for recurring attendees
- **A default annual salary** — used for attendees without a saved record
- **Organization domain, currency symbol, and working hours per year** — configuration preferences

---

## How data is stored

All data entered into meetingCost is stored using **`chrome.storage.sync`**, a browser-native storage API provided by Google Chrome. This means:

- Data is stored on your device and, if Chrome Sync is enabled, synced across your own Chrome instances via your Google account
- **No data is stored on any server owned or operated by meetingCost or its developer**
- No third-party services, analytics platforms, or advertising networks are used

---

## What data is NOT collected

meetingCost does **not**:

- Collect, transmit, or store your Google Calendar events, attendee lists, or any calendar content on any server
- Record or log any salary data outside of your own device
- Use cookies, tracking pixels, or any form of analytics
- Share any information with third parties
- Require you to create an account or provide any personal information to the developer

---

## Sensitive data

Salary information is considered sensitive personal data. meetingCost stores salary data solely on your device (and within your own Chrome Sync account if enabled). You are responsible for ensuring that the device and Chrome profile where meetingCost is installed are appropriately secured, particularly in shared or work-managed environments.

---

## Data deletion

To delete all data stored by meetingCost:

1. Open Chrome and navigate to `chrome://extensions`
2. Find meetingCost and click **Remove**

Removing the extension permanently deletes all locally stored salary data and settings. If Chrome Sync has propagated this data to other devices, removing the extension on those devices will delete it there as well.

Alternatively, you can clear individual records from the extension's Settings page without uninstalling.

---

## Children's privacy

meetingCost is intended for professional use by adults. It does not knowingly collect any information from children under the age of 13.

---

## Changes to this policy

If this policy is updated, the "Last updated" date at the top of this page will be revised. Continued use of the extension after any changes constitutes acceptance of the updated policy.

---

## Contact

If you have questions about this privacy policy, please open an issue on the [GitHub repository](https://github.com/stephenchristensen/meetingCost).
