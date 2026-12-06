/* ==========================================================================
   hanging-signs.js
   ตกแต่งเฉพาะรูปลักษณ์: ทำให้กล่อง 4 กล่องในส่วน "หน่วยงานอื่นๆ" ดูเป็นป้ายแขวน
   (เชือก ห่วง พวงดอกฟ้ามุ่ย) — ไม่แตะข้อมูล ลิงก์ หรือ logic เดิมของกล่อง
   การแกว่งทำด้วย CSS ใน css/components/header.css (ปิดเองเมื่อผู้ใช้เปิด prefers-reduced-motion)
   ========================================================================== */

(function () {
  "use strict";

  var section = document.querySelector("[data-news-links-section]");
  if (!section) {
    return;
  }

  var SVG_NS = "http://www.w3.org/2000/svg";

  /* กล่องที่ต้องทำเป็นป้าย: sel = ตัวเลือก, rope = ความสูงเชือก (px), child = ห้อยต่อจากป้ายด้านบน */
  var SIGNS = [
    { sel: ".news-links", rope: 58, amp: 1.0, dur: 8.4, delay: -3 },
    { sel: ".news-announce", rope: 58, amp: 1.4, dur: 7.2, delay: -1 },
    { sel: ".news-systems", rope: 58, amp: 1.5, dur: 9.2, delay: -5 },
    { sel: ".news-contact", rope: 34, amp: 0.9, dur: 6.4, delay: -2, child: true }
  ];

  /* สัญลักษณ์ดอกฟ้ามุ่ย (ตัวเดียวใช้ซ้ำทุกดอก) */
  var defs = document.createElementNS(SVG_NS, "svg");
  defs.setAttribute("width", "0");
  defs.setAttribute("height", "0");
  defs.setAttribute("aria-hidden", "true");
  defs.setAttribute("focusable", "false");
  defs.style.cssText = "position:absolute;width:0;height:0";
  defs.innerHTML =
    "<defs>" +
    '<linearGradient id="hsSep" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8E69DA"/><stop offset="1" stop-color="#D9CBFA"/></linearGradient>' +
    '<linearGradient id="hsCor" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3B0A6B"/><stop offset="1" stop-color="#7A3FB5"/></linearGradient>' +
    '<symbol id="hs-fm" viewBox="-50 -50 100 100">' +
    '<g fill="url(#hsSep)" stroke="rgba(59,10,107,.18)" stroke-width=".6">' +
    '<path id="hsSepP" d="M0 -2C-16 -10 -17 -33 0 -48C17 -33 16 -10 0 -2Z"/>' +
    '<use href="#hsSepP" transform="rotate(72)"/><use href="#hsSepP" transform="rotate(144)"/>' +
    '<use href="#hsSepP" transform="rotate(216)"/><use href="#hsSepP" transform="rotate(288)"/></g>' +
    '<g stroke="rgba(255,255,255,.6)" stroke-width=".9" fill="none" stroke-linecap="round">' +
    '<path id="hsVein" d="M0 -8V-36"/>' +
    '<use href="#hsVein" transform="rotate(72)"/><use href="#hsVein" transform="rotate(144)"/>' +
    '<use href="#hsVein" transform="rotate(216)"/><use href="#hsVein" transform="rotate(288)"/></g>' +
    '<g fill="url(#hsCor)"><ellipse id="hsCorP" cx="0" cy="-9" rx="6.8" ry="10.5"/>' +
    '<use href="#hsCorP" transform="rotate(72)"/><use href="#hsCorP" transform="rotate(144)"/>' +
    '<use href="#hsCorP" transform="rotate(216)"/><use href="#hsCorP" transform="rotate(288)"/></g>' +
    '<circle r="3.4" fill="#FFF3C4"/></symbol></defs>';
  document.body.insertBefore(defs, document.body.firstChild);

  function bloom(garland, left, top, size, rot) {
    var n = document.createElementNS(SVG_NS, "svg");
    n.setAttribute("class", "hs-bloom");
    n.setAttribute("aria-hidden", "true");
    n.style.cssText =
      "left:" + left + ";top:" + top + "px;width:" + size + "px;height:" + size +
      "px;transform:translate(-50%,-50%) rotate(" + rot + "deg)";
    n.innerHTML = '<use href="#hs-fm"/>';
    garland.appendChild(n);
  }

  function build(cfg, box) {
    var H = cfg.rope;
    var deco = document.createElement("span");
    deco.className = "hs-deco" + (cfg.child ? " hs-deco--child" : "");
    deco.setAttribute("aria-hidden", "true");
    deco.style.height = H + "px";
    deco.style.top = -H + "px";

    var rope = document.createElementNS(SVG_NS, "svg");
    rope.setAttribute("class", "hs-cords");
    rope.setAttribute("viewBox", "0 0 100 " + H);
    rope.setAttribute("preserveAspectRatio", "none");
    rope.setAttribute("focusable", "false");
    var lines = cfg.child
      ? [[8, 0, 8, H], [92, 0, 92, H]]
      : [[50, 0, 8, H], [50, 0, 92, H]];
    var html = "";
    lines.forEach(function (l) {
      var a = 'x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[3] + '"';
      html += '<line class="hs-rope" ' + a + "/><line class=\"hs-twist\" " + a + "/>";
    });
    rope.innerHTML = html;
    deco.appendChild(rope);

    if (!cfg.child) {
      var ring = document.createElement("i");
      ring.className = "hs-ring";
      deco.appendChild(ring);
    }

    var garland = document.createElement("span");
    garland.className = "hs-garland";
    var sizes = [22, 27, 23, 28, 25, 30];
    if (cfg.child) {
      [8, 92].forEach(function (x, i) {
        bloom(garland, x + "%", H * 0.5, 24, i * 24);
      });
    } else {
      [-1, 1].forEach(function (side, si) {
        [0.2, 0.38, 0.56, 0.74, 0.92].forEach(function (t, i) {
          bloom(garland, 50 + side * 42 * t + "%", H * t, sizes[i], (i * 31 + si * 17) % 72);
        });
      });
      bloom(garland, "calc(50% - 19px)", 3, 26, 10);
      bloom(garland, "calc(50% + 19px)", 3, 26, 40);
      bloom(garland, "50%", 14, 36, 0);
    }
    deco.appendChild(garland);

    ["l", "r"].forEach(function (side) {
      var e = document.createElement("i");
      e.className = "hs-eyelet hs-eyelet--" + side;
      deco.appendChild(e);
    });

    box.classList.add("hs-sign");
    box.style.setProperty("--hs-amp", cfg.amp + "deg");
    box.style.setProperty("--hs-dur", cfg.dur + "s");
    box.style.setProperty("--hs-delay", cfg.delay + "s");
    box.style.setProperty("--hs-rope", H + "px");
    box.insertBefore(deco, box.firstChild);
  }

  SIGNS.forEach(function (cfg) {
    var box = section.querySelector(cfg.sel);
    if (box) {
      build(cfg, box);
    }
  });

  section.classList.add("has-hanging-signs");
})();
