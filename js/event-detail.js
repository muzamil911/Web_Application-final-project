/**
 * event-detail.js — controller for event-detail.html
 */
$(function () {
  renderShell("");

  const eventId = qs("id");
  let editingRegistrationId = null;

  DataService.init(function () {
    const event = eventId ? DataService.getEventById(eventId) : null;
    if (!event) {
      $("#not-found").show();
      return;
    }
    $("#event-content").show();
    renderEvent(event);
    renderActionPanel(event);
  });

  function renderEvent(event) {
    $("#event-panel").removeClass("cat-workshop cat-seminar cat-social cat-career cat-sports cat-culture").addClass(categoryClass(event.category));
    $("#event-eyebrow").text(event.category + " · " + event.department);
    $("#event-title").text(event.title);
    $("#event-meta").html(spotsPillHtml(event));

    const parts = formatDateParts(event.date);
    $("#fact-date").text(parts.full);
    $("#fact-time").text(formatTime(event.time));
    $("#fact-location").text(event.location);
    $("#fact-capacity").text(DataService.spotsRemaining(event) + " of " + event.capacity + " spots open");

    $("#event-description").text(event.description);
    $("#event-organizer").text(event.organizerName);
  }

  function renderActionPanel(event) {
    const user = Auth.getCurrentUser();
    $("#guest-panel, #student-panel, #owner-panel, #other-organizer-panel").hide();

    if (user.role === "guest") {
      $("#guest-panel").show();
    } else if (user.role === "student") {
      $("#student-panel").show();
      renderStudentPanel(event, user);
    } else if (user.role === "organizer") {
      if (isOwner(event, user)) {
        $("#owner-panel").show();
        $("#edit-event-link").attr("href", "event-form.html?mode=edit&id=" + encodeURIComponent(event.id));
        renderRegistrants(event);
      } else {
        $("#other-organizer-panel").show();
        $("#other-owner-name").text(event.organizerName);
      }
    }

    $("#delete-event-btn")
      .off("click")
      .on("click", function () {
        if (!confirm('Delete "' + event.title + '"? This also removes its registrations. This cannot be undone.')) return;
        DataService.deleteEvent(event.id);
        toast("Event deleted.");
        setTimeout(() => (window.location.href = "organizer-dashboard.html"), 500);
      });
  }

  function isOwner(event, user) {
    return event.organizerName.trim().toLowerCase() === (user.name || "").trim().toLowerCase();
  }

  function renderStudentPanel(event, user) {
    const existing = DataService.findRegistration(event.id, user.email);
    const remaining = DataService.spotsRemaining(event);

    if (existing && editingRegistrationId !== existing.id) {
      $("#register-form").hide();
      $("#already-registered").show();
      $("#spots-note").text("");

      $("#edit-registration-btn")
        .off("click")
        .on("click", function () {
          editingRegistrationId = existing.id;
          $("#reg-name").val(existing.studentName);
          $("#reg-email").val(existing.studentEmail);
          $("#reg-notes").val(existing.notes);
          $("#register-submit-btn").text("Save changes");
          $("#already-registered").hide();
          $("#register-form").show();
        });

      $("#cancel-registration-btn")
        .off("click")
        .on("click", function () {
          if (!confirm("Cancel your registration for this event?")) return;
          DataService.deleteRegistration(existing.id);
          toast("Registration canceled.");
          renderEvent(event);
          renderStudentPanel(event, user);
        });
      return;
    }

    $("#already-registered").hide();
    $("#register-form").show();
    $("#register-submit-btn").text(editingRegistrationId ? "Save changes" : "Register");

    if (!editingRegistrationId) {
      $("#reg-name").val(user.name || "");
      $("#reg-email").val(user.email || "");
      $("#reg-notes").val("");
    }

    if (remaining === 0 && !editingRegistrationId) {
      $("#spots-note").text("This event is full. Check back later in case a spot opens up.");
      $("#register-submit-btn").prop("disabled", true);
    } else {
      $("#spots-note").text("");
      $("#register-submit-btn").prop("disabled", false);
    }
  }

  $("#register-form").on("submit", function (e) {
    e.preventDefault();
    const event = DataService.getEventById(eventId);
    const user = Auth.getCurrentUser();

    const $name = $("#reg-name");
    const $email = $("#reg-email");
    const $notes = $("#reg-notes");
    let valid = true;

    if (!Validators.required($name.val()) || !Validators.minLength($name.val(), 2)) {
      setFieldError($name, "Enter your full name (at least 2 characters).");
      valid = false;
    } else clearFieldError($name);

    if (!Validators.required($email.val()) || !Validators.isEmail($email.val())) {
      setFieldError($email, "Enter a valid email address.");
      valid = false;
    } else clearFieldError($email);

    if (!Validators.maxLength($notes.val(), 300)) {
      setFieldError($notes, "Keep notes under 300 characters.");
      valid = false;
    } else clearFieldError($notes);

    if (!valid) return;

    const payload = {
      eventId: event.id,
      studentName: $name.val().trim(),
      studentEmail: $email.val().trim(),
      notes: $notes.val().trim(),
    };

    if (editingRegistrationId) {
      DataService.updateRegistration(editingRegistrationId, payload);
      toast("Registration updated.");
      editingRegistrationId = null;
    } else {
      if (DataService.spotsRemaining(event) === 0) {
        toast("Sorry, this event just filled up.", "error");
        renderStudentPanel(event, user);
        return;
      }
      DataService.createRegistration(payload);
      toast("You're registered!");
      // Keep the logged-in identity in sync with what was just submitted.
      Auth.setCurrentUser(Object.assign({}, user, { name: payload.studentName, email: payload.studentEmail }));
    }

    renderEvent(event);
    renderStudentPanel(event, Auth.getCurrentUser());
  });

  function renderRegistrants(event) {
    $("#registrants-panel").show();
    const regs = DataService.getRegistrationsByEvent(event.id);
    $("#registrant-count").text(regs.length + " registered");
    const $list = $("#registrant-list").empty();
    $("#no-registrants").toggle(regs.length === 0);

    regs
      .slice()
      .sort((a, b) => a.registeredAt.localeCompare(b.registeredAt))
      .forEach((reg) => {
        const $item = $(`
          <div class="registrant-item">
            <div class="rname"></div>
            <div class="rmeta"></div>
            <div class="rnotes helper-text"></div>
            <button type="button" class="btn btn-outline btn-sm remove-registrant-btn" style="margin-top:6px;">Remove</button>
          </div>
        `);
        $item.find(".rname").text(reg.studentName);
        $item.find(".rmeta").text(reg.studentEmail + " · registered " + new Date(reg.registeredAt).toLocaleDateString());
        if (reg.notes) $item.find(".rnotes").text("Note: " + reg.notes);
        $item.find(".remove-registrant-btn").on("click", function () {
          if (!confirm("Remove " + reg.studentName + " from this event?")) return;
          DataService.deleteRegistration(reg.id);
          toast("Registrant removed.");
          renderEvent(event);
          renderRegistrants(event);
        });
        $list.append($item);
      });
  }
});
