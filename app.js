"use strict";
var MSTC = window.MST || {};
var CFG = MSTC.cfg;
var OWNERH = MSTC.oh || "";
var NB = window.MSTA || null;
var PERMS = [["invite", "Send invites"], ["verify", "Verify players"], ["absent", "Mark absent"], ["drop", "Mark drop"], ["remove", "Mark remove / block"], ["time", "Extend / close early"], ["pending", "See pending payments"]];
var $ = function (id) { return document.getElementById(id); };
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim(); }
function tc(s) { return String(s || "").trim().replace(/\s+/g, " ").toLowerCase().replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); }); }
var tt = 0;
function toast(m) { var t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("on"); }, 2400); }
function ms(v) { return !v ? 0 : typeof v === "number" ? v : v.toMillis ? v.toMillis() : 0; }
function hm(t) { var d = new Date(t), h = d.getHours(), m = d.getMinutes(); return (h % 12 || 12) + ":" + (m < 10 ? "0" : "") + m + (h < 12 ? " am" : " pm"); }
function left(t) { var s = Math.max(0, Math.round((t - Date.now()) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + "h " : "") + m + "m " + (x < 10 ? "0" : "") + x + "s"; }
function hash() { var o = {}; String(location.hash || "").replace(/^#/, "").split("&").forEach(function (kv) { var i = kv.indexOf("="); if (i > 0) o[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); else if (kv) o[kv] = "1"; }); return o; }
var H = hash();
var SB = window.SSMB || null;   // 📮 mailbox bridge: only inside the organiser app (Squad Split Organiser)
var ADMIN = !!(H.admin || H.o || H.sync || H.dues || H.mbsync || H.mb);
function head(t) { return '<div class="hdr"><span id="logo">⚽</span><h1>' + t + '</h1><button class="gear" data-gear="1" aria-label="Settings">⚙️</button></div>'; }
/* ---------- look: dark / light, 6 colour themes, 6 app logos (saved on this phone) ---------- */
var THEMES = [["ocean", "Ocean", "#38bdf8", "#818cf8"], ["pitch", "Pitch", "#22c55e", "#a3e635"], ["gold", "Royal", "#e9b949", "#fbbf24"], ["crimson", "Crimson", "#f43f5e", "#fb923c"], ["galaxy", "Galaxy", "#a78bfa", "#f472b6"], ["aqua", "Aqua", "#2dd4bf", "#22d3ee"]];
var LOGOS = ["Ocean", "Pitch", "Royal", "Neon", "Fire", "Minimal"];
function prefs() { try { return JSON.parse(localStorage.getItem("mstPrefs") || "{}") || {}; } catch (e) { return {}; } }
function setPrefs(p) { try { localStorage.setItem("mstPrefs", JSON.stringify(p)); } catch (e) { } applyLook(); }
function applyLook() {
  var p = prefs(), d = document.documentElement, light = p.m === "light";
  d.setAttribute("data-mode", light ? "light" : "dark");
  d.setAttribute("data-th", /^(ocean|pitch|gold|crimson|galaxy|aqua)$/.test(p.t || "") ? p.t : "ocean");
  var bg = light ? "#f2f5fa" : "#0b1220";
  try { var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", bg); } catch (e) { }
  try { if (NB && NB.setBars) NB.setBars(bg, light); } catch (e) { }
}
applyLook();
function myLogo() { var i = -1; try { if (NB && NB.getIcon) i = +NB.getIcon(); } catch (e) { } if (!(i >= 0)) i = +(prefs().l || 0); return i >= 0 && i < 6 ? i : 0; }
function openLook() {
  var p = prefs(), cur = p.t || "ocean", light = p.m === "light", lg = myLogo(), canLogo = !!(NB && NB.setIcon);
  var sh = sheet('<h2>⚙️ Settings</h2><div class="sec">Mode</div><div class="seg"><button class="btn' + (!light ? " on" : "") + '" data-lk="m:dark">🌙 Dark</button><button class="btn' + (light ? " on" : "") + '" data-lk="m:light">☀️ Light</button></div>' +
    '<div class="sec">Colour</div><div class="sws">' + THEMES.map(function (t) { return '<button class="sw' + (cur === t[0] ? " on" : "") + '" data-lk="t:' + t[0] + '"><i style="background:linear-gradient(135deg,' + t[2] + "," + t[3] + ')"></i>' + t[1] + "</button>"; }).join("") + "</div>" +
    (canLogo ? '<div class="sec">App logo</div><div class="sws">' + LOGOS.map(function (n, i) { return '<button class="lg' + (lg === i ? " on" : "") + '" data-lk="l:' + i + '"><img src="logos/l' + i + '.png" alt="">' + n + "</button>"; }).join("") + '</div><div class="sub" style="margin-top:6px">The home-screen icon changes in a few seconds. Some phones need a restart of the launcher.</div>' : "") +
    '<button class="btn wide" style="margin-top:14px" data-lk="x">Done</button>');
  Array.prototype.forEach.call(sh.querySelectorAll("[data-lk]"), function (b) {
    b.onclick = function () {
      var v = b.getAttribute("data-lk"), q = prefs();
      if (v === "x") { sh.remove(); return; }
      var k = v.split(":")[0], val = v.slice(2);
      if (k === "m") q.m = val; else if (k === "t") q.t = val; else if (k === "l") { q.l = +val; try { NB.setIcon(+val); } catch (e) { } toast("App logo changed"); }
      setPrefs(q);
      Array.prototype.forEach.call(sh.querySelectorAll('[data-lk^="' + k + ':"]'), function (x) { x.classList.toggle("on", x === b); });
    };
  });
}
document.addEventListener("click", function (e) { var g = e.target && e.target.closest ? e.target.closest("[data-gear]") : null; if (g) openLook(); });
var taps = 0, tapT = 0;
document.addEventListener("click", function (e) { if (!e.target || e.target.id !== "logo") return; var n = Date.now(); taps = n - tapT < 1500 ? taps + 1 : 1; tapT = n; if (taps >= 5) { taps = 0; if (!ADMIN) { location.hash = "#admin"; location.reload(); } } });
function toPlayer() { history.replaceState(null, "", location.pathname); location.reload(); }
window.ssBack = function () { var sh = document.getElementById("sheet"); if (sh) { sh.remove(); return true; } if (ADMIN) { toPlayer(); return true; } return false; };
function ask(msg, ok) { return new Promise(function (res) { var d = sheet('<h2 style="white-space:normal">' + esc(msg) + '</h2><div class="two" style="margin-top:12px"><button class="btn" id="akNo">Cancel</button><button class="btn pri" id="akOk">' + esc(ok || "OK") + "</button></div>"); d.querySelector("#akNo").onclick = function () { d.remove(); res(false); }; d.querySelector("#akOk").onclick = function () { d.remove(); res(true); }; d.onclick = function (e) { if (e.target === d) { d.remove(); res(false); } }; }); }

/* ---------- firebase (players: anonymous · admins: Google, separate instance) ---------- */
if (!CFG || !CFG.apiKey) { document.getElementById("app").innerHTML = '<div class="card"><h2>App not set up</h2><div class="sub">This copy of My Soccer Team has no settings yet. Ask your admin for the latest app.</div></div>'; throw new Error("no cfg"); }
if (!window.firebase) { document.getElementById("app").innerHTML = '<div class="card"><h2>No internet</h2><div class="sub">Turn on mobile data or Wi-Fi and open the app again.</div></div>'; throw new Error("no fb"); }
var app = firebase.initializeApp(CFG, ADMIN ? "adm" : "ply");
var auth = app.auth(), fs = app.firestore();
try { fs.settings({ experimentalAutoDetectLongPolling: true, merge: true }); } catch (e) { }
var FV = firebase.firestore.FieldValue, TS = firebase.firestore.Timestamp;
function D(p) { return fs.doc(p); }
function data(s) { return s && s.exists ? s.data({ serverTimestamps: "estimate" }) : null; }
function watchCol(path, cb, err) { return fs.collection(path).onSnapshot(function (q) { var a = []; q.forEach(function (d) { var x = d.data({ serverTimestamps: "estimate" }); x.id = d.id; a.push(x); }); cb(a); }, err || function () { }); }
function fail(e) { console.log(e); toast(e && e.code === "permission-denied" ? "Not allowed (or time is over)" : "Network problem – try again"); }

/* ---------- phone lock: RSA-OAEP with the owner's public key ---------- */
function b64(buf) { var s = "", b = new Uint8Array(buf); for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
function unb64(s) { var r = atob(s), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i); return b; }
var RSA = { name: "RSA-OAEP", hash: "SHA-256" };
async function lockPhone(pkJwk, phone) { var k = await crypto.subtle.importKey("jwk", pkJwk, RSA, false, ["encrypt"]); return b64(await crypto.subtle.encrypt(RSA, k, new TextEncoder().encode(phone))); }
async function passKey(pass, salt) { var base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]); return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: 250000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); }
async function wrapPriv(jwk, pass) { var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), k = await passKey(pass, salt); return { s: b64(salt), i: b64(iv), c: b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, k, new TextEncoder().encode(JSON.stringify(jwk)))) }; }
async function unwrapPriv(w, pass) { var k = await passKey(pass, unb64(w.s)); var j = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(w.i) }, k, unb64(w.c)))); return crypto.subtle.importKey("jwk", j, RSA, false, ["decrypt"]); }
var PRIV = null, PHC = {}, SHOWPH = {};
async function openPhone(enc) { if (!PRIV || !enc) return ""; if (PHC[enc]) return PHC[enc]; try { PHC[enc] = new TextDecoder().decode(await crypto.subtle.decrypt(RSA, PRIV, unb64(enc))); } catch (e) { PHC[enc] = "?"; } return PHC[enc]; }
function maskPh(p) { p = String(p || ""); return p.length >= 10 ? p.slice(0, 2) + "••••••" + p.slice(-2) : p; }

/* ---------- shared list logic ---------- */
// verified "in" by time = playing then waiting; unverified "in" never counted; marked (absent/drop/remove) leave the list
function split(rs, slots) {
  var ins = rs.filter(function (r) { return r.st === "in"; }).sort(function (a, b) { return ms(a.at) - ms(b.at) || (a.id < b.id ? -1 : 1); });
  var live = ins.filter(function (r) { return r.v && !r.mk; });
  return { play: live.slice(0, slots), wait: live.slice(slots), unv: ins.filter(function (r) { return !r.v && !r.mk; }), marked: rs.filter(function (r) { return r.mk; }), out: rs.filter(function (r) { return r.st === "out" && !r.mk; }) };
}
var MKL = { absent: "Absent", drop: "Drop", remove: "Removed" };
function listText(ev, L) {
  var t = [(ev.t || "Match") + (ev.when ? " · " + ev.when : "") + " – final list:"];
  L.play.forEach(function (r, i) { t.push((i + 1) + ". " + r.n); });
  if (L.wait.length) { t.push(""); t.push("⏳ Waiting"); L.wait.forEach(function (r, i) { t.push((i + 1) + ". " + r.n); }); }
  if (L.marked.length) { t.push(""); t.push("Not in this list, marked: " + L.marked.map(function (r) { return r.n + " – " + (MKL[r.mk] || r.mk) + " by " + (r.mbn || "?") + (r.mc ? " (confirmed)" : " (to confirm)"); }).join(", ")); }
  if (L.unv.length) { t.push(""); t.push("Not verified, not counted: " + L.unv.map(function (r) { return r.n; }).join(", ")); }
  return t.join("\n");
}
function copy(t) { if (NB && NB.copy) { try { NB.copy(t); toast("Copied"); return; } catch (e) { } } function fb() { var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); } catch (e) { } a.remove(); } try { navigator.clipboard.writeText(t).then(function () { toast("Copied"); }, function () { fb(); toast("Copied"); }); } catch (e) { fb(); toast("Copied"); } }
function wa(t) { if (NB && NB.share) { try { NB.share(t); return; } catch (e) { } } location.href = "https://wa.me/?text=" + encodeURIComponent(t); }
function viaOf(code) { code = String(code || "").toUpperCase(); if (!code) return ""; for (var k in OPS) if (OPS[k].jc === code) return OPS[k].n; return ""; }

