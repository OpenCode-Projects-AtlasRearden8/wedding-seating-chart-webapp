"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const Seating = require("../js/seating.js");

function makeLayout() {
  const layout = Seating.createLayout("Dylan & Robin");
  const head = Seating.addTable(layout, {
    name: "Head Table",
    capacity: 4,
    accessible: true,
  });
  const garden = Seating.addTable(layout, {
    name: "Garden",
    capacity: 6,
    accessible: false,
  });
  const avery = Seating.addGuest(layout, {
    name: "Avery Quinn",
    group: "Couple",
    dietary: "Vegetarian",
    accessibility: "",
  });
  const jordan = Seating.addGuest(layout, {
    name: "Jordan Ellis",
    group: "Couple",
    dietary: "",
    accessibility: "Step-free route to the head table",
  });
  const mara = Seating.addGuest(layout, {
    name: "Mara Okafor",
    group: "Friends",
    dietary: "Gluten-free",
    accessibility: "",
  });
  const theo = Seating.addGuest(layout, {
    name: "Theo Park",
    group: "Family",
    dietary: "",
    accessibility: "",
  });
  return { layout, head, garden, avery, jordan, mara, theo };
}

test("createLayout sets a version, name, timestamp, and empty collections", function () {
  const layout = Seating.createLayout("  A Very Long   Engagement  ");
  assert.equal(layout.version, 1);
  assert.equal(layout.name, "A Very Long Engagement");
  assert.deepEqual(layout.tables, []);
  assert.deepEqual(layout.guests, []);
  assert.match(layout.updatedAt, /^\d{4}-\d{2}-\d{2}T/);
});

test("createLayout falls back to a friendly default name", function () {
  assert.equal(Seating.createLayout("   ").name, "Our Wedding");
});

test("tables and guests can be added and assigned", function () {
  const { layout, head, avery } = makeLayout();
  assert.equal(layout.tables.length, 2);
  assert.equal(layout.guests.length, 4);
  assert.equal(avery.tableId, null);

  Seating.assignGuest(layout, avery.id, head.id);
  assert.equal(avery.tableId, head.id);
  assert.deepEqual(
    Seating.getTableGuests(layout, head.id).map(function (guest) {
      return guest.name;
    }),
    ["Avery Quinn"]
  );
  assert.equal(Seating.getGuestTable(layout, avery.id).name, "Head Table");
});

test("unassigning a guest clears the table link", function () {
  const { layout, head, avery } = makeLayout();
  Seating.assignGuest(layout, avery.id, head.id);
  Seating.assignGuest(layout, avery.id, null);
  assert.equal(avery.tableId, null);
  assert.equal(Seating.getGuestTable(layout, avery.id), null);
});

test("capacity conflicts are flagged without blocking the move", function () {
  const { layout, head, avery, jordan, mara, theo } = makeLayout();
  Seating.assignGuest(layout, avery.id, head.id);
  Seating.assignGuest(layout, jordan.id, head.id);
  Seating.assignGuest(layout, mara.id, head.id);
  Seating.assignGuest(layout, theo.id, head.id);
  assert.equal(Seating.getCapacityConflicts(layout).length, 0);

  const fifth = Seating.addGuest(layout, { name: "Sam Rivera" });
  Seating.assignGuest(layout, fifth.id, head.id);

  const conflicts = Seating.getCapacityConflicts(layout);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].tableName, "Head Table");
  assert.equal(conflicts[0].seated, 5);
  assert.equal(conflicts[0].capacity, 4);
  assert.equal(conflicts[0].overBy, 1);

  const summary = Seating.getSummary(layout);
  assert.equal(summary.conflicts, 1);
  assert.equal(summary.overCapacitySeats, 1);
  assert.equal(summary.seated, 5);
  assert.equal(summary.unseated, 0);
});

test("table status reports remaining seats, fullness, and overage", function () {
  const { layout, head, avery, jordan, mara, theo } = makeLayout();
  let status = Seating.getTableStatus(layout, head.id);
  assert.equal(status.remaining, 4);
  assert.equal(status.isFull, false);
  assert.equal(status.isOver, false);
  assert.equal(status.accessible, true);

  Seating.assignGuest(layout, avery.id, head.id);
  Seating.assignGuest(layout, jordan.id, head.id);
  Seating.assignGuest(layout, mara.id, head.id);
  Seating.assignGuest(layout, theo.id, head.id);
  status = Seating.getTableStatus(layout, head.id);
  assert.equal(status.remaining, 0);
  assert.equal(status.isFull, true);
  assert.equal(status.isOver, false);
  assert.equal(status.overBy, 0);
});

test("summary counts seats, notes, step-free tables, and unseated guests", function () {
  const { layout, head, garden, avery, jordan, mara } = makeLayout();
  Seating.assignGuest(layout, avery.id, head.id);
  Seating.assignGuest(layout, jordan.id, garden.id);
  Seating.assignGuest(layout, mara.id, garden.id);

  const summary = Seating.getSummary(layout);
  assert.deepEqual(summary, {
    guests: 4,
    seated: 3,
    unseated: 1,
    tables: 2,
    totalCapacity: 10,
    conflicts: 0,
    overCapacitySeats: 0,
    dietaryNotes: 2,
    accessibilityNotes: 1,
    stepFreeTables: 1,
  });
});

