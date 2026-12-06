/* Mockup: Split View หน้าคำสั่งแต่งตั้ง
   - อ่านข้อมูลจริงจาก js/pages/announce-command.js (ตัวแปร ROWS) โดย fetch มาตัดข้อความ ไม่แก้และไม่โหลดไฟล์จริงเป็นสคริปต์
   - PDF ที่แสดงคือไฟล์จริงใน uploads/announce ถ้าไม่มีไฟล์ในเครื่องจะแสดงข้อความแทน */
(function () {
  "use strict";
  var MONTHS = { "ม.ค.": "01", "ก.พ.": "02", "มี.ค.": "03", "เม.ย.": "04", "พ.ค.": "05", "มิ.ย.": "06", "ก.ค.": "07", "ส.ค.": "08", "ก.ย.": "09", "ต.ค.": "10", "พ.ย.": "11", "ธ.ค.": "12" };
  var ICON = {
    doc: '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    person: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    cal: '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>',
    eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    dl: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
    ext: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    up: '<path d="m18 15-6-6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
  };
  function svg(k, extra) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" ' + (extra || "") + ">" + ICON[k] + "</svg>"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function iso(label) { var p = label.split(" "); var m = MONTHS[p[1]]; return m && p.length > 2 ? (parseInt(p[2], 10) - 543) + "-" + m + "-" + ("0" + parseInt(p[0], 10)).slice(-2) : ""; }

  var state = { year: "all", filter: "all", query: "", sel: 0, items: [], all: [] };
  var listEl = $("split-list"), pane = $("split-pane"), scrim = $("split-scrim");
  var narrow = window.matchMedia("(max-width: 900px)");
  var existsCache = {};

  fetch("js/pages/announce-command.js").then(function (r) { return r.text(); }).then(function (txt) {
    var a = txt.indexOf("var ROWS = "), b = txt.indexOf("\n  };", a);
    var ROWS = new Function("return " + txt.slice(a + 11, b + 4))();
    Object.keys(ROWS).forEach(function (y) {
      ROWS[y].forEach(function (r) {
        var sp = r[0] === 1, ty = r[5] || y;
        state.all.push({ year: y, special: sp, no: r[1], pdf: "uploads/announce/" + r[2] + ".pdf", label: r[3], date: iso(r[3]), views: r[4],
          title: "คำสั่งมหาวิทยาลัยพะเยา เรื่อง แต่งตั้งอาจารย์" + (sp ? "พิเศษ" : "") + "บัณฑิตศึกษา มหาวิทยาลัยพะเยา ปีการศึกษา " + ty + (r[1] ? " ฉบับที่ " + r[1] : "") });
      });
    });
    init();
  }).catch(function () { listEl.innerHTML = '<p class="split__empty">โหลดข้อมูลไม่สำเร็จ (ต้องเปิดผ่านเซิร์ฟเวอร์ ไม่ใช่ไฟล์ตรงๆ)</p>'; });

  function words(it) { return (it.title + " " + it.label).toLowerCase(); }
  function apply() {
    var toks = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    state.items = state.all.filter(function (it) {
      if (state.year !== "all" && it.year !== state.year) return false;
      if (state.filter === "0" && it.special) return false;
      if (state.filter === "1" && !it.special) return false;
      var h = words(it), w = h.split(/\s+/);
      return toks.every(function (t) { return /^\d+$/.test(t) ? (String(it.no) === t || w.indexOf(t) > -1) : h.indexOf(t) > -1; });
    }).sort(function (x, y) { return x.date < y.date ? 1 : x.date > y.date ? -1 : 0; });
    state.sel = 0;
  }

  function counts() {
    var base = state.all.filter(function (i) { return state.year === "all" || i.year === state.year; });
    var c = { all: base.length, 0: 0, 1: 0 };
    base.forEach(function (i) { c[i.special ? 1 : 0]++; });
    document.querySelectorAll("[data-count]").forEach(function (el) { el.textContent = "(" + c[el.dataset.count] + ")"; });
    $("stat-count-label").textContent = state.year === "all" ? "คำสั่งทั้งหมด" : "คำสั่งปี " + state.year;
    $("stat-count").textContent = base.length + " ฉบับ";
    $("stat-total").textContent = state.all.length + " ฉบับ";
    var latest = state.all.slice().sort(function (x, y) { return x.date < y.date ? 1 : -1; })[0];
    $("stat-latest").textContent = latest ? latest.label : "-";
  }

  function renderList() {
    if (!state.items.length) { listEl.innerHTML = '<p class="split__empty">ไม่พบรายการที่ตรงกับเงื่อนไข</p>'; renderPane(); return; }
    listEl.innerHTML = state.items.map(function (it, i) {
      return '<article class="doc-row doc-row--pick ' + (it.special ? "doc-row--special" : "doc-row--board") + '" role="option" id="opt' + i + '" data-i="' + i + '" aria-selected="' + (i === state.sel) + '">' +
        '<div class="doc-row__icon">' + svg(it.special ? "person" : "doc") + "</div>" +
        '<div class="doc-row__body"><div class="doc-row__badges"><span class="badge badge--type">' + (it.special ? "อาจารย์พิเศษบัณฑิตศึกษา" : "อาจารย์บัณฑิตศึกษา") + "</span></div>" +
        '<h3 class="doc-row__title">' + esc(it.title) + "</h3>" +
        '<ul class="doc-row__meta"><li>' + svg("cal") + "<time>" + esc(it.label) + "</time></li><li>" + svg("eye") + "<span>" + it.views.toLocaleString("th-TH") + " ครั้ง</span></li></ul></div></article>";
    }).join("");
    listEl.setAttribute("aria-activedescendant", "opt" + state.sel);
    renderPane();
  }

  function select(i, scroll, open) {
    if (!state.items.length) return;
    state.sel = Math.max(0, Math.min(i, state.items.length - 1));
    listEl.querySelectorAll(".doc-row--pick").forEach(function (r, k) { r.setAttribute("aria-selected", String(k === state.sel)); });
    listEl.setAttribute("aria-activedescendant", "opt" + state.sel);
    if (scroll) { var el = $("opt" + state.sel); if (el) el.scrollIntoView({ block: "nearest" }); }
    renderPane();
    if (open && narrow.matches) openSheet();
  }

  function renderPane() {
    var it = state.items[state.sel];
    $("pane-ttl").textContent = it ? it.title : "ยังไม่ได้เลือกรายการ";
    var dl = $("pane-dl"), ext = $("pane-ext");
    if (!it) { dl.removeAttribute("href"); ext.removeAttribute("href"); $("pane-body").innerHTML = '<div class="pane__state"><b>ไม่มีรายการให้แสดง</b></div>'; return; }
    dl.href = it.pdf; ext.href = it.pdf;
    dl.setAttribute("download", "คำสั่งแต่งตั้ง-" + it.year + (it.no ? "-ฉบับที่-" + it.no : "") + ".pdf");
    $("pane-prev").disabled = state.sel === 0;
    $("pane-next").disabled = state.sel === state.items.length - 1;
    var body = $("pane-body"), token = ++renderPane.t;
    body.innerHTML = '<div class="pane__state"><div class="pane__skel"><i></i><i></i><i></i><i></i><i></i><i></i></div><span>กำลังโหลดตัวอย่าง…</span></div>';
    var ok = existsCache[it.pdf];
    (ok === undefined ? fetch(it.pdf, { method: "HEAD" }).then(function (r) { return (existsCache[it.pdf] = r.ok); }).catch(function () { return (existsCache[it.pdf] = false); }) : Promise.resolve(ok))
      .then(function (has) {
        if (token !== renderPane.t) return;
        if (has) body.innerHTML = '<iframe title="ตัวอย่างเอกสาร ' + esc(it.title) + '" src="' + it.pdf + '#toolbar=0&navpanes=0&view=FitH"></iframe>';
        else body.innerHTML = '<div class="pane__state"><div class="pane__skel"><i></i><i></i><i></i><i></i><i></i><i></i></div><b>ไม่มีไฟล์ตัวอย่างในเครื่องนี้</b><span>ไฟล์ PDF จริงไม่ได้เก็บใน Git (อยู่บนเซิร์ฟเวอร์) เมื่อขึ้นระบบจริงตัวอย่างจะแสดงที่นี่</span></div>';
      });
  }
  renderPane.t = 0;

  function openSheet() { pane.classList.add("is-open"); scrim.classList.add("on"); document.body.style.overflow = "hidden"; $("pane-close").focus(); }
  function closeSheet() { pane.classList.remove("is-open"); scrim.classList.remove("on"); document.body.style.overflow = ""; var el = $("opt" + state.sel); if (el) listEl.focus(); }

  function refresh() { apply(); counts(); renderList(); $("split-caption").textContent = "พบ " + state.items.length + " ฉบับ" + (state.year === "all" ? "" : " ในปีการศึกษา " + state.year) + " • เรียงใหม่ไปเก่า"; }

  function init() {
    $("split-pane").querySelector("#pane-prev").innerHTML = svg("up");
    $("pane-next").innerHTML = svg("down");
    $("pane-close").innerHTML = svg("x");
    listEl.addEventListener("click", function (e) { var r = e.target.closest(".doc-row--pick"); if (r) { select(+r.dataset.i, false, true); listEl.focus({ preventScroll: true }); } });
    listEl.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowDown") { select(state.sel + 1, true); e.preventDefault(); }
      else if (k === "ArrowUp") { select(state.sel - 1, true); e.preventDefault(); }
      else if (k === "Home") { select(0, true); e.preventDefault(); }
      else if (k === "End") { select(state.items.length - 1, true); e.preventDefault(); }
      else if (k === "Enter" && narrow.matches) { openSheet(); }
    });
    $("pane-prev").addEventListener("click", function () { select(state.sel - 1, true); });
    $("pane-next").addEventListener("click", function () { select(state.sel + 1, true); });
    $("pane-close").addEventListener("click", closeSheet);
    scrim.addEventListener("click", closeSheet);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && pane.classList.contains("is-open")) closeSheet(); });
    $("year-select").addEventListener("change", function (e) { state.year = e.target.value; refresh(); });
    document.querySelectorAll(".chip[data-filter]").forEach(function (c) {
      c.addEventListener("click", function () { state.filter = c.dataset.filter; document.querySelectorAll(".chip[data-filter]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); }); refresh(); });
    });
    $("search-input").addEventListener("input", function (e) { state.query = e.target.value; refresh(); });
    refresh();
  }
})();