var WASOPEN = false, CONF = null, CUR = null, EV = null, RS = [], UNS = [], TICK = 0;
function stopAll() { UNS.forEach(function (u) { try { u(); } catch (e) { } }); UNS = []; CUR = null; EV = null; RS = []; EVS = []; DUESW = null; clearInterval(TICK); }
// several lists at once: every live list is watched; EV / RS = the one on screen
var EVS = [], RSM = {}, RSW = {}, SEL = "";
try { SEL = localStorage.getItem("mstSel") || ""; } catch (e) { }
// a list is deleted by itself on the first Saturday 11:55 am after it opens
function satDel(t) { var d = new Date(t), c = new Date(d.getFullYear(), d.getMonth(), d.getDate() + ((6 - d.getDay() + 7) % 7), 11, 55); if (c.getTime() <= t) c.setDate(c.getDate() + 7); return c.getTime(); }
function evDelAt(e) { return e.delAt ? ms(e.delAt) : satDel(ms(e.closeAt) || Date.now()); }
function evLive(e) { if (!e || !e.closeAt) return false; if (Date.now() >= evDelAt(e)) return false; if (!e.delAt && e.id !== CUR && Date.now() >= ms(e.closeAt)) return false; return true; }
function evStartOf(e) { return e.startAt ? ms(e.startAt) : 0; }
function evPhaseOf(e) { var n = Date.now(); return n < evStartOf(e) ? "soon" : n < ms(e.closeAt) ? "open" : "shut"; }
function liveEvs() { return EVS.filter(evLive).sort(function (a, b) { return (evStartOf(a) || ms(a.openAt) || 0) - (evStartOf(b) || ms(b.openAt) || 0); }); }
function pickEv() {
  var live = liveEvs(), cur = live.filter(function (e) { return e.id === SEL; })[0];
  if (!cur) { var rank = { open: 0, soon: 1, shut: 2 }; cur = live.slice().sort(function (a, b) { return rank[evPhaseOf(a)] - rank[evPhaseOf(b)]; })[0] || null; }
  EV = cur; RS = EV ? RSM[EV.id] || [] : [];
}
function selEv(id) { SEL = id; try { localStorage.setItem("mstSel", id); } catch (e) { } pickEv(); PHASE = ""; }
function watchEvent(after) {
  function redo() { pickEv(); after(); }
  UNS.push(D("state/cur").onSnapshot(function (s) { var c = data(s); CUR = (c && c.e) || ""; redo(); }, function () { }));
  UNS.push(watchCol("events", function (a) {
    EVS = a;
    a.forEach(function (e) { if (!RSW[e.id] && evLive(e)) RSW[e.id] = watchCol("events/" + e.id + "/rsvp", function (r) { RSM[e.id] = r; redo(); }); });
    for (var k in RSW) if (!a.some(function (e) { return e.id === k; })) { try { RSW[k](); } catch (x) { } delete RSW[k]; delete RSM[k]; }
    redo();
    if (ROLE === "owner") cleanEvents();
  }, function () { EVS = []; redo(); }));
  UNS.push(function () { for (var k in RSW) { try { RSW[k](); } catch (x) { } } RSW = {}; RSM = {}; });
}
// owner's phone (and an organiser for his own slot) removes lists after their Saturday 11:55 am, and old replaced lists
var CLEANING = false, CLEANAGAIN = false, CLEANED = {};
async function cleanEvents() {
  if (CLEANING) { CLEANAGAIN = true; return; } CLEANING = true;
  try {
    var old = EVS.filter(function (e) { return !evLive(e) && !CLEANED[e.id]; }), n = 0;
    for (var i = 0; i < old.length; i++) { CLEANED[old[i].id] = 1; try { await dropEvent(old[i].id); n++; } catch (x) { } }
    if (n) logA("auto", n + " old list" + (n > 1 ? "s" : ""));
  } catch (e) { } finally { CLEANING = false; }
  if (CLEANAGAIN) { CLEANAGAIN = false; cleanEvents(); }
}
async function dropEvent(eid) {
  var rs = await fs.collection("events/" + eid + "/rsvp").get(), ids = [];
  rs.forEach(function (d) { ids.push(d.id); });
  for (var i = 0; i < ids.length; i++) await D("events/" + eid + "/rsvp/" + ids[i]).delete();
  await D("events/" + eid).delete();
}
// list tabs when more than one list is live
function evTabs() {
  var L = liveEvs(); if (L.length < 2) return "";
  return '<div class="evtabs" id="evTabs">' + L.map(function (e) {
    var ph = evPhaseOf(e), me = ADMIN ? null : (RSM[e.id] || []).filter(function (r) { return r.id === MEUID; })[0];
    var ic = ADMIN ? (ph === "soon" ? "⏳" : ph === "open" ? "🟢" : "🔒") : me ? (me.st === "in" ? "✅" : "❌") : ph === "soon" ? "⏳" : ph === "open" ? "👉" : "🔒";
    return '<button class="evtab' + (EV && e.id === EV.id ? " on" : "") + '" data-ev="' + e.id + '"><b>' + ic + " " + esc(e.when || e.t || "Match") + "</b><small>" + esc(ph === "soon" ? "opens " + dayHm(evStartOf(e)) : ph === "open" ? "open till " + hm(ms(e.closeAt)) : "locked") + "</small></button>";
  }).join("") + "</div>";
}
document.addEventListener("click", function (e) { var b = e.target && e.target.closest ? e.target.closest("[data-ev]") : null; if (!b) return; selEv(b.getAttribute("data-ev")); if (ADMIN) drawAdmin(); else drawPlayer(); });
// a list can be scheduled: players see it with a countdown, In / Out works from startAt till closeAt
function evStart() { return EV ? (EV.startAt ? ms(EV.startAt) : 0) : 0; }
function evSoon() { return !!EV && Date.now() < evStart(); }
function evOpen() { return !!EV && !evSoon() && Date.now() < ms(EV.closeAt); }
function dayHm(t) { var d = new Date(t), n = new Date(), tm = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); return (d.toDateString() === n.toDateString() ? "today" : d.toDateString() === tm.toDateString() ? "tomorrow" : d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })) + " " + hm(t); }
function evWindow() {
  if (!EV || !EV.startAt) return "";
  var a = evStart(), b = ms(EV.closeAt);
  return new Date(a).toDateString() === new Date(b).toDateString() ? hm(a) + " – " + hm(b) + " (" + dayHm(a).replace(/ \d+:\d+ [ap]m$/, "") + ")" : dayHm(a) + " – " + dayHm(b);
}
function timerBox(id) {
  var soon = evSoon(), open = evOpen();
  return '<div class="sub">' + (soon ? "List opens in" : open ? "Closes in" : "List locked") + '</div><div class="big timer" id="' + id + '">' + (soon ? left(evStart()) : open ? left(ms(EV.closeAt)) : "🔒 " + hm(ms(EV.closeAt))) + "</div>";
}
// one ticker for both screens: counts to the start, then to the close, redraws when the phase changes
var PHASE = "";
function evPhase() { return !EV ? "" : evSoon() ? "soon" : evOpen() ? "open" : "shut"; }
function tickTimer(id, redraw) { var t = $(id); if (!t || !EV) return; var ph = evPhase(); if (PHASE && ph !== PHASE) { PHASE = ph; redraw(); return; } PHASE = ph; t.textContent = ph === "soon" ? left(evStart()) : ph === "open" ? left(ms(EV.closeAt)) : "🔒 " + hm(ms(EV.closeAt)); }
function startTick(fn) { clearInterval(TICK); TICK = setInterval(fn, 1000); }

