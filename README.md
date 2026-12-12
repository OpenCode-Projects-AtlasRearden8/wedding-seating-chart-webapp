# Table Grace

A local-first wedding seating planner for couples and volunteer wedding planners who are tired of juggling a spreadsheet, a screenshot of the venue, and a group text full of dietary notes.

Table Grace runs in the browser from a single folder. Drag guests onto tables (or use the table menu on each guest for keyboard and touch), keep dietary and accessibility notes beside each person, catch over-capacity tables immediately, print table cards, and back everything up as JSON. There is no account, no cloud sync, and no tracking.

Built by [Asdale Dynamics, LLC](https://dylanasdale.github.io).

## Features

- **Drag-and-drop seating.** Drag a guest from the guest list onto a table, drag them between tables, or drag them to the unseat area. Every guest also has a native table menu so the whole flow works with a keyboard.
- **Live capacity checks.** Each table shows seats used, seats left, and a clear warning when it is over capacity. The summary bar counts every conflict and extra seat.
- **Dietary and accessibility notes.** Notes stay attached to the guest and appear on table cards and printouts. Tables can be marked step-free.
- **Printable table cards.** A print stylesheet produces two-column table cards with guest names, groups, dietary notes, accessibility notes, and a list of guests who are not seated yet.
- **Local storage + JSON backup.** Changes save to `localStorage` in your browser. Export a JSON file for a backup or to move the plan to another computer, and import it back later.
- **Accessible layout.** Semantic headings, labeled controls, visible focus rings, a skip link, live announcements, keyboard-only seating controls, reduced-motion support, and high-contrast warning states.
- **No dependencies, no network.** Plain HTML, CSS, and JavaScript. No CDN, no analytics, no cloud calls, no personal data in the project files.

## Quick start

Requires Node.js 18 or newer. There are no npm dependencies to install.

```bash
cd wedding-seating-chart-webapp
npm test
npm start
```

Then open **http://127.0.0.1:4173** in your browser.

To use a different port:

```bash
PORT=8080 npm start
```

You can also open `index.html` directly in a modern browser. Running the local server is recommended because some browsers treat `file://` pages as a separate or temporary storage origin, which can make saved layouts harder to find later.

## How to use

1. Rename the layout in the **Wedding name** field.
2. Select **Add table** and enter a name, seat count, and whether the table has step-free access.
3. Select **Add guest** and enter the guest's name, group, dietary notes, and accessibility notes.
4. Seat a guest by dragging their row onto a table card or by choosing a table from the menu on their row.
5. Watch the **Capacity conflicts** card and the red table warnings. A move is allowed even when it creates a conflict, so you can rearrange first and resolve the warning afterward.
6. Select **Print cards** for table cards, then choose your printer or **Save as PDF** in the browser print dialog.
7. Select **Export JSON** to download a backup. Keep it with your wedding planning files.
8. Select **Import JSON** on another computer or after clearing browser data to restore a layout.

**Load sample** fills the planner with a fictional wedding so you can try every feature. It deliberately includes one over-capacity table and two unseated guests.

## Privacy and data

- All layout data stays in your browser's `localStorage` under the key `tableGrace.layout.v1`.
- The app makes no network requests and loads no third-party fonts, scripts, or images.
- JSON exports are created locally with a browser download. Nothing is uploaded.
- The sample wedding is fictional. Do not place real guest data in project files, screenshots, or public repositories; use the app and its JSON export instead.

To remove the saved layout from a browser, select **New layout**, clear the site's storage in the browser settings, or use a private window. Export JSON first if you might need the layout again.

## Printing

Select **Print cards** while the layout is open. The print view includes:

- One card per table with the table name, seat count, step-free status, and guest list.
- Dietary and accessibility notes for each seated guest.
- A capacity warning when a table is over its limit.
- A final "Not yet seated" section when guests still need a table.
- A footer with the Asdale Dynamics, LLC credit.

In the browser print dialog, choose your printer or **Save as PDF**. For best results, use portrait or landscape as your printer prefers; the cards use a two-column layout on paper.

## Accessibility

Table Grace is designed to work without a mouse:

- Every guest row has a labeled table menu that seats or unseats the guest.
- Table edit and delete controls have descriptive accessible names.
- The capacity warning is exposed as text, not color alone.
- The seating summary and drag alternatives are announced through a polite live region.
- Dialog forms use native `<dialog>`, labels, and browser validation.
- Focus styles are visible, and reduced-motion preferences are respected.

If you find an accessibility barrier, please open an issue in the project repository.

## Tests

The seating logic is covered by Node's built-in test runner. The suite runs offline and needs no browser.

```bash
npm test
```

The tests cover table and guest creation, capacity conflicts, unseating behavior, table deletion, summary counts, filtering, input validation, JSON export/import round-trips, and import rejection for malformed or incompatible files.

## Project structure

```text
index.html              App markup, dialogs, and print container
css/styles.css          Screen, responsive, and print styles
js/seating.js           Pure seating logic, validation, import/export
js/app.js               Browser UI, drag-and-drop, storage, printing
assets/favicon.svg      Local favicon
scripts/serve.js        Dependency-free local static server
tests/seating.test.js   Node test suite for seating logic
```

## Browser support

Table Grace targets current versions of Chrome, Edge, Firefox, and Safari. It uses `<dialog>`, CSS grid, `localStorage`, and the `FileReader` API. JavaScript must be enabled.

## License

MIT License. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.

Table Grace is built and maintained by **Asdale Dynamics, LLC** — beginner-friendly AI education, practical tools, and local-first software.
