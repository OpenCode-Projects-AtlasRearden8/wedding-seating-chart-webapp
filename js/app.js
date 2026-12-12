(function () {
  "use strict";

  const Seating = window.Seating;
  if (!Seating) {
    throw new Error("Table Grace could not load its seating logic.");
  }

  const STORAGE_KEY = "tableGrace.layout.v1";
  const $ = function (selector) {
    return document.querySelector(selector);
  };

  const layoutNameInput = $("#layout-name");
  const saveStatus = $("#save-status");
  const guestList = $("#guest-list");
  const guestEmpty = $("#guest-empty");
  const guestCount = $("#guest-count");
  const tableGrid = $("#table-grid");
  const tableEmpty = $("#table-empty");
  const tableCount = $("#table-count");
  const guestSearch = $("#guest-search");
  const statusFilter = $("#status-filter");
  const noteFilter = $("#note-filter");
  const unseatDrop = $("#unseat-drop");
  const liveRegion = $("#live-region");
  const toast = $("#toast");
  const conflictStat = $("#conflict-stat");
  const guestDialog = $("#guest-dialog");
  const guestForm = $("#guest-form");
  const guestDialogTitle = $("#guest-dialog-title");
  const guestIdInput = $("#guest-id");
  const guestNameInput = $("#guest-name");
  const guestGroupInput = $("#guest-group");
  const guestTableInput = $("#guest-table");
  const guestDietaryInput = $("#guest-dietary");
  const guestAccessibilityInput = $("#guest-accessibility");
  const guestFormError = $("#guest-form-error");
  const guestSubmit = $("#guest-submit");
  const guestDeleteButton = $("#guest-delete-button");
  const tableDialog = $("#table-dialog");
  const tableForm = $("#table-form");
  const tableDialogTitle = $("#table-dialog-title");
  const tableIdInput = $("#table-id");
  const tableNameInput = $("#table-name");
  const tableCapacityInput = $("#table-capacity");
  const tableAccessibleInput = $("#table-accessible");
  const tableFormError = $("#table-form-error");
  const tableSubmit = $("#table-submit");
  const tableDeleteButton = $("#table-delete-button");
  const importFileInput = $("#import-file");
  const printArea = $("#print-area");

  let layout = Seating.createLayout("Our Wedding");
  let dragGuestId = null;
  let toastTimer = null;
  let nameSaveTimer = null;
  let storageAvailable = true;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  function button(label, className) {
    const node = el("button", className, label);
    node.type = "button";
    return node;
  }

  function formatTime(date) {
    try {
      return new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "2-digit",
      }).format(date);
    } catch (error) {
      return date.toLocaleTimeString();
    }
  }

  function formatDate(date) {
    try {
      return new Intl.DateTimeFormat(undefined, {
        dateStyle: "long",
      }).format(date);
    } catch (error) {
      return date.toLocaleDateString();
    }
  }

  function plural(count, singular, pluralWord) {
    return count + " " + (count === 1 ? singular : pluralWord || singular + "s");
  }

  function setSaveStatus(message, isError) {
    saveStatus.textContent = message;
    saveStatus.classList.toggle("is-error", Boolean(isError));
  }

  function announce(message, isWarning) {
    liveRegion.textContent = "";
    window.setTimeout(function () {
      liveRegion.textContent = message;
    }, 20);

    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.classList.toggle("is-warning", Boolean(isWarning));
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 3400);
  }

  function saveLayout() {
    if (!storageAvailable) {
      setSaveStatus(
        "Not saved — browser storage is unavailable. Use Export JSON.",
        true
      );
      return false;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, Seating.exportJSON(layout));
      setSaveStatus("Saved locally at " + formatTime(new Date()), false);
      return true;
    } catch (error) {
      storageAvailable = false;
      setSaveStatus(
        "Not saved — browser storage is unavailable. Use Export JSON.",
        true
      );
      return false;
    }
  }

  function readStoredLayout() {
    let raw;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      storageAvailable = false;
      return {
        layout: Seating.createLayout("Our Wedding"),
        notice:
          "Browser storage is unavailable. You can still use the planner; export JSON to keep your work.",
        warning: true,
        fromStorage: false,
      };
    }
    if (!raw) {
      return {
        layout: Seating.createLayout("Our Wedding"),
        notice: "",
        warning: false,
        fromStorage: false,
      };
    }
    try {
      return {
        layout: Seating.parseJSON(raw),
        notice: "",
        warning: false,
        fromStorage: true,
      };
    } catch (error) {
      return {
        layout: Seating.createLayout("Our Wedding"),
        notice:
          "The saved layout in this browser could not be read, so a fresh layout was opened. Import a JSON backup if you have one.",
        warning: true,
        fromStorage: false,
      };
    }
  }

  function fillTableSelect(select, selectedTableId) {
    select.replaceChildren();
    const unseated = el("option", null, "Unseated");
    unseated.value = "";
    select.appendChild(unseated);
    layout.tables.forEach(function (table) {
      const seated = Seating.getTableGuests(layout, table.id).length;
      const option = el(
        "option",
        null,
        table.name + " (" + seated + "/" + table.capacity + ")"
      );
      option.value = table.id;
      select.appendChild(option);
    });
    select.value = selectedTableId || "";
    if (select.value !== (selectedTableId || "")) {
      select.value = "";
    }
  }

  function tableName(tableId) {
    const table = layout.tables.find(function (item) {
      return item.id === tableId;
    });
    return table ? table.name : "the table";
  }

  function findGuest(guestId) {
    return layout.guests.find(function (guest) {
      return guest.id === guestId;
    });
  }

  function findTable(tableId) {
    return layout.tables.find(function (table) {
      return table.id === tableId;
    });
  }

  function renderStats() {
    const summary = Seating.getSummary(layout);
    $("#stat-guests").textContent = summary.guests;
    $("#stat-notes").textContent =
      summary.dietaryNotes +
      " dietary · " +
      summary.accessibilityNotes +
      " access";
    $("#stat-seated").textContent = summary.seated;
    $("#stat-seats").textContent = summary.totalCapacity + " total seats";
    $("#stat-unseated").textContent = summary.unseated;
    $("#stat-tables").textContent = summary.tables;
    $("#stat-stepfree").textContent = summary.stepFreeTables + " step-free";
    $("#stat-conflicts").textContent = summary.conflicts;
    $("#stat-conflict-detail").textContent =
      summary.conflicts === 0
        ? "Every table fits"
        : summary.overCapacitySeats +
          " extra " +
          (summary.overCapacitySeats === 1 ? "seat" : "seats") +
          " to resolve";
    conflictStat.classList.toggle("has-conflict", summary.conflicts > 0);
  }

  function makeBadge(className, label, text) {
    const badge = el("span", "badge " + className, label + text);
    badge.title = label + text;
    return badge;
  }

  function handleDragStart(event, guestId) {
    dragGuestId = guestId;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", guestId);
    }
    const row = event.currentTarget;
    window.setTimeout(function () {
      row.classList.add("is-dragging");
    }, 0);
  }

  function handleDragEnd(event) {
    dragGuestId = null;
    event.currentTarget.classList.remove("is-dragging");
    document.querySelectorAll(".drop-active").forEach(function (node) {
      node.classList.remove("drop-active");
    });
  }

  function dropGuestOnTable(event, tableId) {
    event.preventDefault();
    event.currentTarget.classList.remove("drop-active");
    const guestId =
      dragGuestId ||
      (event.dataTransfer && event.dataTransfer.getData("text/plain"));
    dragGuestId = null;
    if (!guestId) {
      return;
    }
    const guest = findGuest(guestId);
    if (!guest) {
      announce("That guest is no longer in the list.", true);
      refresh();
      return;
    }
    try {
      const previousTable = guest.tableId;
      Seating.assignGuest(layout, guestId, tableId);
      const table = findTable(tableId);
      const status = Seating.getTableStatus(layout, tableId);
      let message = "Seated " + guest.name + " at " + table.name + ".";
      let warning = false;
      if (status.overBy > 0) {
        message +=
          " Heads up: " +
          table.name +
          " is " +
          status.overBy +
          " " +
          (status.overBy === 1 ? "seat" : "seats") +
          " over capacity.";
        warning = true;
      } else if (!status.isFull && previousTable !== tableId) {
        message +=
          " " +
          status.remaining +
          " " +
          (status.remaining === 1 ? "seat" : "seats") +
          " left.";
      }
      refresh(message, warning);
      restoreGuestFocus(guestId);
    } catch (error) {
      announce(error.message, true);
    }
  }

  function restoreGuestFocus(guestId) {
    window.requestAnimationFrame(function () {
      const rows = guestList.querySelectorAll(".guest-row");
      for (let index = 0; index < rows.length; index += 1) {
        if (rows[index].dataset.guestId === guestId) {
          const select = rows[index].querySelector(".assign-select");
          if (select) {
            select.focus();
          }
          return;
        }
      }
    });
  }

  function restoreTableFocus(tableId) {
    window.requestAnimationFrame(function () {
      const cards = tableGrid.querySelectorAll(".table-card");
      for (let index = 0; index < cards.length; index += 1) {
        if (cards[index].dataset.tableId === tableId) {
          const edit = cards[index].querySelector(".edit-table");
          if (edit) {
            edit.focus();
          }
          return;
        }
      }
    });
  }

  function makeDropTarget(element, tableId) {
    element.addEventListener("dragover", function (event) {
      event.preventDefault();
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "move";
      }
      element.classList.add("drop-active");
    });
    element.addEventListener("dragleave", function (event) {
      if (!element.contains(event.relatedTarget)) {
        element.classList.remove("drop-active");
      }
    });
    element.addEventListener("drop", function (event) {
      dropGuestOnTable(event, tableId);
    });
  }

  function renderGuestList() {
    const filtered = Seating.filterGuests(layout, {
      query: guestSearch.value,
      status: statusFilter.value,
      note: noteFilter.value,
    });

    guestCount.textContent =
      filtered.length === layout.guests.length
        ? plural(layout.guests.length, "guest")
        : filtered.length + " of " + plural(layout.guests.length, "guest");

    if (layout.guests.length === 0) {
      guestEmpty.hidden = false;
      guestEmpty.textContent =
        "No guests yet. Add a guest to start building your seating plan.";
    } else if (filtered.length === 0) {
      guestEmpty.hidden = false;
      guestEmpty.textContent =
        "No guests match this view. Try a different search or filter.";
    } else {
      guestEmpty.hidden = true;
    }

    guestList.replaceChildren();

    filtered.forEach(function (guest) {
      const row = el("li", "guest-row");
      row.dataset.guestId = guest.id;
      row.draggable = true;

      const handle = el("span", "drag-handle", "⠿");
      handle.setAttribute("aria-hidden", "true");

      const main = el("div", "guest-main");
      const topLine = el("div", "guest-topline");
      topLine.appendChild(el("span", "guest-name", guest.name));
      if (guest.group) {
        topLine.appendChild(el("span", "group-tag", guest.group));
      }
      if (!guest.tableId) {
        topLine.appendChild(el("span", "badge badge-unseated", "Unseated"));
      }
      main.appendChild(topLine);

      if (guest.dietary || guest.accessibility) {
        const badges = el("div", "badges");
        if (guest.dietary) {
          badges.appendChild(
            makeBadge("badge-dietary", "Dietary: ", guest.dietary)
          );
        }
        if (guest.accessibility) {
          badges.appendChild(
            makeBadge("badge-access", "Access: ", guest.accessibility)
          );
        }
        main.appendChild(badges);
      }

      const controls = el("div", "guest-controls");
      const select = el("select", "assign-select");
      select.setAttribute("aria-label", "Seat " + guest.name + " at");
      fillTableSelect(select, guest.tableId);
      select.addEventListener("change", function () {
        try {
          if (select.value) {
            Seating.assignGuest(layout, guest.id, select.value);
            const table = findTable(select.value);
            const status = Seating.getTableStatus(layout, table.id);
            let message = "Seated " + guest.name + " at " + table.name + ".";
            let warning = false;
            if (status.overBy > 0) {
              message +=
                " Heads up: " +
                table.name +
                " is " +
                status.overBy +
                " " +
                (status.overBy === 1 ? "seat" : "seats") +
                " over capacity.";
              warning = true;
            }
            refresh(message, warning);
            restoreGuestFocus(guest.id);
          } else {
            Seating.assignGuest(layout, guest.id, null);
            refresh(guest.name + " is now unseated.");
            restoreGuestFocus(guest.id);
          }
        } catch (error) {
          announce(error.message, true);
          renderGuestList();
        }
      });
      controls.appendChild(select);

      const editButton = button("Edit", "edit-guest");
      editButton.setAttribute("aria-label", "Edit " + guest.name);
      editButton.addEventListener("click", function () {
        openGuestDialog(guest);
      });
      controls.appendChild(editButton);

      const removeButton = button("Remove", "remove-guest");
      removeButton.setAttribute("aria-label", "Remove " + guest.name);
      removeButton.addEventListener("click", function () {
        if (
          window.confirm(
            "Remove " +
              guest.name +
              " from the guest list? They will also leave their table."
          )
        ) {
          Seating.removeGuest(layout, guest.id);
          refresh("Removed " + guest.name + ".");
          $("#add-guest-button").focus();
        }
      });
      controls.appendChild(removeButton);

      main.appendChild(controls);

      row.appendChild(handle);
      row.appendChild(main);
      row.addEventListener("dragstart", function (event) {
        handleDragStart(event, guest.id);
      });
      row.addEventListener("dragend", handleDragEnd);

      guestList.appendChild(row);
    });
  }

  function renderTables() {
    const summary = Seating.getSummary(layout);
    tableCount.textContent =
      plural(layout.tables.length, "table") +
      " · " +
      summary.totalCapacity +
      " total seats";
    tableEmpty.hidden = layout.tables.length > 0;
    tableGrid.replaceChildren();

    layout.tables.forEach(function (table) {
      const status = Seating.getTableStatus(layout, table.id);
      const card = el("article", "table-card");
      card.dataset.tableId = table.id;
      if (status.isOver) {
        card.classList.add("is-over");
      }

      const header = el("div", "table-card-header");
      const titleWrap = el("div", "table-title-wrap");
      titleWrap.appendChild(el("h3", "table-title", table.name));
      const metaText =
        status.seated +
        " of " +
        table.capacity +
        " seated" +
        (table.accessible ? " · Step-free" : "");
      titleWrap.appendChild(el("p", "table-meta", metaText));
      header.appendChild(titleWrap);

      const actions = el("div", "table-actions");
      const editButton = button("Edit", "edit-table");
      editButton.setAttribute("aria-label", "Edit table " + table.name);
      editButton.addEventListener("click", function () {
        openTableDialog(table);
      });
      actions.appendChild(editButton);
      const deleteButton = button("Delete", "delete-table");
      deleteButton.setAttribute("aria-label", "Delete table " + table.name);
      deleteButton.addEventListener("click", function () {
        const seated = Seating.getTableGuests(layout, table.id).length;
        const warning =
          seated > 0
            ? " " + plural(seated, "guest") + " will be unseated."
            : "";
        if (
          window.confirm(
            "Delete the table " + table.name + "?" + warning
          )
        ) {
          const result = Seating.removeTable(layout, table.id);
          refresh(
            "Deleted " +
              table.name +
              (result && result.unseated
                ? ". " + plural(result.unseated, "guest") + " unseated."
                : ".")
          );
          $("#add-table-button").focus();
        }
      });
      actions.appendChild(deleteButton);
      header.appendChild(actions);
      card.appendChild(header);

      const track = el("div", "capacity-track");
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", "Seats filled at " + table.name);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", String(table.capacity));
      track.setAttribute("aria-valuenow", String(Math.min(status.seated, table.capacity)));
      const fill = el("span", "capacity-fill");
      fill.style.width =
        Math.min(100, (status.seated / table.capacity) * 100) + "%";
      track.appendChild(fill);
      card.appendChild(track);

      if (status.isOver) {
        card.appendChild(
          el(
            "p",
            "table-warning",
            "Over capacity by " +
              status.overBy +
              " " +
              (status.overBy === 1 ? "seat" : "seats")
          )
        );
      } else if (status.isFull) {
        card.appendChild(el("p", "table-warning is-full", "Table is full"));
      }

      if (table.accessible) {
        card.appendChild(el("span", "table-stepfree", "Step-free access"));
      }

      const seatedGuests = Seating.getTableGuests(layout, table.id);
      if (seatedGuests.length === 0) {
        card.appendChild(
          el(
            "p",
            "table-placeholder",
            "Drag a guest here or pick this table from the guest list."
          )
        );
      } else {
        const list = el("ul", "seated-list");
        seatedGuests.forEach(function (guest) {
          const chip = el("li", "seated-guest");
          chip.dataset.guestId = guest.id;
          chip.draggable = true;

          const handle = el("span", "drag-handle", "⠿");
          handle.setAttribute("aria-hidden", "true");
          chip.appendChild(handle);

          const chipMain = el("div", "seated-guest-main");
          chipMain.appendChild(
            el("span", "seated-guest-name", guest.name)
          );
          const notes = [];
          if (guest.dietary) {
            notes.push("Dietary: " + guest.dietary);
          }
          if (guest.accessibility) {
            notes.push("Access: " + guest.accessibility);
          }
          if (notes.length > 0) {
            chipMain.appendChild(
              el("span", "seated-guest-notes", notes.join(" · "))
            );
          }
          chip.appendChild(chipMain);

          const removeButton = button("×", "unseat-guest");
          removeButton.setAttribute(
            "aria-label",
            "Unseat " + guest.name + " from " + table.name
          );
          removeButton.addEventListener("click", function () {
            Seating.assignGuest(layout, guest.id, null);
            refresh(guest.name + " is now unseated.");
          });
          chip.appendChild(removeButton);

          chip.addEventListener("dragstart", function (event) {
            handleDragStart(event, guest.id);
          });
          chip.addEventListener("dragend", handleDragEnd);
          list.appendChild(chip);
        });
        card.appendChild(list);
      }

      makeDropTarget(card, table.id);
      tableGrid.appendChild(card);
    });
  }

  function renderAll() {
    renderStats();
    renderGuestList();
    renderTables();
  }

  function refresh(message, warning) {
    renderAll();
    saveLayout();
    if (message) {
      announce(message, warning);
    }
  }

  function capacityWarningFor(tableId) {
    const status = Seating.getTableStatus(layout, tableId);
    if (!status || status.overBy <= 0) {
      return "";
    }
    return (
      " Heads up: " +
      status.table.name +
      " is " +
      status.overBy +
      " " +
      (status.overBy === 1 ? "seat" : "seats") +
      " over capacity."
    );
  }

  function conflictSummaryMessage(summary) {
    if (summary.conflicts <= 0) {
      return "";
    }
    return (
      " " +
      summary.conflicts +
      " " +
      (summary.conflicts === 1 ? "table is" : "tables are") +
      " over capacity; review the red warnings."
    );
  }

  function openGuestDialog(guest) {
    guestFormError.hidden = true;
    guestFormError.textContent = "";
    fillTableSelect(guestTableInput, guest ? guest.tableId : null);
    if (guest) {
      guestDialogTitle.textContent = "Edit guest";
      guestIdInput.value = guest.id;
      guestNameInput.value = guest.name;
      guestGroupInput.value = guest.group;
      guestDietaryInput.value = guest.dietary;
      guestAccessibilityInput.value = guest.accessibility;
      guestSubmit.textContent = "Save guest";
      guestDeleteButton.hidden = false;
    } else {
      guestDialogTitle.textContent = "Add guest";
      guestIdInput.value = "";
      guestNameInput.value = "";
      guestGroupInput.value = "";
      guestDietaryInput.value = "";
      guestAccessibilityInput.value = "";
      guestSubmit.textContent = "Add guest";
      guestDeleteButton.hidden = true;
    }
    guestDialog.showModal();
    window.setTimeout(function () {
      guestNameInput.focus();
    }, 0);
  }

  function openTableDialog(table) {
    tableFormError.hidden = true;
    tableFormError.textContent = "";
    if (table) {
      tableDialogTitle.textContent = "Edit table";
      tableIdInput.value = table.id;
      tableNameInput.value = table.name;
      tableCapacityInput.value = String(table.capacity);
      tableAccessibleInput.checked = Boolean(table.accessible);
      tableSubmit.textContent = "Save table";
      tableDeleteButton.hidden = false;
    } else {
      tableDialogTitle.textContent = "Add table";
      tableIdInput.value = "";
      tableNameInput.value = "Table " + (layout.tables.length + 1);
      tableCapacityInput.value = "8";
      tableAccessibleInput.checked = false;
      tableSubmit.textContent = "Add table";
      tableDeleteButton.hidden = true;
    }
    tableDialog.showModal();
    window.setTimeout(function () {
      tableNameInput.focus();
      tableNameInput.select();
    }, 0);
  }

  guestForm.addEventListener("submit", function (event) {
    event.preventDefault();
    guestFormError.hidden = true;
    const data = {
      name: guestNameInput.value,
      group: guestGroupInput.value,
      dietary: guestDietaryInput.value,
      accessibility: guestAccessibilityInput.value,
      tableId: guestTableInput.value || null,
    };
    try {
      if (guestIdInput.value) {
        const guest = Seating.updateGuest(layout, guestIdInput.value, data);
        let message = "Updated " + guest.name + ".";
        let warning = false;
        if (guest.tableId) {
          const table = findTable(guest.tableId);
          message += " Seated at " + table.name + ".";
          const capacityMessage = capacityWarningFor(guest.tableId);
          if (capacityMessage) {
            message += capacityMessage;
            warning = true;
          }
        }
        guestDialog.close();
        refresh(message, warning);
        restoreGuestFocus(guest.id);
      } else {
        const guest = Seating.addGuest(layout, data);
        let message = "Added " + guest.name + ".";
        let warning = false;
        if (guest.tableId) {
          const table = findTable(guest.tableId);
          message += " Seated at " + table.name + ".";
          const capacityMessage = capacityWarningFor(guest.tableId);
          if (capacityMessage) {
            message += capacityMessage;
            warning = true;
          }
        }
        guestDialog.close();
        refresh(message, warning);
        restoreGuestFocus(guest.id);
      }
    } catch (error) {
      guestFormError.textContent = error.message;
      guestFormError.hidden = false;
    }
  });

  guestDeleteButton.addEventListener("click", function () {
    const guest = findGuest(guestIdInput.value);
    if (!guest) {
      return;
    }
    if (
      window.confirm(
        "Remove " + guest.name + " from the guest list? They will also leave their table."
      )
    ) {
      Seating.removeGuest(layout, guest.id);
      guestDialog.close();
      refresh("Removed " + guest.name + ".");
      $("#add-guest-button").focus();
    }
  });

  tableForm.addEventListener("submit", function (event) {
    event.preventDefault();
    tableFormError.hidden = true;
    const data = {
      name: tableNameInput.value,
      capacity: tableCapacityInput.value,
      accessible: tableAccessibleInput.checked,
    };
    try {
      if (tableIdInput.value) {
        const table = Seating.updateTable(layout, tableIdInput.value, data);
        let message = "Updated " + table.name + ".";
        let warning = false;
        const capacityMessage = capacityWarningFor(table.id);
        if (capacityMessage) {
          message += capacityMessage;
          warning = true;
        }
        tableDialog.close();
        refresh(message, warning);
        restoreTableFocus(table.id);
      } else {
        const table = Seating.addTable(layout, data);
        tableDialog.close();
        refresh(
          "Added " +
            table.name +
            " with " +
            plural(table.capacity, "seat") +
            "."
        );
        restoreTableFocus(table.id);
      }
    } catch (error) {
      tableFormError.textContent = error.message;
      tableFormError.hidden = false;
    }
  });

  tableDeleteButton.addEventListener("click", function () {
    const table = findTable(tableIdInput.value);
    if (!table) {
      return;
    }
    const seated = Seating.getTableGuests(layout, table.id).length;
    const warning =
      seated > 0 ? " " + plural(seated, "guest") + " will be unseated." : "";
    if (window.confirm("Delete the table " + table.name + "?" + warning)) {
      const result = Seating.removeTable(layout, table.id);
      tableDialog.close();
      refresh(
        "Deleted " +
          table.name +
          (result && result.unseated
            ? ". " + plural(result.unseated, "guest") + " unseated."
            : ".")
      );
      $("#add-table-button").focus();
    }
  });

  document.querySelectorAll("[data-close-dialog]").forEach(function (closeButton) {
    closeButton.addEventListener("click", function () {
      const dialog = document.getElementById(
        closeButton.getAttribute("data-close-dialog")
      );
      if (dialog) {
        dialog.close();
      }
    });
  });

  $("#add-guest-button").addEventListener("click", function () {
    openGuestDialog(null);
  });

  $("#add-table-button").addEventListener("click", function () {
    openTableDialog(null);
  });

  guestSearch.addEventListener("input", renderGuestList);
  statusFilter.addEventListener("change", renderGuestList);
  noteFilter.addEventListener("change", renderGuestList);

  layoutNameInput.addEventListener("input", function () {
    layout.name = layoutNameInput.value;
    layout.updatedAt = new Date().toISOString();
    setSaveStatus("Saving locally…", false);
    window.clearTimeout(nameSaveTimer);
    nameSaveTimer = window.setTimeout(function () {
      layout.name = layoutNameInput.value.trim() || "Our Wedding";
      saveLayout();
    }, 500);
  });

  layoutNameInput.addEventListener("blur", function () {
    window.clearTimeout(nameSaveTimer);
    layout.name = layoutNameInput.value.replace(/\s+/g, " ").trim() || "Our Wedding";
    layoutNameInput.value = layout.name;
    layout.updatedAt = new Date().toISOString();
    saveLayout();
  });

  unseatDrop.addEventListener("dragover", function (event) {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = "move";
    }
    unseatDrop.classList.add("drop-active");
  });

  unseatDrop.addEventListener("dragleave", function (event) {
    if (!unseatDrop.contains(event.relatedTarget)) {
      unseatDrop.classList.remove("drop-active");
    }
  });

  unseatDrop.addEventListener("drop", function (event) {
    event.preventDefault();
    unseatDrop.classList.remove("drop-active");
    const guestId =
      dragGuestId ||
      (event.dataTransfer && event.dataTransfer.getData("text/plain"));
    dragGuestId = null;
    if (!guestId) {
      return;
    }
    const guest = findGuest(guestId);
    if (!guest) {
      return;
    }
    try {
      Seating.assignGuest(layout, guest.id, null);
      refresh(guest.name + " is now unseated.");
    } catch (error) {
      announce(error.message, true);
    }
  });

  $("#save-button").addEventListener("click", function () {
    if (saveLayout()) {
      announce("Layout saved in this browser.");
    } else {
      announce(
        "Could not save to browser storage. Use Export JSON to keep a copy.",
        true
      );
    }
  });

  function slugifyName(name) {
    const slug = name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
    return slug || "table-grace-layout";
  }

  function downloadText(filename, text) {
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  $("#export-button").addEventListener("click", function () {
    const date = new Date().toISOString().slice(0, 10);
    const filename = slugifyName(layout.name) + "-" + date + ".json";
    try {
      downloadText(filename, Seating.exportJSON(layout));
      announce("Downloaded " + filename + ". Keep it somewhere safe.");
    } catch (error) {
      announce("Could not create the export file.", true);
    }
  });

  $("#import-button").addEventListener("click", function () {
    importFileInput.click();
  });

  importFileInput.addEventListener("change", function () {
    const file = importFileInput.files && importFileInput.files[0];
    importFileInput.value = "";
    if (!file) {
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      announce("That file is larger than 2 MB and was not imported.", true);
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const imported = Seating.parseJSON(String(reader.result));
        if (
          !isLayoutEmpty(layout) &&
          !window.confirm(
            "Importing will replace the current layout. Export a backup first if you need it. Continue?"
          )
        ) {
          return;
        }
        layout = imported;
        syncLayoutName();
        const importedSummary = Seating.getSummary(layout);
        const conflictMessage = conflictSummaryMessage(importedSummary);
        refresh(
          "Imported " +
            layout.name +
            " with " +
            plural(layout.guests.length, "guest") +
            "." +
            conflictMessage,
          Boolean(conflictMessage)
        );
      } catch (error) {
        announce(error.message, true);
      }
    };
    reader.onerror = function () {
      announce("That file could not be read.", true);
    };
    reader.readAsText(file);
  });

  $("#print-button").addEventListener("click", function () {
    buildPrintArea();
    const originalTitle = document.title;
    document.title = layout.name + " — table cards";
    const restore = function () {
      document.title = originalTitle;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
  });

  function buildPrintArea() {
    printArea.replaceChildren();
    const generated = new Date();

    const header = el("header", "print-header");
    header.appendChild(el("h1", null, layout.name));
    header.appendChild(
      el(
        "p",
        null,
        "Table cards · " +
          formatDate(generated) +
          " · " +
          plural(layout.tables.length, "table") +
          " · " +
          plural(layout.guests.length, "guest")
      )
    );
    printArea.appendChild(header);

    if (layout.tables.length === 0) {
      printArea.appendChild(
        el(
          "p",
          "print-empty",
          "No tables have been added yet. Add tables and seat guests before printing."
        )
      );
    } else {
      const grid = el("div", "print-grid");
      layout.tables.forEach(function (table) {
        const seated = Seating.getTableGuests(layout, table.id);
        const card = el("article", "print-card");
        card.appendChild(el("h2", null, table.name));
        card.appendChild(
          el(
            "p",
            "print-card-meta",
            seated.length +
              " of " +
              table.capacity +
              " seats" +
              (table.accessible ? " · Step-free access" : "")
          )
        );
        if (seated.length > table.capacity) {
          card.appendChild(
            el(
              "p",
              "print-warning",
              "Over capacity by " + (seated.length - table.capacity)
            )
          );
        }
        if (seated.length === 0) {
          card.appendChild(el("p", "print-empty", "No guests seated yet."));
        } else {
          const list = el("ul");
          seated.forEach(function (guest) {
            const item = el("li");
            item.appendChild(el("span", "print-guest-name", guest.name));
            if (guest.group) {
              item.appendChild(
                el("span", "print-guest-group", " · " + guest.group)
              );
            }
            if (guest.dietary) {
              item.appendChild(
                el("span", "print-note", "Dietary: " + guest.dietary)
              );
            }
            if (guest.accessibility) {
              item.appendChild(
                el("span", "print-note", "Access: " + guest.accessibility)
              );
            }
            list.appendChild(item);
          });
          card.appendChild(list);
        }
        grid.appendChild(card);
      });
      printArea.appendChild(grid);
    }

    const unseated = Seating.getUnseatedGuests(layout);
    if (unseated.length > 0) {
      const section = el("section", "print-unseated");
      section.appendChild(
        el("h2", null, "Not yet seated (" + unseated.length + ")")
      );
      const list = el("ul");
      unseated.forEach(function (guest) {
        const item = el("li");
        item.appendChild(el("span", "print-guest-name", guest.name));
        if (guest.group) {
          item.appendChild(
            el("span", "print-guest-group", " · " + guest.group)
          );
        }
        if (guest.dietary) {
          item.appendChild(
            el("span", "print-note", "Dietary: " + guest.dietary)
          );
        }
        if (guest.accessibility) {
          item.appendChild(
            el("span", "print-note", "Access: " + guest.accessibility)
          );
        }
        list.appendChild(item);
      });
      section.appendChild(list);
      printArea.appendChild(section);
    }

    printArea.appendChild(
      el(
        "p",
        "print-footer",
        "Table Grace by Asdale Dynamics, LLC · Generated locally on " +
          formatDate(generated) +
          " · Review seating before the event."
      )
    );
  }

  function isLayoutEmpty(target) {
    return target.tables.length === 0 && target.guests.length === 0;
  }

  function syncLayoutName() {
    layoutNameInput.value = layout.name;
  }

  function buildSampleLayout() {
    const sample = Seating.createLayout("Avery & Jordan — Sample Wedding");
    const tables = {
      head: Seating.addTable(sample, {
        name: "Head Table",
        capacity: 6,
        accessible: true,
      }),
      garden: Seating.addTable(sample, {
        name: "Garden",
        capacity: 8,
        accessible: true,
      }),
      library: Seating.addTable(sample, {
        name: "Library",
        capacity: 8,
        accessible: false,
      }),
      terrace: Seating.addTable(sample, {
        name: "Terrace",
        capacity: 6,
        accessible: false,
      }),
    };

    const rows = [
      ["Avery Quinn", "Couple", "Vegetarian", "", "head"],
      ["Jordan Ellis", "Couple", "", "", "head"],
      ["Rowan Ellis", "Couple", "Nut allergy", "", "head"],
      ["Priya Raman", "Couple", "Vegetarian", "", "head"],
      ["Elena Asdale", "Family", "", "Prefers a chair with a back", "head"],
      ["Maya Chen", "College friends", "Vegetarian", "Wheelchair space", "garden"],
      ["Noah Williams", "College friends", "", "", "garden"],
      ["Sofia Alvarez", "College friends", "Gluten-free", "", "garden"],
      ["Ben Okafor", "College friends", "", "", "garden"],
      ["Hana Park", "College friends", "Vegan", "", "garden"],
      ["Lucas Bennett", "Work friends", "Nut allergy", "", "garden"],
      ["Amara Singh", "Work friends", "Vegetarian", "", "garden"],
      ["Theo Nakamura", "Work friends", "", "", "garden"],
      ["Ruby Foster", "Work friends", "Kids meal", "", "garden"],
      ["Grace Kim", "Neighbors", "", "", "library"],
      ["Samuel Ortiz", "Neighbors", "", "", "library"],
      ["Nina Patel", "Neighbors", "Dairy-free", "", "library"],
      ["Oliver Brooks", "Neighbors", "", "", "library"],
      ["Fatima Hassan", "Family", "Halal", "", "library"],
      ["Caleb Turner", "Family", "", "", "library"],
      ["Iris Chen", "Family", "", "Low-noise seat preferred", "library"],
      ["June Hart", "Family", "Vegetarian", "", "terrace"],
      ["Max Rivers", "Family", "", "", "terrace"],
      ["Lena Ortiz", "Family", "Gluten-free", "", "terrace"],
      ["Arthur Bell", "Plus ones", "", "", null],
      ["Rosa Diaz", "Plus ones", "Vegetarian", "Step-free route preferred", null],
    ];

    rows.forEach(function (row) {
      const guest = Seating.addGuest(sample, {
        name: row[0],
        group: row[1],
        dietary: row[2],
        accessibility: row[3],
      });
      if (row[4] && tables[row[4]]) {
        Seating.assignGuest(sample, guest.id, tables[row[4]].id);
      }
    });

    return sample;
  }

  $("#sample-button").addEventListener("click", function () {
    if (
      !isLayoutEmpty(layout) &&
      !window.confirm(
        "Replace the current layout with a sample wedding? Export a backup first if you need it."
      )
    ) {
      return;
    }
    layout = buildSampleLayout();
    syncLayoutName();
    refresh(
      "Loaded the sample wedding. Garden is deliberately over capacity so you can see a warning."
    );
  });

  $("#new-button").addEventListener("click", function () {
    if (
      !isLayoutEmpty(layout) &&
      !window.confirm(
        "Start a new blank layout? Export a backup first if you need this one."
      )
    ) {
      return;
    }
    layout = Seating.createLayout("Our Wedding");
    syncLayoutName();
    refresh("Started a new blank layout.");
  });

  function boot() {
    const loaded = readStoredLayout();
    layout = loaded.layout;
    syncLayoutName();
    renderAll();
    if (loaded.notice) {
      setSaveStatus(loaded.notice, loaded.warning);
      announce(loaded.notice, loaded.warning);
    } else if (loaded.fromStorage) {
      setSaveStatus("Loaded from this browser");
    } else {
      setSaveStatus("Ready — saved in this browser");
    }
  }

  boot();
})();
