/**
 * ui-helpers.js
 * Small presentation-layer utilities shared by every page controller,
 * plus renderShell(), which builds the persistent top bar, role banner,
 * and sidebar navigation that make the current interface/role visible
 * on every page.
 */
const CATEGORIES = ["Workshop", "Seminar", "Social", "Career", "Sports", "Culture"];
const DEPARTMENTS = [
  "Computer Science",
  "Business & Economics",
  "Design",
  "Engineering",
  "Student Affairs",
];

function categoryClass(category) {
  return "cat-" + String(category || "").toLowerCase();
}

function qs(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function formatDateParts(isoDate) {
  const d = new Date(isoDate + "T00:00:00");
  return {
    day: d.toLocaleDateString("en-US", { weekday: "short" }),
    date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    full: d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }),
  };
}

function formatTime(hhmm) {
  const [h, m] = String(hhmm || "00:00").split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return h12 + ":" + String(m).padStart(2, "0") + " " + period;
}

/**
 * Build the persistent app shell: top bar (brand + mobile menu toggle),
 * role banner (which interface/role you're currently in), and the
 * left sidebar navigation — all role-aware. Every page calls this once
 * with its own key so the matching sidebar link is highlighted.
 */
function renderShell(activePage) {
  const user = Auth.getCurrentUser();
  renderTopbar();
  renderRoleBanner(user);
  renderSidebar(activePage, user);
  wireSidebarToggle();
}

function renderTopbar() {
  const $top = $("#site-topbar");
  if (!$top.length) return;
  $top.html(`
    <div class="topbar-left">
      <button type="button" class="menu-toggle" id="menu-toggle-btn" aria-label="Open navigation menu" aria-expanded="false">☰</button>
      <a class="brand" href="index.html">
        <span class="brand-mark" aria-hidden="true">CU</span>
        <span class="brand-text">
          <span class="brand-name">Campus Updates</span>
          <span class="brand-sub">HTW Berlin</span>
        </span>
      </a>
    </div>
  `);
}

function renderRoleBanner(user) {
  const $banner = $("#role-banner");
  if (!$banner.length) return;

  $banner.removeClass("role-guest role-student role-admin");

  if (user.role === "student") {
    $banner.addClass("role-student").html(`
      <span class="role-text"><span class="role-dot" aria-hidden="true"></span>Student space — logged in as ${escapeHtml(user.name)}</span>
      <span class="role-actions">
        <a href="student-dashboard.html">My Registrations</a>
        <button type="button" id="banner-logout-btn">Log out</button>
      </span>
    `);
  } else if (user.role === "organizer") {
    $banner.addClass("role-admin").html(`
      <span class="role-text"><span class="role-dot" aria-hidden="true"></span>Admin space — logged in as ${escapeHtml(user.name)}${user.department ? " · " + escapeHtml(user.department) : ""}</span>
      <span class="role-actions">
        <a href="organizer-dashboard.html">My Dashboard</a>
        <button type="button" id="banner-logout-btn">Log out</button>
      </span>
    `);
  } else {
    $banner.addClass("role-guest").html(`
      <span class="role-text"><span class="role-dot" aria-hidden="true"></span>Guest space — browsing without an account</span>
      <span class="role-actions">
        <a href="login.html">Log in</a>
      </span>
    `);
  }

  $("#banner-logout-btn").on("click", function () {
    Auth.logout();
    window.location.href = "index.html";
  });
}

function renderSidebar(activePage, user) {
  const $sidebar = $("#sidebar");
  if (!$sidebar.length) return;

  const link = (href, label, icon, key) =>
    `<li><a href="${href}" class="${activePage === key ? "active" : ""}"><span class="icon" aria-hidden="true">${icon}</span>${label}</a></li>`;

  let items = link("index.html", "Browse Events", "🏠", "index");

  if (user.role === "student") {
    items += link("student-dashboard.html", "My Registrations", "🎓", "student-dashboard");
    items += `<li><hr></li>`;
    items += `<li><button type="button" class="sidebar-link" id="sidebar-logout-btn"><span class="icon" aria-hidden="true">🚪</span>Log out</button></li>`;
  } else if (user.role === "organizer") {
    items += link("organizer-dashboard.html", "My Dashboard", "🛠️", "organizer-dashboard");
    items += link("event-form.html?mode=create", "Create Event", "➕", "");
    items += `<li><hr></li>`;
    items += `<li><button type="button" class="sidebar-link" id="sidebar-logout-btn"><span class="icon" aria-hidden="true">🚪</span>Log out</button></li>`;
  } else {
    items += `<li><hr></li>`;
    items += link("login.html", "Log in", "🔑", "login");
  }

  $sidebar.html(`<ul>${items}</ul>`);

  $("#sidebar-logout-btn").on("click", function () {
    Auth.logout();
    window.location.href = "index.html";
  });
}

function wireSidebarToggle() {
  const $sidebar = $("#sidebar");
  const $backdrop = $("#sidebar-backdrop");
  const $toggle = $("#menu-toggle-btn");

  function close() {
    $sidebar.removeClass("is-open");
    $backdrop.removeClass("is-open");
    $toggle.attr("aria-expanded", "false");
  }
  function open() {
    $sidebar.addClass("is-open");
    $backdrop.addClass("is-open");
    $toggle.attr("aria-expanded", "true");
  }

  $toggle.on("click", function () {
    if ($sidebar.hasClass("is-open")) close();
    else open();
  });
  $backdrop.on("click", close);
  $sidebar.find("a, button").on("click", close);
}

/** Brief toast notification (jQuery fade effect). */
function toast(message, type) {
  const $t = $("#toast");
  if (!$t.length) return;
  $t.stop(true, true)
    .removeClass("toast-success toast-error")
    .addClass(type === "error" ? "toast-error" : "toast-success")
    .text(message)
    .fadeIn(150)
    .delay(2200)
    .fadeOut(400);
}

function spotsPillHtml(event) {
  const remaining = DataService.spotsRemaining(event);
  let cls = "pill-ok";
  let label = remaining + " spots left";
  if (remaining === 0) {
    cls = "pill-full";
    label = "Full";
  } else if (remaining <= Math.max(3, Math.round(event.capacity * 0.15))) {
    cls = "pill-low";
    label = remaining + " left";
  }
  return `<span class="pill ${cls}">${label}</span>`;
}
