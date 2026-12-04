// applies the saved look before the page draws (no flash)
(function () {
  var p = {}; try { p = JSON.parse(localStorage.getItem("mstPrefs") || "{}") || {}; } catch (e) { }
  var d = document.documentElement;
  d.setAttribute("data-mode", p.m === "light" ? "light" : "dark");
  d.setAttribute("data-th", /^(ocean|pitch|gold|crimson|galaxy|aqua)$/.test(p.t || "") ? p.t : "ocean");
})();
