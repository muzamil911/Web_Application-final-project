/**
 * student-dashboard.js — controller for student-dashboard.html ("My registrations")
 */
$(function () {
  if (!Auth.requireRole("student")) return;
  renderShell("student-dashboard");

  const user = Auth.getCurrentUser();
  const $cardTemplate = $("#registration-card-template").html();
  const $emptyTemplate = $("#empty-registrations-template").html();

  DataService.init(function () {
    render();
  });

  function render() {
    const regs = DataService.getRegistrationsByStudentEmail(user.email).sort((a, b) => {
      const ea = DataService.getEventById(a.eventId);
      const eb = DataService.getEventById(b.eventId);
      if (!ea || !eb) return 0;
      return (ea.date + "T" + ea.time).localeCompare(eb.date + "T" + eb.time);
    });

    const $list = $("#registration-list").empty();

    if (regs.length === 0) {
      $list.append($emptyTemplate);
      return;
    }

    regs.forEach((reg) => {
      const event = DataService.getEventById(reg.eventId);
      if (!event) return; // orphaned registration (event was deleted)

      const $card = $($cardTemplate);
      const parts = formatDateParts(event.date);

      $card.find(".event-when").text(parts.full + " · " + formatTime(event.time));
      $card.find(".event-link").attr("href", "event-detail.html?id=" + encodeURIComponent(event.id)).text(event.title);
      $card.find(".event-location").text("📍 " + event.location);
      $card.find(".notes-text").text(reg.notes ? reg.notes : "No notes added.");

      $card.find(".notes-view").addClass("is-open");
      $card.find(".notes-edit").hide();

      $card.find(".edit-notes-btn").on("click", function () {
        $card.find(".notes-textarea").val(reg.notes || "");
        $card.find(".notes-view").hide();
        $card.find(".notes-edit").addClass("is-open").slideDown(180);
      });

      $card.find(".cancel-edit-btn").on("click", function () {
        $card.find(".notes-edit").slideUp(150, function () {
          $card.find(".notes-view").show();
        });
      });

      $card.find(".save-notes-btn").on("click", function () {
        const $textarea = $card.find(".notes-textarea");
        if (!Validators.maxLength($textarea.val(), 300)) {
          setFieldError($textarea, "Keep notes under 300 characters.");
          return;
        }
        clearFieldError($textarea);
        DataService.updateRegistration(reg.id, { notes: $textarea.val().trim() });
        toast("Notes updated.");
        render();
      });

      $card.find(".cancel-btn").on("click", function () {
        if (!confirm('Cancel your registration for "' + event.title + '"?')) return;
        // Visual effect: slide the card away before removing the record.
        $card.slideUp(220, function () {
          DataService.deleteRegistration(reg.id);
          toast("Registration canceled.");
          render();
        });
      });

      $list.append($card);
    });
  }
});
