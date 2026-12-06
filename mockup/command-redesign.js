/* ==========================================================================
   MOCKUP ONLY — interaction demo
   ใช้ข้อมูลจริงจาก command-data.js (คัดลอกจาก js/pages/announce-command.js)
   ========================================================================== */

(function () {
  "use strict";

  var ROWS = window.MOCK_ROWS || {};
  var PAGE_SIZE = 6;
  var PDF_BASE = "../uploads/announce/";

  var THAI_MONTHS = {
    "ม.ค.": "01", "ก.พ.": "02", "มี.ค.": "03", "เม.ย.": "04", "พ.ค.": "05", "มิ.ย.": "06",
    "ก.ค.": "07", "ส.ค.": "08", "ก.ย.": "09", "ต.ค.": "10", "พ.ย.": "11", "ธ.ค.": "12"
  };

  function toIsoDate(label) {
    var parts = label.split(" ");
    var month = THAI_MONTHS[parts[1]];
    if (parts.length < 3 || !month) return "";
    var year = parseInt(parts[2], 10) - 543;
    return year + "-" + month + "-" + String(parseInt(parts[0], 10)).padStart(2, "0");
  }

  function buildItems(year) {
    return (ROWS[year] || []).map(function (r) {
      var isSpecial = r[0] === 1;
      var titleYear = r[5] || year;
      return {
        year: year,
        titleYear: titleYear,
        special: isSpecial,
        number: r[1],
        title: "คำสั่งมหาวิทยาลัยพะเยา เรื่อง แต่งตั้งอาจารย์" + (isSpecial ? "พิเศษ" : "") +
          "บัณฑิตศึกษา มหาวิทยาลัยพะเยา ปีการศึกษา " + titleYear +
          (r[1] ? " ฉบับที่ " + r[1] : ""),
        pdf: PDF_BASE + r[2] + ".pdf",
        label: r[3],
        date: toIsoDate(r[3]),
        views: r[4]
      };
    });
  }

  var COMMANDS = {};
  var ALL_ITEMS = [];
  Object.keys(ROWS).forEach(function (year) {
    COMMANDS[year] = buildItems(year);
    ALL_ITEMS = ALL_ITEMS.concat(COMMANDS[year]);
  });

  var listEl = document.getElementById("command-list");
  var pageInfoEl = document.getElementById("page-info");
  var paginationEl = document.getElementById("pagination");
  var yearSelect = document.getElementById("year-select");
  var searchInput = document.getElementById("search-input");
  var suggestEl = document.getElementById("search-suggest");
  var panel = document.getElementById("list-panel");
  var panelTitle = document.getElementById("list-title");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".mk-chip[data-filter]"));
  var stops = Array.prototype.slice.call(document.querySelectorAll(".mk-stop[data-filter]"));

  var state = {
    year: "all",
    filter: "all",
    query: "",
    page: 1
  };

  /* --------------------------------------------------------------------------
     Icons
     -------------------------------------------------------------------------- */

  var ICONS = {
    doc: ["M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z", "M14 2v5a1 1 0 0 0 1 1h5", "M10 9H8", "M16 13H8", "M16 17H8"],
    person: ["M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", "M8 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z"],
    calendar: ["M8 2v3", "M16 2v3", "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z", "M3 9h18"],
    eye: ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z"],
    download: ["M12 15V3", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "m7 10 5 5 5-5"],
    chevronLeft: ["m15 18-6-6 6-6"],
    chevronRight: ["m9 18 6-6-6-6"],
    chevronsLeft: ["m11 17-5-5 5-5", "m18 17-5-5 5-5"],
    chevronsRight: ["m6 17 5-5-5-5", "m13 17 5-5-5-5"]
  };

  function svgIcon(paths) {
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    paths.forEach(function (d) {
      var p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    });
    return svg;
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* --------------------------------------------------------------------------
     Filtering
     -------------------------------------------------------------------------- */

  function itemsForYear(year) {
    return year === "all" ? ALL_ITEMS.slice() : (COMMANDS[year] || []).slice();
  }

  function matchesAllTokens(item, tokens) {
    var hay = (item.title + " " + item.label).toLowerCase();
    var words = hay.split(/\s+/);
    return tokens.every(function (token) {
      if (/^\d+$/.test(token)) {
        return String(item.number) === token || words.indexOf(token) !== -1;
      }
      return hay.indexOf(token) !== -1;
    });
  }

  function inSelectedCategory(item) {
    if (state.filter === "0") return !item.special;
    if (state.filter === "1") return !!item.special;
    return true;
  }

  function filteredItems() {
    var tokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return itemsForYear(state.year).filter(function (item) {
      if (!inSelectedCategory(item)) return false;
      if (tokens.length && !matchesAllTokens(item, tokens)) return false;
      return true;
    }).sort(function (a, b) {
      return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
    });
  }

  /* --------------------------------------------------------------------------
     Rendering
     -------------------------------------------------------------------------- */

  function downloadFilename(item) {
    var kind = item.special ? "พิเศษบัณฑิตศึกษา" : "บัณฑิตศึกษา";
    var no = item.number ? "-ฉบับที่-" + item.number : "";
    return "คำสั่งแต่งตั้ง" + kind + "-" + item.year + no + ".pdf";
  }

  function buildRow(item) {
    var row = el("article", "mk-row" + (item.special ? " mk-row--special" : ""));

    var icon = el("div", "mk-row__icon");
    icon.appendChild(svgIcon(item.special ? ICONS.person : ICONS.doc));

    var body = el("div", "mk-row__body");
    body.appendChild(el("span", "mk-row__badge", item.special ? "อาจารย์พิเศษบัณฑิตศึกษา" : "อาจารย์บัณฑิตศึกษา"));
    body.appendChild(el("h3", "mk-row__title", item.title));

    var meta = el("ul", "mk-row__meta");
    var dateLi = el("li");
    dateLi.appendChild(svgIcon(ICONS.calendar));
    var time = el("time", null, item.label);
    if (item.date) time.setAttribute("datetime", item.date);
    dateLi.appendChild(time);
    var viewLi = el("li");
    viewLi.appendChild(svgIcon(ICONS.eye));
    viewLi.appendChild(el("span", null, item.views.toLocaleString("th-TH") + " ครั้ง"));
    meta.appendChild(dateLi);
    meta.appendChild(viewLi);
    body.appendChild(meta);

    var actions = el("div", "mk-row__actions");
    var download = el("a", "mk-btn");
    download.href = item.pdf;
    download.setAttribute("download", downloadFilename(item));
    download.appendChild(svgIcon(ICONS.download));
    download.appendChild(el("span", null, "ดาวน์โหลด"));

    var preview = el("a", "mk-preview");
    preview.href = item.pdf;
    preview.target = "_blank";
    preview.rel = "noopener noreferrer";
    preview.appendChild(svgIcon(ICONS.eye));
    preview.appendChild(el("span", null, "ดูตัวอย่าง"));

    actions.appendChild(download);
    actions.appendChild(preview);

    row.appendChild(icon);
    row.appendChild(body);
    row.appendChild(actions);
    return row;
  }

  function buildEmpty(title, note) {
    var box = el("div", "mk-empty");
    box.appendChild(el("strong", null, title));
    if (note) box.appendChild(el("span", null, note));
    return box;
  }

  function pageSequence(pages, current) {
    if (pages <= 7) {
      var all = [];
      for (var i = 1; i <= pages; i += 1) all.push(i);
      return all;
    }
    if (current <= 3) return [1, 2, 3, "…", pages];
    if (current >= pages - 2) return [1, "…", pages - 2, pages - 1, pages];
    return [1, "…", current - 1, current, current + 1, "…", pages];
  }

  function renderPagination(total) {
    var pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    var current = state.page;
    var from = (current - 1) * PAGE_SIZE + 1;
    var to = Math.min(total, current * PAGE_SIZE);

    pageInfoEl.textContent = "แสดง " + from + "–" + to + " จาก " + total + " ฉบับ";
    paginationEl.textContent = "";

    function go(target) {
      state.page = target;
      renderList();
      listEl.scrollIntoView({
        block: "nearest",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
      });
    }

    function navButton(icon, label, target, disabled) {
      var button = el("button", "mk-page");
      button.type = "button";
      button.disabled = disabled;
      button.setAttribute("aria-label", label);
      button.appendChild(svgIcon(icon));
      button.addEventListener("click", function () { go(target); });
      return button;
    }

    function numberButton(page) {
      var button = el("button", "mk-page" + (page === current ? " is-active" : ""), String(page));
      button.type = "button";
      button.setAttribute("aria-label", "หน้า " + page);
      if (page === current) button.setAttribute("aria-current", "page");
      button.addEventListener("click", function () { go(page); });
      return button;
    }

    paginationEl.appendChild(navButton(ICONS.chevronsLeft, "หน้าแรก", 1, current === 1));
    paginationEl.appendChild(navButton(ICONS.chevronLeft, "หน้าก่อนหน้า", Math.max(1, current - 1), current === 1));
    pageSequence(pages, current).forEach(function (page) {
      if (page === "…") paginationEl.appendChild(el("span", "mk-ellipsis", "…"));
      else paginationEl.appendChild(numberButton(page));
    });
    paginationEl.appendChild(navButton(ICONS.chevronRight, "หน้าถัดไป", Math.min(pages, current + 1), current === pages));
    paginationEl.appendChild(navButton(ICONS.chevronsRight, "หน้าสุดท้าย", pages, current === pages));
  }

  function renderList() {
    var list = filteredItems();
    var pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (state.page > pages) state.page = pages;

    listEl.textContent = "";

    if (!itemsForYear(state.year).length) {
      listEl.appendChild(buildEmpty("ยังไม่มีรายการของปีการศึกษานี้"));
      pageInfoEl.textContent = "";
      paginationEl.textContent = "";
      return;
    }

    if (!list.length) {
      listEl.appendChild(buildEmpty("ไม่พบรายการที่ตรงกับการค้นหา", "ลองเปลี่ยนคำค้นหรือเลือกหมวดอื่น"));
      pageInfoEl.textContent = "";
      paginationEl.textContent = "";
      return;
    }

    var start = (state.page - 1) * PAGE_SIZE;
    list.slice(start, start + PAGE_SIZE).forEach(function (item) {
      listEl.appendChild(buildRow(item));
    });

    renderPagination(list.length);
  }

  function renderCounts() {
    var items = itemsForYear(state.year);
    var board = items.filter(function (i) { return !i.special; }).length;
    var special = items.filter(function (i) { return i.special; }).length;

    chips.forEach(function (chip) {
      var key = chip.getAttribute("data-filter");
      var count = key === "all" ? items.length : key === "0" ? board : special;
      var span = chip.querySelector(".mk-chip__count");
      if (span) span.textContent = "(" + count + ")";
    });

    var total = ALL_ITEMS.length;
    var totalBoard = ALL_ITEMS.filter(function (i) { return !i.special; }).length;
    var totalSpecial = total - totalBoard;
    stops.forEach(function (stop) {
      var key = stop.getAttribute("data-filter");
      var value = key === "all" ? total : key === "0" ? totalBoard : totalSpecial;
      var countEl = stop.querySelector(".mk-stop__count");
      if (countEl) countEl.textContent = value + " ฉบับ";
    });
  }

  function setFilter(value) {
    state.filter = value;
    state.page = 1;
    chips.forEach(function (chip) {
      chip.setAttribute("aria-pressed", String(chip.getAttribute("data-filter") === value));
    });
    renderList();
    suggestEl.hidden = true;
  }

  /* --------------------------------------------------------------------------
     Search suggestions
     -------------------------------------------------------------------------- */

  function renderSuggest() {
    var tokens = searchInput.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    suggestEl.textContent = "";

    if (!tokens.length) {
      suggestEl.hidden = true;
      return;
    }

    var matches = itemsForYear(state.year).filter(function (item) {
      return inSelectedCategory(item) && matchesAllTokens(item, tokens);
    }).slice(0, 8);

    if (!matches.length) {
      suggestEl.hidden = true;
      return;
    }

    matches.forEach(function (item) {
      var li = el("li");
      var button = el("button", null);
      button.type = "button";
      button.appendChild(el("span", "mk-suggest__title", item.title));
      button.appendChild(el("span", "mk-suggest__meta",
        (item.special ? "อาจารย์พิเศษบัณฑิตศึกษา" : "อาจารย์บัณฑิตศึกษา") + " · " + item.label));
      button.addEventListener("click", function () {
        searchInput.value = item.title;
        state.query = item.title;
        state.page = 1;
        suggestEl.hidden = true;
        renderList();
      });
      li.appendChild(button);
      suggestEl.appendChild(li);
    });

    suggestEl.hidden = false;
  }

  /* --------------------------------------------------------------------------
     Events
     -------------------------------------------------------------------------- */

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      setFilter(chip.getAttribute("data-filter"));
      if (document.activeElement === searchInput) renderSuggest();
    });
  });

  stops.forEach(function (stop) {
    stop.addEventListener("click", function () {
      setFilter(stop.getAttribute("data-filter"));

      panelTitle.tabIndex = -1;
      panelTitle.focus({ preventScroll: true });
      panel.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
      });

      panel.classList.remove("is-flash");
      void panel.offsetWidth;
      panel.classList.add("is-flash");
    });
  });

  searchInput.addEventListener("input", function () {
    state.query = searchInput.value;
    state.page = 1;
    renderList();
    renderSuggest();
  });

  suggestEl.addEventListener("mousedown", function (event) {
    event.preventDefault();
  });

  searchInput.addEventListener("focus", function () {
    if (searchInput.value.trim()) renderSuggest();
  });

  searchInput.addEventListener("blur", function () {
    suggestEl.hidden = true;
  });

  searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Escape") suggestEl.hidden = true;
  });

  yearSelect.addEventListener("change", function () {
    state.year = yearSelect.value;
    state.page = 1;
    renderCounts();
    renderList();
  });

  /* --------------------------------------------------------------------------
     Header: mobile menu + search shortcut (demo)
     -------------------------------------------------------------------------- */

  var menuToggle = document.getElementById("menu-toggle");
  var mobileNav = document.getElementById("mobile-nav");

  function closeMobileNav() {
    mobileNav.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "เปิดเมนู");
  }

  menuToggle.addEventListener("click", function () {
    var open = mobileNav.hidden;
    mobileNav.hidden = !open;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "ปิดเมนู" : "เปิดเมนู");
  });

  mobileNav.addEventListener("click", function (event) {
    if (event.target.closest("a")) closeMobileNav();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !mobileNav.hidden) {
      closeMobileNav();
      menuToggle.focus();
    }
  });

  document.getElementById("header-search").addEventListener("click", function () {
    searchInput.focus({ preventScroll: true });
    searchInput.scrollIntoView({
      block: "center",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  });

  /* --------------------------------------------------------------------------
     Theme toggle (demo)
     -------------------------------------------------------------------------- */

  var themeToggle = document.getElementById("theme-toggle");
  themeToggle.addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    themeToggle.setAttribute("aria-pressed", String(next === "dark"));
    themeToggle.setAttribute("aria-label", next === "dark" ? "สลับโหมดสว่าง" : "สลับโหมดมืด");
  });

  /* --------------------------------------------------------------------------
     Init
     -------------------------------------------------------------------------- */

  renderCounts();
  renderList();
})();
