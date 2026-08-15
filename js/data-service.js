/**
 * data-service.js
 * ---------------------------------------------------------------------
 * Data access layer. Every other script reads and writes events and
 * registrations through this object instead of touching localStorage
 * directly — that separation is the "architecture" the report describes
 * (see Section 3, Architecture and design).
 *
 * Storage model
 *   cevh_events         -> array of Event objects   (source of truth after first load)
 *   cevh_registrations  -> array of Registration objects
 *   cevh_currentUser     -> the simulated logged-in user (see auth.js)
 *
 * On the very first visit there is nothing in localStorage yet, so
 * DataService.init() loads the seed catalogue from data/events.json via a
 * jQuery AJAX call ($.getJSON). If that fetch fails — for example because
 * the folder was opened directly as a file:// page instead of through a
 * local server, and the browser blocks the request — it falls back to the
 * identical data embedded in js/seed-data.js. Either way, everything the
 * user then creates, edits, or deletes is written back to localStorage so
 * it survives a page reload.
 * ---------------------------------------------------------------------
 */
const DataService = (function ($) {
  const KEYS = {
    EVENTS: "cevh_events",
    REGISTRATIONS: "cevh_registrations",
  };

  function readArray(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.error("Could not read " + key + " from localStorage:", e);
      return null;
    }
  }

  function writeArray(key, arr) {
    try {
      localStorage.setItem(key, JSON.stringify(arr));
    } catch (e) {
      console.error("Could not write " + key + " to localStorage:", e);
    }
  }

  function nextId(prefix, existing) {
    let max = 1000;
    existing.forEach((item) => {
      const n = parseInt(String(item.id).split("-")[1], 10);
      if (!isNaN(n) && n > max) max = n;
    });
    return prefix + "-" + (max + 1);
  }

  /**
   * Load initial data if this is the first visit. Always calls
   * `done()` once events + registrations are ready in localStorage.
   */
  function init(done) {
    const existingEvents = readArray(KEYS.EVENTS);
    if (existingEvents) {
      if (readArray(KEYS.REGISTRATIONS) === null) writeArray(KEYS.REGISTRATIONS, []);
      done();
      return;
    }

    // First visit: AJAX-style load of the seed JSON via jQuery.
    $.getJSON("data/events.json")
      .done((seed) => {
        writeArray(KEYS.EVENTS, seed);
        writeArray(KEYS.REGISTRATIONS, []);
        done();
      })
      .fail(() => {
        // file:// or offline — fall back to the embedded copy of the same data.
        const fallback = (window.SEED_EVENTS || []).slice();
        writeArray(KEYS.EVENTS, fallback);
        writeArray(KEYS.REGISTRATIONS, []);
        done();
      });
  }

  // ---------------- Events ----------------
  function getEvents() {
    return readArray(KEYS.EVENTS) || [];
  }

  function getEventById(id) {
    return getEvents().find((e) => e.id === id) || null;
  }

  function createEvent(data) {
    const events = getEvents();
    const event = Object.assign({}, data, {
      id: nextId("evt", events),
      createdAt: new Date().toISOString(),
    });
    events.push(event);
    writeArray(KEYS.EVENTS, events);
    return event;
  }

  function updateEvent(id, updates) {
    const events = getEvents();
    const idx = events.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    events[idx] = Object.assign({}, events[idx], updates);
    writeArray(KEYS.EVENTS, events);
    return events[idx];
  }

  function deleteEvent(id) {
    const events = getEvents().filter((e) => e.id !== id);
    writeArray(KEYS.EVENTS, events);
    // Cascade: remove registrations that belonged to the deleted event.
    const regs = getRegistrations().filter((r) => r.eventId !== id);
    writeArray(KEYS.REGISTRATIONS, regs);
  }

  // ------------- Registrations -------------
  function getRegistrations() {
    return readArray(KEYS.REGISTRATIONS) || [];
  }

  function getRegistrationsByEvent(eventId) {
    return getRegistrations().filter((r) => r.eventId === eventId);
  }

  function getRegistrationsByStudentEmail(email) {
    const e = String(email || "").toLowerCase();
    return getRegistrations().filter((r) => r.studentEmail.toLowerCase() === e);
  }

  function findRegistration(eventId, studentEmail) {
    const e = String(studentEmail || "").toLowerCase();
    return (
      getRegistrations().find((r) => r.eventId === eventId && r.studentEmail.toLowerCase() === e) ||
      null
    );
  }

  function createRegistration(data) {
    const regs = getRegistrations();
    const reg = Object.assign({}, data, {
      id: nextId("reg", regs),
      registeredAt: new Date().toISOString(),
    });
    regs.push(reg);
    writeArray(KEYS.REGISTRATIONS, regs);
    return reg;
  }

  function updateRegistration(id, updates) {
    const regs = getRegistrations();
    const idx = regs.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    regs[idx] = Object.assign({}, regs[idx], updates);
    writeArray(KEYS.REGISTRATIONS, regs);
    return regs[idx];
  }

  function deleteRegistration(id) {
    const regs = getRegistrations().filter((r) => r.id !== id);
    writeArray(KEYS.REGISTRATIONS, regs);
  }

  function spotsRemaining(event) {
    const taken = getRegistrationsByEvent(event.id).length;
    return Math.max(0, Number(event.capacity) - taken);
  }

  return {
    init,
    getEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,
    getRegistrations,
    getRegistrationsByEvent,
    getRegistrationsByStudentEmail,
    findRegistration,
    createRegistration,
    updateRegistration,
    deleteRegistration,
    spotsRemaining,
  };
})(jQuery);