test("filterGuests matches names and notes, and filters by status and note type", function () {
  const { layout, head, avery, jordan } = makeLayout();
  Seating.assignGuest(layout, avery.id, head.id);

  assert.deepEqual(
    Seating.filterGuests(layout, { query: "gluten" }).map(function (guest) {
      return guest.name;
    }),
    ["Mara Okafor"]
  );
  assert.deepEqual(
    Seating.filterGuests(layout, { status: "unseated" }).map(function (guest) {
      return guest.name;
    }),
    ["Jordan Ellis", "Mara Okafor", "Theo Park"]
  );
  assert.deepEqual(
    Seating.filterGuests(layout, { note: "accessibility" }).map(function (guest) {
      return guest.name;
    }),
    ["Jordan Ellis"]
  );
  assert.deepEqual(
    Seating.filterGuests(layout, { query: "friends" }).map(function (guest) {
      return guest.name;
    }),
    ["Mara Okafor"]
  );
  assert.equal(
    Seating.filterGuests(layout, { query: "does-not-exist" }).length,
    0
  );
  assert.equal(Seating.filterGuests(layout, {}).length, 4);
  assert.equal(Seating.filterGuests(layout, { status: "seated" }).length, 1);
  assert.equal(jordan.tableId, null);
});

test("updating a guest trims text and can move them to a table", function () {
  const { layout, garden, avery } = makeLayout();
  Seating.updateGuest(layout, avery.id, {
    name: "  Avery   Quinn-Smith ",
    group: " Couple ",
    dietary: " Vegan ",
    accessibility: " Needs a low-noise seat ",
    tableId: garden.id,
  });
  assert.equal(avery.name, "Avery Quinn-Smith");
  assert.equal(avery.group, "Couple");
  assert.equal(avery.dietary, "Vegan");
  assert.equal(avery.accessibility, "Needs a low-noise seat");
  assert.equal(avery.tableId, garden.id);
});

test("updating a table can rename, resize, and mark step-free access", function () {
  const { layout, garden } = makeLayout();
  Seating.updateTable(layout, garden.id, {
    name: "Rose Garden",
    capacity: 8,
    accessible: true,
  });
  assert.equal(garden.name, "Rose Garden");
  assert.equal(garden.capacity, 8);
  assert.equal(garden.accessible, true);
});

test("removing a table unseats its guests instead of deleting them", function () {
  const { layout, head, garden, avery, jordan } = makeLayout();
  Seating.assignGuest(layout, avery.id, head.id);
  Seating.assignGuest(layout, jordan.id, garden.id);
  const result = Seating.removeTable(layout, garden.id);
  assert.equal(result.unseated, 1);
  assert.equal(result.table.name, "Garden");
  assert.equal(layout.tables.length, 1);
  assert.equal(layout.guests.length, 4);
  assert.equal(jordan.tableId, null);
  assert.equal(avery.tableId, head.id);
  assert.equal(Seating.removeTable(layout, "missing"), null);
});

test("removing a guest returns the guest and leaves tables intact", function () {
  const { layout, head, avery } = makeLayout();
  Seating.assignGuest(layout, avery.id, head.id);
  const removed = Seating.removeGuest(layout, avery.id);
  assert.equal(removed.name, "Avery Quinn");
  assert.equal(layout.guests.length, 3);
  assert.equal(Seating.getTableGuests(layout, head.id).length, 0);
  assert.equal(Seating.removeGuest(layout, "missing"), null);
});

test("duplicate table names are rejected, ignoring case and extra spaces", function () {
  const { layout } = makeLayout();
  assert.throws(
    function () {
      Seating.addTable(layout, { name: "  head   table ", capacity: 4 });
    },
    /already exists/
  );
});

test("capacity and name validation rejects bad input", function () {
  const { layout } = makeLayout();
  assert.throws(function () {
    Seating.addTable(layout, { name: "", capacity: 4 });
  }, /name is required/);
  assert.throws(function () {
    Seating.addTable(layout, { name: "Patio", capacity: 0 });
  }, /capacity/);
  assert.throws(function () {
    Seating.addTable(layout, { name: "Patio", capacity: 2.5 });
  }, /capacity/);
  assert.throws(function () {
    Seating.addTable(layout, { name: "Patio", capacity: 101 });
  }, /capacity/);
  assert.throws(function () {
    Seating.addTable(layout, { name: "Patio", capacity: true });
  }, /capacity/);
  assert.throws(function () {
    Seating.addGuest(layout, { name: "   " });
  }, /name is required/);
  assert.throws(function () {
    Seating.assignGuest(layout, "missing", null);
  }, /Guest not found/);
});

