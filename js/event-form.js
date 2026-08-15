/**
 * event-form.js — controller for event-form.html (create + edit, organizer only)
 */
$(function () {
  if (!Auth.requireRole("organizer")) return;
  renderShell("");

  const mode = qs("mode") === "edit" ? "edit" : "create";
  const eventId = qs("id");
  const user = Auth.getCurrentUser();
  let existingEvent = null;

  CATEGORIES.forEach((c) => $("#f-category").append(`<option value="${c}">${c}</option>`));
  $("#f-department").append(
    `<option value="${user.department}">
        ${user.department}
    </option>`
  );

$("#f-department").val(user.department);
$("#f-department").prop("disabled", true);
  DataService.init(function () {
    if (mode === "edit") {
      existingEvent = eventId ? DataService.getEventById(eventId) : null;
      if (!existingEvent) {
        toast("Event not found.", "error");
        window.location.href = "organizer-dashboard.html";
        return;
      }
      if (existingEvent.department !== user.department || existingEvent.organizerName.trim().toLowerCase() !==
        (user.name || "").trim().toLowerCase()){
        toast("You are not allowed to edit this event.", "error");
        return;
      }
      $("#form-title").text("Edit event");
      $("#save-btn").text("Save changes");
      fillForm(existingEvent);
    } else {
      $("#form-title").text("Create event");
    }
  });

  function fillForm(ev) {
    $("#f-title").val(ev.title);
    $("#f-description").val(ev.description);
    $("#f-category").val(ev.category);
    $("#f-department").val(ev.department);
    $("#f-date").val(ev.date);
    $("#f-time").val(ev.time);
    $("#f-location").val(ev.location);
    $("#f-capacity").val(ev.capacity);
  }

  $("#event-form").on("submit", function (e) {
    e.preventDefault();

    const fields = {
      title: $("#f-title"),
      description: $("#f-description"),
      category: $("#f-category"),
      department: $("#f-department"),
      date: $("#f-date"),
      time: $("#f-time"),
      location: $("#f-location"),
      capacity: $("#f-capacity"),
    };
    let valid = true;
    const fail = ($f, msg) => {
      setFieldError($f, msg);
      valid = false;
    };

    if (!Validators.required(fields.title.val()) || !Validators.minLength(fields.title.val(), 3)) {
      fail(fields.title, "Title must be at least 3 characters.");
    } else clearFieldError(fields.title);

    if (!Validators.required(fields.description.val()) || !Validators.minLength(fields.description.val(), 10)) {
      fail(fields.description, "Description must be at least 10 characters.");
    } else clearFieldError(fields.description);

    if (!Validators.required(fields.category.val())) fail(fields.category, "Choose a category.");
    else clearFieldError(fields.category);

    if (!Validators.required(fields.department.val())) fail(fields.department, "Choose a department.");
    else clearFieldError(fields.department);

    if (!Validators.isDate(fields.date.val())) {
      fail(fields.date, "Choose a date.");
    } else if (!Validators.isNotPastDate(fields.date.val())) {
      fail(fields.date, "Date can't be in the past.");
    } else clearFieldError(fields.date);

    if (!Validators.isTime(fields.time.val())) fail(fields.time, "Choose a time.");
    else clearFieldError(fields.time);

    if (!Validators.required(fields.location.val()) || !Validators.minLength(fields.location.val(), 3)) {
      fail(fields.location, "Enter a location.");
    } else clearFieldError(fields.location);

    if (!Validators.isPositiveInteger(fields.capacity.val())) {
      fail(fields.capacity, "Capacity must be a whole number of 1 or more.");
    } else clearFieldError(fields.capacity);

    if (!valid) {
      toast("Please fix the highlighted fields.", "error");
      return;
    }
    if (fields.department.val() !== user.department) {
    toast("You may only create events for your own department.", "error");
    return;
    }

    const payload = {
      title: fields.title.val().trim(),
      description: fields.description.val().trim(),
      category: fields.category.val(),
      department: fields.department.val(),
      date: fields.date.val(),
      time: fields.time.val(),
      location: fields.location.val().trim(),
      capacity: parseInt(fields.capacity.val(), 10),
      organizerName: user.name,
    };

    let saved;
    if (mode === "edit") {
      saved = DataService.updateEvent(existingEvent.id, payload);
      toast("Event updated.");
    } else {
      saved = DataService.createEvent(payload);
      toast("Event created.");
    }

    setTimeout(() => (window.location.href = "event-detail.html?id=" + encodeURIComponent(saved.id)), 400);
  });
});
