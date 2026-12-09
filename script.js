(function () {
  "use strict";

  var hoursEl = document.getElementById("hours");
  var minutesEl = document.getElementById("minutes");
  var secondsEl = document.getElementById("seconds");
  var periodEl = document.getElementById("period");
  var dateEl = document.getElementById("date");
  var zoneEl = document.getElementById("zone");
  var ringEl = document.getElementById("ring");
  var formatBtn = document.getElementById("formatBtn");
  var themeBtn = document.getElementById("themeBtn");

  var RING_LENGTH = 2 * Math.PI * 92;
  var use24Hour = false;
  var theme = "dark";

  // ---- Saved preferences (safe if storage is unavailable) ----
  function loadPrefs() {
    try {
      use24Hour = localStorage.getItem("clock-24h") === "true";
      theme = localStorage.getItem("clock-theme") || theme;
    } catch (e) { /* ignore */ }
  }

  function savePref(key, value) {
    try { localStorage.setItem(key, String(value)); } catch (e) { /* ignore */ }
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  // ---- Render the current time ----
  function render() {
    var now = new Date();
    var h = now.getHours();
    var m = now.getMinutes();
    var s = now.getSeconds();

    var shownHour = h;
    var period = "";
    if (!use24Hour) {
      period = h >= 12 ? "PM" : "AM";
      shownHour = h % 12 || 12;
    }

    hoursEl.textContent = pad(shownHour);
    minutesEl.textContent = pad(m);
    secondsEl.textContent = pad(s);
    periodEl.textContent = period;

    dateEl.textContent = now.toLocaleDateString(undefined, {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });

    // Seconds ring: jump back to empty without animating at second 0
    var progress = (s + 1) / 60;
    if (s === 0) {
      ringEl.classList.add("no-anim");
      ringEl.style.strokeDashoffset = RING_LENGTH;
      void ringEl.getBoundingClientRect(); // flush styles
      ringEl.classList.remove("no-anim");
    }
    ringEl.style.strokeDashoffset = RING_LENGTH * (1 - progress);

    document.title = pad(shownHour) + ":" + pad(m) + ":" + pad(s) + (period ? " " + period : "");
  }

  // ---- Tick exactly on each new second ----
  function tick() {
    render();
    var delay = 1000 - (Date.now() % 1000);
    setTimeout(tick, delay);
  }

  // ---- Controls ----
  function applyFormatLabel() {
    formatBtn.textContent = use24Hour ? "Switch to 12-hour" : "Switch to 24-hour";
    formatBtn.setAttribute("aria-pressed", String(use24Hour));
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", theme);
    themeBtn.textContent = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
    themeBtn.setAttribute("aria-pressed", String(theme === "light"));
  }

  formatBtn.addEventListener("click", function () {
    use24Hour = !use24Hour;
    savePref("clock-24h", use24Hour);
    applyFormatLabel();
    render();
  });

  themeBtn.addEventListener("click", function () {
    theme = theme === "dark" ? "light" : "dark";
    savePref("clock-theme", theme);
    applyTheme();
  });

  // ---- Start ----
  loadPrefs();
  try {
    zoneEl.textContent = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " ");
  } catch (e) { /* ignore */ }
  applyFormatLabel();
  applyTheme();
  tick();
})();
