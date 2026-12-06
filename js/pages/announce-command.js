(function () {
  "use strict";

  /* ==========================================================================
     Data — รายการคำสั่งแต่งตั้งอาจารย์บัณฑิตศึกษา (ตามเว็บ GRAD)
     แถวข้อมูล: [ประเภท (0 = บัณฑิตศึกษา, 1 = พิเศษบัณฑิตศึกษา), ฉบับที่ (0 = ไม่มี),
                 รหัสไฟล์ PDF, วันที่ (ตามเว็บ), ยอดเข้าชม, ปีในชื่อคำสั่ง (ถ้าต่างจากแท็บ)]
     ========================================================================== */

  var SOURCE_URL = "https://grad.up.ac.th/announce/command";
  /* ไฟล์ PDF เก็บไว้ในโปรเจกต์ (uploads/announce) เพื่อให้ดาวน์โหลดได้จริง
     เนื่องจากเซิร์ฟเวอร์ต้นทางไม่เปิด CORS จึงดึงข้ามโดเมนไม่ได้ */
  var PDF_BASE = "uploads/announce/";
  /* Split View: แสดงทุกรายการในกล่องเลื่อนทางซ้าย (ไม่แบ่งหน้าแล้ว) */
  var PAGE_SIZE = 100000;

  var ROWS = {
    "2569": [
      [0, 3, "6ad5722e69289fw7GW", "19 ต.ค. 2569", 19],
      [1, 3, "6ad5714018b6etNwYQ", "19 ต.ค. 2569", 10],
      [0, 2, "6a965241806a078wso", "31 ส.ค. 2569", 65],
      [1, 2, "6a94ff813816bihxqA", "31 ส.ค. 2569", 42],
      [0, 0, "6a7983b305d8bTmJ4k", "13 ก.ค. 2569", 176],
      [1, 0, "6a798432a2bb8Gly7y", "13 ก.ค. 2569", 92]
    ],
    "2568": [
      [0, 9, "6a8fac5ec7a23nCUhk", "27 ส.ค. 2569", 5],
      [1, 9, "6a54aade21069y5uqE", "13 ก.ค. 2569", 3],
      [0, 8, "6a1514843195b2vswr", "26 พ.ค. 2569", 53],
      [1, 8, "6a15143b711d4eOpH4", "26 พ.ค. 2569", 23],
      [0, 7, "69d87d034126f85wrb", "10 เม.ย. 2569", 55],
      [1, 7, "69d87cc0c769dWcbXd", "10 เม.ย. 2569", 39],
      [1, 6, "699bbdc5e7923guowM", "23 ก.พ. 2569", 85],
      [0, 6, "6996dc32310abaKQ5Z", "19 ก.พ. 2569", 64],
      [0, 5, "6969e1f46a3a0zRGAF", "12 ม.ค. 2569", 102],
      [1, 5, "6964a3255360038aRC", "12 ม.ค. 2569", 75],
      [0, 4, "68f88137ce99760FPN", "22 ต.ค. 2568", 112],
      [1, 4, "693b93e3e3a4eAzVGo", "22 ต.ค. 2568", 76],
      [0, 3, "68c1284314c0dcNlke", "10 ก.ย. 2568", 136],
      [1, 3, "68c1280b10bc0iUuyF", "10 ก.ย. 2568", 69],
      [0, 2, "68898195664afeWhcX", "30 ก.ค. 2568", 163],
      [1, 2, "6889816ca1b58Y2l3y", "30 ก.ค. 2568", 88],
      [0, 0, "686e23e74e099rhY7t", "23 มิ.ย. 2568", 426],
      [1, 0, "6923d1c7acd9aI2ZLd", "20 มิ.ย. 2568", 216]
    ],
    "2567": [
      [0, 8, "6854e95a7bf69Vh9pQ", "20 มิ.ย. 2568", 5],
      [1, 8, "6854e90ca902fYtgAg", "20 มิ.ย. 2568", 6],
      [0, 7, "67edf1759384bj1Wfg", "3 เม.ย. 2568", 159],
      [1, 7, "67edf1e3f12bcl6DaO", "2 เม.ย. 2568", 111],
      [0, 6, "67ecea9691935OH62s", "17 ก.พ. 2568", 108],
      [1, 6, "67b296df11639OYn4r", "17 ก.พ. 2568", 31],
      [1, 5, "676e672cb0d47WkHTf", "27 ธ.ค. 2567", 18],
      [0, 5, "676e66f10a5e4rBO19", "27 ธ.ค. 2567", 44],
      [0, 4, "671f5bf57c763nKmtt", "28 ต.ค. 2567", 41],
      [1, 4, "671f5ba7d7d07GOZSH", "28 ต.ค. 2567", 22],
      [0, 3, "66e924dd53f16RpyNX", "13 ก.ย. 2567", 46],
      [1, 3, "66e3d8c810ec92Qcaq", "13 ก.ย. 2567", 14],
      [1, 2, "66b03348c131cU8ah8", "1 ส.ค. 2567", 10],
      [0, 2, "66ab380a34590fPzSK", "26 ก.ค. 2567", 45],
      [1, 0, "66b03366e53c7yoBdp", "26 ก.ค. 2567", 31],
      [0, 0, "678f62b0e7d1am54tU", "13 มิ.ย. 2567", 65]
    ],
    "2566": [
      [0, 7, "668d06f03a543A1oET", "6 มิ.ย. 2567", 2],
      [1, 7, "666111d541af6aQb1n", "6 มิ.ย. 2567", 3],
      [0, 6, "6625ca8ab7551guj0v", "22 เม.ย. 2567", 2],
      [1, 6, "6625ca6076db2GdpZA", "22 เม.ย. 2567", 2],
      [0, 5, "65ee8db7ac17e2Oxry", "11 มี.ค. 2567", 1],
      [1, 5, "65ee8d4e09931bE8qq", "11 มี.ค. 2567", 2],
      [0, 4, "6593b40b3bcbd0QBtK", "2 ม.ค. 2567", 0],
      [1, 4, "65d6ab13e656cHoN2r", "2 ม.ค. 2567", 2],
      [0, 3, "653741e5f1dd14v0Y8", "24 ต.ค. 2566", 3],
      [1, 3, "6537417496623CBSmA", "24 ต.ค. 2566", 5],
      [0, 2, "64e72f50210d2BKhDB", "24 ส.ค. 2566", 3],
      [1, 2, "64e72de807678GhbO6", "24 ส.ค. 2566", 4],
      [0, 0, "65b355a974646alx4M", "18 ส.ค. 2566", 2],
      [1, 0, "648adcfdab843FJt4c", "15 มิ.ย. 2566", 3]
    ],
    "2565": [
      [1, 7, "644f426625eadZ9QrO", "30 เม.ย. 2566", 2],
      [0, 7, "644e310b61232morXF", "30 เม.ย. 2566", 1],
      [1, 6, "6408034adfee55crlv", "8 มี.ค. 2566", 2],
      [0, 6, "640809c4431a13Rr0S", "8 มี.ค. 2566", 0],
      [1, 5, "63cfa78785413WtdiI", "24 ม.ค. 2566", 2],
      [0, 5, "63cfa75aed2382zxBE", "24 ม.ค. 2566", 0],
      [1, 4, "6391b0f514ab7", "8 ธ.ค. 2565", 2],
      [0, 4, "638f08be6e41e", "6 ธ.ค. 2565", 0],
      [1, 3, "6358da427dd34", "26 ต.ค. 2565", 1],
      [0, 3, "635106267cbc2", "20 ต.ค. 2565", 1],
      [0, 2, "6358db2e9ee23", "22 ส.ค. 2565", 0],
      [1, 2, "630436d44a682", "22 ส.ค. 2565", 1],
      [0, 0, "6333afa580b10", "15 มิ.ย. 2565", 0],
      [1, 0, "62aff1721b809", "15 มิ.ย. 2565", 1]
    ],
    "2564": [
      [1, 9, "62a98548de59a", "15 มิ.ย. 2565", 2],
      [0, 10, "62a985020b121", "15 มิ.ย. 2565", 1],
      [0, 9, "6274dcf2f0625", "6 พ.ค. 2565", 0],
      [1, 8, "6274dc956f328", "6 พ.ค. 2565", 2],
      [1, 7, "622857608eb46", "9 มี.ค. 2565", 2],
      [0, 8, "622856f4cd212", "9 มี.ค. 2565", 0],
      [0, 7, "61fa2800e9f8b", "2 ก.พ. 2565", 1],
      [1, 6, "61fa27bc189de", "2 ก.พ. 2565", 2],
      [0, 6, "61a9e862bc906", "3 ธ.ค. 2564", 0],
      [0, 5, "61920fff65479", "15 ต.ค. 2564", 0],
      [1, 5, "616923550f521", "15 ต.ค. 2564", 1],
      [0, 4, "6125e4c896f78", "25 ส.ค. 2564", 0],
      [1, 4, "6125e45f5ad0e", "25 ส.ค. 2564", 1],
      [1, 3, "60e8071d05a87", "9 ก.ค. 2564", 1],
      [0, 3, "60e806de7a8c2", "9 ก.ค. 2564", 0],
      [1, 2, "60c809e298fba", "15 มิ.ย. 2564", 1],
      [0, 2, "60c809350f5bf", "15 มิ.ย. 2564", 0],
      [0, 0, "63898caf41401", "21 พ.ค. 2564", 0],
      [1, 0, "60b5df2f122ed", "21 พ.ค. 2564", 1]
    ],
    "2563": [
      [1, 5, "5f16b40f9e627", "21 ก.ค. 2563", 0],
      [0, 5, "5fc4a61d58c12", "21 ก.ค. 2563", 0],
      [1, 4, "5f16b3d451fe6", "21 ก.ค. 2563", 0],
      [0, 4, "5f16b3be9ffb0", "21 ก.ค. 2563", 0],
      [1, 3, "5f16b3a09f823", "21 ก.ค. 2563", 0],
      [0, 3, "5f16b382a8adc", "21 ก.ค. 2563", 0],
      [1, 2, "5f16b368a1eb5", "21 ก.ค. 2563", 0],
      [0, 2, "5f16b3469ab10", "21 ก.ค. 2563", 0],
      [1, 0, "5f16b322ed3e7", "21 ก.ค. 2563", 0],
      [0, 0, "5f16b3068830c", "21 ก.ค. 2563", 0],
      [0, 13, "60c80b56cbaf9", "15 มิ.ย. 2564", 1],
      [0, 12, "60d071108e83a", "21 พ.ค. 2564", 0],
      [1, 12, "60a71b27f1ba3", "21 พ.ค. 2564", 0],
      [0, 11, "60614b9d23a9f", "29 มี.ค. 2564", 0],
      [1, 11, "60614b4382f5a", "29 มี.ค. 2564", 0],
      [1, 10, "602f2c098ae61", "19 ก.พ. 2564", 1],
      [0, 10, "60bed05f63527", "19 ก.พ. 2564", 0],
      [1, 9, "5fd8865258233", "15 ธ.ค. 2563", 1],
      [0, 9, "5fd8614eacd9c", "15 ธ.ค. 2563", 1],
      [1, 6, "5fbde2dad32b6", "25 พ.ย. 2563", 2],
      [0, 6, "5fbde354e8b8a", "25 พ.ย. 2563", 0],
      [0, 7, "5f9f6d11f21eb", "2 พ.ย. 2563", 0],
      [0, 8, "605c5ad786738", "28 ต.ค. 2563", 0],
      [1, 8, "5f9918da1d22f", "28 ต.ค. 2563", 1],
      [1, 7, "5f6177cd0db76", "16 ก.ย. 2563", 1]
    ],
    "2562": [
      [1, 11, "5f16b22169bce", "21 ก.ค. 2563", 0],
      [0, 11, "5f16b20a7e8aa", "21 ก.ค. 2563", 0],
      [1, 10, "5f16b1f3b7c38", "21 ก.ค. 2563", 0],
      [0, 10, "5f16b1d38cd25", "21 ก.ค. 2563", 0],
      [1, 9, "5f16b1aa2f918", "21 ก.ค. 2563", 0],
      [0, 9, "5f16b18feaac6", "21 ก.ค. 2563", 0],
      [1, 8, "5e4cbfc390efa", "19 ก.พ. 2563", 0],
      [0, 8, "5e4cbfb039062", "19 ก.พ. 2563", 0],
      [1, 7, "5e4cbf7fdda4d", "19 ก.พ. 2563", 0],
      [0, 7, "5e4cbf9b8c27e", "19 ก.พ. 2563", 0],
      [1, 6, "5e4cbf62d4060", "19 ก.พ. 2563", 0],
      [0, 6, "5e4cbf4c51ccb", "19 ก.พ. 2563", 0],
      [1, 5, "5e4cbf3870f89", "19 ก.พ. 2563", 0],
      [0, 5, "5f16b3ef2dff4", "21 ก.ค. 2563", 0, "2563"],
      [0, 5, "5e4cbf224b651", "19 ก.พ. 2563", 0],
      [1, 4, "5e4cbee80c117", "19 ก.พ. 2563", 0],
      [0, 4, "5e4cbed050041", "19 ก.พ. 2563", 0],
      [1, 3, "5e4cbeafe0068", "19 ก.พ. 2563", 0],
      [0, 3, "5e4cbe8d4d457", "19 ก.พ. 2563", 0],
      [1, 2, "5e4cbe698113a", "19 ก.พ. 2563", 0],
      [0, 2, "5e4cbe4995465", "19 ก.พ. 2563", 0],
      [1, 0, "5e4cbe1c45199", "19 ก.พ. 2563", 0],
      [0, 0, "5e4cbdf89b059", "19 ก.พ. 2563", 1],
      [0, 13, "5f6176e1ba898", "16 ก.ย. 2563", 0],
      [0, 12, "5f3a345973743", "17 ส.ค. 2563", 0]
    ],
    "manual": []
  };

  /* ==========================================================================
     Build items
     ========================================================================== */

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
    var rows = ROWS[year] || [];
    return rows.map(function (r) {
      var isSpecial = r[0] === 1;
      var titleYear = r[5] || year;
      var title = "คำสั่งมหาวิทยาลัยพะเยา เรื่อง แต่งตั้งอาจารย์" + (isSpecial ? "พิเศษ" : "") +
        "บัณฑิตศึกษา มหาวิทยาลัยพะเยา ปีการศึกษา " + titleYear + (r[1] ? " ฉบับที่ " + r[1] : "");
      return {
        year: year,
        titleYear: titleYear,
        special: isSpecial,
        number: r[1],
        title: title,
        pdf: PDF_BASE + r[2] + ".pdf",
        label: r[3],
        date: toIsoDate(r[3]),
        views: r[4]
      };
    });
  }

  var COMMANDS = {};
  Object.keys(ROWS).forEach(function (year) {
    COMMANDS[year] = buildItems(year);
  });

  var ALL_ITEMS = [];
  Object.keys(COMMANDS).forEach(function (y) {
    ALL_ITEMS = ALL_ITEMS.concat(COMMANDS[y]);
  });

  /* ==========================================================================
     DOM references and icons
     ========================================================================== */

  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip[data-filter]"));
  var listEl = document.getElementById("command-list");
  var captionEl = document.getElementById("list-caption");
  var pageInfoEl = document.getElementById("page-info");
  var paginationEl = document.getElementById("pagination");
  var yearSelect = document.getElementById("year-select");
  var statCountLabel = document.getElementById("stat-count-label");
  var searchInput = document.getElementById("search-input");
  var sortBtn = document.getElementById("sort-btn");
  var sortLabel = document.getElementById("sort-label");
  var statCount = document.getElementById("stat-count");
  var statTotal = document.getElementById("stat-total");
  var statLatest = document.getElementById("stat-latest");

  /* ==========================================================================
     ภาษา (ไทย / English) — ข้อความของหน้านี้ + ตัวช่วยแปล
     ========================================================================== */

  var PT = {
    th: {
      "doc.title": "คำสั่งแต่งตั้งอาจารย์บัณฑิตศึกษา | GRAD UP",
      "crumb.home": "หน้าหลัก",
      "crumb.current": "คำสั่งแต่งตั้งอาจารย์บัณฑิตศึกษา",
      "hero.title": "คำสั่งแต่งตั้งอาจารย์บัณฑิตศึกษา",
      "stat.year": "ปีการศึกษาปัจจุบัน",
      "stat.cats": "หมวดคำสั่ง",
      "stat.catsVal": "2 หมวด",
      "stat.count": "คำสั่งปี {year}",
      "stat.total": "เอกสารทั้งหมด",
      "stat.updated": "ปรับปรุงล่าสุด",
      "unit.orders": "ฉบับ",
      "unit.views": "ครั้ง",
      "year.label": "เลือกปีการศึกษา:",
      "year.option": "{year}",
      "chips.label": "กรองตามประเภท",
      "chip.all": "ทั้งหมด",
      "stat.countAll": "คำสั่งทั้งหมด",
      "chip.board": "อาจารย์บัณฑิตศึกษา",
      "chip.special": "อาจารย์พิเศษบัณฑิตศึกษา",
      "search.label": "ค้นหาคำสั่ง",
      "search.placeholder": "ค้นหาจากชื่อคำสั่ง, เรื่อง, หรือคำสำคัญ...",
      "sort.newest": "เรียงตามล่าสุด",
      "sort.oldest": "เรียงตามเก่าสุด",
      "sort.captionNew": "เรียงจากล่าสุด",
      "sort.captionOld": "เรียงจากเก่าสุด",
      "caption": "แสดงรายการคำสั่งปีการศึกษา {year} • {sort}",
      "type.board": "อาจารย์บัณฑิตศึกษา",
      "type.special": "อาจารย์พิเศษบัณฑิตศึกษา",
      "badge.year": "ปีการศึกษา",
      "badge.no": "ฉบับที่",
      "btn.download": "ดาวน์โหลด",
      "btn.preview": "ดูตัวอย่าง",
      "btn.source": "เปิดเว็บไซต์ GRAD",
      "empty.year": "ยังไม่มีรายการของปีการศึกษา {year} ในหน้านี้",
      "empty.search": "ไม่พบรายการที่ตรงกับการค้นหา",
      "empty.source": "ดูรายการทั้งหมดได้ที่เว็บไซต์ต้นฉบับ",
      "pager.info": "แสดง {from} - {to} จากทั้งหมด {total} ฉบับ",
      "pager.label": "เปลี่ยนหน้า",
      "pager.first": "หน้าแรก",
      "pager.prev": "หน้าก่อนหน้า",
      "pager.next": "หน้าถัดไป",
      "pager.last": "หน้าสุดท้าย",
      "pager.page": "หน้า",
      "btn.newtab": "เปิดแท็บใหม่",
      "pane.label": "ตัวอย่างเอกสาร",
      "pane.prev": "รายการก่อนหน้า",
      "pane.next": "รายการถัดไป",
      "pane.close": "ปิดตัวอย่าง",
      "pane.list": "รายการคำสั่ง (กด ↑ ↓ เพื่อเลือก)",
      "pane.none": "ยังไม่ได้เลือกรายการ",
      "pane.loading": "กำลังโหลดตัวอย่าง…",
      "pane.missing": "ไม่สามารถแสดงตัวอย่างได้",
      "pane.missingHint": "กด “เปิดแท็บใหม่” หรือ “ดาวน์โหลด” เพื่อดูเอกสาร",
      "pane.frame": "ตัวอย่างเอกสาร"
    },
    en: {
      "doc.title": "Graduate Faculty Appointment Orders | GRAD UP",
      "crumb.home": "Home",
      "crumb.current": "Graduate Faculty Appointment Orders",
      "hero.title": "Graduate Faculty Appointment Orders",
      "stat.year": "Current Academic Year",
      "stat.cats": "Order categories",
      "stat.catsVal": "2 categories",
      "stat.count": "Orders {year}",
      "stat.total": "Total Documents",
      "stat.updated": "Last Updated",
      "unit.orders": "items",
      "unit.views": "views",
      "year.label": "Academic year:",
      "year.option": "{year}",
      "chips.label": "Filter by type",
      "chip.all": "All",
      "stat.countAll": "All orders",
      "chip.board": "Graduate Faculty",
      "chip.special": "Special Graduate Faculty",
      "search.label": "Search orders",
      "search.placeholder": "Search by title, subject or keyword...",
      "sort.newest": "Newest first",
      "sort.oldest": "Oldest first",
      "sort.captionNew": "newest first",
      "sort.captionOld": "oldest first",
      "caption": "Showing orders for academic year {year} • {sort}",
      "type.board": "Graduate Faculty",
      "type.special": "Special Graduate Faculty",
      "badge.year": "Academic Year",
      "badge.no": "No.",
      "btn.download": "Download",
      "btn.preview": "Preview",
      "btn.source": "Open GRAD website",
      "empty.year": "No orders for academic year {year} on this page yet",
      "empty.search": "No orders match your search",
      "empty.source": "See all items on the original website",
      "pager.info": "Showing {from}–{to} of {total} items",
      "pager.label": "Pagination",
      "pager.first": "First page",
      "pager.prev": "Previous page",
      "pager.next": "Next page",
      "pager.last": "Last page",
      "pager.page": "Page",
      "btn.newtab": "Open in new tab",
      "pane.label": "Document preview",
      "pane.prev": "Previous item",
      "pane.next": "Next item",
      "pane.close": "Close preview",
      "pane.list": "Order list (use ↑ ↓ to select)",
      "pane.none": "No item selected",
      "pane.missing": "Preview unavailable",
      "pane.missingHint": "Use “Open in new tab” or “Download” to view the document.",
      "pane.loading": "Loading preview…",
      "pane.frame": "Document preview"
    }
  };

  function lang() {
    return document.documentElement.getAttribute("data-lang") === "en" ? "en" : "th";
  }

  function t(key, vars) {
    var s = PT[lang()][key] || PT.th[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split("{" + k + "}").join(String(vars[k]));
      });
    }
    return s;
  }

  /* วันที่แบบอังกฤษจากค่า ISO (ค.ศ.) */
  function dateLabel(item) {
    if (lang() !== "en" || !item.date) return item.label;
    var d = new Date(item.date + "T00:00:00");
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  /* ชื่อคำสั่งฉบับภาษาอังกฤษ (ข้อมูลต้นทางเป็นภาษาไทย) */
  function itemTitle(item) {
    if (lang() !== "en") return item.title;
    return "Announcement of University of Phayao on Appointment of Graduate Faculty" +
      (item.special ? " (Special)" : "") + ", Academic Year " + item.titleYear +
      (item.number ? ", No. " + item.number : "");
  }

  var ICONS = {
    doc: ["M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z", "M14 2v5a1 1 0 0 0 1 1h5", "M10 9H8", "M16 13H8", "M16 17H8"],
    person: ["M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", "M8 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z"],
    calendar: ["M8 2v3", "M16 2v3", "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z", "M3 9h18"],
    eye: ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z"],
    download: ["M12 15V3", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "m7 10 5 5 5-5"],
    external: ["M15 3h6v6", "M10 14 21 3", "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"],
    chevronLeft: ["m15 18-6-6 6-6"],
    chevronRight: ["m9 18 6-6-6-6"],
    chevronsLeft: ["m11 17-5-5 5-5", "m18 17-5-5 5-5"],
    chevronsRight: ["m6 17 5-5-5-5", "m13 17 5-5-5-5"]
  };

  function svgIcon(paths, cls) {
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    if (cls) svg.setAttribute("class", cls);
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

  /* ==========================================================================
     State
     ========================================================================== */

  var state = {
    year: "2569",
    filter: "all",
    query: "",
    newestFirst: true,
    page: 1,
    items: [],
    sel: 0
  };

  function itemsForYear(year) {
    if (year === "all") return ALL_ITEMS;
    return COMMANDS[year] || [];
  }

  /* ทุกคำที่พิมพ์ต้องพบในรายการ (ค้นหาแบบ AND) ตัวเลขล้วนจับกับคำเป็นคำเต็ม เช่น 3 ไม่ไปตรงกับ 2563 */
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

  /* หมวดที่เลือกอยู่ (ทั้งหมด / อาจารย์บัณฑิตศึกษา / อาจารย์พิเศษ) — การค้นหาและรายการแนะนำค้นในหมวดนี้เท่านั้น */
  function inSelectedCategory(item) {
    if (state.filter === "0") return !item.special;
    if (state.filter === "1") return !!item.special;
    return true;
  }

  function filteredItems() {
    var tokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var list = itemsForYear(state.year).filter(function (item) {
      if (!inSelectedCategory(item)) return false;
      if (tokens.length && !matchesAllTokens(item, tokens)) return false;
      return true;
    });
    list.sort(function (a, b) {
      var cmp = a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
      return state.newestFirst ? -cmp : cmp;
    });
    return list;
  }

  /* ==========================================================================
     Rendering
     ========================================================================== */

  function downloadFilename(item) {
    var kind = item.special ? "พิเศษบัณฑิตศึกษา" : "บัณฑิตศึกษา";
    var no = item.number ? "-ฉบับที่-" + item.number : "";
    return "คำสั่งแต่งตั้ง" + kind + "-" + item.year + no + ".pdf";
  }

  function buildRow(item, index) {
    var row = el("article", "doc-row " + (item.special ? "doc-row--special" : "doc-row--board"));

    var icon = el("div", "doc-row__icon");
    icon.appendChild(svgIcon(item.special ? ICONS.person : ICONS.doc));

    var body = el("div", "doc-row__body");

    var badges = el("div", "doc-row__badges");
    badges.appendChild(el("span", "badge badge--type", item.special ? t("type.special") : t("type.board")));
    /* ไม่แสดงป้ายปีการศึกษา/ฉบับที่ — ข้อมูลนี้อยู่ในชื่อคำสั่งอยู่แล้ว */

    var title = el("h3", "doc-row__title", itemTitle(item));

    var meta = el("ul", "doc-row__meta");
    var dateLi = el("li");
    dateLi.appendChild(svgIcon(ICONS.calendar));
    var time = el("time", null, dateLabel(item));
    if (item.date) time.setAttribute("datetime", item.date);
    dateLi.appendChild(time);
    var viewLi = el("li");
    viewLi.appendChild(svgIcon(ICONS.eye));
    viewLi.appendChild(el("span", null, item.views.toLocaleString(lang() === "en" ? "en-US" : "th-TH") + " " + t("unit.views")));
    meta.appendChild(dateLi);
    meta.appendChild(viewLi);

    body.appendChild(badges);
    body.appendChild(title);
    body.appendChild(meta);

    /* Split View: ดาวน์โหลด/เปิดแท็บใหม่อยู่ที่แผงตัวอย่างทางขวา */
    row.classList.add("doc-row--pick");
    row.setAttribute("role", "option");
    row.id = "cmd-opt-" + index;
    row.setAttribute("data-index", String(index));
    row.setAttribute("aria-selected", String(index === state.sel));

    row.appendChild(icon);
    row.appendChild(body);
    return row;
  }

  /* ==========================================================================
     Split View: แผงตัวอย่างเอกสารทางขวา
     ========================================================================== */

  var paneEl = document.getElementById("split-pane");
  var scrimEl = document.getElementById("split-scrim");
  var paneTitle = document.getElementById("pane-ttl");
  var paneBody = document.getElementById("pane-body");
  var paneDl = document.getElementById("pane-dl");
  var paneExt = document.getElementById("pane-ext");
  var paneClose = document.getElementById("pane-close");
  var narrowMq = window.matchMedia("(max-width: 900px)");
  var pdfExists = {};
  var paneToken = 0;

  function paintPaneIcons() {
    [[paneClose, ["M18 6 6 18", "m6 6 12 12"]]].forEach(function (p) {
      p[0].textContent = "";
      p[0].appendChild(svgIcon(p[1]));
    });
  }

  function skeleton() {
    var s = el("div", "pane__skel");
    for (var i = 0; i < 6; i++) s.appendChild(el("i"));
    return s;
  }

  function paneState(msg, hint, withSkel) {
    var box = el("div", "pane__state");
    if (withSkel) box.appendChild(skeleton());
    box.appendChild(el(hint ? "b" : "span", null, msg));
    if (hint) box.appendChild(el("span", null, hint));
    paneBody.textContent = "";
    paneBody.appendChild(box);
  }

  function renderPane() {
    var item = state.items[state.sel];
    paintPaneIcons();
    if (!item) {
      paneTitle.textContent = t("pane.none");
      paneDl.removeAttribute("href");
      paneExt.removeAttribute("href");
      paneState(t("pane.none"), "", false);
      return;
    }
    paneTitle.textContent = itemTitle(item);
    paneDl.href = item.pdf;
    paneDl.setAttribute("download", downloadFilename(item));
    paneExt.href = item.pdf;
    var token = ++paneToken;
    paneState(t("pane.loading"), "", true);
    var known = pdfExists[item.pdf];
    var check = known !== undefined ? Promise.resolve(known)
      : fetch(item.pdf, { method: "HEAD" }).then(function (r) { return (pdfExists[item.pdf] = r.ok); })
        .catch(function () { return true; /* ตรวจไม่ได้ (เช่น เปิดจาก file://) ให้ลองแสดงเลย */ });
    check.then(function (ok) {
      if (token !== paneToken) return;
      if (!ok) { paneState(t("pane.missing"), t("pane.missingHint"), true); return; }
      var frame = el("iframe");
      frame.title = t("pane.frame") + " " + itemTitle(item);
      frame.src = item.pdf + "#toolbar=0&navpanes=0&view=FitH";
      paneBody.textContent = "";
      paneBody.appendChild(frame);
    });
  }

  function openSheet() {
    paneEl.classList.add("is-open");
    scrimEl.classList.add("on");
    document.body.style.overflow = "hidden";
    paneClose.focus();
  }

  function closeSheet() {
    paneEl.classList.remove("is-open");
    scrimEl.classList.remove("on");
    document.body.style.overflow = "";
    listEl.focus({ preventScroll: true });
  }

  function selectItem(i, scroll, open) {
    if (!state.items.length) return;
    state.sel = Math.max(0, Math.min(i, state.items.length - 1));
    Array.prototype.forEach.call(listEl.querySelectorAll(".doc-row--pick"), function (r, k) {
      r.setAttribute("aria-selected", String(k === state.sel));
    });
    listEl.setAttribute("aria-activedescendant", "cmd-opt-" + state.sel);
    if (scroll) {
      var cur = document.getElementById("cmd-opt-" + state.sel);
      if (cur) cur.scrollIntoView({ block: "nearest" });
    }
    renderPane();
    if (open && narrowMq.matches) openSheet();
  }

  listEl.addEventListener("click", function (e) {
    var r = e.target.closest(".doc-row--pick");
    if (!r) return;
    selectItem(parseInt(r.getAttribute("data-index"), 10), false, true);
    listEl.focus({ preventScroll: true });
  });
  listEl.addEventListener("keydown", function (e) {
    var k = e.key;
    if (k === "ArrowDown") { selectItem(state.sel + 1, true); e.preventDefault(); }
    else if (k === "ArrowUp") { selectItem(state.sel - 1, true); e.preventDefault(); }
    else if (k === "Home") { selectItem(0, true); e.preventDefault(); }
    else if (k === "End") { selectItem(state.items.length - 1, true); e.preventDefault(); }
    else if (k === "Enter" && narrowMq.matches) { openSheet(); }
  });
  paneClose.addEventListener("click", closeSheet);
  scrimEl.addEventListener("click", closeSheet);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && paneEl.classList.contains("is-open")) closeSheet();
  });

  function buildEmpty(message, withSource) {
    var box = el("div", "doc-empty");
    box.appendChild(el("h3", null, message));
    return box;
  }

  function pageSequence(pages, cur) {
    var all = [];
    var i;
    if (pages <= 7) {
      for (i = 1; i <= pages; i++) all.push(i);
      return all;
    }
    if (cur <= 3) return [1, 2, 3, "…", pages];
    if (cur >= pages - 2) return [1, "…", pages - 2, pages - 1, pages];
    return [1, "…", cur - 1, cur, cur + 1, "…", pages];
  }

  function renderPagination(total) {
    var pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    var cur = state.page;
    var from = (cur - 1) * PAGE_SIZE + 1;
    var to = Math.min(total, cur * PAGE_SIZE);
    pageInfoEl.textContent = t("pager.info", { from: from, to: to, total: total });
    paginationEl.textContent = "";

    function go(target) {
      state.page = target;
      renderList();
      listEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    function navButton(icon, label, target, disabled) {
      var b = el("button", "page-btn");
      b.type = "button";
      b.disabled = disabled;
      b.setAttribute("aria-label", label);
      b.appendChild(svgIcon(icon));
      b.addEventListener("click", function () { go(target); });
      return b;
    }

    function numButton(p) {
      var b = el("button", "page-btn" + (p === cur ? " is-active" : ""), String(p));
      b.type = "button";
      b.setAttribute("aria-label", t("pager.page") + " " + p);
      if (p === cur) b.setAttribute("aria-current", "page");
      b.addEventListener("click", function () { go(p); });
      return b;
    }

    paginationEl.appendChild(navButton(ICONS.chevronsLeft, t("pager.first"), 1, cur === 1));
    paginationEl.appendChild(navButton(ICONS.chevronLeft, t("pager.prev"), Math.max(1, cur - 1), cur === 1));
    pageSequence(pages, cur).forEach(function (p) {
      if (p === "…") paginationEl.appendChild(el("span", "page-ellipsis", "…"));
      else paginationEl.appendChild(numButton(p));
    });
    paginationEl.appendChild(navButton(ICONS.chevronRight, t("pager.next"), Math.min(pages, cur + 1), cur === pages));
    paginationEl.appendChild(navButton(ICONS.chevronsRight, t("pager.last"), pages, cur === pages));
  }

  function renderList() {
    var list = filteredItems();
    var pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (state.page > pages) state.page = pages;

    listEl.textContent = "";
    /* คงรายการที่เลือกไว้เมื่อสลับภาษา/เรียงใหม่ ถ้ายังอยู่ในผลลัพธ์ มิฉะนั้นเลือกรายการแรก */
    var keepPdf = state.items[state.sel] ? state.items[state.sel].pdf : null;
    state.items = list;
    var keepIdx = -1;
    list.forEach(function (it, i) { if (it.pdf === keepPdf) keepIdx = i; });
    state.sel = keepIdx > -1 ? keepIdx : 0;
    var yearItems = itemsForYear(state.year);
    var sortText = state.newestFirst ? t("sort.captionNew") : t("sort.captionOld");
    captionEl.textContent = t("caption", { year: state.year === "all" ? t("chip.all") : state.year, sort: sortText });

    if (!yearItems.length) {
      listEl.appendChild(buildEmpty(t("empty.year", { year: state.year === "all" ? t("chip.all") : state.year }), true));
      pageInfoEl.textContent = "";
      paginationEl.textContent = "";
      renderPane();
      return;
    }

    if (!list.length) {
      listEl.appendChild(buildEmpty(t("empty.search"), false));
      pageInfoEl.textContent = "";
      paginationEl.textContent = "";
      renderPane();
      return;
    }

    list.forEach(function (item, i) {
      listEl.appendChild(buildRow(item, i));
    });
    listEl.setAttribute("aria-activedescendant", "cmd-opt-" + state.sel);
    renderPane();
  }

  /* ชื่อปีในตัวเลือก: พ.ศ. 2569 (ภาษาไทย) / B.E. 2569 (English) */
  function renderYearOptions() {
    Array.prototype.forEach.call(yearSelect.options, function (o) {
      o.textContent = o.value === "all" ? t("chip.all") : t("year.option", { year: o.value });
    });
  }

  function renderCounts() {
    renderYearOptions();
    var yearItems = itemsForYear(state.year);
    var boardCount = yearItems.filter(function (i) { return !i.special; }).length;
    var specialCount = yearItems.filter(function (i) { return i.special; }).length;
    chips.forEach(function (chip) {
      var key = chip.getAttribute("data-filter");
      var count = key === "all" ? yearItems.length : key === "0" ? boardCount : specialCount;
      var span = chip.querySelector(".chip__count");
      if (span) span.textContent = "(" + count + ")";
    });
    statCountLabel.textContent = state.year === "all" ? t("stat.countAll") : t("stat.count", { year: state.year });
    statCount.textContent = yearItems.length + " " + t("unit.orders");
    statTotal.textContent = ALL_ITEMS.length + " " + t("unit.orders");
  }

  /* เลือกปีเดียว: แสดงเฉพาะปีที่เลือกทั้งรายการ จำนวน และป้ายปี */
  function setYear(year) {
    state.year = String(year);
    yearSelect.value = state.year;
    state.page = 1;
    renderCounts();
    renderList();
  }

  /* ==========================================================================
     Events
     ========================================================================== */

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      state.filter = chip.getAttribute("data-filter");
      state.page = 1;
      chips.forEach(function (c) {
        c.setAttribute("aria-pressed", String(c === chip));
      });
      renderList();
      if (document.activeElement === searchInput) renderSuggest();
      else suggestEl.hidden = true;
    });
  });

  var suggestEl = document.getElementById("search-suggest");

  /* แสดงรายการแนะนำขณะพิมพ์ เช่น พิมพ์ "คำสั่ง" จะเห็นทุกฉบับที่ตรงให้เลือก */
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
      var li = el("li", null);
      var btn = el("button", "search-suggest__btn");
      btn.type = "button";
      btn.appendChild(el("span", "search-suggest__title", item.title));
      var meta = (item.special ? t("type.special") : t("type.board")) +
        (item.number ? " · " + t("badge.no") + " " + item.number : "") + " · " + dateLabel(item);
      btn.appendChild(el("span", "search-suggest__meta", meta));
      btn.addEventListener("click", function () {
        searchInput.value = item.title;
        state.query = item.title;
        state.page = 1;
        suggestEl.hidden = true;
        renderList();
      });
      li.appendChild(btn);
      suggestEl.appendChild(li);
    });
    suggestEl.hidden = false;
  }

  searchInput.addEventListener("input", function () {
    state.query = searchInput.value;
    state.page = 1;
    renderList();
    renderSuggest();
  });

  /* คลิกรายการแนะนำโดยไม่ทำให้ช่องค้นหาเสียโฟกัส */
  suggestEl.addEventListener("mousedown", function (e) {
    e.preventDefault();
  });
  searchInput.addEventListener("blur", function () {
    suggestEl.hidden = true;
  });
  searchInput.addEventListener("focus", function () {
    if (searchInput.value.trim()) renderSuggest();
  });
  searchInput.addEventListener("keydown", function (e) {
    if (e.key === "Escape") suggestEl.hidden = true;
  });

  yearSelect.addEventListener("change", function () {
    setYear(yearSelect.value);
  });

  if (sortBtn) sortBtn.addEventListener("click", function () {
    state.newestFirst = !state.newestFirst;
    state.page = 1;
    sortLabel.textContent = state.newestFirst ? t("sort.newest") : t("sort.oldest");
    sortBtn.setAttribute("aria-pressed", String(state.newestFirst));
    renderList();
  });

  /* ค่าสรุปเริ่มต้น: วันที่อัปเดตล่าสุดจากทุกปี */
  var latest = ALL_ITEMS.reduce(function (acc, item) {
    return item.date > acc.date ? item : acc;
  }, { date: "", label: "-" });
  statLatest.textContent = dateLabel(latest);

  setYear(yearSelect.value || "all");

  /* ==========================================================================
     Dropdown menus (click to toggle on touch, hover on desktop)
     ========================================================================== */

  var dropdowns = document.querySelectorAll(".tabbar__dropdown");

  dropdowns.forEach(function (dropdown) {
    var trigger = dropdown.querySelector(":scope > .tabbar__link");
    var menu = dropdown.querySelector(":scope > .tabbar__dropdown-menu");

    if (!trigger || !menu) return;

    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      var isOpen = dropdown.classList.contains("open");

      /* ปิด dropdown อื่นทั้งหมด */
      dropdowns.forEach(function (other) {
        if (other !== dropdown) {
          other.classList.remove("open");
          other.querySelector(".tabbar__link").setAttribute("aria-expanded", "false");
        }
      });

      dropdown.classList.toggle("open", !isOpen);
      trigger.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  /* ปิด dropdown เมื่อคลิกที่อื่น */
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".tabbar__dropdown")) {
      dropdowns.forEach(function (dropdown) {
        dropdown.classList.remove("open");
        dropdown.querySelector(".tabbar__link").setAttribute("aria-expanded", "false");
      });
    }
  });

  /* ==========================================================================
     Font size controls
     ========================================================================== */

  /* เล่นอนิเมชันเข้าหน้าให้รายการเฉพาะตอนโหลดครั้งแรก ไม่ให้เล่นซ้ำทุกครั้งที่กรองหรือค้นหา */
  document.documentElement.classList.add("cmd-intro");
  setTimeout(function () {
    document.documentElement.classList.remove("cmd-intro");
  }, 1600);

  /* สลับภาษาไทย / English ของหน้านี้ (ปุ่มภาษาใช้ตัวควบคุมกลางจาก i18n.js) */
  function applyPageLang() {
    document.querySelectorAll("[data-pt]").forEach(function (node) {
      node.textContent = t(node.getAttribute("data-pt"));
    });
    document.querySelectorAll("[data-pt-aria]").forEach(function (node) {
      node.setAttribute("aria-label", t(node.getAttribute("data-pt-aria")));
    });
    document.querySelectorAll("[data-pt-placeholder]").forEach(function (node) {
      node.setAttribute("placeholder", t(node.getAttribute("data-pt-placeholder")));
    });
    document.title = t("doc.title");
    renderCounts();
    renderList();
    if (sortLabel) {
      sortLabel.textContent = state.newestFirst ? t("sort.newest") : t("sort.oldest");
    }
  }

  if (window.GUI18n) {
    document.addEventListener("gu:languagechange", applyPageLang);
    var langBtn = document.querySelector("[data-lang-toggle]");
    if (langBtn) {
      langBtn.addEventListener("click", function () {
        window.GUI18n.toggle();
      });
    }
    window.GUI18n.apply(window.GUI18n.stored());
  } else {
    applyPageLang();
  }

  /* ใช้ตัวควบคุมกลางจาก font-size.js (ปุ่มมี data-font, ไม่ใช่ data-font-size) */
  if (window.GUFontSize) {
    window.GUFontSize.init();
  }

  /* เปิดใช้ปุ่มค้นหาและเมนูมือถือของ header (ปกติเรียกจาก main.js ซึ่งหน้านี้ไม่ได้โหลด) */
  if (window.GUComponents) {
    window.GUComponents.init();
  }

  /* ==========================================================================
     Theme toggle (tabbar button)
     ========================================================================== */

  var themeToggle = document.querySelector("[data-theme-toggle]");
  if (themeToggle && window.GUTheme) {
    function updateIcons() {
      var isDark = window.GUTheme.get() === "dark";
      themeToggle.setAttribute("aria-label", isDark ? "เปลี่ยนธีมเป็นสว่าง" : "เปลี่ยนธีมเป็นมืด");
    }

    themeToggle.addEventListener("click", function () {
      window.GUTheme.toggle();
    });

    document.addEventListener("gu:themechange", updateIcons);
    updateIcons();
  }

})();
