/* sdg-gift.js: กล่องของขวัญ SDG — เลื่อนใกล้ส่วนท้าย → ฝาเปิด การ์ดกระโดดออกทีละใบ ค้าง 2 วิ แล้วกระโดดกลับพร้อมกัน วนซ้ำ */
(function () {
  "use strict";
  var root = document.getElementById("sdg-gift");
  if (!root) return;
  var cards = [].slice.call(root.querySelectorAll(".sdgs__c"));
  var opening = root.querySelector(".gb__in");
  var STAGGER = 260, OUT = 900, HOLD = 2000, BACK = 700, REST = 1300, LID = 700;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var token = 0, anims = [], timers = [];

  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); }
  function clearAll() { timers.forEach(clearTimeout); timers = []; anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); anims = []; }
  function vec(li) {
    var o = opening.getBoundingClientRect(), c = li.getBoundingClientRect();
    return { dx: o.left + o.width * 0.55 - (c.left + c.width / 2), dy: o.top + o.height * 0.53 - (c.top + c.height / 2) };
  }
  function t(x, y, s, r) { return "translate(" + x + "px," + y + "px) scale(" + s + ") rotate(" + r + "deg)"; }
  function jumpOut(card, i) {
    var v = vec(card.parentNode);
    return card.animate([
      { transform: t(v.dx, v.dy, 0.25, -20), opacity: 0, offset: 0 },
      { opacity: 1, offset: 0.12 },
      { transform: t(v.dx * 0.3, v.dy * 0.3 - 60, 1.12, 8), opacity: 1, offset: 0.55 },
      { transform: t(0, 10, 0.96, 0), opacity: 1, offset: 0.8 },
      { transform: t(0, 0, 1, 0), opacity: 1, offset: 1 }
    ], { duration: OUT, delay: i * STAGGER, easing: "cubic-bezier(.3,.6,.4,1)", fill: "both" });
  }
  function jumpBack(card) {
    var v = vec(card.parentNode);
    return card.animate([
      { transform: t(0, 0, 1, 0), opacity: 1, offset: 0 },
      { transform: t(v.dx * 0.15, v.dy * 0.15 - 28, 1.05, -6), opacity: 1, offset: 0.35 },
      { transform: t(v.dx, v.dy, 0.25, 20), opacity: 0, offset: 1 }
    ], { duration: BACK, easing: "cubic-bezier(.5,0,.7,.4)", fill: "both" });
  }
  function cycle(my) {
    if (my !== token) return;
    root.classList.add("is-open");
    later(function () {
      if (my !== token) return;
      anims = cards.map(jumpOut);
      var total = (cards.length - 1) * STAGGER + OUT;
      later(function () {
        if (my !== token) return;
        anims.forEach(function (a) { a.cancel(); });
        anims = cards.map(function (c) { return c.animate([{ transform: "none", opacity: 1 }], { duration: 1, fill: "both" }); });
        later(function () {
          if (my !== token) return;
          anims.forEach(function (a) { a.cancel(); });
          anims = cards.map(jumpBack);
          later(function () {
            if (my !== token) return;
            root.classList.remove("is-open");
            later(function () {
              anims.forEach(function (a) { a.cancel(); }); anims = [];
              later(function () { cycle(my); }, REST);
            }, LID);
          }, BACK - 100);
        }, HOLD);
      }, total);
    }, 450);
  }
  function start() { stop(); var my = ++token; if (reduce) { root.classList.add("is-open", "is-static"); return; } cycle(my); }
  function stop() { token++; clearAll(); root.classList.remove("is-open"); }
  var running = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio >= 0.25 && !running) { running = true; start(); }
        else if (!e.isIntersecting && running) { running = false; stop(); }
      });
    }, { threshold: [0, 0.25] }).observe(root);
  } else { start(); }
  document.addEventListener("visibilitychange", function () { if (document.hidden && running) { running = false; stop(); } });
})();
