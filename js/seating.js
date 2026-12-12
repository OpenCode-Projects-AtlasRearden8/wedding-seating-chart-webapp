(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Seating = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const VERSION = 1;
  const MAX_NAME = 120;
  const MAX_GROUP = 80;
  const MAX_NOTE = 400;
  const MAX_CAPACITY = 100;
  const MIN_CAPACITY = 1;

  let fallbackCounter = 0;

  function newId(prefix) {
    if (
      typeof globalThis !== "undefined" &&
      globalThis.crypto &&
      typeof globalThis.crypto.randomUUID === "function"
    ) {
      return prefix + "-" + globalThis.crypto.randomUUID();
    }
    fallbackCounter += 1;
    return (
      prefix + "-" + Date.now().toString(36) + "-" + fallbackCounter.toString(36)
    );
  }

  function cleanText(value, maxLength) {
    if (value === null || value === undefined) {
      return "";
    }
    return String(value).replace(/\s+/g, " ").trim().slice(0, maxLength);
  }

  function optionalText(value, maxLength) {
    return typeof value === "string" ? cleanText(value, maxLength) : "";
  }

  function parseCapacity(value) {
    if (typeof value !== "number" && typeof value !== "string") {
      throw new Error(
        "Table capacity must be a whole number between " +
          MIN_CAPACITY +
          " and " +
          MAX_CAPACITY +
          "."
      );
    }
    const text = typeof value === "string" ? value.trim() : value;
    if (text === "") {
      throw new Error(
        "Table capacity must be a whole number between " +
          MIN_CAPACITY +
          " and " +
          MAX_CAPACITY +
          "."
      );
    }
    const capacity = Number(text);
    if (
      !Number.isInteger(capacity) ||
      capacity < MIN_CAPACITY ||
      capacity > MAX_CAPACITY
    ) {
      throw new Error(
        "Table capacity must be a whole number between " +
          MIN_CAPACITY +
          " and " +
          MAX_CAPACITY +
          "."
      );
    }
    return capacity;
  }

  function touch(layout) {
    layout.updatedAt = new Date().toISOString();
  }

  function createLayout(name) {
    return {
      version: VERSION,
      name: cleanText(name, MAX_NAME) || "Our Wedding",
      updatedAt: new Date().toISOString(),
      tables: [],
      guests: [],
    };
  }

  function findTable(layout, tableId) {
    return layout.tables.find(function (table) {
      return table.id === tableId;
    });
  }

  function findGuest(layout, guestId) {
    return layout.guests.find(function (guest) {
      return guest.id === guestId;
    });
  }

  function hasOtherTableWithName(layout, name, exceptId) {
    const needle = name.toLowerCase();
    return layout.tables.some(function (table) {
      return (
        table.id !== exceptId && table.name.toLowerCase() === needle
      );
    });
  }

  function addTable(layout, data) {
    const input = data || {};
    const name = cleanText(input.name, MAX_NAME);
    if (!name) {
      throw new Error("Table name is required.");
    }
    if (hasOtherTableWithName(layout, name, null)) {
      throw new Error('A table named "' + name + '" already exists.');
    }
    const table = {
      id: newId("table"),
      name: name,
      capacity: parseCapacity(input.capacity),
      accessible: Boolean(input.accessible),
    };
    layout.tables.push(table);
    touch(layout);
    return table;
  }

  function updateTable(layout, tableId, data) {
    const table = findTable(layout, tableId);
    if (!table) {
      throw new Error("Table not found.");
    }
    const input = data || {};
    if (Object.prototype.hasOwnProperty.call(input, "name")) {
      const name = cleanText(input.name, MAX_NAME);
      if (!name) {
        throw new Error("Table name is required.");
      }
      if (hasOtherTableWithName(layout, name, tableId)) {
        throw new Error('A table named "' + name + '" already exists.');
      }
      table.name = name;
    }
    if (Object.prototype.hasOwnProperty.call(input, "capacity")) {
      table.capacity = parseCapacity(input.capacity);
    }
    if (Object.prototype.hasOwnProperty.call(input, "accessible")) {
      table.accessible = Boolean(input.accessible);
    }
    touch(layout);
    return table;
  }

  function removeTable(layout, tableId) {
    const index = layout.tables.findIndex(function (table) {
      return table.id === tableId;
    });
    if (index === -1) {
      return null;
    }
    const table = layout.tables.splice(index, 1)[0];
    let unseated = 0;
    layout.guests.forEach(function (guest) {
      if (guest.tableId === tableId) {
        guest.tableId = null;
        unseated += 1;
      }
    });
    touch(layout);
    return { table: table, unseated: unseated };
  }

  function addGuest(layout, data) {
    const input = data || {};
    const name = cleanText(input.name, MAX_NAME);
    if (!name) {
      throw new Error("Guest name is required.");
    }
    let tableId = null;
    if (input.tableId !== null && input.tableId !== undefined && input.tableId !== "") {
      if (!findTable(layout, input.tableId)) {
        throw new Error("The selected table does not exist.");
      }
      tableId = input.tableId;
    }
    const guest = {
      id: newId("guest"),
      name: name,
      group: cleanText(input.group, MAX_GROUP),
      dietary: cleanText(input.dietary, MAX_NOTE),
      accessibility: cleanText(input.accessibility, MAX_NOTE),
      tableId: tableId,
    };
    layout.guests.push(guest);
    touch(layout);
    return guest;
  }

  function updateGuest(layout, guestId, data) {
    const guest = findGuest(layout, guestId);
    if (!guest) {
      throw new Error("Guest not found.");
    }
    const input = data || {};
    if (Object.prototype.hasOwnProperty.call(input, "name")) {
      const name = cleanText(input.name, MAX_NAME);
      if (!name) {
        throw new Error("Guest name is required.");
      }
      guest.name = name;
    }
    if (Object.prototype.hasOwnProperty.call(input, "group")) {
      guest.group = cleanText(input.group, MAX_GROUP);
    }
    if (Object.prototype.hasOwnProperty.call(input, "dietary")) {
      guest.dietary = cleanText(input.dietary, MAX_NOTE);
    }
    if (Object.prototype.hasOwnProperty.call(input, "accessibility")) {
      guest.accessibility = cleanText(input.accessibility, MAX_NOTE);
    }
    if (Object.prototype.hasOwnProperty.call(input, "tableId")) {
      if (input.tableId === null || input.tableId === "") {
        guest.tableId = null;
      } else if (!findTable(layout, input.tableId)) {
        throw new Error("The selected table does not exist.");
      } else {
        guest.tableId = input.tableId;
      }
    }
    touch(layout);
    return guest;
  }

  function removeGuest(layout, guestId) {
    const index = layout.guests.findIndex(function (guest) {
      return guest.id === guestId;
    });
    if (index === -1) {
      return null;
    }
    const guest = layout.guests.splice(index, 1)[0];
    touch(layout);
    return guest;
  }

  function assignGuest(layout, guestId, tableId) {
    const guest = findGuest(layout, guestId);
    if (!guest) {
      throw new Error("Guest not found.");
    }
    if (tableId === null || tableId === undefined || tableId === "") {
      guest.tableId = null;
    } else {
      if (!findTable(layout, tableId)) {
        throw new Error("Table not found.");
      }
      guest.tableId = tableId;
    }
    touch(layout);
    return guest;
  }

  function getTableGuests(layout, tableId) {
    return layout.guests.filter(function (guest) {
      return guest.tableId === tableId;
    });
  }

  function getGuestTable(layout, guestId) {
    const guest = findGuest(layout, guestId);
    if (!guest || !guest.tableId) {
      return null;
    }
    return findTable(layout, guest.tableId) || null;
  }

  function getTableStatus(layout, tableId) {
    const table = findTable(layout, tableId);
    if (!table) {
      return null;
    }
    const seated = getTableGuests(layout, tableId).length;
    return {
      table: table,
      seated: seated,
      capacity: table.capacity,
      remaining: table.capacity - seated,
      overBy: Math.max(0, seated - table.capacity),
      isFull: seated >= table.capacity,
      isOver: seated > table.capacity,
      accessible: Boolean(table.accessible),
    };
  }

  function getCapacityConflicts(layout) {
    return layout.tables
      .map(function (table) {
        const seated = getTableGuests(layout, table.id).length;
        return {
          tableId: table.id,
          tableName: table.name,
          capacity: table.capacity,
          seated: seated,
          overBy: Math.max(0, seated - table.capacity),
        };
      })
      .filter(function (item) {
        return item.overBy > 0;
      });
  }

  function getUnseatedGuests(layout) {
    return layout.guests.filter(function (guest) {
      return !guest.tableId;
    });
  }

  function getSummary(layout) {
    const seated = layout.guests.filter(function (guest) {
      return Boolean(guest.tableId);
    }).length;
    const conflicts = getCapacityConflicts(layout);
    return {
      guests: layout.guests.length,
      seated: seated,
      unseated: layout.guests.length - seated,
      tables: layout.tables.length,
      totalCapacity: layout.tables.reduce(function (total, table) {
        return total + table.capacity;
      }, 0),
      conflicts: conflicts.length,
      overCapacitySeats: conflicts.reduce(function (total, conflict) {
        return total + conflict.overBy;
      }, 0),
      dietaryNotes: layout.guests.filter(function (guest) {
        return Boolean(guest.dietary);
      }).length,
      accessibilityNotes: layout.guests.filter(function (guest) {
        return Boolean(guest.accessibility);
      }).length,
      stepFreeTables: layout.tables.filter(function (table) {
        return table.accessible;
      }).length,
    };
  }

  function filterGuests(layout, options) {
    const input = options || {};
    const query = cleanText(input.query, 200).toLowerCase();
    const status = input.status || "all";
    const note = input.note || "all";
    return layout.guests.filter(function (guest) {
      if (status === "seated" && !guest.tableId) {
        return false;
      }
      if (status === "unseated" && guest.tableId) {
        return false;
      }
      if (note === "dietary" && !guest.dietary) {
        return false;
      }
      if (note === "accessibility" && !guest.accessibility) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = [
        guest.name,
        guest.group,
        guest.dietary,
        guest.accessibility,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.indexOf(query) !== -1;
    });
  }

  function normalizeLayout(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new Error("Layout data must be an object.");
    }
    if (input.version !== VERSION) {
      throw new Error(
        "Unsupported layout version. This app reads version " + VERSION + " files."
      );
    }
    if (typeof input.name !== "string") {
      throw new Error("Layout name is required.");
    }
    const name = cleanText(input.name, MAX_NAME);
    if (!name) {
      throw new Error("Layout name is required.");
    }
    if (!Array.isArray(input.tables)) {
      throw new Error("Layout tables must be an array.");
    }
    if (!Array.isArray(input.guests)) {
      throw new Error("Layout guests must be an array.");
    }

    const tableIds = new Set();
    const tableNames = new Set();
    const tables = input.tables.map(function (table, index) {
      if (!table || typeof table !== "object" || Array.isArray(table)) {
        throw new Error("Table " + (index + 1) + " is not a valid object.");
      }
      if (typeof table.id !== "string") {
        throw new Error("Table " + (index + 1) + " is missing an id.");
      }
      const id = cleanText(table.id, 100);
      if (!id) {
        throw new Error("Table " + (index + 1) + " is missing an id.");
      }
      if (tableIds.has(id)) {
        throw new Error("Duplicate table id: " + id);
      }
      tableIds.add(id);
      if (typeof table.name !== "string") {
        throw new Error("Table " + (index + 1) + " is missing a name.");
      }
      const tableName = cleanText(table.name, MAX_NAME);
      if (!tableName) {
        throw new Error("Table " + (index + 1) + " is missing a name.");
      }
      const lowerName = tableName.toLowerCase();
      if (tableNames.has(lowerName)) {
        throw new Error('Duplicate table name: "' + tableName + '"');
      }
      tableNames.add(lowerName);
      let capacity;
      try {
        capacity = parseCapacity(table.capacity);
      } catch (error) {
        throw new Error(
          'Table "' + tableName + '" has an invalid capacity.'
        );
      }
      return {
        id: id,
        name: tableName,
        capacity: capacity,
        accessible: Boolean(table.accessible),
      };
    });

    const guestIds = new Set();
    const guests = input.guests.map(function (guest, index) {
      if (!guest || typeof guest !== "object" || Array.isArray(guest)) {
        throw new Error("Guest " + (index + 1) + " is not a valid object.");
      }
      if (typeof guest.id !== "string") {
        throw new Error("Guest " + (index + 1) + " is missing an id.");
      }
      const id = cleanText(guest.id, 100);
      if (!id) {
        throw new Error("Guest " + (index + 1) + " is missing an id.");
      }
      if (guestIds.has(id)) {
        throw new Error("Duplicate guest id: " + id);
      }
      guestIds.add(id);
      if (typeof guest.name !== "string") {
        throw new Error("Guest " + (index + 1) + " is missing a name.");
      }
      const guestName = cleanText(guest.name, MAX_NAME);
      if (!guestName) {
        throw new Error("Guest " + (index + 1) + " is missing a name.");
      }
      let tableId = null;
      if (guest.tableId !== null && guest.tableId !== undefined && guest.tableId !== "") {
        tableId = String(guest.tableId);
        if (!tableIds.has(tableId)) {
          throw new Error(
            'Guest "' + guestName + '" refers to a table that is not in the file.'
          );
        }
      }
      return {
        id: id,
        name: guestName,
        group: optionalText(guest.group, MAX_GROUP),
        dietary: optionalText(guest.dietary, MAX_NOTE),
        accessibility: optionalText(guest.accessibility, MAX_NOTE),
        tableId: tableId,
      };
    });

    return {
      version: VERSION,
      name: name,
      updatedAt:
        typeof input.updatedAt === "string"
          ? input.updatedAt
          : new Date().toISOString(),
      tables: tables,
      guests: guests,
    };
  }

  function exportJSON(layout) {
    const payload = {
      app: "table-grace",
      exportedAt: new Date().toISOString(),
      layout: {
        version: VERSION,
        name: layout.name,
        updatedAt: layout.updatedAt,
        tables: layout.tables.map(function (table) {
          return {
            id: table.id,
            name: table.name,
            capacity: table.capacity,
            accessible: Boolean(table.accessible),
          };
        }),
        guests: layout.guests.map(function (guest) {
          return {
            id: guest.id,
            name: guest.name,
            group: guest.group,
            dietary: guest.dietary,
            accessibility: guest.accessibility,
            tableId: guest.tableId,
          };
        }),
      },
    };
    return JSON.stringify(payload, null, 2);
  }

  function parseJSON(text) {
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (error) {
      throw new Error("That file is not valid JSON.");
    }
    const raw = parsed && parsed.layout ? parsed.layout : parsed;
    return normalizeLayout(raw);
  }

  return {
    VERSION: VERSION,
    MAX_CAPACITY: MAX_CAPACITY,
    createLayout: createLayout,
    addTable: addTable,
    updateTable: updateTable,
    removeTable: removeTable,
    addGuest: addGuest,
    updateGuest: updateGuest,
    removeGuest: removeGuest,
    assignGuest: assignGuest,
    getTableGuests: getTableGuests,
    getGuestTable: getGuestTable,
    getTableStatus: getTableStatus,
    getCapacityConflicts: getCapacityConflicts,
    getUnseatedGuests: getUnseatedGuests,
    getSummary: getSummary,
    filterGuests: filterGuests,
    normalizeLayout: normalizeLayout,
    exportJSON: exportJSON,
    parseJSON: parseJSON,
  };
});
