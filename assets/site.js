/* Extras only. Every page reads and links fine with this file missing or JavaScript off. */
(function () {
  "use strict";
  var root = document.documentElement;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* phone menu */
  var header = document.querySelector("header"), btn = document.getElementById("menuBtn");
  function menu(open) {
    header.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "Close" : "Menu";
  }
  btn.addEventListener("click", function () { menu(!header.classList.contains("open")); });
  header.querySelectorAll("nav a").forEach(function (a) { a.addEventListener("click", function () { menu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && header.classList.contains("open")) { menu(false); btn.focus(); } });

  /* old links straight to one app (/#app-orbit) go to that app's page */
  var old = /^#app-([a-z-]+)$/.exec(location.hash), page = old && document.querySelector('a[data-app="' + old[1] + '"]');
  if (page) location.replace(page.href);

  /* copy the support email */
  var copy = document.getElementById("copyEmail");
  if (copy) copy.addEventListener("click", function () {
    var was = "Copy the address";
    function say(t) { copy.textContent = t; setTimeout(function () { copy.textContent = was; }, 2000); }
    try { navigator.clipboard.writeText("nahieenstudios@gmail.com").then(function () { say("Copied"); }, function () { say("Couldn't copy"); }); }
    catch (e) { say("Couldn't copy"); }
  });

  /* app pages, Windows only: the button downloads Microsoft's own small installer for that app.
     Everyone else, and anyone without JavaScript, gets the Store page. */
  if (/Windows NT/.test(navigator.userAgent)) document.querySelectorAll("a[data-store]").forEach(function (a) {
    a.href = "https://get.microsoft.com/installer/download/" + a.dataset.store + "?referrer=appbadge&cid=website_app";
    a.addEventListener("click", function () { a.nextElementSibling.hidden = false; });
  });

  /* all apps: category buttons and search */
  var list = document.getElementById("appList");
  if (list) {
    var rows = [].slice.call(list.children), chips = document.getElementById("chips"), box = document.getElementById("appSearch");
    var none = document.getElementById("noApps"), count = document.getElementById("appCount"), cat = "All", cats = ["All"];
    rows.forEach(function (r) { if (cats.indexOf(r.dataset.cat) < 0) cats.push(r.dataset.cat); });
    cats.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = c; b.setAttribute("aria-pressed", String(c === cat));
      b.addEventListener("click", function () { cat = c; chips.childNodes.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); show(); });
      chips.appendChild(b);
    });
    var show = function () {
      var q = box.value.trim().toLowerCase(), n = 0;
      rows.forEach(function (r) {
        var on = (cat === "All" || r.dataset.cat === cat) && (r.textContent + " " + r.dataset.more).toLowerCase().indexOf(q) >= 0;
        r.hidden = !on; if (on) n++;
      });
      none.hidden = n > 0; count.textContent = n + (n === 1 ? " app" : " apps");
    };
    box.addEventListener("input", show);
  }

  /* Engine page: shuffle the four icons, with motion on or off */
  var tiles = document.getElementById("tiles");
  if (tiles) {
    var sw = document.getElementById("motionSwitch"), on = !calm;
    var set = function () { sw.setAttribute("aria-checked", String(on)); root.classList.toggle("motion", on); };
    document.getElementById("calmNote").hidden = !calm;
    set();
    sw.addEventListener("click", function () { on = !on; set(); });
    document.getElementById("shuffle").addEventListener("click", function () {
      var kids = [].slice.call(tiles.children), before = kids.map(function (k) { return k.getBoundingClientRect().left; });
      var turn = [2, 0, 3, 1].map(function (i) { return kids[i]; });
      turn.forEach(function (k) { tiles.appendChild(k); });
      if (!on) return;
      kids.forEach(function (k, i) {
        var dx = before[i] - k.getBoundingClientRect().left;
        k.getAnimations().forEach(function (a) { a.cancel(); });
        k.animate([{ transform: "translateX(" + dx + "px)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
      });
    });
  }
})();
