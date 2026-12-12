# Status — Table Grace

## What was built

Table Grace is a local-first wedding seating planner built as a static HTML/CSS/JavaScript app with no runtime dependencies, no CDN assets, no cloud calls, and no accounts.

Completed features:

- Drag-and-drop seating from the guest list to tables, between tables, and back to an unseat drop zone.
- Keyboard and touch-friendly table menus on every guest row as an alternative to dragging.
- Guest records with name, group/side, dietary notes, and accessibility notes.
- Table records with name, seat capacity, and step-free access flag.
- Instant over-capacity warnings on table cards, in the summary bar, and during moves.
- Accessible conflict announcements when a guest is added or moved to an over-capacity table, when a table is resized below its seated count, and when an import contains conflicts.
- Unseated guest count, total seats, dietary/access note counts, and step-free table count.
- Automatic saving to `localStorage` plus an explicit **Save now** action.
- JSON export as a local download and JSON import with validation and replace confirmation.
- Printable table cards with guest names, groups, dietary notes, accessibility notes, capacity warnings, unseated list, and the Asdale Dynamics, LLC credit.
- Search and filters for guest status and note type.
- Responsive layout, visible focus states, skip link, native dialogs, live announcements, and reduced-motion support.
- A fictional sample wedding that demonstrates table conflicts and unseated guests.
- Dependency-free local static server for running the app at `http://127.0.0.1:4173`.
- README with a Usage section and copy-paste commands, MIT LICENSE, and the required `idea.md` quality-gate file.

Critical-review improvements made after the first build:

- Renamed and expanded the README Usage section, added backup/move guidance, troubleshooting, accessibility limits, and an explicit "what it does not do" section.
- Tightened JSON import validation so required names and IDs must be strings, optional text fields cannot smuggle objects, and capacities reject booleans and other non-numeric values.
- Added accessible conflict feedback to guest creation/edit, table resizing, and imports.
- Added tests for missing-table assignments, direct table assignment, multi-conflict summaries, strict import types, and invalid capacities.
- Increased the smallest badge/note text sizes for readability.

## How to run

Requires Node.js 18 or newer. There is no build step and no dependency install.

```bash
cd wedding-seating-chart-webapp
npm test
npm start
```

Open **http://127.0.0.1:4173**.

To use another port:

```bash
PORT=8080 npm start
```

`index.html` also opens directly in a browser, though the local server gives more predictable `localStorage` behavior.

## Verification results

- **Automated tests:** `npm test` passes 22 of 22 tests offline. Coverage includes creation, assignment, unseating, table deletion, conflicts, multi-conflict summaries, filtering, missing-table rejection, strict import validation, JSON round-trips, and malformed/incompatible import rejection.
- **Desktop browser flow:** headless Chrome at 1440px loaded a fresh layout, loaded the sample, added a guest directly to an over-capacity table, verified the announced conflict, seated a guest with the keyboard-friendly table menu, moved a guest by drag-and-drop, unseated a guest, resized a table below its seated count and verified the new conflict announcement, searched the guest list, built the print view, reloaded, and restored the layout from `localStorage`. No uncaught exceptions or console errors were recorded.
- **Export/import:** clicking **Export JSON** downloaded a valid version 1 file with 27 guests, 4 tables, and the edited Terrace capacity. Re-importing that downloaded file restored it and announced the two remaining table conflicts.
- **Print:** generated a 2-page US Letter PDF with four table cards, two over-capacity warnings, dietary/access notes, the unseated list, and the Asdale Dynamics, LLC footer.
- **Mobile:** at 390px wide the document reported no horizontal overflow (`scrollWidth === innerWidth`), and all six header controls plus all four table cards remained available.
- **Direct file open:** `index.html` loaded successfully from `file://` with seating logic and controls working.
- **Syntax:** `node --check` passed for `js/seating.js`, `js/app.js`, and `scripts/serve.js`.

## Known gaps

- The layout is stored per browser profile. There is no cloud sync or multi-tab live sync by design; use **Export JSON** to back up or move it.
- There is no undo history. Removing a guest or table asks for confirmation, but a mistaken edit requires manual correction or re-import.
- Capacity checks count seats only. Accessibility and dietary notes are tracked and printed, but the planner does not certify an accessible venue or automatically validate every need.
- The app does not model room geometry, round versus rectangular tables, or seat positions. It is a seating list and capacity planner, not a floor-plan designer.
- Dragging uses the HTML drag-and-drop API. On touch devices, use the per-guest table menu instead.
- Printed output depends on the browser's print engine. Check the print preview before printing final cards.
- There is no CSV guest import; guests are added through the form or restored from a Table Grace JSON export.
- This is a planning aid, not legal, medical, or venue-accessibility advice.
