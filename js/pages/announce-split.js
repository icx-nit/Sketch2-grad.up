/* ==========================================================================
   announce-split.js — Split View กลางสำหรับหน้าประกาศ (exam / form / guidebook / other / scholarship)
   รายการทางซ้าย + ตัวอย่างเอกสารทางขวา หน้าตาเดียวกับ pages/announcements/announce-command.html
   ไม่แก้ข้อมูลหรือ Logic เดิมของแต่ละหน้า: อ่านแถว .doc-row ที่หน้านั้นสร้างไว้
   แล้วย้ายปุ่มดาวน์โหลด/ดูตัวอย่างมาไว้ในแผงทางขวา
   ========================================================================== */
(function () {
  "use strict";

  var listEl = document.getElementById("command-list");
  var main = document.querySelector(".command-page");
  if (!listEl || !main || listEl.classList.contains("split__list")) return;

  var root = document.documentElement;
  var narrowMq = window.matchMedia("(max-width: 900px)");
  var SVG_NS = "http://www.w3.org/2000/svg";

  var TXT = {
    th: {
      download: "ดาวน์โหลด", newtab: "เปิดแท็บใหม่", close: "ปิดตัวอย่าง", panel: "ตัวอย่างเอกสาร",
      list: "รายการเอกสาร (กด ↑ ↓ เพื่อเลือก)", none: "ยังไม่ได้เลือกรายการ", loading: "กำลังโหลดตัวอย่าง…",
      missing: "ไม่สามารถแสดงตัวอย่างได้", hint: "กด “เปิดแท็บใหม่” หรือ “ดาวน์โหลด” เพื่อดูเอกสาร",
      nofile: "รายการนี้ยังไม่มีไฟล์เอกสาร", frame: "ตัวอย่างเอกสาร"
    },
    en: {
      download: "Download", newtab: "Open in new tab", close: "Close preview", panel: "Document preview",
      list: "Document list (use ↑ ↓ to choose)", none: "No item selected", loading: "Loading preview…",
      missing: "Preview unavailable", hint: "Use “Open in new tab” or “Download” to view the document.",
      nofile: "This item has no document file yet", frame: "Document preview"
    }
  };
  function t(k) { return TXT[root.getAttribute("data-lang") === "en" ? "en" : "th"][k]; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function icon(paths) {
    var s = document.createElementNS(SVG_NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "1.8");
    s.setAttribute("stroke-linecap", "round");
    s.setAttribute("stroke-linejoin", "round");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("focusable", "false");
    paths.forEach(function (d) {
      var p = document.createElementNS(SVG_NS, "path");
      p.setAttribute("d", d);
      s.appendChild(p);
    });
    return s;
  }
  var ICO = {
    download: ["M12 15V3", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "m7 10 5 5 5-5"],
    ext: ["M15 3h6v6", "M10 14 21 3", "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"],
    close: ["M18 6 6 18", "m6 6 12 12"]
  };

  /* ---------- โครงสร้าง Split ---------- */
  var split = el("div", "split");
  var pane = el("aside", "split__pane");
  pane.id = "split-pane";

  var bar = el("div", "pane__bar");
  var paneTitle = el("h2", "pane__ttl");
  var acts = el("div", "pane__acts");
  var paneDl = el("a", "cmd-btn cmd-btn--solid");
  paneDl.href = "#";
  var dlLabel = el("span");
  paneDl.appendChild(icon(ICO.download));
  paneDl.appendChild(dlLabel);
  var paneExt = el("a", "cmd-btn cmd-btn--ghost");
  paneExt.href = "#";
  paneExt.target = "_blank";
  paneExt.rel = "noopener noreferrer";
  var extLabel = el("span");
  paneExt.appendChild(icon(ICO.ext));
  paneExt.appendChild(extLabel);
  var paneClose = el("button", "pane__nav pane__close");
  paneClose.type = "button";
  paneClose.appendChild(icon(ICO.close));
  acts.appendChild(paneDl);
  acts.appendChild(paneExt);
  acts.appendChild(paneClose);
  bar.appendChild(paneTitle);
  bar.appendChild(acts);
  var paneBody = el("div", "pane__body");
  pane.appendChild(bar);
  pane.appendChild(paneBody);

  var scrim = el("div", "split-scrim");
  listEl.parentNode.insertBefore(split, listEl);
  split.appendChild(listEl);
  split.appendChild(pane);
  split.parentNode.insertBefore(scrim, split.nextSibling);

  main.classList.add("command-page--split");
  listEl.classList.add("split__list");
  listEl.setAttribute("role", "listbox");
  listEl.setAttribute("tabindex", "0");
  listEl.removeAttribute("aria-labelledby");
  listEl.removeAttribute("aria-live");

  function paintLabels() {
    dlLabel.textContent = t("download");
    extLabel.textContent = t("newtab");
    paneClose.setAttribute("aria-label", t("close"));
    pane.setAttribute("aria-label", t("panel"));
    listEl.setAttribute("aria-label", t("list"));
  }

  /* ---------- สถานะ ---------- */
  var rows = [];
  var sel = 0;
  var keepIdx = null;
  var token = 0;
  var exists = {};

  function titleOfRow(r) {
    var h = r.querySelector(".doc-row__title");
    return h ? h.textContent.trim() : "";
  }
  function linksOf(r) {
    var a = r._act || {};
    var dl = a.dl && a.dl.tagName === "A" && a.dl.getAttribute("href") ? a.dl : null;
    var pv = a.pv && a.pv.tagName === "A" && a.pv.getAttribute("href") ? a.pv : null;
    return { dl: dl, pv: pv };
  }

  function skeleton() {
    var s = el("div", "pane__skel");
    for (var i = 0; i < 9; i++) s.appendChild(el("i"));
    return s;
  }
  function paneState(msg, hint, skel) {
    var box = el("div", "pane__state");
    if (skel) box.appendChild(skeleton());
    box.appendChild(el(hint ? "b" : "span", null, msg));
    if (hint) box.appendChild(el("span", null, hint));
    paneBody.textContent = "";
    paneBody.appendChild(box);
  }

  function renderPane() {
    var r = rows[sel];
    if (!r) {
      paneTitle.textContent = t("none");
      paneDl.removeAttribute("href");
      paneExt.removeAttribute("href");
      paneState(t("none"), "", false);
      return;
    }
    var title = titleOfRow(r);
    var L = linksOf(r);
    paneTitle.textContent = title;
    if (L.dl) {
      paneDl.href = L.dl.getAttribute("href");
      var dn = L.dl.getAttribute("download");
      if (dn != null) paneDl.setAttribute("download", dn); else paneDl.removeAttribute("download");
    } else {
      paneDl.removeAttribute("href");
    }
    paneDl.classList.toggle("is-disabled", !L.dl);
    var url = L.pv ? L.pv.getAttribute("href") : (L.dl ? L.dl.getAttribute("href") : "");
    if (url) paneExt.href = url; else paneExt.removeAttribute("href");
    paneExt.classList.toggle("is-disabled", !url);

    var my = ++token;
    if (!url) { paneState(t("nofile"), t("hint"), false); return; }
    paneState(t("loading"), "", true);
    var known = exists[url];
    var check = known !== undefined ? Promise.resolve(known)
      : fetch(url, { method: "HEAD" }).then(function (res) { return (exists[url] = res.ok); })
        .catch(function () { return true; /* ตรวจไม่ได้ (เช่น file://) ให้ลองแสดงเลย */ });
    check.then(function (ok) {
      if (my !== token) return;
      if (!ok) { paneState(t("missing"), t("hint"), false); return; }
      var frame = el("iframe");
      frame.title = t("frame") + " " + title;
      frame.src = url + "#toolbar=0&navpanes=0&view=FitH";
      paneBody.textContent = "";
      paneBody.appendChild(frame);
    });
  }

  function openSheet() {
    pane.classList.add("is-open");
    scrim.classList.add("on");
    document.body.style.overflow = "hidden";
    paneClose.focus();
  }
  function closeSheet() {
    pane.classList.remove("is-open");
    scrim.classList.remove("on");
    document.body.style.overflow = "";
    listEl.focus({ preventScroll: true });
  }

  function select(i, scroll, open) {
    if (!rows.length) return;
    sel = Math.max(0, Math.min(i, rows.length - 1));
    rows.forEach(function (r, k) { r.setAttribute("aria-selected", String(k === sel)); });
    listEl.setAttribute("aria-activedescendant", rows[sel].id);
    if (scroll) rows[sel].scrollIntoView({ block: "nearest" });
    renderPane();
    if (open && narrowMq.matches) openSheet();
  }

  /* ---------- แปลงแถวของแต่ละหน้าเป็นแถวเลือกได้ ---------- */
  function enhance() {
    var prevKey = rows[sel] ? (linksOf(rows[sel]).pv || {}).href + "|" + titleOfRow(rows[sel]) : null;
    rows = Array.prototype.slice.call(listEl.querySelectorAll(".doc-row"));
    rows.forEach(function (r, i) {
      if (!r._act) {
        var act = r.querySelector(".doc-row__actions");
        if (act) {
          r._act = { dl: act.querySelector(".cmd-btn"), pv: act.querySelector(".doc-row__preview") };
          act.parentNode.removeChild(act); /* ยังอัปเดต href ได้ตามเดิมเมื่อสลับภาษาไฟล์ */
        } else {
          r._act = {};
        }
        r.classList.add("doc-row--pick");
      }
      r.id = "ann-opt-" + i;
      r.setAttribute("role", "option");
      r.setAttribute("data-index", String(i));
      r.setAttribute("aria-selected", "false");
    });
    if (!rows.length) { sel = 0; renderPane(); return; }
    var idx = -1;
    if (keepIdx != null && keepIdx < rows.length) idx = keepIdx;
    if (idx < 0 && prevKey) {
      rows.forEach(function (r, i) {
        if (idx < 0 && (linksOf(r).pv || {}).href + "|" + titleOfRow(r) === prevKey) idx = i;
      });
    }
    keepIdx = null;
    select(idx < 0 ? 0 : idx, false, false);
  }

  var pending = false;
  new MutationObserver(function () {
    if (pending) return;
    pending = true;
    Promise.resolve().then(function () { pending = false; enhance(); });
  }).observe(listEl, { childList: true });

  listEl.addEventListener("click", function (e) {
    var r = e.target.closest ? e.target.closest(".doc-row--pick") : null;
    if (!r) return;
    var i = parseInt(r.getAttribute("data-index"), 10);
    var inBtn = !!e.target.closest("button");
    if (inBtn) keepIdx = i; /* ปุ่มสลับภาษาไฟล์: คงรายการเดิมไว้ แล้วโหลดตัวอย่างตามภาษาที่เลือก */
    /* รอให้ปุ่มของหน้านั้นอัปเดตลิงก์หรือสร้างแถวใหม่เสร็จก่อน */
    setTimeout(function () {
      keepIdx = null;
      select(i, false, !inBtn);
    }, 0);
    listEl.focus({ preventScroll: true });
  });
  listEl.addEventListener("keydown", function (e) {
    if (e.target !== listEl) return;
    var k = e.key;
    if (k === "ArrowDown") { select(sel + 1, true); e.preventDefault(); }
    else if (k === "ArrowUp") { select(sel - 1, true); e.preventDefault(); }
    else if (k === "Home") { select(0, true); e.preventDefault(); }
    else if (k === "End") { select(rows.length - 1, true); e.preventDefault(); }
    else if (k === "Enter" && narrowMq.matches) { openSheet(); }
  });
  paneClose.addEventListener("click", closeSheet);
  scrim.addEventListener("click", closeSheet);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && pane.classList.contains("is-open")) closeSheet();
  });

  new MutationObserver(function () { paintLabels(); renderPane(); })
    .observe(root, { attributes: true, attributeFilter: ["data-lang"] });

  paintLabels();
  enhance();
})();
