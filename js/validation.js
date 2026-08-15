/**
 * validation.js
 * Reusable client-side validators plus the escapeHtml() helper that keeps
 * user-generated text safe to insert into the DOM (XSS prevention).
 *
 * IMPORTANT (see report, Security section): these checks run in the
 * browser and can be bypassed by a motivated user (editing localStorage
 * directly, disabling JS, etc). In a real product the same rules must be
 * re-checked on the server before anything is persisted or shown to other
 * users. Here there is no server, so this is the only line of defense —
 * that limitation is intentional and documented, not an oversight.
 */

/**
 * Escape a string so it is safe to insert into innerHTML.
 * Always run user-generated text (event descriptions, registration notes,
 * names, etc.) through this before rendering it, even data that was
 * originally typed by a "trusted" organizer.
 */
function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const Validators = {
  required(value) {
    return value !== null && value !== undefined && String(value).trim().length > 0;
  },
  minLength(value, n) {
    return String(value || "").trim().length >= n;
  },
  maxLength(value, n) {
    return String(value || "").trim().length <= n;
  },
  isEmail(value) {
    // Simple, practical pattern — good enough for client-side format checking.
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
  },
  isHtwEmail(value) {
    return /^[a-zA-Z0-9._%+-]+@htw-berlin\.de$/i.test(
        String(value || "").trim()
    );
  },
  isPositiveInteger(value) {
    return /^[1-9][0-9]*$/.test(String(value || "").trim());
  },
  isNotPastDate(value) {
    if (!value) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const d = new Date(value + "T00:00:00");
    return d.getTime() >= today.getTime();
  },
  isDate(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(String(value || "").trim());
  },
  isTime(value) {
    return /^\d{2}:\d{2}$/.test(String(value || "").trim());
  },
};

/**
 * Show / clear an inline error message under a form field.
 * Expects a wrapper element with class="field" containing the input and
 * a sibling element with class="error-msg".
 */
function setFieldError($field, message) {
  const $wrap = $field.closest(".field");
  $wrap.find(".error-msg").text(message || "");
  $field.toggleClass("invalid", !!message);
  $field.attr("aria-invalid", message ? "true" : "false");
}

function clearFieldError($field) {
  setFieldError($field, "");
}
