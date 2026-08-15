/**
 * login.js — controller for login.html (Student Login / Admin Login tiles)
 */
$(function () {
  renderShell("login");
  DEPARTMENTS.forEach((d) => $("#l-org-department").append(`<option value="${d}">${d}</option>`));

  let selectedRole = null; // "student" | "admin"

  const required = qs("required");
  if (required) {
    const label = required === "student" ? "a student" : "an admin";
    $("#required-note").text("Please log in as " + label + " to continue.").show();
    selectRole(required === "organizer" ? "admin" : required);
  }

  function selectRole(role) {
    selectedRole = role;
    $(".role-tile").each(function () {
      const isThis = $(this).data("role") === role;
      $(this).toggleClass("is-active", isThis).attr("aria-checked", isThis ? "true" : "false");
    });
    $("#student-fields").toggle(role === "student");
    $("#organizer-fields").toggle(role === "admin");
    $("#choose-tile-note").toggle(!role);
    $("#login-submit-wrap").toggle(!!role);
  }

  $(".role-tile").on("click", function () {
    selectRole($(this).data("role"));
  });
  $(".role-tile").on("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectRole($(this).data("role"));
    }
  });

  $("#login-form").on("submit", function (e) {
    e.preventDefault();

    if (selectedRole === "student") {
      const $name = $("#l-student-name");
      const $email = $("#l-student-email");
      let valid = true;

      if (!Validators.required($name.val()) || !Validators.minLength($name.val(), 2)) {
        setFieldError($name, "Enter your full name.");
        valid = false;
      } 
      else clearFieldError($name);

      if (!Validators.required($email.val()) || !Validators.isHtwEmail($email.val())) {
        setFieldError($email, "Only @htw-berlin.de email addresses are allowed.");
        valid = false;
      } 
      else clearFieldError($email);
        

      if (!valid) return;

      Auth.setCurrentUser({ role: "student", name: $name.val().trim(), email: $email.val().trim() });
      window.location.href = "index.html";
      return;
    }

    if (selectedRole === "admin") {
      const $name = $("#l-org-name");
      const $dept = $("#l-org-department");
      let valid = true;

      if (!Validators.required($name.val()) || !Validators.minLength($name.val(), 2)) {
        setFieldError($name, "Enter a name.");
        valid = false;
      } else clearFieldError($name);

      if (!Validators.required($dept.val())) {
        setFieldError($dept, "Choose a department.");
        valid = false;
      } else clearFieldError($dept);

      if (!valid) return;

      Auth.setCurrentUser({ role: "organizer", name: $name.val().trim(), department: $dept.val() });
      window.location.href = "organizer-dashboard.html";
    }
  });
});
