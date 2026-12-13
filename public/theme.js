// Applies the saved Earcut theme (dark by default) before first paint on the static pages.
// Reads localStorage first, then the cookie shared with app.earcut.com.
(function () {
  var t = null;
  try { t = localStorage.getItem("earcut.theme"); } catch { /* private mode */ }
  if (!t) { var m = document.cookie.match(/(?:^|; )earcut_theme=(light|dark)/); t = m && m[1]; }
  if (t !== "light") return;
  document.documentElement.dataset.theme = "light";
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll('img[src$="logo-light.png"]').forEach(function (i) { i.src = i.getAttribute("src").replace("logo-light.png", "logo-dark.png"); });
  });
})();
