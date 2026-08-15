/**
 * organizer-dashboard.js — controller for organizer-dashboard.html ("My events")
 */
$(function () {
  if (!Auth.requireRole("organizer")) return;
  renderShell("organizer-dashboard");

  const user = Auth.getCurrentUser();
  const $cardTemplate = $("#organizer-card-template").html();
  const $emptyTemplate = $("#empty-organizer-template").html();

  DataService.init(function () {
    render();
  });

  function myEvents() {
    return DataService.getEvents()
      .filter((ev) => ev.organizerName.trim().toLowerCase() === (user.name || "").trim().toLowerCase())
      .sort((a, b) => (a.date + "T" + a.time).localeCompare(b.date + "T" + b.time));
  }

  function render() {
    const events = myEvents();
    const $list = $("#event-list").empty();

    if (events.length === 0) {
      $list.append($emptyTemplate);
      return;
    }

    events.forEach((event) => {
      const $card = $($cardTemplate);
      const parts = formatDateParts(event.date);
      const regs = DataService.getRegistrationsByEvent(event.id);

      $card.find(".event-when").text(parts.full + " · " + formatTime(event.time));
      $card.find(".event-link").attr("href", "event-detail.html?id=" + encodeURIComponent(event.id)).text(event.title);
      // .text() sets textContent directly, so no manual escaping is needed (or correct) here.
      $card.find(".event-location").text("📍 " + event.location + " · " + event.category);
      $card.find(".edit-link").attr("href", "event-form.html?mode=edit&id=" + encodeURIComponent(event.id));
      $card.find(".registrant-pill").text(regs.length + " / " + event.capacity + " registered");

      const $tbody = $card.find(".registrants-tbody");
      $card.find(".no-registrants-msg").toggle(regs.length === 0);
      regs
        .slice()
        .sort((a, b) => a.registeredAt.localeCompare(b.registeredAt))
        .forEach((reg) => {
          const $row = $("<tr></tr>");
          $row.append($("<td></td>").text(reg.studentName));
          $row.append($("<td></td>").text(reg.studentEmail));
          $row.append($("<td></td>").text(new Date(reg.registeredAt).toLocaleDateString()));
          $row.append($("<td></td>").text(reg.notes || "—"));
          const $removeCell = $("<td></td>");
          const $removeBtn = $('<button type="button" class="btn btn-outline btn-sm">Remove</button>');
          $removeBtn.on("click", function () {
            if (!confirm("Remove " + reg.studentName + " from this event?")) return;
            DataService.deleteRegistration(reg.id);
            toast("Registrant removed.");
            render();
          });
          $removeCell.append($removeBtn);
          $row.append($removeCell);
          $tbody.append($row);
        });

      // jQuery visual effect: expand/collapse the registrant table.
      $card.find(".toggle-registrants-btn").on("click", function () {
        const $body = $card.find(".registrants-body");
        const opening = !$body.hasClass("is-open");
        $body.toggleClass("is-open").slideToggle(180);
        $(this).text(opening ? "Hide registrants" : "View registrants");
      });

      $card.find(".delete-btn").on("click", function () {
        if (!confirm('Delete "' + event.title + '"? This also removes its registrations. This cannot be undone.')) return;
        $card.slideUp(200, function () {
          DataService.deleteEvent(event.id);
          toast("Event deleted.");
          render();
        });
      });

      $list.append($card);
    });
  }
});
