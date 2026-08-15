/**
 * auth.js
 * ---------------------------------------------------------------------
 * Simulated authentication. The brief explicitly allows a front-end-only
 * role switch instead of a real login server (Section 4.5), so this
 * module just stores "who the user says they are" in localStorage and
 * lets each page read it to decide what to show and what to allow.
 *
 * This is a deliberate simplification, not a security boundary — see the
 * report's Security Considerations section for the threat this does NOT
 * protect against (anyone can open devtools and claim to be an organizer).
 * ---------------------------------------------------------------------
 */
const Auth = (function () {
  const KEY = "cevh_currentUser";
  const GUEST = { role: "guest" };

  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : GUEST;
    } catch (e) {
      return GUEST;
    }
  }

  function setCurrentUser(user) {
    localStorage.setItem(KEY, JSON.stringify(user));
  }

  function logout() {
    localStorage.setItem(KEY, JSON.stringify(GUEST));
  }

  function isRole(role) {
    return getCurrentUser().role === role;
  }

  /**
   * Guard for pages that require a specific role. If the current user
   * doesn't have it, redirect to login.html and stop the rest of the
   * page script from running.
   * Returns true if access is allowed.
   */
  function requireRole(role) {
    if (!isRole(role)) {
      window.location.href = "login.html?required=" + encodeURIComponent(role);
      return false;
    }
    return true;
  }

  return { getCurrentUser, setCurrentUser, logout, isRole, requireRole };
})();
