/**
 * index.js — controller for index.html (event browsing / search / filter)
 */
$(function () {
  renderShell("index");

  const user = Auth.getCurrentUser();
  if (user.role === "organizer") {
    $("#create-event-cta").show();
  }

  CATEGORIES.forEach((c) => $("#category-select").append(`<option value="${c}">${c}</option>`));
  DEPARTMENTS.forEach((d) => $("#department-select").append(`<option value="${d}">${d}</option>`));

  const $cardTemplate = $("#event-card-template").html();
  const $emptyTemplate = $("#empty-state-template").html();

  DataService.init(function () {
    applyFilters();
  });

  // Re-render on any filter change — no page reload.
  $("#filter-form").on("input change", function (e) {
    e.preventDefault();
    applyFilters();
  });
  $("#filter-form").on("submit", (e) => e.preventDefault());

  $("#clear-filters-btn").on("click", function () {
    $("#search-input").val("");
    $("#date-from-input").val("");
    $("#category-select").val("");
    $("#department-select").val("");
    $("#sort-select").val("date-asc");
    applyFilters();
  });

  function applyFilters() {
    const term = $("#search-input").val().trim().toLowerCase();
    const dateFrom = $("#date-from-input").val();
    const category = $("#category-select").val();
    const department = $("#department-select").val();
    const sort = $("#sort-select").val();

    let events = DataService.getEvents().filter((ev) => {
      const matchesTerm =
        !term ||
        ev.title.toLowerCase().includes(term) ||
        ev.description.toLowerCase().includes(term);
      const matchesDate = !dateFrom || ev.date >= dateFrom;
      const matchesCategory = !category || ev.category === category;
      const matchesDepartment = !department || ev.department === department;
      return matchesTerm && matchesDate && matchesCategory && matchesDepartment;
    });

    events.sort((a, b) => {
      if (sort === "title-asc") return a.title.localeCompare(b.title);
      return (a.date + "T" + a.time).localeCompare(b.date + "T" + b.time);
    });

    renderList(events);
  }

  function renderList(events) {
    const $list = $("#event-list").empty();
    $("#results-count").text(
      events.length === 0
        ? "No events found."
        : events.length + " event" + (events.length === 1 ? "" : "s") + " found."
    );

    if (events.length === 0) {
      $list.append($emptyTemplate);
      return;
    }

    events.forEach((ev) => {
      const $card = $($cardTemplate);
      const parts = formatDateParts(ev.date);

      $card.find(".card-top").addClass(categoryClass(ev.category));
      $card.find(".cat-label").text(ev.category);
      $card.find(".dept-label").text(ev.department);

      $card.find("h3 a").attr("href", "event-detail.html?id=" + encodeURIComponent(ev.id)).text(ev.title);
      $card.find(".date-text").text(parts.date + " · " + formatTime(ev.time));
      $card.find(".loc-text").text(ev.location);

      $card.find(".pill-slot").html(spotsPillHtml(ev));
      $card.find(".card-footer a").attr("href", "event-detail.html?id=" + encodeURIComponent(ev.id));

      $list.append($card);
    });
  }
});
