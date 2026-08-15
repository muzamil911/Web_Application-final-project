# Campus Updates — HTW Berlin

A front-end CRUD web app built for the Module B10 (Web Application and
Software Architecture) final project — **Scenario 1**. Departments publish
events and workshops; students browse, search, and register; admins create,
edit, and manage their own events.

This is a static, front-end-only application (HTML/CSS/JS/jQuery). There is
no real backend or server — see the technical report for what that would
look like in a real product.

## Design

The interface follows HTW Berlin's own corporate color system (green for
teaching & research, blue for administration/service, orange for primary
actions, plus grey/black/white neutrals — see
`corporatedesign.htw-berlin.de/schrift-farbe/markenfarben`), laid out as a
persistent top bar + role banner + sidebar, in the spirit of a campus LMS.
The Student space is themed green, the Admin space blue, so which
interface/role you're in is always visible at a glance. Headings use Barlow
Semi Condensed and body text uses Source Sans 3 — clean, free alternatives
in the same spirit as HTW's exclusive "HTWBerlin" typeface, which is
licensed only to HTW members and isn't publicly redistributable.

## Running it

jQuery is bundled locally (`js/vendor/jquery.min.js`) — the app has **no external
network dependency** and works fully offline. The app also works if you just
double-click `index.html`, but it's better experienced through a local
server, because that's what lets the very first page load fetch the seed
data over AJAX the way the assignment asks for (`$.getJSON`), and — more
importantly — because some browsers (Firefox in particular) treat each
locally opened HTML file as its own storage origin, so logging in on one
page may not carry over when you click to another page opened via
`file://`. If you open the site that way, a red banner at the top will
warn you and suggest starting a server. From this folder, run one of:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Then open `http://localhost:8000` in your browser.

If you do open `index.html` directly from disk, the event data still
loads fine — `js/data-service.js` detects that the AJAX request was
blocked and falls back to the identical data embedded in
`js/seed-data.js` — but staying logged in across pages needs the server,
as above.

## Trying out the roles

The home page is always the guest view — no login required to browse. From
there, **Log in** offers two clear options:

- **Student Login** — enter any name + email, then register for events,
  edit your registration notes, or cancel from **My Registrations**.
- **Admin Login** — enter any name + department. Log in as **Prof. Lena
  Ahrens** or **Prof. Julia Vogt** to manage the sample events already
  seeded under those names, or use any other name to create brand-new
  events of your own from **My Dashboard**.

A colored banner under the top bar always shows which space you're in
(grey = guest, green = student, blue = admin) and who you're logged in as.

Everything you create, edit, or delete is saved to `localStorage`, so it
survives a page reload. Clearing your browser's site data resets the app
back to the seed catalogue.

## Project structure

```
index.html                 Browse / search / filter events (default guest landing)
event-detail.html          Event details, registration, admin controls
event-form.html            Create / edit event (admin only)
login.html                 Student Login / Admin Login role chooser
student-dashboard.html     "My Registrations" (student only)
organizer-dashboard.html   "My Dashboard" (admin only)

css/style.css               All styling (external stylesheet, mobile-first,
                             HTW Berlin color tokens, shell + card components)

js/data-service.js         Data layer — localStorage + seed loading + CRUD
js/auth.js                 Simulated session / role state
js/validation.js           Form validators + escapeHtml() (XSS prevention)
js/ui-helpers.js           App shell (top bar, role banner, sidebar), formatting, toasts
js/seed-data.js            Embedded fallback copy of data/events.json
js/vendor/jquery.min.js    Locally bundled jQuery (no CDN/network dependency)
js/index.js                Page controller for index.html
js/event-detail.js         Page controller for event-detail.html
js/event-form.js           Page controller for event-form.html
js/login.js                Page controller for login.html
js/student-dashboard.js    Page controller for student-dashboard.html
js/organizer-dashboard.js  Page controller for organizer-dashboard.html

data/events.json           Seed event catalogue, loaded via $.getJSON
```

See the technical report for the full architecture explanation, data
model, requirements, and security discussion.