/* ================= PLAYER ================= */
var ME = null, MEUID = null, MYDUE = null;
function playerBoot() {
  auth.onAuthStateChanged(async function (u) {
    if (!u) { auth.signInAnonymously().catch(function () { $("app").innerHTML = head("My Soccer Team") + '<div class="card"><h2>Can\'t connect</h2><div class="sub">Check your internet and open the app again.</div></div>'; }); return; }
    MEUID = u.uid;
    try { CONF = data(await D("config/main").get()); } catch (e) { CONF = null; }
    UNS.push(D("players/" + u.uid).onSnapshot(function (s) { ME = data(s); drawPlayer(); }, function () { ME = null; drawPlayer(); }));
    UNS.push(D("dues/" + u.uid).onSnapshot(function (s) { MYDUE = data(s); drawPlayer(); }, function () { MYDUE = null; }));
    watchEvent(drawPlayer);
    startTick(function () { tickTimer("pTimer", drawPlayer); });
  });
}
/* ---------- payments: the owner sends each player's pending from Squad Split ---------- */
function rsAmt(n) { n = Math.round(+n || 0); return "₹" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function when(t) { if (!t) return ""; var d = new Date(t); return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }) + ", " + hm(t); }
function upiLink(pt, a) { return "upi://pay?pa=" + encodeURIComponent(pt.u) + "&pn=" + encodeURIComponent(pt.n || "Collector") + (a > 0 ? "&am=" + (Math.round(a * 100) / 100) : "") + "&cu=INR&tn=" + encodeURIComponent("Football"); }
function isRed(d) { return !!d && +d.a > 0 && (+d.c || 0) >= 2; }
function dueCard(d) {
  if (!d) return "";
  var a = +d.a || 0, pt = d.pt || {}, up = '<div class="sub" style="margin-top:6px">Updated ' + esc(when(ms(d.t))) + "</div>";
  if (!(a > 0)) return '<div class="card"><div class="paid"><span style="font-size:26px">✅</span><div class="grow"><b>All paid</b>' + (+d.adv > 0 ? '<div class="sub">Advance with you: ' + rsAmt(d.adv) + "</div>" : "") + "</div></div>" + up + "</div>";
  var h = '<div class="card due' + (isRed(d) ? " red" : "") + '"><div class="sub">' + (isRed(d) ? "🔴 " + d.c + " payments pending" : "💰 Your pending") + '</div><div class="amt">' + rsAmt(a) + "</div>" + (d.w ? '<div class="sub">' + esc(d.w) + "</div>" : "");
  if (pt.n || pt.u || pt.p) {
    h += '<div class="sec" style="margin-top:10px">Pay to' + (pt.n ? " · " + esc(pt.n) : "") + "</div>";
    if (pt.u) h += '<div class="payrow"><span>💳</span><b class="grow">' + esc(pt.u) + '</b><button class="btn sm" data-cp="' + esc(pt.u) + '">📋 Copy</button></div>';
    if (pt.p) h += '<div class="payrow"><span>📱</span><b class="grow">' + esc(pt.p) + '</b><button class="btn sm" data-cp="' + esc(pt.p) + '">📋 Copy</button></div>';
    if (pt.u) h += '<a class="btn pri wide" style="display:block;text-align:center;text-decoration:none;margin-top:8px" href="' + esc(upiLink(pt, a)) + '">Pay ' + rsAmt(a) + " now (UPI)</a>";
  }
  return h + up + "</div>";
}
document.addEventListener("click", function (e) { var b = e.target && e.target.closest ? e.target.closest("[data-cp]") : null; if (b) copy(b.getAttribute("data-cp")); });
function myRow() { for (var i = 0; i < RS.length; i++) if (RS[i].id === MEUID) return RS[i]; return null; }
function listHtml(L, slots, admin) {
  function row(r, i, tag) { return '<div class="li"><span class="no">' + (i + 1) + '</span><div class="grow"><div class="nm">' + esc(r.n) + (r.id === MEUID ? " (you)" : "") + "</div>" + (tag || "") + "</div>" + (admin ? admin(r) : "") + "</div>"; }
  var h = '<div class="sec">✅ Playing (' + L.play.length + "/" + slots + ")</div>" + (L.play.length ? L.play.map(function (r, i) { return row(r, i); }).join("") : '<div class="sub">Nobody yet</div>');
  if (L.wait.length) h += '<div class="sec">⏳ Waiting (' + L.wait.length + ")</div>" + L.wait.map(function (r, i) { return row(r, i); }).join("");
  if (L.unv.length) h += '<div class="sec">🔴 Not verified – not counted (' + L.unv.length + ")</div>" + L.unv.map(function (r, i) { return row(r, i); }).join("");
  if (admin && L.marked.length) h += '<div class="sec">🚩 Marked (' + L.marked.length + ")</div>" + L.marked.map(function (r, i) { return row(r, i, '<div class="mk">' + esc(MKL[r.mk] || r.mk) + " · by " + esc(r.mbn || "?") + (r.mc ? " · ✅ confirmed" : " · waiting for owner") + "</div>"); }).join("");
  if (L.out.length) h += '<div class="sec">❌ Can\'t come (' + L.out.length + ")</div>" + L.out.map(function (r, i) { return row(r, i); }).join("");
  return h;
}
// iPhone in Safari (web version): show once how to put the app on the home screen
function a2hs() {
  if (NB) return "";
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var inApp = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  var off = false; try { off = localStorage.getItem("mstA2hs") === "1"; } catch (e) { }
  if (!ios || inApp || off) return "";
  return '<div class="note" id="a2hs" style="display:flex;gap:8px;align-items:flex-start"><div class="grow">📲 <b>Add to Home Screen</b><br>Tap Share <b>⬆️</b> below → <b>Add to Home Screen</b>. Then open My Soccer Team from that icon.</div><button class="btn sm" id="a2x" aria-label="Close">✕</button></div>';
}
document.addEventListener("click", function (e) { if (e.target && e.target.id === "a2x") { try { localStorage.setItem("mstA2hs", "1"); } catch (x) { } var n = document.getElementById("a2hs"); if (n) n.remove(); } });
// WhatsApp verify code: 4 digits made from the login id (same on every screen, nothing stored)
function vcode(uid) { var h = 7; uid = String(uid || ""); for (var i = 0; i < uid.length; i++) h = (h * 31 + uid.charCodeAt(i)) % 1000003; return String(1000 + h % 9000); }
function vText(n, uid) { return "✅ My Soccer Team verify\nName: " + n + "\nCode: " + vcode(uid) + "\n(sent from my own WhatsApp number)"; }
// the web link is for iPhone; Android players use the app (APK)
function androidWeb() { return !NB && /Android/i.test(navigator.userAgent || ""); }
// team list check: the owner's phone compares each login with the Squad Split list
var TKL = { ok: ["c-ok", "🟢 Squad: "], name: ["c-w", "⚠️ Name ≠ squad: "], none: ["c-bad", "🔴 Not in team list"], dup: ["c-w", "⚠️ Same number"] };
function tkChip(p) { if (!CONF || !CONF.tc) return ""; var t = TKL[p.tk]; if (!t) return ' <span class="chip c-m">⏳ Not checked</span>'; return ' <span class="chip ' + t[0] + '">' + esc(t[1] + (p.tk === "ok" || p.tk === "name" ? p.ts || "" : "")) + "</span>"; }
function nameOk(login, squad) { var a = norm(login).split(" "), b = norm(squad).split(" "); if (!a[0] || !b[0]) return false; if (a[0] === b[0]) return true; return norm(login).indexOf(norm(squad)) >= 0 || norm(squad).indexOf(norm(login)) >= 0; }
document.addEventListener("click", function (e) { if (e.target && e.target.closest && e.target.closest("#pWa") && ME) wa(vText(ME.n, MEUID)); });
function drawPlayer() {
  var h = head("My Soccer Team") + a2hs();
  if (!CONF || !CONF.pk) { $("app").innerHTML = h + '<div class="card"><div class="sub">The app is not set up yet. Ask the admin.</div></div>'; return; }
  if (androidWeb()) { $("app").innerHTML = h + '<div class="card" id="andOnly"><h2>📱 Android? Use the app</h2><div class="sub">This link is for iPhone. On Android, install the <b>My Soccer Team</b> app – ask the admin or your organiser to send it on WhatsApp.</div></div>'; return; }
  if (!ME) {
    if (CONF.newLogins === false) { $("app").innerHTML = h + '<div class="card"><h2>🔒 New logins are closed</h2><div class="sub">Ask the admin to open new logins, then try again.</div></div>'; return; }
    $("app").innerHTML = h + '<div class="card fade"><h2>One-time login</h2><div class="sub">Do this once. After that this phone remembers you.</div>' +
      '<div class="two"><label class="f"><span>First name</span><input id="lgF" autocomplete="given-name" maxlength="20"></label><label class="f"><span>Surname</span><input id="lgS" autocomplete="family-name" maxlength="20"></label></div>' +
      '<label class="f"><span>Mobile number</span><input id="lgP" type="tel" inputmode="tel" maxlength="17" placeholder="10 digits"></label>' +
      '<label class="f"><span>Invite code (from the message, if any)</span><input id="lgC" maxlength="10" autocapitalize="characters" placeholder="e.g. VJ482"></label>' +
      '<div class="note">🔐 Your number is locked on this phone before it is sent. Only the admin can read it. Other players never see it.</div>' +
      '<button class="btn pri wide" id="lgGo">Log in</button></div>';
    $("lgGo").onclick = async function () {
      var jc = String($("lgC").value || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8), f = tc($("lgF").value), s = tc($("lgS").value), p = String($("lgP").value || "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
      if (f.length < 2 || s.length < 2) { toast("Enter first name and surname"); return; }
      if (!/^[6-9]\d{9}$/.test(p)) { toast("Enter a correct 10-digit mobile number"); return; }
      this.disabled = true;
      try { var enc = await lockPhone(CONF.pk, p); var pd = { n: f + " " + s, enc: enc, st: "new", at: FV.serverTimestamp() }; if (jc) pd.via = jc; await D("players/" + MEUID).set(pd); toast("Logged in · admin will verify you"); }
      catch (e) { this.disabled = false; fail(e); }
    };
    return;
  }
  var st = ME.st === "ok" ? '<span class="chip c-ok">Verified</span>' : ME.st === "blocked" ? '<span class="chip c-bad">Blocked</span>' : '<span class="chip c-bad">Not verified</span>';
  h += '<div class="sub">Hi <b>' + esc(ME.n) + "</b> " + st + "</div>";
  if (ME.st === "blocked") { $("app").innerHTML = h + '<div class="card"><div class="sub">Your access is blocked. Talk to the admin.</div></div>'; return; }
  var notList = ME.st !== "ok" && ME.tk === "none" && CONF && CONF.tc;
  if (notList) h += '<div class="note warnb" id="pNotList">🔴 <b>Your number is not in the team list.</b><br>Talk to the admin' + (CONF.tl ? " – until then you can't say In." : ".") + "</div>";
  else if (ME.st !== "ok" && (ME.tk === "dup" || ME.tk === "name") && CONF && CONF.tc) h += '<div class="note warnb">⏳ The admin is checking your login.</div>';
  if (ME.st !== "ok") h += (notList && CONF.tl ? "" : '<div class="note warnb">You can say In, but you are counted only after the admin verifies you.</div>') +
    '<div class="card" id="pVer"><div class="sub">📲 Verify with WhatsApp</div><div class="row" style="margin-top:6px"><div class="grow"><div class="sub">Your code</div><div class="big" id="pCode">' + vcode(MEUID) + '</div></div><button class="btn pri" id="pWa">📲 Send on WhatsApp</button></div><div class="sub" style="margin-top:6px">Send it to the admin' + (ME.via ? " or your organiser" : "") + ' from <b>your own</b> WhatsApp. It proves the number is yours.</div></div>';
  h += dueCard(MYDUE);
  if (!EV) { $("app").innerHTML = h + '<div class="card"><h2>No match open right now</h2><div class="sub">When the group says the list is open, open this app again.</div></div>'; return; }
  var L = split(RS, EV.slots || 20), mine = myRow(), open = evOpen();
  h += evTabs() + '<div class="card"><h2>' + esc(EV.t || "Match") + "</h2>" + (EV.when ? '<div class="sub">📅 ' + esc(EV.when) + "</div>" : "") +
    (EV.startAt ? '<div class="sub">🕔 In / Out: <b>' + esc(evWindow()) + "</b></div>" : "") +
    '<div class="row" style="margin-top:8px"><div class="grow">' + timerBox("pTimer") + '</div><div style="text-align:right"><div class="sub">Spots</div><div class="big">' + L.play.length + "/" + (EV.slots || 20) + "</div></div></div>";
  var you = mine ? (mine.mk ? "🚩 " + (MKL[mine.mk] || mine.mk) : mine.st === "in" ? (L.play.indexOf(mine) >= 0 ? "✅ You're in" : L.wait.indexOf(mine) >= 0 ? "⏳ You're on waiting #" + (L.wait.indexOf(mine) + 1) : "🔴 In – waiting for verification") : "❌ You said you can't come") : "You haven't answered yet";
  h += '<div class="note">' + esc(you) + "</div>";
  var red = isRed(MYDUE) && !(mine && mine.st === "in");
  if (notList && CONF.tl && open && !(mine && mine.mk) && !(mine && mine.st === "in")) { h += '<div class="two"><button class="btn bad" id="pOut"' + (mine && mine.st === "out" ? " disabled" : "") + ">❌ Can't come</button></div></div>" + '<div class="card">' + listHtml(L, EV.slots || 20) + "</div>"; $("app").innerHTML = h; $("pOut").onclick = async function () { this.disabled = true; try { await D("events/" + EV.id + "/rsvp/" + MEUID).set({ n: ME.n, st: "out", at: FV.serverTimestamp(), v: false }); } catch (e) { fail(e); } }; return; }
  if (open && !(mine && mine.mk) && red) h += '<div class="note warnb" id="pRed">🔴 <b>Clear your payment first.</b><br>You have ' + MYDUE.c + ' payments pending. Pay at least one (or all) – after the admin updates, the ✅ I\'m in button comes back.</div><div class="two"><button class="btn" id="pPay">💰 Pay now</button><button class="btn bad" id="pOut"' + (mine && mine.st === "out" ? " disabled" : "") + ">❌ Can't come</button></div>";
  else if (open && !(mine && mine.mk)) h += '<div class="two"><button class="btn ok" id="pIn"' + (mine && mine.st === "in" ? " disabled" : "") + ">✅ I'm in</button><button class=\"btn bad\" id=\"pOut\"" + (mine && mine.st === "out" ? " disabled" : "") + ">❌ Can't come</button></div>";
  else if (evSoon()) h += '<div class="note" id="pSoon">⏳ The list opens <b>' + esc(dayHm(evStart())) + "</b>. Then tap ✅ In or ❌ Out – till " + esc(hm(ms(EV.closeAt))) + ".</div>";
  else if (!open) h += '<div class="sub">The list is locked. To change anything now, talk to the admin.</div>';
  h += "</div>";
  h += '<div class="card">' + listHtml(L, EV.slots || 20) + "</div>";
  $("app").innerHTML = h;
  function put(stv) { return async function () { this.disabled = true; try { await D("events/" + EV.id + "/rsvp/" + MEUID).set({ n: ME.n, st: stv, at: FV.serverTimestamp(), v: ME.st === "ok" }); toast(stv === "in" ? "You're on the list" : "Got it – you're out"); } catch (e) { fail(e); drawPlayer(); } }; }
  if ($("pIn")) $("pIn").onclick = put("in");
  if ($("pOut")) $("pOut").onclick = put("out");
  if ($("pPay")) $("pPay").onclick = function () { var c = document.querySelector(".card.due"); if (c) { c.scrollIntoView({ behavior: "smooth", block: "start" }); c.classList.remove("flash"); void c.offsetWidth; c.classList.add("flash"); } };
}

/* ================= ADMIN (owner + organisers) ================= */
var MYLN = 1, MYJC = "", UNTIL = 0, ENDED = false, U = null, ROLE = null, ORG = null, PERM = {}, PL = [], ORGS = [], OPS = {}, LOG = [], TAB = "match", MYNAME = "";
function can(p) { return ROLE === "owner" || !!PERM[p]; }
// organisers can't undo what the owner decided (owner unverify / block puts an owner lock: ol)
// organisers block / unblock only players who joined with their own invite code
function ownPl(uid) { if (ROLE === "owner") return true; var p = plName(uid); return !!MYJC && !!p && p.via === MYJC && !p.ol; }
function tkOk(uid) { if (ROLE === "owner" || !CONF || !CONF.tc) return true; var p = plName(uid); return !!p && p.tk === "ok"; }
function canVer(uid) { if (ROLE === "owner") return true; var p = plName(uid); return can("verify") && !!MYJC && !!p && p.via === MYJC && !p.ol; }
function anyMark() { return can("absent") || can("drop") || can("remove"); }
function logA(a, x) { D("log/" + Date.now() + "_" + Math.random().toString(36).slice(2, 7)).set({ by: U.uid, bn: String(MYNAME).slice(0, 40), a: a, x: String(x || "").slice(0, 120), t: FV.serverTimestamp() }).catch(function () { }); }
function adminBoot() {
  if (H.o || H.sync || H.dues) history.replaceState(null, "", location.pathname + "#admin");
  auth.onAuthStateChanged(function (u) { U = u; stopAll(); if (H.mbsync && SB && (!u || u.isAnonymous || !u.emailVerified)) { mbDone("nologin"); return; } if (!u || u.isAnonymous) drawLogin(); else if (!u.emailVerified) drawVerify(); else adminStart(); });
}
var LGMODE = "in";
function drawLogin() {
  var nw = LGMODE === "new";
  $("app").innerHTML = head("Admin") + '<div class="card fade"><h2>' + (nw ? "Create admin account" : "Admin sign in") + '</h2><div class="sub">Only the owner and organisers he approves get in. Use your Gmail and a <b>new password</b> – not your Gmail password.</div>' +
    '<label class="f"><span>Gmail</span><input id="lgE" type="email" autocomplete="username" autocapitalize="none"></label><label class="f"><span>Password (8+ characters)</span><input id="lgW" type="password" autocomplete="' + (nw ? "new-password" : "current-password") + '"></label>' +
    (nw ? '<label class="f"><span>Password again</span><input id="lgW2" type="password" autocomplete="new-password"></label>' : "") +
    '<button class="btn pri wide" id="lgGo">' + (nw ? "Create account" : "Sign in") + '</button><div class="row" style="justify-content:space-between;margin-top:6px"><button class="lnk" id="lgSw">' + (nw ? "I have an account" : "New here? Create account") + "</button>" + (nw ? "" : '<button class="lnk" id="lgFg">Forgot password</button>') + '</div></div><button class="btn sm" id="lgBack">← Player view</button>';
  $("lgSw").onclick = function () { LGMODE = nw ? "in" : "new"; drawLogin(); };
  $("lgBack").onclick = toPlayer;
  if ($("lgFg")) $("lgFg").onclick = function () { var e = $("lgE").value.trim(); if (!/@/.test(e)) { toast("Type your Gmail first"); return; } auth.sendPasswordResetEmail(e).then(function () { toast("Reset link sent to your Gmail"); }, function () { toast("Reset link sent if the account exists"); }); };
  $("lgGo").onclick = async function () {
    var e = $("lgE").value.trim().toLowerCase(), w = $("lgW").value;
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(e)) { toast("Enter your Gmail"); return; }
    if (w.length < 8) { toast("Password: 8 or more characters"); return; }
    if (nw && w !== $("lgW2").value) { toast("Passwords don't match"); return; }
    this.disabled = true;
    try {
      if (nw) { await auth.createUserWithEmailAndPassword(e, w); try { await auth.currentUser.sendEmailVerification(); } catch (x) { } }
      else await auth.signInWithEmailAndPassword(e, w);
    } catch (x) { this.disabled = false; var c = (x && x.code) || ""; toast(/email-already/.test(c) ? "Account exists – sign in instead" : /wrong-password|invalid-credential|user-not-found|invalid-login/.test(c) ? "Wrong Gmail or password" : /too-many/.test(c) ? "Too many tries – wait a few minutes" : /weak-password/.test(c) ? "Use a stronger password" : "Network problem – try again"); }
  };
}
function drawVerify() {
  $("app").innerHTML = head("Admin") + '<div class="card fade"><h2>📧 Verify your Gmail</h2><div class="sub">We sent a link to <b>' + esc(U.email) + '</b>. Open Gmail, tap the link, then come back here.</div><button class="btn pri wide" style="margin-top:12px" id="vfOk">I\'ve verified</button><div class="row" style="justify-content:space-between;margin-top:6px"><button class="lnk" id="vfRe">Send link again</button><button class="lnk" id="vfOut">Sign out</button></div></div>';
  $("vfOk").onclick = async function () { this.disabled = true; try { await U.reload(); U = auth.currentUser; if (U.emailVerified) { await U.getIdToken(true); adminStart(); } else { this.disabled = false; toast("Not verified yet – tap the link in Gmail"); } } catch (e) { this.disabled = false; fail(e); } };
  $("vfRe").onclick = function () { U.sendEmailVerification().then(function () { toast("Link sent again"); }, function () { toast("Wait a minute, then try again"); }); };
  $("vfOut").onclick = function () { auth.signOut(); };
}
async function adminStart() {
  var email = String(U.email || "").toLowerCase(), eh = "";
  try { var hb = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ssinv|" + email))); for (var i = 0; i < hb.length; i++) eh += (hb[i] < 16 ? "0" : "") + hb[i].toString(16); } catch (e) { }
  if (eh && eh === OWNERH) { ROLE = "owner"; MYNAME = "Owner"; if (H.mbsync && SB) { mbDone("owner"); return; } return ownerStart(); }
  ROLE = "org";
  var od = null; try { od = data(await D("orgs/" + U.uid).get()); } catch (e) { }
  if (!od) {
    if (!H.o || !/^[0-9a-f]{24}$/.test(H.o)) { noAccess(); return; }
    try { await D("orgs/" + U.uid).set({ n: String(H.n || "Organiser").slice(0, 40), key: H.o, em: U.email, ok: false, at: FV.serverTimestamp() }); od = { ok: false }; } catch (e) { fail(e); return; }
  }
  if (!od.ok) { if (H.mbsync && SB) { mbDone("wait"); return; } msgCard("⏳ Waiting for approval", "Your request reached the owner. Open this again after he approves you."); return; }
  ORG = od; MYNAME = od.n;
  if (SB) { mbOrgSync(); if (H.mbsync) return; }   // inside the organiser app: carry the locked codes, nothing else
  UNS.push(D("orgPerms/" + od.key).onSnapshot(function (s) { var d = data(s); PERM = (d && d.p) || {}; MYJC = (d && d.jc) || ""; MYLN = d && d.ln > 0 ? Math.min(9, d.ln) : 1; UNTIL = d ? ms(d.until) : 0; if (UNTIL && Date.now() >= UNTIL) { PERM = {}; ENDED = true; stopAll(); msgCard("🔄 Admin updated", "The admin part has a new update. Ask the owner for the update file, then open it again."); return; } drawAdmin(); }, function () { PERM = {}; drawAdmin(); }));
  commonWatch();
}
function msgCard(t, s) { $("app").innerHTML = head("Admin") + '<div class="card fade"><h2>' + esc(t) + '</h2><div class="sub">' + esc(s) + '</div><div class="acts" style="margin-top:12px"><button class="btn sm" id="sOut">Sign out</button><button class="btn sm" id="sPl">← Player view</button></div></div>'; $("sOut").onclick = function () { auth.signOut(); }; $("sPl").onclick = toPlayer; }
function noAccess() {
  msgCard("🚫 No access", "Organisers: open this from the 📨 Invite players button in your Squad Split file, or paste the organiser code from there.");
  var c = document.createElement("div"); c.className = "card"; c.innerHTML = '<label class="f"><span>Organiser code</span><input id="ocK" autocapitalize="none" placeholder="24 letters / numbers"></label><label class="f"><span>Your name</span><input id="ocN" maxlength="40"></label><button class="btn pri wide" id="ocGo">Send request</button>';
  $("app").appendChild(c);
  $("ocGo").onclick = function () { var k = String($("ocK").value || "").trim().toLowerCase(), n = String($("ocN").value || "").trim(); if (!/^[0-9a-f]{24}$/.test(k)) { toast("That code is not right"); return; } if (n.length < 2) { toast("Type your name"); return; } H.o = k; H.n = n; adminStart(); };
}
function commonWatch() {
  CONF = null;
  UNS.push(D("config/main").onSnapshot(function (s) { CONF = data(s); drawAdmin(); }, function () { }));
  UNS.push(watchCol("players", function (a) { PL = a; drawAdmin(); if (ROLE === "owner") teamCheckSoon(); }, function () { PL = []; }));
  watchEvent(drawAdmin);
  startTick(function () { tickTimer("aTimer", drawAdmin); });
}
async function ownerStart() {
  var c = null; try { c = data(await D("config/main").get()); } catch (e) { fail(e); return; }
  if (!c || !c.pk) return ownerSetup();
  if (!PRIV) {
    var w = null; try { w = data(await D("ownerKey/main").get()); } catch (e) { }
    var saved = null; try { saved = sessionStorage.getItem("ssPass"); } catch (e) { }
    if (w && saved) { try { PRIV = await unwrapPriv(w, saved); } catch (e) { PRIV = null; } }
    if (!PRIV) { return askPass(w); }
  }
  ownerGo();
}
function ownerSetup() {
  $("app").innerHTML = head("Admin") + '<div class="card fade"><h2>First-time setup</h2><div class="sub">Make a panel password (different from your login password). It locks the key that opens players\' numbers. You need it when you open the panel on a new phone or after clearing Chrome.</div>' +
    '<label class="f"><span>Panel password (8+ characters)</span><input id="pw1" type="password"></label><label class="f"><span>Again</span><input id="pw2" type="password"></label><button class="btn pri wide" id="pwGo">Finish setup</button></div>';
  $("pwGo").onclick = async function () {
    var a = $("pw1").value, b = $("pw2").value;
    if (a.length < 8) { toast("Use 8 or more characters"); return; } if (a !== b) { toast("Passwords don't match"); return; }
    this.disabled = true;
    try {
      var kp = await crypto.subtle.generateKey({ name: "RSA-OAEP", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["encrypt", "decrypt"]);
      var pub = await crypto.subtle.exportKey("jwk", kp.publicKey), pri = await crypto.subtle.exportKey("jwk", kp.privateKey);
      await D("ownerKey/main").set(await wrapPriv(pri, a));
      await D("config/main").set({ pk: { kty: pub.kty, n: pub.n, e: pub.e, alg: pub.alg }, newLogins: true });
      PRIV = kp.privateKey; try { sessionStorage.setItem("ssPass", a); } catch (e) { }
      toast("Setup done"); ownerGo();
    } catch (e) { this.disabled = false; fail(e); }
  };
}
function askPass(w) {
  if (!w) { msgCard("Key missing", "The number key was not found. Contact support."); return; }
  $("app").innerHTML = head("Admin") + '<div class="card fade"><h2>🔐 Panel password</h2><div class="sub">Enter the panel password you made at setup.</div><label class="f"><span>Password</span><input id="pwI" type="password"></label><button class="btn pri wide" id="pwOk">Open</button></div>';
  $("pwOk").onclick = async function () { var p = $("pwI").value; this.disabled = true; try { PRIV = await unwrapPriv(w, p); try { sessionStorage.setItem("ssPass", p); } catch (e) { } ownerGo(); } catch (e) { this.disabled = false; toast("Wrong password"); } };
}
async function ownerGo() {
  if (H.sync) { await applySync(H.sync); H.sync = ""; }
  var dq = H.dues; H.dues = "";
  UNS.push(D("ownerData/dues").onSnapshot(function (x) { var d = data(x); DUESP = null; try { DUESP = d && d.j ? JSON.parse(d.j) : null; } catch (e) { } drawAdmin(); teamCheckSoon(); }, function () { }));
  UNS.push(D("ownerData/lview").onSnapshot(function (x) { var d = data(x); LVIEW = (d && d.m) || {}; drawAdmin(); }, function () { }));
  UNS.push(watchCol("orgs", function (a) { ORGS = a; mbOwnerWatch(); drawAdmin(); }));
  UNS.push(watchCol("orgPerms", function (a) { OPS = {}; a.forEach(function (x) { OPS[x.id] = x; }); drawAdmin(); }));
  mbOwnerWatch(); mbTakeShared();
  if (dq) setTimeout(function () { applyDues(dq); }, 0);
  setTimeout(logPrune, 4000);
  UNS.push(fs.collection("log").orderBy("t", "desc").limit(80).onSnapshot(function (q) { LOG = []; q.forEach(function (d) { LOG.push(d.data({ serverTimestamps: "estimate" })); }); if (TAB === "log") drawAdmin(); }, function () { }));
  commonWatch();
}
// the Tool sends organisers' access as #sync=<base64 JSON [{k,n,p}]>
async function applySync(s) {
  var arr; try { arr = JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { toast("Access link is broken – open it again from the Tool"); return; }
  var n = 0;
  for (var i = 0; i < arr.length; i++) { var x = arr[i]; if (!x || !/^[0-9a-f]{24}$/.test(x.k)) continue; var p = {}; PERMS.forEach(function (q) { p[q[0]] = !!(x.p && x.p[q[0]]); }); var od = { n: String(x.n || "").slice(0, 40), p: p, jc: /^[A-Z0-9]{4,8}$/.test(x.jc || "") ? x.jc : "", ln: Math.max(1, Math.min(5, Math.floor(+x.ln || 1))), ban: !!x.b }; od.until = TS.fromMillis(x.u > 0 ? Math.min(x.u, 4102444800000) : 0); try { await D("orgPerms/" + x.k).set(od); n++; } catch (e) { fail(e); return; } }
  logA("sync", n + " organisers"); toast("Organiser access updated (" + n + ")");
}
var DUESP = null, LVIEW = {}, DUESL = [], DUESW = null;
function last10(p) { p = String(p || "").replace(/\D/g, ""); return p.length >= 10 ? p.slice(-10) : ""; }
// #dues=<base64 JSON {t, pt:{n,u,p}, s:[[squadId, name, phone, pending, what, advance, count]]}>  count 2+ = 🔴 (no In) from Squad Split
async function applyDues(str) {
  var P; try { P = JSON.parse(decodeURIComponent(escape(atob(str.replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { P = null; }
  if (!P || !P.t || !Array.isArray(P.s)) { toast("Dues link is broken – send it again from Squad Split"); return; }
  P.s = P.s.filter(function (x) { return Array.isArray(x) && x[0] && x[1]; }).map(function (x) { return [String(x[0]).slice(0, 40), String(x[1]).slice(0, 60), last10(x[2]), Math.max(0, Math.round((+x[3] || 0) * 100) / 100), String(x[4] || "").slice(0, 80), Math.max(0, +x[5] || 0), Math.max(0, Math.min(99, Math.floor(+x[6] || 0))), (Array.isArray(x[7]) ? x[7] : []).slice(0, 5).map(function (a) { return String(a).slice(0, 42); })]; });
  var pt = P.pt || {}; P.pt = { n: String(pt.n || "").slice(0, 40), u: /^[\w.\-]{2,}@[\w.\-]{2,}$/.test(pt.u || "") ? pt.u : "", p: String(pt.p || "").replace(/[^\d+ ]/g, "").slice(0, 16) };
  try { await D("ownerData/dues").set({ j: JSON.stringify(P), t: P.t }); DUESP = P; if (!CONF || !CONF.tc) await D("config/main").update({ tc: true }); var r = await relink(); logA("dues", r.sent + " players"); toast("Dues sent to " + r.sent + " player" + (r.sent === 1 ? "" : "s") + (r.off ? " · " + r.off + " not linked" : "")); TAB = "pend"; drawAdmin(); } catch (e) { fail(e); }
}
// link every app login to a squad player: owner's own link first, else by mobile number
async function relink() {
  var res = { sent: 0, off: 0 }; if (!DUESP) return res;
  var q = await fs.collection("players").get(), pls = []; q.forEach(function (d) { var x = d.data(); x.id = d.id; pls.push(x); });
  var ld = data(await D("ownerData/links").get()), links = (ld && ld.m) || {}, byPh = {}, byId = {}, lv = {};
  DUESP.s.forEach(function (x) { byId[x[0]] = x; if (x[2]) byPh[x[2]] = x; });
  for (var i = 0; i < pls.length; i++) {
    var p = pls[i], man = links[p.id], x = null, how = "";
    if (man === "-") how = "off";
    else if (man && byId[man]) { x = byId[man]; how = "man"; }
    else { var ph = last10(await openPhone(p.enc)); if (ph && byPh[ph]) { x = byPh[ph]; how = "auto"; } }
    if (x) { lv[p.id] = [x[0], x[1], how]; await D("dues/" + p.id).set({ n: p.n, a: x[3], w: x[4], adv: x[5], c: x[3] > 0 ? x[6] : 0, t: TS.fromMillis(DUESP.t), pt: DUESP.pt }); res.sent++; }
    else { if (how === "off") lv[p.id] = ["", "", "off"]; res.off++; try { await D("dues/" + p.id).delete(); } catch (e) { } }
  }
  await D("ownerData/lview").set({ m: lv }); LVIEW = lv;
  await teamCheck(pls, links);
  return res;
}
// 🟢 squad match · ⚠️ name differs · 🔴 not in team list · ⚠️ same number – worked out on the owner's phone only
var TCB = false, TCT = null;
async function teamCheck(pls, links) {
  if (ROLE !== "owner" || !PRIV || !DUESP || TCB) return;
  TCB = true;
  try {
    pls = pls || PL.slice();
    if (!links) { var ld = data(await D("ownerData/links").get()); links = (ld && ld.m) || {}; }
    var byPh = {}, byId = {}, ph = {}, cnt = {}, i;
    DUESP.s.forEach(function (x) { byId[x[0]] = x; if (x[2]) byPh[x[2]] = x; });
    for (i = 0; i < pls.length; i++) { var n = last10(await openPhone(pls[i].enc)); ph[pls[i].id] = n; if (n) cnt[n] = (cnt[n] || 0) + 1; }
    for (i = 0; i < pls.length; i++) {
      var p = pls[i], man = links[p.id], x = man && man !== "-" ? byId[man] : null, k, nm = "";
      if (ph[p.id] && cnt[ph[p.id]] > 1) k = "dup";
      else if (x) { k = "ok"; nm = x[1]; }
      else if (man !== "-" && ph[p.id] && byPh[ph[p.id]]) { x = byPh[ph[p.id]]; nm = x[1]; k = nameOk(p.n, x[1]) || (x[7] || []).some(function (a) { return nameOk(p.n, a); }) ? "ok" : "name"; }
      else k = "none";
      if (p.tk !== k || (p.ts || "") !== nm) await D("players/" + p.id).update({ tk: k, ts: nm });
    }
  } catch (e) { } finally { TCB = false; }
}
function teamCheckSoon() { clearTimeout(TCT); TCT = setTimeout(function () { teamCheck(); }, 1200); }
function linkSheet(uid) {
  var p = plName(uid); if (!p || !DUESP) return;
  var cur = LVIEW[uid] || [], rows = DUESP.s.slice().sort(function (a, b) { return a[1].localeCompare(b[1]); });
  var sh = sheet('<h2>🔗 ' + esc(p.n) + '</h2><div class="sub">Pick him in your squad. His pending comes from that player.</div><input class="srch" id="lkQ" placeholder="Search squad" style="margin-top:10px">' +
    '<div id="lkL">' + rows.map(function (x) { return '<div class="li" data-n="' + esc(norm(x[1])) + '"><div class="grow"><div class="nm">' + esc(x[1]) + '</div><div class="sub">' + (x[3] > 0 ? "Pending " + rsAmt(x[3]) : "No pending") + '</div></div><button class="btn sm' + (cur[0] === x[0] ? " ok" : "") + '" data-lp="' + esc(x[0]) + '">' + (cur[0] === x[0] ? "✓ Linked" : "Link") + "</button></div>"; }).join("") + "</div>" +
    '<div class="two" style="margin-top:12px"><button class="btn" data-lp="+">🔄 Auto (by number)</button><button class="btn bad" data-lp="-">❌ Unlink</button></div><button class="btn wide" style="margin-top:8px" data-lp="x">Close</button>');
  sh.querySelector("#lkQ").oninput = function () { var v = norm(this.value); Array.prototype.forEach.call(sh.querySelectorAll("#lkL .li"), function (r) { r.style.display = !v || r.getAttribute("data-n").indexOf(v) >= 0 ? "" : "none"; }); };
  Array.prototype.forEach.call(sh.querySelectorAll("[data-lp]"), function (b) {
    b.onclick = async function () {
      var v = b.getAttribute("data-lp"); if (v === "x") { sh.remove(); return; }
      sh.remove();
      try {
        var ld = data(await D("ownerData/links").get()), m = (ld && ld.m) || {};
        if (v === "+") delete m[uid]; else m[uid] = v;
        await D("ownerData/links").set({ m: m }); await relink();
        var nm = v === "-" ? "" : v === "+" ? "" : (DUESP.s.filter(function (x) { return x[0] === v; })[0] || [])[1];
        logA(v === "-" ? "unlink" : v === "+" ? "auto" : "link", p.n + (nm ? " → " + nm : "")); toast(v === "-" ? "Unlinked" : v === "+" ? "Linked by number" : "Linked to " + nm);
      } catch (e) { fail(e); }
    };
  });
}
function pendTab() {
  var rows = DUESL.filter(function (d) { return +d.a > 0; }).sort(function (a, b) { return b.a - a.a || String(a.n).localeCompare(String(b.n)); });
  var tot = rows.reduce(function (s, d) { return s + (+d.a || 0); }, 0), t = DUESL.reduce(function (m, d) { return Math.max(m, ms(d.t)); }, 0), pt = (DUESL[0] && DUESL[0].pt) || {};
  var h = "";
  if (ROLE === "owner") h += '<div class="note">Send the latest from Squad Split → Matches → Organisers → 💰 Send dues.</div>';
  if (!DUESL.length) return h + '<div class="card"><div class="sub">No payments sent yet.</div></div>';
  h += '<div class="card"><div class="row"><div class="grow"><div class="sub">Total pending</div><div class="big">' + rsAmt(tot) + '</div></div><div style="text-align:right"><div class="sub">Players</div><div class="big">' + rows.length + "</div></div></div>" + (t ? '<div class="sub">Updated ' + esc(when(t)) + "</div>" : "") +
    (rows.length ? '<div class="acts"><button class="btn sm" data-a="pShare">📤 Share pending list</button></div>' : "") + "</div>";
  h += '<div class="card">' + (rows.length ? rows.map(function (d, i) { return '<div class="li"><span class="no">' + (i + 1) + '</span><div class="grow"><div class="nm">' + esc(d.n) + ((+d.c || 0) >= 2 ? ' <span class="chip c-bad">🔴 no In</span>' : "") + '</div><div class="sub">' + esc(d.w || "") + '</div></div><b style="color:var(--due)">' + rsAmt(d.a) + "</b></div>"; }).join("") : '<div class="sub">✅ Nobody owes right now.</div>') + "</div>";
  window.__pendTxt = "💰 *Pending payments*\n" + rows.map(function (d, i) { return (i + 1) + ". " + d.n + " – " + rsAmt(d.a); }).join("\n") + "\nTotal: " + rsAmt(tot) + (pt.n || pt.u ? "\n\nPay to" + (pt.n ? ": *" + pt.n + "*" : "") + (pt.u ? "\n💳 UPI: " + pt.u : "") + (pt.p ? "\n📱 " + pt.p : "") : "") + "\n\nOpen My Soccer Team to see yours and pay.";
  return h;
}
function plName(uid) { for (var i = 0; i < PL.length; i++) if (PL[i].id === uid) return PL[i]; return null; }
function drawAdmin() {
  if (!U || !ROLE || ENDED || (ROLE === "org" && !ORG)) return;
  var tabs = [["match", "⚽ Match"], ["players", "👥 Players"]];
  if (can("pending")) { tabs.push(["pend", "💰 Pending"]); if (!DUESW) { DUESW = watchCol("dues", function (a) { DUESL = a; if (TAB === "pend") drawAdmin(); }, function () { DUESL = []; }); UNS.push(DUESW); } }
  if (TAB === "pend" && !can("pending")) TAB = "match";
  if (ROLE === "owner") { tabs.splice(1, 0, ["mail", "📮 Mailbox"]); tabs.push(["orgs", "🤝 Organisers"]); tabs.push(["log", "📜 Log"]); }
  var pend = ROLE === "owner" ? ORGS.filter(function (o) { return !o.ok; }).length : 0, nv = PL.filter(function (p) { return p.st === "new"; }).length;
  var h = '<div class="hdr"><span id="logo">⚽</span><h1>Admin</h1><button class="gear" data-gear="1" aria-label="Settings">⚙️</button></div><div class="row" style="margin:-2px 0 4px"><div class="grow sub">' + esc(MYNAME) + (ROLE === "owner" ? " · owner" : " · organiser") + '</div><button class="btn sm" id="aPl">Player view</button><button class="btn sm" id="aOut">Sign out</button></div>';
  h += '<div class="tabs">' + tabs.map(function (t) { var b = t[0] === "players" && nv && can("verify") ? " (" + nv + ")" : t[0] === "orgs" && pend ? " (" + pend + ")" : t[0] === "mail" && mbNew() ? " (" + mbNew() + ")" : ""; return '<button class="btn sm' + (TAB === t[0] ? " on" : "") + '" data-tab="' + t[0] + '">' + t[1] + b + "</button>"; }).join("") + "</div>";
  if (TAB === "match") h += matchTab(); else if (TAB === "players") h += playersTab(); else if (TAB === "orgs") h += orgsTab(); else if (TAB === "mail" && ROLE === "owner") h += mailTab(); else if (TAB === "pend") h += pendTab(); else h += logTab();
  $("app").innerHTML = h;
  $("aPl").onclick = toPlayer;
  $("aOut").onclick = function () { try { sessionStorage.removeItem("ssPass"); } catch (e) { } PRIV = null; auth.signOut(); };
  Array.prototype.forEach.call(document.querySelectorAll("[data-tab]"), function (b) { b.onclick = function () { TAB = b.getAttribute("data-tab"); drawAdmin(); }; });
  if (TAB === "mail" && ROLE === "owner") mailBind();
  Array.prototype.forEach.call(document.querySelectorAll("[data-a]"), function (b) { b.onclick = function () { act(b.getAttribute("data-a"), b.getAttribute("data-id"), b); }; });
  if (TAB === "players" && ROLE === "owner") Array.prototype.forEach.call(document.querySelectorAll("[data-ph]"), async function (el) { var f = await openPhone(el.getAttribute("data-ph")); el.textContent = SHOWPH[el.getAttribute("data-uid")] ? f : maskPh(f); });
  if ($("tlSw")) $("tlSw").onchange = function () { var on = this.checked; D("config/main").update({ tl: on }).then(function () { logA("tlist", on ? "on" : "off"); }, fail); };
  if ($("nlSw")) $("nlSw").onchange = function () { D("config/main").update({ newLogins: this.checked }).then(function () { logA("logins", $("nlSw").checked ? "on" : "off"); }, fail); };
}
function matchTab() {
  var h = "";
  if (can("invite")) {
    if (ROLE === "owner") h += '<button class="btn pri wide" data-a="new">➕ New invite</button>';
    else { var used = mySlots().used.length; h += used < MYLN ? '<button class="btn pri wide" data-a="new">➕ New invite <small>(' + used + "/" + MYLN + ")</small></button>" : '<div class="note" id="slotFull">📋 You have ' + used + " of " + MYLN + " list" + (MYLN > 1 ? "s" : "") + ". A new one is possible after the owner deletes yours – lists go by themselves on Saturday 11:55 am.</div>"; }
  }
  if (!EV) return h + '<div class="card"><div class="sub">No invite yet.' + (can("invite") ? " Tap New invite." : "") + "</div></div>";
  var open = evOpen(), L = split(RS, EV.slots || 20);
  h += evTabs() + '<div class="card"><h2>' + esc(EV.t || "Match") + "</h2>" + (EV.when ? '<div class="sub">📅 ' + esc(EV.when) + "</div>" : "") +
    (EV.startAt ? '<div class="sub">🕔 In / Out: <b>' + esc(evWindow()) + "</b></div>" : "") + '<div class="sub">🗑 Auto delete: ' + esc(dayHm(evDelAt(EV))) + "</div>" +
    '<div class="row" style="margin-top:8px"><div class="grow">' + timerBox("aTimer") + '</div><div style="text-align:right"><div class="sub">Playing</div><div class="big">' + L.play.length + "/" + (EV.slots || 20) + "</div></div></div>" +
    '<div class="acts">' + (can("invite") ? '<button class="btn sm" data-a="share">📤 Send to group</button>' : "") + '<button class="btn sm" data-a="copy">📋 Copy list</button>' +
    (can("time") ? (evSoon() ? '<button class="btn sm ok" data-a="startNow">▶ Open now</button>' : "") + '<button class="btn sm" data-a="ext">⏱ +15 min</button>' + (open || evSoon() ? '<button class="btn sm" data-a="close">🔒 Close now</button>' : "") : "") + (ROLE === "owner" ? '<button class="btn sm bad" data-a="evDel">🗑 Delete invite</button>' : "") + "</div></div>";
  function adm(r) {
    var b = "";
    if (r.mk) { if (ROLE === "owner" && !r.mc) b += '<button class="btn sm ok" data-a="mOk" data-id="' + r.id + '">✅</button><button class="btn sm bad" data-a="mNo" data-id="' + r.id + '">❌</button>'; else if (!r.mc && anyMark()) b += '<button class="btn sm" data-a="mUndo" data-id="' + r.id + '">Undo</button>'; return b ? '<div class="acts" style="margin:0">' + b + "</div>" : ""; }
    if (r.st === "in" && !r.v && canVer(r.id) && tkOk(r.id)) b += '<button class="btn sm ok" data-a="ver" data-id="' + r.id + '">Verify</button>';
    if (r.st === "in" && anyMark()) b += '<button class="btn sm" data-a="mark" data-id="' + r.id + '">🚩</button>';
    return b ? '<div class="acts" style="margin:0">' + b + "</div>" : "";
  }
  h += '<div class="card">' + listHtml(L, EV.slots || 20, adm) + "</div>";
  return h;
}
// same mobile number on 2+ logins (new phone, cleared Safari…): the owner keeps one, removes the rest
// owner fixes a typo in a player's name (first name + surname, like the login)
function renSheet(uid) {
  var p = plName(uid); if (!p) return;
  var sh = sheet('<h2>✏️ Fix name</h2><div class="sub">Only the spelling – the player stays the same.</div><label class="f" style="margin-top:10px"><span>Name</span><input id="rnN" maxlength="42" value="' + esc(p.n) + '"></label><div class="two"><button class="btn" data-r="0">Cancel</button><button class="btn pri" data-r="1">Save</button></div>');
  Array.prototype.forEach.call(sh.querySelectorAll("[data-r]"), function (b) {
    b.onclick = async function () {
      if (b.getAttribute("data-r") !== "1") { sh.remove(); return; }
      var n = String(sh.querySelector("#rnN").value || "").replace(/\s+/g, " ").trim().split(" ").map(tc).join(" ");
      if (n.length < 5 || n.indexOf(" ") < 0) { toast("Write first name and surname"); return; }
      sh.remove(); if (n === p.n) return;
      try { await D("players/" + uid).update({ n: n }); if (EV && rsv(uid)) await D("events/" + EV.id + "/rsvp/" + uid).update({ n: n }).catch(function () { }); try { await D("dues/" + uid).update({ n: n }); } catch (e) { } logA("ren", p.n + " → " + n); toast("Name saved"); teamCheckSoon(); } catch (e) { fail(e); }
    };
  });
}
async function dupSheet() {
  var g = {}, i;
  for (i = 0; i < PL.length; i++) { var ph = last10(await openPhone(PL[i].enc)); if (ph) (g[ph] = g[ph] || []).push(PL[i]); }
  var groups = Object.keys(g).filter(function (k) { return g[k].length > 1; }).map(function (k) { return g[k].sort(function (a, b) { return ms(b.at) - ms(a.at); }); });
  var stc = { ok: "Verified", blocked: "Blocked", new: "Not verified" };
  var sh = sheet("<h2>🔍 Same number check</h2>" + (groups.length ? '<div class="sub">These logins have the same mobile number. Keep the newest (top), remove the old one.</div>' + groups.map(function (gr) {
    return '<div class="card" style="margin:10px 0 0;padding:10px 12px">' + gr.map(function (p, j) { return '<div class="li"><div class="grow"><div class="nm">' + esc(p.n) + (j === 0 ? ' <span class="chip c-ok">newest</span>' : "") + '</div><div class="sub">' + esc(stc[p.st] || p.st) + " · " + esc(when(ms(p.at))) + '</div></div><button class="btn sm bad" data-dd="' + p.id + '">🗑 Remove</button></div>'; }).join("") + "</div>";
  }).join("") : '<div class="note">✅ No two logins share a number.</div>') + '<button class="btn wide" style="margin-top:12px" data-dd="x">Close</button>');
  Array.prototype.forEach.call(sh.querySelectorAll("[data-dd]"), function (b) {
    b.onclick = async function () {
      var id = b.getAttribute("data-dd"); sh.remove(); if (id === "x") return;
      var p = plName(id), gr = groups.filter(function (x) { return x.some(function (q) { return q.id === id; }); })[0] || [];
      var keep = gr.filter(function (q) { return q.id !== id && q.st !== "blocked"; })[0] || null, oldR = EV ? rsv(id) : null;
      var moveV = !!keep && p && p.st === "ok" && keep.st !== "ok", moveR = !!keep && !!oldR && !rsv(keep.id);
      var more = keep && (moveV || moveR) ? " " + keep.n + "'s other login keeps " + (moveV ? "✅ verified" : "") + (moveV && moveR ? " and " : "") + (moveR ? "his " + (oldR.st === "in" ? "✅ In" : "❌ Out") + " for this match" : "") + "." : " If it's his old phone, nothing else changes.";
      if (!p || !(await ask("Remove " + p.n + "'s login (" + when(ms(p.at)) + ")?" + more, "Remove"))) return;
      try {
        // moving to the app / a new phone: the new login takes over his verified status and his In / Out
        if (moveV) await D("players/" + keep.id).update({ st: "ok" });
        if (moveR) { var nr = {}; for (var kk in oldR) if (kk !== "id") nr[kk] = oldR[kk]; nr.n = keep.n; if (moveV || keep.st === "ok") nr.v = true; await D("events/" + EV.id + "/rsvp/" + keep.id).set(nr); }
        if (moveV || moveR) logA("moved", p.n + " → new login");
        await D("players/" + id).delete(); try { await D("dues/" + id).delete(); } catch (e) { } if (EV && rsv(id)) { try { await D("events/" + EV.id + "/rsvp/" + id).delete(); } catch (e) { } } logA("del", p.n + " (same number)"); toast("Removed"); } catch (e) { fail(e); }
    };
  });
}
function playersTab() {
  var h = "";
  if (ROLE === "owner") h += '<div class="card row"><div class="grow"><b>New logins</b><div class="sub">Turn off if strangers try to log in. Old players keep working.</div></div><input type="checkbox" id="nlSw" style="width:24px;height:24px"' + (CONF && CONF.newLogins !== false ? " checked" : "") + "></div>";
  if (ROLE === "owner") h += CONF && CONF.tc ? '<div class="card row"><div class="grow"><b>Team list only</b><div class="sub">🔴 Not in your Squad Split list → can\'t say In. Organisers verify only 🟢.</div></div><input type="checkbox" id="tlSw" style="width:24px;height:24px"' + (CONF.tl ? " checked" : "") + "></div>" : '<div class="note">🟢 Team list check starts after you send dues once from Squad Split (💰 Send dues).</div>';
  if (ROLE === "owner" && PL.length) h += '<div class="acts" style="margin:0 0 4px"><button class="btn sm" data-a="phAll">📋 Copy names + numbers (for your squad)</button><button class="btn sm" data-a="dupChk">🔍 Same number check</button></div>';
  var cnt = {}; PL.forEach(function (p) { var k = norm(p.n); cnt[k] = (cnt[k] || 0) + 1; });
  var arr = PL.slice().sort(function (a, b) { var o = { new: 0, ok: 1, blocked: 2 }; return (o[a.st] - o[b.st]) || String(a.n).localeCompare(String(b.n)); });
  h += '<div class="card">' + (arr.length ? arr.map(function (p) {
    var chip = p.st === "ok" ? '<span class="chip c-ok">Verified</span>' : p.st === "blocked" ? '<span class="chip c-m">Blocked</span>' : '<span class="chip c-bad">Not verified</span>';
    var b = "";
    if (p.st === "new" && canVer(p.id) && tkOk(p.id)) b += '<button class="btn sm ok" data-a="pv" data-id="' + p.id + '">Verify</button>';
    if (p.st === "ok" && canVer(p.id)) b += '<button class="btn sm" data-a="pu" data-id="' + p.id + '">Unverify</button>';
    if (p.st !== "blocked" && can("remove") && ownPl(p.id)) b += '<button class="btn sm bad" data-a="pb" data-id="' + p.id + '">Block</button>';
    if (p.st === "blocked" && can("remove") && ownPl(p.id)) b += '<button class="btn sm" data-a="pub" data-id="' + p.id + '">Unblock</button>';
    if (ROLE === "owner") b += '<button class="btn sm" data-a="phS" data-id="' + p.id + '">' + (SHOWPH[p.id] ? "🙈 Hide" : "👁 Number") + '</button><button class="btn sm" data-a="phC" data-id="' + p.id + '">📋 Copy</button><button class="btn sm" data-a="pren" data-id="' + p.id + '" title="Fix name">✏️</button><button class="btn sm" data-a="pdel" data-id="' + p.id + '" title="Delete login">🗑</button>';
    var vn = p.via ? (ROLE === "owner" ? viaOf(p.via) || p.via : p.via === MYJC ? MYNAME : "") : ""; return '<div class="li"><div class="grow"><div class="nm">' + esc(p.n) + " " + chip + (vn ? ' <span class="chip c-m">via ' + esc(vn) + "</span>" : "") + (p.ol ? ' <span class="chip c-w">🔒 Owner</span>' : "") + (ROLE === "owner" && DUESP ? (function (lv) { return lv && lv[0] ? ' <button class="chip c-m" data-a="lnk" data-id="' + p.id + '">🔗 ' + esc(lv[1]) + (lv[2] === "man" ? " ✋" : "") + "</button>" : ' <button class="chip c-w" data-a="lnk" data-id="' + p.id + '">🔗 ' + (lv && lv[2] === "off" ? "Unlinked" : "Link") + "</button>"; })(LVIEW[p.id]) : "") + (cnt[norm(p.n)] > 1 ? ' <span class="chip c-w">Same name ×' + cnt[norm(p.n)] + "</span>" : "") + "</div>" + (tkChip(p) ? '<div class="tags">' + tkChip(p) + "</div>" : "") + (p.st === "new" ? '<div class="sub">📲 WhatsApp code <b>' + vcode(p.id) + "</b></div>" : "") + (ROLE === "owner" ? '<div class="ph" data-uid="' + p.id + '" data-ph="' + esc(p.enc) + '">…</div>' : "") + '<div class="acts">' + b + "</div></div></div>";
  }).join("") : '<div class="sub">Nobody has logged in yet.</div>') + "</div>";
  return h;
}
function agoS(t) { var d = Date.now() - t; if (d < 120000) return "just now"; if (d < 3600000) return Math.floor(d / 60000) + " min ago"; if (d < 86400000) return Math.floor(d / 3600000) + " h ago"; var n = Math.floor(d / 86400000); return n + (n > 1 ? " days ago" : " day ago"); }
function orgsTab() {
  var h = '<div class="note">Access is set in your Squad Split Tool: Matches → organiser → ✏️ Edit → Online invite access. Then tap “Open online panel” there.</div>';
  var pend = ORGS.filter(function (o) { return !o.ok; }), okd = ORGS.filter(function (o) { return o.ok; });
  if (pend.length) h += '<div class="sec">Requests</div><div class="card">' + pend.map(function (o) { var known = OPS[o.key]; return '<div class="li"><div class="grow"><div class="nm">' + esc(o.n) + '</div><div class="sub">' + esc(o.em) + (known ? " · matches “" + esc(known.n) + "” in your Tool" : ' · <b style="color:#fca5a5">key not from your Tool</b>') + '</div><div class="acts"><button class="btn sm ok" data-a="oOk" data-id="' + o.id + '"' + (known ? "" : " disabled") + '>Approve</button><button class="btn sm bad" data-a="oDel" data-id="' + o.id + '">Reject</button></div></div></div>'; }).join("") + "</div>";
  h += '<div class="sec">Organisers</div><div class="card">' + (okd.length ? okd.map(function (o) { var p = (OPS[o.key] && OPS[o.key].p) || {}, on = PERMS.filter(function (q) { return p[q[0]]; }).map(function (q) { return q[1]; }); var bn = OPS[o.key] && OPS[o.key].ban, ls = ms(o.ls); return '<div class="li"><div class="grow"><div class="nm">' + esc(o.n) + (bn ? ' <span class="chip c-w">🚫 Banned</span>' : "") + '</div><div class="sub">' + esc(o.em) + '</div><div class="sub">' + (ls ? "🟢 Last online " + esc(agoS(ls)) : "⚪ Not online yet") + '</div><div class="sub">' + (bn ? "No access (banned)" : on.length ? esc(on.join(" · ")) : "No access") + '</div><div class="acts"><button class="btn sm bad" data-a="oDel" data-id="' + o.id + '">Remove access</button></div></div></div>'; }).join("") : '<div class="sub">No organisers yet.</div>') + "</div>";
  return h;
}
var ACTW = { sync: "Organiser access updated", logins: "New logins", inv: "New invite", dues: "Sent payments", link: "Linked", unlink: "Unlinked", auto: "Linked by number", evdel: "Deleted invite", start: "Opened the list early", auto: "Auto-deleted", ext: "Time +15 min", close: "Closed the list", ver: "Verified", unver: "Unverified", block: "Blocked", unblock: "Unblocked", tlist: "Team list only", ren: "Renamed", moved: "Login moved", del: "Deleted login", mark: "Marked", unmark: "Removed mark", mok: "Confirmed mark", mno: "Rejected mark", ook: "Approved organiser", odel: "Removed organiser", oban: "🚫 Banned organiser", ounban: "✅ Unbanned organiser" };
/* ================= 📮 MAILBOX =================
   Locked codes between the owner's Squad Split (offline) and an organiser's Squad Split Organiser app.
   Every code is locked with that organiser's own key (from the Tool) – this app only carries it and can't open it.
   mb/{orgKey}/a/{id}: organiser → owner · mb/{orgKey}/o/{id}: owner → organiser */
var MB_RX = /SSMB1\.([0-9a-f]{24})\.([a-z]{2,8})\.([A-Za-z0-9_\-]{40,})/g;
var MBK = { sq: ["📋", "Squad update"], pay: ["💰", "Payment list"], ed: ["✏️", "Edit"], rn: ["🔄", "Renew"], fu: ["📦", "Full update"], ban: ["🚫", "Ban"], unb: ["✅", "Unban"], stop: ["⛔", "Stop"], ret: ["💰", "Payment list (ticked)"], bk: ["💾", "Backup"], auto: ["🔄", "Auto backup"], team: ["⚽", "Team list"], rq: ["🔁", "Recovery"] };
var MBA = {}, MBO = {}, MBW = {}, MBSEL = null, MBDRAFT = "";
function mbKind(k) { return MBK[k] || ["📦", "Code"]; }
function mbParse(t) { var a = [], m; MB_RX.lastIndex = 0; while ((m = MB_RX.exec(String(t || "")))) a.push({ e: m[0], k: m[1], kd: m[2] }); return a; }
function mbOrgName(k) { var o = ORGS.filter(function (x) { return x.key === k && x.ok; })[0]; return o ? o.n : ""; }
function mbId() { var c = "abcdefghijklmnopqrstuvwxyz0123456789", s = ""; for (var i = 0; i < 16; i++) s += c[Math.floor(Math.random() * c.length)]; return Date.now().toString(36) + s; }
// older 🔄 auto backups of the same organiser are hidden (Squad Split only needs the newest)
function mbHidden(k) { var best = null, h = {}; (MBA[k] || []).forEach(function (x) { if (x.kd === "auto" && (!best || ms(x.t) > ms(best.t))) best = x; }); (MBA[k] || []).forEach(function (x) { if (x.kd === "auto" && x !== best) h[x.id] = 1; }); return h; }
function mbNew() { var n = 0; for (var k in MBA) { var hd = mbHidden(k); MBA[k].forEach(function (x) { if (!x.got && !hd[x.id]) n++; }); } return n; }
// owner: watch every approved organiser's box
function mbOwnerWatch() {
  var keys = {}; ORGS.forEach(function (o) { if (o.ok && /^[0-9a-f]{24}$/.test(o.key || "")) keys[o.key] = 1; });
  Object.keys(keys).forEach(function (k) {
    if (MBW[k]) return;
    MBW[k] = [watchCol("mb/" + k + "/a", function (a) { MBA[k] = a; mbClean(k); if (TAB === "mail") drawAdmin(); else drawAdminSoon(); }, function () { MBA[k] = []; }),
              watchCol("mb/" + k + "/o", function (a) { MBO[k] = a; mbClean(k); mbHashAll(); if (TAB === "mail") drawAdmin(); }, function () { MBO[k] = []; })];
    UNS.push(MBW[k][0]); UNS.push(MBW[k][1]);
  });
}
// ✅ receipts for Squad Split: which of your sends reached the organiser (by a short fingerprint of the locked code)
var HSH = {};
async function mbHashOne(e) { var b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e))), h = ""; for (var i = 0; i < 6; i++) h += (b[i] < 16 ? "0" : "") + b[i].toString(16); return h; }
async function mbHashAll() { var ch = false; for (var k in MBO) { var a = MBO[k] || []; for (var i = 0; i < a.length; i++) { var x = a[i]; if (x.got && x.e && !HSH[x.id]) { try { HSH[x.id] = await mbHashOne(x.e); ch = true; } catch (e) { } } } } if (ch && TAB === "mail") drawAdmin(); }
function mbRcRep() { try { return JSON.parse(localStorage.getItem("mbRc") || "{}") || {}; } catch (e) { return {}; } }
function mbRcList() { var rep = mbRcRep(), out = []; for (var k in MBO) (MBO[k] || []).forEach(function (x) { if (x.got && HSH[x.id] && !rep[x.id]) out.push({ k: k, x: x }); }); return out; }
function mbOnList() { return ORGS.filter(function (o) { return o.ok && /^[0-9a-f]{24}$/.test(o.key || "") && ms(o.ls); }).map(function (o) { return "SSMS1." + o.key + "." + ms(o.ls); }); }
var DAS = 0; function drawAdminSoon() { clearTimeout(DAS); DAS = setTimeout(drawAdmin, 300); }
// auto delete: done items after 7 days, everything after 14 days
function mbClean(k) {
  if (ROLE !== "owner") return;
  var now = Date.now();
  [["a", MBA[k] || []], ["o", MBO[k] || []]].forEach(function (p) { p[1].forEach(function (x) { var t = ms(x.t), g = ms(x.gt); if ((x.got && g && now - g > 7 * 864e5) || (t && now - t > 14 * 864e5)) D("mb/" + k + "/" + p[0] + "/" + x.id).delete().catch(function () { }); }); });
}
// a code shared from Squad Split into this app (Android: Share → My Soccer Team)
window.onMstShare = function (t) { if (!mbParse(t).length) return false; MBDRAFT = String(t); if (ROLE === "owner") { TAB = "mail"; drawAdmin(); mbAutoSend(); } else { try { sessionStorage.setItem("mbDraft", MBDRAFT); } catch (e) { } if (!ADMIN) { location.hash = "#admin&mb=1"; location.reload(); } } return true; };
function mbTakeShared() { var d = null; try { d = sessionStorage.getItem("mbDraft"); sessionStorage.removeItem("mbDraft"); } catch (e) { } if (!d && NB && NB.takeShared) { try { d = NB.takeShared(); } catch (e) { } } if (d && mbParse(d).length) { MBDRAFT = d; TAB = "mail"; setTimeout(mbAutoSend, 600); } else if (H.mb) TAB = "mail"; }
// everything known → send straight away (organisers list may still be loading: try for a few seconds)
// 🚫 ban / ⛔ stop: his My Soccer Team access closes too (he can still read his own box, so an unban reaches him) · ✅ unban opens it again
async function mbServer(dr) {
  for (var i = 0; i < dr.length; i++) {
    var x = dr[i], b = x.kd === "ban" || x.kd === "stop" ? true : x.kd === "unb" ? false : null;
    if (b === null) continue;
    try { await D("orgPerms/" + x.k).set({ ban: b }, { merge: true }); logA(b ? "oban" : "ounban", mbOrgName(x.k)); } catch (e) { }
  }
}
// Squad Split sends everyone's access with Edit / Renew / Ban (same as "Open My Soccer Team admin")
var SY_RX = /SSSY1\.([A-Za-z0-9_\-]+)/;
async function mbSyncIn() { var m = SY_RX.exec(MBDRAFT || ""); if (m && ROLE === "owner") { try { await applySync(m[1]); } catch (e) { } } }
async function mbPost(dr) { await mbSyncIn(); await mbServer(dr); for (var i = 0; i < dr.length; i++) await D("mb/" + dr[i].k + "/o/" + mbId()).set({ e: dr[i].e, kd: dr[i].kd, n: "Admin", t: FV.serverTimestamp(), got: false }); }
var MBAS = 0;
async function mbAutoSend() {
  var dr = mbParse(MBDRAFT); if (!dr.length || ROLE !== "owner") return;
  if (!dr.every(function (x) { return mbOrgName(x.k); })) { if (++MBAS < 8) { setTimeout(mbAutoSend, 700); return; } MBAS = 0; drawAdmin(); return; }
  MBAS = 0; var names = {};
  try { await mbPost(dr); dr.forEach(function (x) { names[mbOrgName(x.k)] = 1; }); MBDRAFT = ""; toast("📤 Sent to " + Object.keys(names).join(", ") + " ✓"); drawAdmin(); }
  catch (e) { fail(e); drawAdmin(); }
}
function mbAgo(t) { if (!t) return ""; var d = new Date(t), td = new Date(); return (d.toDateString() === td.toDateString() ? "" : d.getDate() + "/" + (d.getMonth() + 1) + " ") + hm(t); }
function mailTab() {
  var dr = mbParse(MBDRAFT), h = '<div class="card"><div class="nm">📤 Send to organisers</div><div class="sub">In Squad Split: 💰 payment list, 📋 squad update, ✏️ Edit, 🔄 Renew, 🚫 Ban… → 📮 Online → <b>Share → My Soccer Team</b>. It goes by itself. Each code is locked with that organiser\'s key.</div>';
  if (dr.length) {
    h += dr.map(function (x) { var n = mbOrgName(x.k), K = mbKind(x.kd); return '<div class="li"><div class="grow"><div class="nm">' + K[0] + " " + K[1] + " → " + (n ? esc(n) : '<span style="color:#f87171">unknown organiser</span>') + "</div></div></div>"; }).join("");
    var okN = dr.filter(function (x) { return mbOrgName(x.k); }).length;
    h += '<button class="btn pri wide" id="mbSend"' + (okN ? "" : " disabled") + ">📤 Send " + (okN > 1 ? okN + " codes" : "") + "</button>";
  }
  h += "</div>";
  // from organisers
  var inc = [], out = [];
  for (var k in MBA) (MBA[k] || []).forEach(function (x) { inc.push({ k: k, x: x }); });
  for (var k2 in MBO) (MBO[k2] || []).forEach(function (x) { out.push({ k: k2, x: x }); });
  inc.sort(function (a, b) { return ms(b.x.t) - ms(a.x.t); }); out.sort(function (a, b) { return ms(b.x.t) - ms(a.x.t); });
  var HID = {}; for (var k3 in MBA) { var hh = mbHidden(k3); for (var hk in hh) HID[hk] = 1; }
  var older = inc.filter(function (o) { return HID[o.x.id] && !o.x.got; }).length;
  inc = inc.filter(function (o) { return !HID[o.x.id]; });
  var nw = inc.filter(function (o) { return !o.x.got; });
  if (MBSEL === null) { MBSEL = {}; nw.forEach(function (o) { MBSEL[o.x.id] = 1; }); }
  var selN = nw.filter(function (o) { return MBSEL[o.x.id]; }).length;
  h += '<div class="card"><div class="nm">📥 From organisers' + (nw.length ? " (" + nw.length + " new)" : "") + "</div>";
  h += inc.length ? inc.slice(0, 40).map(function (o) { var x = o.x, K = mbKind(x.kd), on = !x.got && MBSEL[x.id]; return '<div class="li' + (x.got ? " dim" : "") + '"' + (x.got ? "" : ' data-mbsel="' + esc(x.id) + '" style="cursor:pointer"') + '><div style="width:26px;font-size:18px">' + (x.got ? "✓" : on ? "☑️" : "⬜") + '</div><div class="grow"><div class="nm">' + K[0] + " " + K[1] + " · " + esc(x.n || mbOrgName(o.k) || "Organiser") + '</div><div class="sub">' + mbAgo(ms(x.t)) + (x.got ? " · sent to Squad Split" : "") + "</div></div></div>"; }).join("") : '<div class="sub">Nothing yet.</div>';
  if (older) h += '<div class="sub" style="margin:6px 0">+' + older + ' older auto backup' + (older > 1 ? "s" : "") + ' (not needed – the newest has everything)</div>';
  var rcN = mbRcList().length;
  if (nw.length || rcN) h += '<button class="btn pri wide" id="mbTool"' + (selN || rcN ? "" : " disabled") + '>' + (selN ? "📥 Send " + selN + " to Squad Split" + (rcN ? " · ✅ " + rcN : "") : "✅ Send " + rcN + " receipt" + (rcN > 1 ? "s" : "") + " to Squad Split") + '</button><div class="sub" style="margin-top:6px">Opens Share → pick Squad Split. Everything imports there by itself' + (rcN ? " – and it sees what reached your organisers ✅" : "") + ".</div>";
  h += "</div>";
  h += '<div class="card"><div class="nm">📤 Sent</div>' + (out.length ? out.slice(0, 30).map(function (o) { var x = o.x, K = mbKind(x.kd); return '<div class="li"><div class="grow"><div class="nm">' + K[0] + " " + K[1] + " → " + esc(mbOrgName(o.k) || "Organiser") + '</div><div class="sub">' + mbAgo(ms(x.t)) + " · " + (x.got ? "✓ got it " + mbAgo(ms(x.gt)) : "⏳ not opened yet") + "</div></div></div>"; }).join("") : '<div class="sub">Nothing yet.</div>') + '<div class="sub" style="margin-top:8px">🧹 Cleared by itself after 7 days (14 days if never opened).</div></div>';
  return h;
}
function mailBind() {
  Array.prototype.forEach.call(document.querySelectorAll("[data-mbsel]"), function (el) { el.onclick = function () { var id = el.getAttribute("data-mbsel"); MBSEL[id] = !MBSEL[id]; drawAdmin(); }; });
  if ($("mbSend")) $("mbSend").onclick = async function () {
    var dr = mbParse(MBDRAFT).filter(function (x) { return mbOrgName(x.k); }); this.disabled = true;
    try { await mbPost(dr); MBDRAFT = ""; toast("📤 Sent – it reaches them by itself"); drawAdmin(); }
    catch (e) { this.disabled = false; fail(e); }
  };
  if ($("mbTool")) $("mbTool").onclick = async function () {
    var pick = []; for (var k in MBA) (MBA[k] || []).forEach(function (x) { if (!x.got && MBSEL[x.id] && /^SSMB1\./.test(x.e || "")) pick.push({ k: k, x: x }); });
    var rc = mbRcList();
    if (!pick.length && !rc.length) return;
    var txt = "📮 Squad Split mailbox – " + (pick.length ? pick.length + " from organisers" : "receipts") + "\n\n" + pick.map(function (o) { return o.x.e; }).join("\n\n") +
      (rc.length ? "\n\n✅ Reached:\n" + rc.map(function (o) { return "SSMR1." + o.k + "." + HSH[o.x.id] + "." + ms(o.x.gt); }).join("\n") : "") + (mbOnList().length ? "\n\n🟢 Last online:\n" + mbOnList().join("\n") : "");
    if (NB && NB.shareToTool) NB.shareToTool(txt); else if (NB && NB.share) NB.share(txt); else { try { await navigator.clipboard.writeText(txt); toast("Copied – paste it in Squad Split"); } catch (e) { toast("Copy not allowed here"); } }
    for (var k4 in MBA) { var hd4 = mbHidden(k4); (MBA[k4] || []).forEach(function (x) { if (hd4[x.id] && !x.got) pick.push({ k: k4, x: x }); }); }
    var rep = mbRcRep(); rc.forEach(function (o) { rep[o.x.id] = ms(o.x.gt) || 1; }); for (var r in rep) if (Date.now() - rep[r] > 30 * 864e5) delete rep[r]; try { localStorage.setItem("mbRc", JSON.stringify(rep)); } catch (e) { }
    for (var i = 0; i < pick.length; i++) { try { await D("mb/" + pick[i].k + "/a/" + pick[i].x.id).update({ got: true, gt: FV.serverTimestamp() }); } catch (e) { } }
    MBSEL = null; drawAdmin();
  };
}
// organiser (inside the organiser app): send what the app gave us, bring what the owner sent – quietly
var MBRUN = false;
function mbDone(s) { try { if (SB && SB.done) SB.done(String(s)); } catch (e) { } }
async function mbOrgSync() {
  if (!SB || !ORG || MBRUN) return; MBRUN = true; var sent = 0, got = 0;
  try {
    var out = []; try { out = JSON.parse(SB.takeOutbox() || "[]"); } catch (e) { out = []; }
    for (var i = 0; i < out.length; i++) {
      var x = out[i], p = mbParse(x.e)[0];
      if (!p || p.k !== ORG.key) { try { SB.ack(x.f); } catch (e) { } continue; }   // not his box: drop it
      try { await D("mb/" + ORG.key + "/a/" + mbId()).set({ e: p.e, kd: p.kd, n: String(MYNAME || "Organiser").slice(0, 40), t: FV.serverTimestamp(), got: false }); } catch (e) { continue; }   // not allowed now (time ended / banned): keep it, still bring what came
      try { SB.ack(x.f); } catch (e) { } sent++;
    }
    var q = await fs.collection("mb/" + ORG.key + "/o").get(), inb = [];
    q.forEach(function (d) { var v = d.data(); if (v && !v.got && /^SSMB1\./.test(v.e || "")) inb.push({ id: d.id, e: v.e, kd: v.kd }); });
    try { await D("orgs/" + U.uid).update({ ls: FV.serverTimestamp() }); } catch (e) { }   // 🟢 last online (owner sees it)
    if (inb.length) { SB.putInbox(JSON.stringify(inb)); for (var j = 0; j < inb.length; j++) { try { await D("mb/" + ORG.key + "/o/" + inb[j].id).update({ got: true, gt: FV.serverTimestamp() }); } catch (e) { } got++; } }
    mbDone("ok:" + sent + ":" + got);
  } catch (e) { console.log(e); mbDone("err:" + (e && e.code || "net")); }
  MBRUN = false;
}
// owner's phone deletes log entries older than LOGDAYS days (once per session, up to 400 at a time)
var LOGDAYS = 60, LOGPRUNED = false;
async function logPrune() {
  if (LOGPRUNED || ROLE !== "owner") return; LOGPRUNED = true;
  try {
    var q = await fs.collection("log").where("t", "<", new Date(Date.now() - LOGDAYS * 86400000)).limit(400).get(), ids = [];
    q.forEach(function (d) { ids.push(d.id); });
    for (var i = 0; i < ids.length; i++) { try { await D("log/" + ids[i]).delete(); } catch (x) { } }
  } catch (e) { }
}
function logTab() { return '<div class="sub" style="margin:0 2px 6px">Entries older than ' + LOGDAYS + ' days are deleted automatically.</div><div class="card">' + (LOG.length ? LOG.map(function (l) { var t = ms(l.t); return '<div class="li"><div class="grow"><div class="nm" style="white-space:normal">' + esc(l.bn) + " · " + esc(ACTW[l.a] || l.a) + (l.x ? ": " + esc(l.x) : "") + '</div><div class="sub">' + (t ? new Date(t).toLocaleString() : "") + "</div></div></div>"; }).join("") : '<div class="sub">Nothing yet.</div>') + "</div>"; }
function rsv(id) { for (var i = 0; i < RS.length; i++) if (RS[i].id === id) return RS[i]; return null; }
function sheet(html) { var d = document.createElement("div"); d.id = "sheet"; d.setAttribute("style", "position:fixed;inset:0;background:var(--scrim);display:flex;align-items:flex-end;justify-content:center;z-index:9"); d.innerHTML = '<div class="card fade" style="width:100%;max-width:560px;margin:0;border-radius:18px 18px 0 0;max-height:88vh;overflow:auto">' + html + "</div>"; d.onclick = function (e) { if (e.target === d) d.remove(); }; document.body.appendChild(d); return d; }
async function act(a, id, el) {
  try {
    if (a === "new") return newInvite();
    if (a === "share") return wa("⚽ *" + EV.t + "*" + (EV.when ? "\n📅 " + EV.when : "") + "\n" + (EV.slots || 20) + " spots · " + (evSoon() ? "list opens *" + dayHm(evStart()) + "* · closes " + hm(ms(EV.closeAt)) + "\n\n📲 At " + hm(evStart()) + " open the *My Soccer Team* app and tap In / Out. The app shows the countdown." : "list closes at " + hm(ms(EV.closeAt)) + "\n\n📲 Open the *My Soccer Team* app now and tap In / Out.") + "\nNo answer = not in the list.");
    if (a === "startNow") { if (!(await ask("Open the list now? Players can tap In / Out straight away.", "Open now"))) return; await D("events/" + EV.id).update({ startAt: TS.fromMillis(Date.now() - 5000) }); logA("start", EV.t); return toast("List is open"); }
    if (a === "copy") return copy(listText(EV, split(RS, EV.slots || 20)));
    if (a === "evDel") {
      if (!(await ask("Delete this invite and its whole list? Use it for test lists.", "Delete"))) return;
      var eid = EV.id, et = EV.t;
      await dropEvent(eid); if (CUR === eid) await D("state/cur").set({ e: "" });
      logA("evdel", et); toast("Invite deleted"); return;
    }
    if (a === "ext") { var base = Math.max(Date.now(), ms(EV.closeAt), evStart()); await D("events/" + EV.id).update({ closeAt: TS.fromMillis(base + 15 * 60000) }); logA("ext", EV.t); return toast("List open 15 more minutes"); }
    if (a === "close") { if (!(await ask("Close the list now?", "Close"))) return; var cu = { closeAt: TS.fromMillis(Date.now() + 1500) }; if (evSoon()) cu.startAt = TS.fromMillis(Date.now()); await D("events/" + EV.id).update(cu); logA("close", EV.t); return; }
    if (a === "ver") { await verifyAsk(id); return; }
    if (a === "mark") { var r = rsv(id), b = ""; [["absent", "🚫 Absent"], ["drop", "⬇️ Drop"], ["remove", "❌ Remove"]].forEach(function (m) { if (can(m[0])) b += '<button class="btn wide" style="margin-top:8px" data-m="' + m[0] + '">' + m[1] + "</button>"; }); var sh = sheet("<h2>🚩 Mark " + esc(r.n) + "</h2><div class=\"sub\">" + (ROLE === "owner" ? "Saved at once." : "The owner confirms it. You can undo it before that.") + "</div>" + b + '<button class="btn wide" style="margin-top:8px" data-m="">Cancel</button>'); Array.prototype.forEach.call(sh.querySelectorAll("[data-m]"), function (x) { x.onclick = async function () { var m = x.getAttribute("data-m"); sh.remove(); if (!m) return; try { await D("events/" + EV.id + "/rsvp/" + id).update({ mk: m, mb: U.uid, mbn: MYNAME, mt: FV.serverTimestamp(), mc: ROLE === "owner" }); logA("mark", r.n + " → " + MKL[m]); toast(r.n + " marked " + MKL[m]); } catch (e) { fail(e); } }; }); return; }
    if (a === "mUndo" || a === "mNo") { var r2 = rsv(id); await D("events/" + EV.id + "/rsvp/" + id).update({ mk: null, mb: null, mbn: null, mt: null, mc: false }); logA(a === "mNo" ? "mno" : "unmark", r2 && r2.n); return; }
    if (a === "mOk") { var r3 = rsv(id); await D("events/" + EV.id + "/rsvp/" + id).update({ mc: true }); logA("mok", r3 && (r3.n + " → " + MKL[r3.mk])); return; }
    if (a === "pv") { await verifyAsk(id); return; }
    if (a === "pu") { await verify(id, false); return; }
    if (a === "pb" || a === "pub") { var p = plName(id); if (a === "pb" && !(await ask("Block " + p.n + "? He can't say In any more.", "Block"))) return; var pu = { st: a === "pb" ? "blocked" : "new" }; if (ROLE === "owner") pu.ol = a === "pb"; await D("players/" + id).update(pu); if (EV && rsv(id)) await D("events/" + EV.id + "/rsvp/" + id).update({ v: false }).catch(function () { }); logA(a === "pb" ? "block" : "unblock", p.n); return; }
    if (a === "lnk") { linkSheet(id); return; }
    if (a === "pShare") { wa(window.__pendTxt || ""); return; }
    if (a === "phS") { SHOWPH[id] = !SHOWPH[id]; drawAdmin(); return; }
    if (a === "phC") { var pc = plName(id), nc = await openPhone(pc && pc.enc); if (!nc || nc === "?") { toast("Number can't be read"); return; } copy(pc.n + " – " + nc); return; }
    if (a === "phAll") { var rows = []; for (var i = 0; i < PL.length; i++) { if (PL[i].st === "blocked") continue; var nn = await openPhone(PL[i].enc); rows.push(PL[i].n + " – " + (nn && nn !== "?" ? nn : "?") + (PL[i].st === "ok" ? "" : " (not verified)")); } rows.sort(); copy(rows.join("\n")); toast("Copied " + rows.length + " · paste in Squad Split and clear the clipboard after"); return; }
    if (a === "dupChk") { dupSheet(); return; }
    if (a === "pren") { renSheet(id); return; }
    if (a === "pdel") { var pd = plName(id); if (!(await ask("Delete " + pd.n + "'s login? He has to log in again.", "Delete"))) return; await D("players/" + id).delete(); logA("del", pd.n); return; }
    if (a === "oOk") { var o = ORGS.filter(function (x) { return x.id === id; })[0]; await D("orgs/" + id).update({ ok: true }); logA("ook", o.n); return; }
    if (a === "oDel") { var o2 = ORGS.filter(function (x) { return x.id === id; })[0]; if (!(await ask("Remove " + o2.n + "'s access?", "Remove"))) return; await D("orgs/" + id).delete(); logA("odel", o2.n); return; }
  } catch (e) { fail(e); }
}
async function verifyAsk(uid) {
  var p = plName(uid), r = rsv(uid), n = p ? p.n : r ? r.n : "Player", t = p && CONF && CONF.tc ? TKL[p.tk] : null;
  var warn = CONF && CONF.tc && (!p || p.tk !== "ok") ? '<div class="note warnb">' + (t ? esc(t[1] + (p.tk === "name" ? p.ts || "" : "")) : "⏳ Not checked yet") + " – check carefully.</div>" : "";
  var sh = sheet("<h2>✅ Verify " + esc(n) + "?</h2>" + warn + '<div class="sub">Did you get this on WhatsApp <b>from ' + esc(p && p.tk === "ok" && p.ts ? p.ts : n) + "'s own number</b>?</div>" +
    '<div class="card" style="margin:10px 0"><div class="sub">My Soccer Team verify · ' + esc(n) + '</div><div class="big">Code ' + vcode(uid) + "</div></div>" +
    '<div class="two"><button class="btn" data-q="0">Not yet</button><button class="btn ok" data-q="1">✅ Yes, verify</button></div>');
  return new Promise(function (res) { Array.prototype.forEach.call(sh.querySelectorAll("[data-q]"), function (b) { b.onclick = async function () { sh.remove(); if (b.getAttribute("data-q") === "1") { try { await verify(uid, true); } catch (e) { fail(e); } } res(); }; }); });
}
async function verify(uid, on) {
  var p = plName(uid);
  var up = { st: on ? "ok" : "new" }; if (ROLE === "owner") up.ol = !on; await D("players/" + uid).update(up);
  if (EV && rsv(uid)) await D("events/" + EV.id + "/rsvp/" + uid).update({ v: on });
  logA(on ? "ver" : "unver", p ? p.n : uid); toast((p ? p.n : "Player") + (on ? " verified" : " unverified"));
}
// organisers: lists live in fixed slots o_<uid>_0.., so the server can count them (rules)
function mySlots() {
  var pre = "o_" + (U ? U.uid : "") + "_", used = [], dead = [], free = -1, i;
  EVS.forEach(function (e) { if (e.id.indexOf(pre) === 0) (evLive(e) ? used : dead).push(e); });
  for (i = 0; i < MYLN; i++) if (!used.some(function (e) { return e.id === pre + i; })) { free = i; break; }
  return { pre: pre, used: used, dead: dead, free: free };
}
function ymd(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function newInvite() {
  var last = {}; try { last = JSON.parse(localStorage.getItem("ssInvLast") || "{}"); } catch (e) { }
  var mode = last.m === "plan" ? "plan" : "now", today = new Date(), maxD = new Date(Date.now() + 7 * 86400000);
  var sh = sheet('<h2>➕ New invite</h2><label class="f"><span>Title</span><input id="nT" maxlength="50" value="' + esc(last.t || "Saturday 6-8 · Camp Nou") + '"></label>' +
    '<label class="f"><span>Match day / time</span><input id="nW" maxlength="40" placeholder="Sat 7 Dec, 6–8 am" value="' + esc(last.w || "") + '"></label>' +
    '<label class="f"><span>Spots</span><input id="nS" type="number" min="2" max="60" value="' + (last.s || 20) + '"></label>' +
    '<div class="seg" id="nM" style="margin:4px 0 10px"><button class="btn" data-m="now">▶ Open now</button><button class="btn" data-m="plan">📅 Set a time</button></div>' +
    '<div id="nNow"><label class="f"><span>Open for</span><select id="nD"><option value="30">30 min</option><option value="60" selected>1 hour</option><option value="90">1.5 hours</option><option value="120">2 hours</option><option value="180">3 hours</option><option value="360">6 hours</option><option value="720">12 hours</option></select></label></div>' +
    '<div id="nPlan"><label class="f"><span>List opens on</span><input id="nDay" type="date" min="' + ymd(today) + '" max="' + ymd(maxD) + '" value="' + ymd(today) + '"></label>' +
    '<div class="two"><label class="f"><span>Opens at</span><input id="nSt" type="time" value="' + esc(last.st || "17:00") + '"></label><label class="f"><span>Closes at</span><input id="nEt" type="time" value="' + esc(last.et || "22:00") + '"></label></div></div>' +
    '<div class="note" id="nNote"></div><div class="two"><button class="btn" id="nX">Cancel</button><button class="btn pri" id="nGo">Open list</button></div>');
  if (last.d) sh.querySelector("#nD").value = String(last.d);
  function q(x) { return sh.querySelector(x); }
  function times() {
    var dv = q("#nDay").value, st = q("#nSt").value, et = q("#nEt").value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dv) || !/^\d{2}:\d{2}$/.test(st) || !/^\d{2}:\d{2}$/.test(et)) return null;
    var p = dv.split("-"), a = st.split(":"), b = et.split(":");
    var s0 = new Date(+p[0], +p[1] - 1, +p[2], +a[0], +a[1]).getTime(), e0 = new Date(+p[0], +p[1] - 1, +p[2], +b[0], +b[1]).getTime();
    if (e0 <= s0) e0 += 86400000;            // closes after midnight
    return { s: s0, e: e0 };
  }
  function paint() {
    Array.prototype.forEach.call(q("#nM").querySelectorAll("button"), function (b) { b.classList.toggle("on", b.getAttribute("data-m") === mode); });
    q("#nNow").style.display = mode === "now" ? "" : "none"; q("#nPlan").style.display = mode === "plan" ? "" : "none";
    var tm = mode === "plan" ? times() : null;
    q("#nNote").innerHTML = mode === "now" ? "The list opens now. A new invite replaces the old one on the link." :
      !tm ? "Choose the day and both times." :
      tm.e <= Date.now() ? "⚠️ That time is already over." :
      "Everyone sees it now with a countdown. ✅ In / ❌ Out works <b>" + esc(dayHm(Math.max(tm.s, Date.now()))) + " – " + esc(hm(tm.e)) + "</b>" + (tm.s <= Date.now() ? " (starts now)" : "") + ". After that the list is locked.";
    q("#nGo").textContent = mode === "now" || (tm && tm.s <= Date.now()) ? "Open list" : "📅 Set the list";
  }
  var t0 = times(); if (t0 && t0.e <= Date.now()) q("#nDay").value = ymd(new Date(Date.now() + 86400000));   // today's window is over -> tomorrow
  Array.prototype.forEach.call(q("#nM").querySelectorAll("button"), function (b) { b.onclick = function () { mode = b.getAttribute("data-m"); paint(); }; });
  ["#nDay", "#nSt", "#nEt"].forEach(function (x) { q(x).oninput = paint; q(x).onchange = paint; });
  paint();
  q("#nX").onclick = function () { sh.remove(); };
  q("#nGo").onclick = async function () {
    var t = q("#nT").value.trim(), w = q("#nW").value.trim(), s = Math.round(+q("#nS").value), d = +q("#nD").value, tm = mode === "plan" ? times() : null;
    if (!t) { toast("Add a title"); return; } if (!(s >= 2 && s <= 60)) { toast("Spots: 2 to 60"); return; }
    if (mode === "plan" && (!tm || tm.e <= Date.now() + 60000)) { toast(tm ? "That time is already over" : "Choose the day and both times"); return; }
    this.disabled = true;
    try {
      var id = "e" + Date.now().toString(36), ev = { t: t, when: w, slots: s, openAt: FV.serverTimestamp(), by: U.uid };
      if (ROLE !== "owner") {
        var sl = mySlots(); if (sl.free < 0) { this.disabled = false; toast("You already have " + MYLN + " list" + (MYLN > 1 ? "s" : "")); return; }
        id = sl.pre + sl.free;
        if (sl.dead.some(function (e) { return e.id === id; })) await dropEvent(id);   // last week's list in this slot (after its Saturday)
      }
      if (mode === "plan") { if (tm.s > Date.now()) ev.startAt = TS.fromMillis(tm.s); ev.closeAt = TS.fromMillis(tm.e); }
      else ev.closeAt = TS.fromMillis(Date.now() + d * 60000);
      ev.delAt = TS.fromMillis(satDel(ms(ev.closeAt)));
      await D("events/" + id).set(ev);
      await D("state/cur").set({ e: id }); selEv(id); drawAdmin();
      try { localStorage.setItem("ssInvLast", JSON.stringify({ t: t, w: w, s: s, d: d, m: mode, st: q("#nSt").value, et: q("#nEt").value })); } catch (e) { }
      logA("inv", t + (w ? " · " + w : "") + (ev.startAt ? " · opens " + dayHm(tm.s) : "") + " · auto delete " + dayHm(ms(ev.delAt))); sh.remove();
      toast(ev.startAt ? "List set · opens " + dayHm(tm.s) + " – send it to the group" : "List is open · now send it to the group");
    } catch (e) { this.disabled = false; fail(e); }
  };
}

if (ADMIN) adminBoot(); else playerBoot();
