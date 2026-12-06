/* ==========================================================================
   stats-board.js: สร้างห่วงห้อย (เฉพาะป้ายหัวข้อ→บอร์ด) ตาไก่ ไม้เลื้อย และดอกฟ้ามุ่ย (SVG) ให้บอร์ดสถิติหน้าแรก
   - เป็นงานตกแต่งล้วน ไม่แตะข้อมูล/Logic สถิติ ถ้าโหมดนี้ทำงานไม่ได้หน้าเว็บยังใช้ได้ตามปกติ
   - ทำงานเฉพาะเมื่อมี [data-stats-board]
   ========================================================================== */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var uid = 0;

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) { e.setAttribute(k, attrs[k]); } }
    if (parent) { parent.appendChild(e); }
    return e;
  }
  function div(cls, parent) {
    var d = document.createElement("div");
    d.className = cls;
    if (parent) { parent.appendChild(d); }
    return d;
  }
  function rng(seed) {
    return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  }

  /* ---------- ห่วงห้อย: วงแหวนบน + ห่วงทรงแคปซูล ---------- */
  function loops(host, h) {
    [["l", "12%"], ["r", "88%"]].forEach(function (p) {
      uid += 1;
      var d = div("sb-loop sb-loop--" + p[0], host);
      d.style.left = p[1];
      d.style.setProperty("--sb-h", h + "px");
      var svg = el("svg", { viewBox: "0 0 44 " + h, "aria-hidden": "true", focusable: "false" }, d);
      var gid = "sbl" + uid;
      var g = el("linearGradient", { id: gid, x1: 0, y1: 0, x2: 1, y2: 1 }, el("defs", {}, svg));
      el("stop", { offset: 0, "stop-color": "#FFE08A" }, g);
      el("stop", { offset: 0.55, "stop-color": "#FBBF24" }, g);
      el("stop", { offset: 1, "stop-color": "#B9820A" }, g);
      var st = "url(#" + gid + ")";
      el("circle", { cx: 22, cy: 12, r: 8, fill: "none", stroke: st, "stroke-width": 4 }, svg);
      el("rect", { x: 13, y: 16, width: 18, height: h - 12, rx: 9, fill: "none", stroke: st, "stroke-width": 4 }, svg);
      el("rect", { x: 17.5, y: 21, width: 9, height: h - 22, rx: 4.5, fill: "none", stroke: "rgba(255,255,255,.55)", "stroke-width": 1 }, svg);
    });
  }

  function eyelets(parent, pos) {
    div("sb-eyelet sb-eyelet--" + pos + " sb-eyelet--l", parent);
    div("sb-eyelet sb-eyelet--" + pos + " sb-eyelet--r", parent);
  }

  /* ---------- ใบไม้ ---------- */
  function leaf(g, x, y, ang, sc, col) {
    var l = el("g", { transform: "translate(" + x + "," + y + ") rotate(" + ang + ") scale(" + sc + ")" }, g);
    var s = el("g", { "class": "sb-leaf" }, l);
    s.style.animationDuration = (3.6 + Math.random() * 3.4) + "s";
    s.style.animationDelay = (-Math.random() * 6) + "s";
    el("path", { d: "M0,0 C8,-9 26,-11 42,0 C26,11 8,9 0,0Z", fill: "var(--sb-leaf" + col + ")", stroke: "var(--sb-leaf3)", "stroke-width": 0.6 }, s);
    el("path", { d: "M2,0 L38,0", stroke: "var(--sb-leaf-rib)", "stroke-width": 1, "stroke-linecap": "round", opacity: 0.85 }, s);
    el("path", { d: "M12,0 L20,-5 M12,0 L20,5 M24,0 L31,-4 M24,0 L31,4", stroke: "var(--sb-leaf-rib)", "stroke-width": 0.6, opacity: 0.5, fill: "none" }, s);
  }

  /* ---------- ดอกฟ้ามุ่ย: กลีบกลมซ้อน 5 กลีบ สีม่วง ลายร่างแหอ่อน กลางดอกขาว มีเดือยม่วงเข้ม ---------- */
  var PET = [[-10, 12, 13, 15, -15], [10, 12, 13, 15, 15], [-16, -3, 13, 14, -25], [16, -3, 13, 14, 25], [0, -15, 14, 16, 0]];

  function flower(g, ids, x, y, sc, rot) {
    var f = el("g", { transform: "translate(" + x + "," + y + ") rotate(" + rot + ") scale(" + sc + ")" }, g);
    var m = el("g", { "class": "sb-flower" }, f);
    m.style.animationDuration = (4.5 + Math.random() * 3) + "s";
    m.style.animationDelay = (-Math.random() * 6) + "s";
    PET.forEach(function (p) {
      var t = "translate(" + p[0] + "," + p[1] + ") rotate(" + p[4] + ")";
      el("ellipse", { rx: p[2], ry: p[3], transform: t, fill: "url(#" + ids.petal + ")", stroke: "var(--sb-petal-edge)", "stroke-width": 0.8 }, m);
      el("ellipse", { rx: p[2] - 0.6, ry: p[3] - 0.6, transform: t, fill: "url(#" + ids.net + ")", opacity: 0.55 }, m);
    });
    el("circle", { r: 7.5, fill: "url(#" + ids.core + ")" }, m);
    el("path", { d: "M-4,5 C-5,10 5,10 4,5 C3,2 -3,2 -4,5Z", fill: "#3B0A6B", stroke: "#2A0750", "stroke-width": 0.5 }, m);
    el("ellipse", { cx: 0, cy: 0, rx: 3.4, ry: 3, fill: "#FFF4DB", stroke: "#E9D8B0", "stroke-width": 0.5 }, m);
    el("circle", { cx: 0, cy: -0.2, r: 1.2, fill: "#F59E0B" }, m);
  }

  function bud(g, ids, x, y, sc, rot) {
    var f = el("g", { transform: "translate(" + x + "," + y + ") rotate(" + rot + ") scale(" + sc + ")" }, g);
    var m = el("g", { "class": "sb-flower" }, f);
    m.style.animationDuration = (4 + Math.random() * 3) + "s";
    m.style.animationDelay = (-Math.random() * 5) + "s";
    el("path", { d: "M0,0 C-7,-5 -7,-16 0,-21 C7,-16 7,-5 0,0Z", fill: "url(#" + ids.petal + ")", stroke: "var(--sb-petal-edge)", "stroke-width": 0.8 }, m);
    el("path", { d: "M0,-2 C-3,-8 -2,-14 0,-18", stroke: "#fff", opacity: 0.35, fill: "none", "stroke-width": 0.8 }, m);
    el("path", { d: "M0,2 C-4,0 -5,-4 -4,-7 C-1,-4 0,-2 0,2Z", fill: "var(--sb-leaf2)" }, m);
  }

  function defs(svg) {
    uid += 1;
    var ids = { petal: "sbp" + uid, core: "sbc" + uid, net: "sbn" + uid };
    var d = el("defs", {}, svg);
    var r = el("radialGradient", { id: ids.petal, cx: "50%", cy: "50%", r: "75%" }, d);
    el("stop", { offset: 0, "stop-color": "var(--sb-petal-a)" }, r);
    el("stop", { offset: 1, "stop-color": "var(--sb-petal-b)" }, r);
    var c = el("radialGradient", { id: ids.core }, d);
    el("stop", { offset: 0, "stop-color": "#FFFFFF" }, c);
    el("stop", { offset: 0.6, "stop-color": "#F1E3FF" }, c);
    el("stop", { offset: 1, "stop-color": "#F1E3FF", "stop-opacity": 0 }, c);
    var p = el("pattern", { id: ids.net, width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(30)" }, d);
    el("path", { d: "M0,3 H6 M3,0 V6", stroke: "#F3E6FF", "stroke-width": 0.8, fill: "none" }, p);
    el("circle", { cx: 3, cy: 3, r: 1.1, fill: "none", stroke: "#F3E6FF", "stroke-width": 0.5 }, p);
    return ids;
  }

  /* เถาไม้เลื้อยตามเส้นทาง พร้อมใบสลับข้าง ใบคู่ และมือเกาะม้วน */
  function along(svg, pathD, seed, o) {
    var R = rng(seed);
    var p = el("path", { d: pathD, fill: "none", stroke: "var(--sb-vine)", "stroke-width": o.w || 3.2, "stroke-linecap": "round" }, svg);
    var len = p.getTotalLength();
    var side = 1;
    for (var t = 14; t < len - 8; t += o.step || 22) {
      var a = p.getPointAtLength(t);
      var b = p.getPointAtLength(t + 1);
      var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      leaf(svg, a.x, a.y, ang + side * (42 + R() * 28), (o.sc || 1) * (0.7 + R() * 0.55), 1 + Math.floor(R() * 3));
      if (R() > 0.82) { leaf(svg, a.x, a.y, ang - side * (48 + R() * 22), (o.sc || 1) * (0.55 + R() * 0.4), 1 + Math.floor(R() * 2)); }
      if (R() > 0.92) {
        var dir = side * (ang + 90) * Math.PI / 180;
        var cx = Math.cos(dir);
        var sy = Math.sin(dir);
        el("path", { d: "M" + a.x + "," + a.y + " q" + (cx * 10) + "," + (sy * 10) + " " + (cx * 6) + "," + (sy * 16) + " q-6,6 -9,0", fill: "none", stroke: "var(--sb-leaf2)", "stroke-width": 1.3, "stroke-linecap": "round" }, svg);
      }
      side = -side;
    }
  }

  /* ไม้เลื้อยมุมบอร์ด: เถาสั้น ใบห่าง ดอกน้อย ไม่บังข้อมูล */
  function corner(svg, seed) {
    var ids = defs(svg);
    along(svg, "M6,70 C16,30 52,30 84,22 S130,8 176,14", seed, { step: 30, sc: 0.9 });
    along(svg, "M18,6 C44,52 6,98 30,140", seed + 7, { step: 32, sc: 0.85 });
    flower(svg, ids, 62, 50, 1, -10);
    flower(svg, ids, 30, 122, 0.8, 20);
    bud(svg, ids, 150, 16, 0.8, -10);
    bud(svg, ids, 22, 160, 0.8, 200);
  }

  function vineSvg(parent, kind, w, h, seed) {
    var svg = el("svg", { "class": "sb-vine sb-vine--" + kind, viewBox: "0 0 360 300", width: w, height: h, "aria-hidden": "true", focusable: "false" }, parent);
    corner(svg, seed);
  }

  function build(root) {
    var rail2 = root.querySelector(".sb-hangers--2");
    var plaque = root.querySelector(".sb-plaque");
    var tier2 = root.querySelector(".sb-tier--2");
    var board = root.querySelector(".sb-board");
    if (!rail2 || !plaque || !tier2 || !board) { return; }

    loops(rail2, 100);
    eyelets(plaque, "bot");
    eyelets(tier2, "top");

    vineSvg(plaque, "pl", 340, 200, 61);
    vineSvg(plaque, "pr", 340, 200, 98);
    vineSvg(board, "tl", 290, 242, 11);
    vineSvg(board, "tr", 290, 242, 48);
    vineSvg(board, "bl", 290, 242, 85);
    vineSvg(board, "br", 290, 242, 122);
  }

  function init() {
    var root = document.querySelector("[data-stats-board]");
    if (!root) { return; }
    try { build(root); } catch (e) { /* ตกแต่งไม่สำเร็จ: ปล่อยให้บอร์ดแสดงแบบไม่มีลายตกแต่ง */ }
  }

  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
