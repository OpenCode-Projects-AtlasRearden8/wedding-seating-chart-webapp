# Status — Table Grace

## What was built

Table Grace is a local-first wedding seating planner built as a static HTML/CSS/JavaScript app with no runtime dependencies, no CDN assets, no cloud calls, and no accounts.

Completed features:

- Drag-and-drop seating from the guest list to tables, between tables, and back to an unseat drop zone.
- Keyboard and touch-friendly table menus on every guest row as an alternative to dragging.
- Guest records with name, group/side, dietary notes, and accessibility notes.
- Table records with name, seat capacity, and step-free access flag.
- Instant over-capacity warnings on table cards, in the summary bar, and during moves.
- Unseated guest count, total seats, dietary/access note counts, and step-free table count.
- Automatic saving to `localStorage` plus an explicit **Save now** action.
- JSON export as a local download and JSON import with validation and replace confirmation.
- Printable table cards with guest names, groups, dietary notes, accessibility notes, capacity warnings, unseated list, and the Asdale Dynamics, LLC credit.
- Search and filters for guest status and note type.
- Responsive layout, visible focus states, skip link, native dialogs, live announcements, and reduced-motion support.
- A fictional sample wedding that demonstrates a table conflict and unseated guests.
- Dependency-free local static server for running the app at `http://127.0.0.1:4173`.
- README, MIT LICENSE, and the required `idea.md` quality-gate file.

## How to run

Requires Node.js 18 or newer.

```bash
cd wedding-seating-chart-webapp
npm test
npm start
```

Open **http://127.0.0.1:4173**.

No `npm install` is needed because the project has no dependencies.

To use another port:

```bash
PORT=8080 npm start
```

`index.html` also opens directly in a browser, though the local server gives more predictable `localStorage` behavior.

## Verification results

- **Automated tests:** `npm test` passes 19 of 19 tests using `node --test` offline. Coverage includes creation, assignment, unseating, table deletion, conflicts, summaries, filtering, validation, JSON round-trips, and malformed import rejection.
- **Desktop browser flow:** headless Chrome at 1440px loaded the app, loaded the sample, added a guest through the dialog, seated a guest with the native table menu, moved a guest by simulated drag-and-drop, filtered the guest list, built the print view, reloaded, restored the layout from `localStorage`, and imported JSON. No uncaught exceptions or console errors were recorded.
- **Export:** clicking **Export JSON** produced `avery-jordan-sample-wedding-2026-12-12.json` containing `app: "table-grace"`, version 1, 27 guests, and 4 tables.
- **Print:** generated a 2-page US Letter PDF with four table cards, dietary/access notes, the over-capacity warning, the unseated list, and the Asdale Dynamics, LLC footer.
- **Mobile:** at 390px wide the document reported no horizontal overflow (`scrollWidth === innerWidth`), and the guest/table sections stacked correctly.
- **Direct file open:** `index.html` loaded successfully from `file://` with seating logic, controls, and browser storage status working.
- **Syntax:** `node --check` passed for `js/seating.js`, `js/app.js`, and `scripts/serve.js`.

## Known gaps

- The layout is stored per browser profile. There is no cloud sync by design; use **Export JSON** to back up or move it.
- There is no undo history. Removing a guest or table asks for confirmation, but a mistaken edit requires manual correction or re-import.
- Capacity checks count seats only. Accessibility and dietary notes are tracked and printed, but the planner does not certify an accessible venue or automatically validate every need.
- The app does not model room geometry, round versus rectangular tables, or seat positions. It is a seating list and capacity planner, not a floor-plan designer.
- Dragging uses the HTML drag-and-drop API. On touch devices, use the per-guest table menu instead.
- Printed output depends on the browser's print engine. Check the print preview before printing final cards.
- There is no CSV guest import; guests are added through the form or restored from a Table Grace JSON export.
