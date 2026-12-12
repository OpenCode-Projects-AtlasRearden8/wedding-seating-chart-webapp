# Table Grace

A local-first wedding seating planner for couples and volunteer wedding planners who are tired of juggling a spreadsheet, a screenshot of the venue, and a group text full of dietary notes.

Table Grace runs in the browser from a single folder. Drag guests onto tables (or use the table menu on each guest for keyboard and touch), keep dietary and accessibility notes beside each person, catch over-capacity tables immediately, print table cards, and back everything up as JSON. There is no account, no cloud sync, and no tracking.

Built by [Asdale Dynamics, LLC](https://dylanasdale.github.io).

## Why Table Grace

Most seating charts start as a spreadsheet and a screenshot. That works until the guest list changes, a table loses a chair, or someone's meal note gets buried in a column nobody checks. Table Grace keeps those details in one local workspace and makes capacity conflicts visible before the venue does.

It is a good fit if you want:

- A plan you can use offline, without creating an account.
- A guest list that stays on your computer instead of a vendor's server.
- A seating screen that still works when you are tired, distracted, or helping someone else plan.
- A printable backup you can hand to a caterer, venue coordinator, or co-planner.

## Features

- **Drag-and-drop seating.** Drag a guest from the guest list onto a table, drag them between tables, or drag them to the unseat area. Every guest also has a native table menu so the whole flow works with a keyboard or a touch screen.
- **Live capacity checks.** Each table shows seats used, seats left, and a clear warning when it is over capacity. The summary bar counts every conflict and extra seat.
- **Dietary and accessibility notes.** Notes stay attached to the guest and appear on table cards and printouts. Tables can be marked step-free.
- **Printable table cards.** A print stylesheet produces two-column table cards with guest names, groups, dietary notes, accessibility notes, and a list of guests who are not seated yet.
- **Local storage + JSON backup.** Changes save to `localStorage` in your browser. Export a JSON file for a backup or to move the plan to another computer, and import it back later.
- **Accessible layout.** Semantic headings, labeled controls, visible focus rings, a skip link, live announcements, keyboard-only seating controls, reduced-motion support, and high-contrast warning states.
- **No dependencies, no network.** Plain HTML, CSS, and JavaScript. No CDN, no analytics, no cloud calls, no personal data in the project files.

## Usage

Requires **Node.js 18 or newer**. There are no npm dependencies to install and no build step.

From the project folder, run the tests and start the local server:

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

Stop the server with `Ctrl+C`.

You can also open `index.html` directly in a modern browser. Running the local server is recommended because some browsers treat `file://` pages as a separate or temporary storage origin, which can make saved layouts harder to find later.

### Plan a wedding step by step

1. Rename the layout in the **Wedding name** field.
2. Select **Add table** and enter a name, seat count, and whether the table has step-free access. Repeat for each table.
3. Select **Add guest** and enter the guest's name, group, dietary notes, and accessibility notes. Use the **Group or side** field for things like "Bride's family," "College friends," or "Plus ones."
4. Seat a guest by dragging their row onto a table card, or by choosing a table from the menu on their row. Choose **Unseated** in that menu to remove them from a table.
5. Watch the **Capacity conflicts** card and the red table warnings. A move is allowed even when it creates a conflict, so you can rearrange first and fix the warning afterward.
6. Use the search box and the **Status** and **Notes** filters to focus on unseated guests, dietary needs, or accessibility needs.
7. Select **Print cards** for table cards, then choose your printer or **Save as PDF** in the browser print dialog.
8. Select **Export JSON** to download a backup. Keep it with your wedding planning files.
9. Select **Import JSON** on another computer or after clearing browser data to restore a layout.

**Load sample** fills the planner with a fictional wedding so you can try every feature. It deliberately includes one over-capacity table and two unseated guests. **New layout** starts a blank plan after a confirmation.

### Back up and move a layout

- **Export JSON** downloads a human-readable file such as `our-wedding-2026-10-10.json`.
- **Import JSON** replaces the current layout after you confirm. Export first if you need to keep the current plan.
- The JSON file is the portable copy. Clearing browser data, using a private window, or switching browsers can remove the `localStorage` copy.
- Import accepts Table Grace version 1 JSON files, including files with the `layout` wrapper created by **Export JSON**. Files over 2 MB are rejected.

## Printing

Select **Print cards** while the layout is open. The print view includes:

- One card per table with the table name, seat count, step-free status, and guest list.
- Dietary and accessibility notes for each seated guest.
- A capacity warning when a table is over its limit.
- A final "Not yet seated" section when guests still need a table.
- A footer with the Asdale Dynamics, LLC credit.

In the browser print dialog, choose your printer or **Save as PDF**. The cards use a two-column layout on paper; check the preview and choose portrait or landscape based on your printer's margins. Table cards are planner/reference cards, not individual place cards.

## Accessibility

Table Grace is designed to work without a mouse:

- Every guest row has a labeled table menu that seats or unseats the guest.
- Table edit and delete controls have descriptive accessible names.
- The capacity warning is exposed as text, not color alone.
- Seating changes, capacity conflicts, imports, and other actions are announced through a polite live region.
- Dialog forms use native `<dialog>`, labels, browser validation, and visible error messages.
- Focus styles are visible, the layout has a skip link, and reduced-motion preferences are respected.

Accessibility notes are for planning and communication. They are not a certification that a venue is accessible, and a human should review the final room setup with the venue.

## Privacy and data

- All layout data stays in your browser's `localStorage` under the key `tableGrace.layout.v1`.
- The app makes no network requests and loads no third-party fonts, scripts, or images.
- JSON exports are created locally with a browser download. Nothing is uploaded.
- The sample wedding is fictional. Do not place real guest data in project files, screenshots, or public repositories; use the app and its JSON export instead.

To remove the saved layout from a browser, select **New layout**, clear the site's storage in the browser settings, or use a private window. Export JSON first if you might need the layout again.

## Troubleshooting

**The page says browser storage is unavailable.** Some privacy modes and `file://` setups block `localStorage`. Use `npm start` and open the localhost address, or keep using the app and select **Export JSON** before closing it.

**Port 4173 is already in use.** Start on another port with `PORT=8080 npm start` and open the address printed in the terminal.

**An import file is rejected.** Table Grace only reads its own version 1 JSON backups. Check that the file is the original JSON download, not a spreadsheet, screenshot, or renamed text file.

**A table shows a conflict after I changed its size.** That is expected. Reducing seats below the number of seated guests keeps everyone at the table and raises a warning so you can move someone.

**The print preview looks cramped.** Check the paper size and margins in the print dialog. The layout uses two columns; switching between portrait and landscape can help with large tables or long notes.

## What Table Grace does not do

Table Grace is deliberately small and local. It does not provide cloud sync, accounts, multi-user editing, room geometry, round-table seat positions, CSV guest import, or automatic venue accessibility certification. It also does not send anything to a server, which is why the JSON export matters.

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