test("assigning to a missing table is rejected without changing the guest", function () {
  const { layout, avery } = makeLayout();
  assert.throws(function () {
    Seating.assignGuest(layout, avery.id, "table-missing");
  }, /Table not found/);
  assert.equal(avery.tableId, null);
  assert.throws(function () {
    Seating.addGuest(layout, { name: "Sam Rivera", tableId: "table-missing" });
  }, /does not exist/);
  assert.equal(layout.guests.length, 4);
});

test("a guest can be created directly at an existing table", function () {
  const { layout, garden } = makeLayout();
  const guest = Seating.addGuest(layout, {
    name: "Sam Rivera",
    group: "Friends",
    tableId: garden.id,
  });
  assert.equal(guest.tableId, garden.id);
  assert.equal(Seating.getTableGuests(layout, garden.id).length, 1);
});

test("JSON export and import round-trip the complete layout", function () {
  const { layout, head, avery, jordan } = makeLayout();
  Seating.assignGuest(layout, avery.id, head.id);
  Seating.assignGuest(layout, jordan.id, head.id);

  const json = Seating.exportJSON(layout);
  const parsed = JSON.parse(json);
  assert.equal(parsed.app, "table-grace");
  assert.equal(parsed.layout.version, 1);

  const restored = Seating.parseJSON(json);
  assert.deepEqual(restored, layout);
  assert.equal(restored.guests[0].dietary, "Vegetarian");
  assert.equal(restored.guests[1].accessibility, "Step-free route to the head table");
});

test("parseJSON also accepts a bare layout object", function () {
  const { layout } = makeLayout();
  const restored = Seating.parseJSON(JSON.stringify(layout));
  assert.deepEqual(restored, layout);
});

test("parseJSON rejects malformed JSON and unsupported versions", function () {
  assert.throws(function () {
    Seating.parseJSON("{not json");
  }, /not valid JSON/);
  const layout = Seating.createLayout("Test");
  layout.version = 99;
  assert.throws(function () {
    Seating.parseJSON(JSON.stringify(layout));
  }, /Unsupported layout version/);
});

test("normalizeLayout rejects missing tables, duplicate ids, and bad table links", function () {
  const base = Seating.createLayout("Test");
  base.tables.push({
    id: "table-1",
    name: "One",
    capacity: 4,
    accessible: false,
  });
  const badLink = JSON.parse(JSON.stringify(base));
  badLink.guests.push({
    id: "guest-1",
    name: "Avery",
    group: "",
    dietary: "",
    accessibility: "",
    tableId: "table-missing",
  });
  assert.throws(function () {
    Seating.normalizeLayout(badLink);
  }, /refers to a table/);

  const duplicateTable = JSON.parse(JSON.stringify(base));
  duplicateTable.tables.push({
    id: "table-2",
    name: "one",
    capacity: 4,
    accessible: false,
  });
  assert.throws(function () {
    Seating.normalizeLayout(duplicateTable);
  }, /Duplicate table name/);

  const duplicateGuest = JSON.parse(JSON.stringify(base));
  duplicateGuest.guests.push(
    {
      id: "guest-1",
      name: "Avery",
      group: "",
      dietary: "",
      accessibility: "",
      tableId: null,
    },
    {
      id: "guest-1",
      name: "Jordan",
      group: "",
      dietary: "",
      accessibility: "",
      tableId: null,
    }
  );
  assert.throws(function () {
    Seating.normalizeLayout(duplicateGuest);
  }, /Duplicate guest id/);

  assert.throws(function () {
    Seating.normalizeLayout(null);
  }, /must be an object/);
});

test("normalizing a layout drops unknown fields and keeps only serializable data", function () {
  const { layout } = makeLayout();
  const dirty = JSON.parse(Seating.exportJSON(layout)).layout;
  dirty.tables[0].hidden = "nope";
  dirty.guests[0].hidden = "nope";
  dirty.guests[0].group = 42;
  dirty.guests[0].dietary = { note: "not a string" };
  const clean = Seating.normalizeLayout(dirty);
  assert.equal("hidden" in clean.tables[0], false);
  assert.equal("hidden" in clean.guests[0], false);
  assert.equal(clean.guests[0].group, "");
  assert.equal(clean.guests[0].dietary, "");
  assert.deepEqual(Object.keys(clean).sort(), [
    "guests",
    "name",
    "tables",
    "updatedAt",
    "version",
  ]);
});

test("normalizeLayout rejects non-string names and non-numeric capacities", function () {
  const badLayoutName = Seating.createLayout("Test");
  badLayoutName.name = 42;
  assert.throws(function () {
    Seating.normalizeLayout(badLayoutName);
  }, /Layout name is required/);

  const badCapacity = Seating.createLayout("Test");
  badCapacity.tables.push({
    id: "table-1",
    name: "One",
    capacity: true,
    accessible: false,
  });
  assert.throws(function () {
    Seating.normalizeLayout(badCapacity);
  }, /invalid capacity/);

  const badGuestName = Seating.createLayout("Test");
  badGuestName.guests.push({
    id: "guest-1",
    name: 42,
    group: "",
    dietary: "",
    accessibility: "",
    tableId: null,
  });
  assert.throws(function () {
    Seating.normalizeLayout(badGuestName);
  }, /missing a name/);
});
