/* ==========================================================================
   intro.js
   อนิเมชั่นก่อนเข้าสู่เว็บไซต์
   - เข้าเว็บครั้งแรกหรือรีเฟรชหน้า (mode "full"): วิดีโออินโทร 1.5 วินาที → ม่านวิดีโอเปิดเข้าหน้าแรก
       ใช้ภาพวิดีโอเองเป็นผืนม่าน (ตัดเป็นแถบรอยพับบน canvas) เปิดจากกลางไปข้างจอแล้วเลื่อนพ้นจอ
   - เปลี่ยนหน้าในแท็บเดิม (mode "none"): ไม่แสดงอนิเมชั่น
   - คลิก หรือกด Esc เพื่อข้ามได้
   - เคารพ prefers-reduced-motion (ข้ามทันที)
   - แจ้ง event "gu:introdone" ให้ส่วนอื่น (เช่น popup ประชาสัมพันธ์) เริ่มทำงานต่อ
   - จบแล้วหยุดวาดภาพและหยุดวิดีโอทันที ไม่กินทรัพยากรหน้าเว็บ
   ========================================================================== */

(function () {
  "use strict";

  var overlay = document.querySelector("[data-intro-screen]");
  var root = document.documentElement;
  var finished = false;
  var started = false;
  var openTimer = 0;
  var finishTimer = 0;
  var fallbackTimer = 0;
  var loadTimer = 0;
  var rafId = 0;
  var curtain = null; /* สถานะของม่านวิดีโอ (mode "full") */

  /* จอแนวตั้ง (มือถือ) ใช้วิดีโอแนวตั้งโดยเฉพาะ จอแนวนอนใช้วิดีโอแนวนอน */
  var PORTRAIT = window.innerWidth < window.innerHeight;
  /* ปกม่าน: ภาพนิ่ง (แนวนอน/แนวตั้ง) ใช้เป็นผืนม่านแทนวิดีโอ */
  var POSTER_SRC = PORTRAIT
    ? "assets/images/hero/intro-cover-mobile-v2.webp?v=20261206a"
    : "assets/images/hero/intro-cover-desktop-v2.webp?v=20261206a";

  var T_HOLD = 1500; /* วิดีโออินโทรเต็มจอ (มิลลิวินาที) */
  var T_OPEN = 3300; /* ม่านวิดีโอเปิดออก */
  var T_AWAY = 900; /* ม่านเลื่อนพ้นจอ */
  var GATHER = 0.15; /* ความกว้างที่ม่านกองข้างจอ (สัดส่วนของครึ่งจอ) */
  var LOAD_WAIT = 2500; /* รอหน้าเว็บโหลดก่อนเปิดม่านได้ไม่เกินเท่านี้ */

  /* วิดีโอปกหน้าแรกที่อยู่ใต้ม่าน: พักไว้ช่วงวิดีโออินโทรเต็มจอ (ยังมองไม่เห็น)
     แล้วเล่นต่อเมื่อม่านเริ่มเปิด เพื่อไม่ให้เครื่องถอดรหัสวิดีโอสองตัวพร้อมกันโดยเปล่าประโยชน์ */
  var heroVideo = null;
  var heroPaused = false;

  function pauseHero() {
    heroVideo = document.querySelector(".hero__video");
    if (heroVideo && !heroVideo.paused && heroVideo.hasAttribute("autoplay")) {
      try {
        heroVideo.pause();
        heroPaused = true;
      } catch (e) {}
    }
  }

  function resumeHero() {
    if (heroVideo && heroPaused) {
      heroPaused = false;
      /* ปกหน้าแรกใช้วิดีโอไฟล์เดียวกับม่าน: เล่นต่อจากเฟรมที่ม่านเล่นอยู่ ภาพจึงต่อเนื่อง */
      try {
        if (curtain && curtain.video && curtain.video.currentTime > 0 && heroVideo.duration) {
          heroVideo.currentTime = curtain.video.currentTime % heroVideo.duration;
        }
      } catch (e) {}
      try {
        var pr = heroVideo.play();
        if (pr && pr.catch) {
          pr.catch(function () {});
        }
      } catch (e) {}
    }
  }

  function stopCurtain() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (curtain) {
      curtain.running = false;
      try {
        if (curtain.video) {
          curtain.video.pause();
        }
      } catch (e) {}
    }
  }

  function finish() {
    if (finished || !overlay) {
      return;
    }
    finished = true;
    stopCurtain();
    resumeHero();

    overlay.classList.add("intro--done");
    root.removeAttribute("data-intro");

    window.setTimeout(function () {
      overlay.hidden = true;
      if (curtain) {
        curtain.canvas.width = 0;
        curtain.canvas.height = 0;
        if (curtain.video) {
          if (curtain.video.parentNode) {
            curtain.video.parentNode.removeChild(curtain.video);
          }
          curtain.video.removeAttribute("src");
          try {
            curtain.video.load();
          } catch (e) {}
        }
      }
    }, 460);

    document.dispatchEvent(new Event("gu:introdone"));
  }

  if (!overlay) {
    root.removeAttribute("data-intro");
    return;
  }

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    finish();
    return;
  }

  var mode = root.getAttribute("data-intro-mode") || "full";

  /* เปลี่ยนหน้าในแท็บเดิม: ไม่แสดงอนิเมชั่น */
  if (mode === "none") {
    finish();
    return;
  }

  overlay.classList.add("is-active");

  /* ------------------------------------------------------------------------
     ม่านวิดีโอ (mode "full")
     แต่ละข้างแบ่งภาพวิดีโอเป็นแถบแนวตั้ง แถบละส่วนของภาพ
     ตอนเปิด: แถบเลื่อนจากกลางจอไปข้างจอพร้อมบีบแคบลง ภาพจึงพับเป็นรอยผ้า
     ชายล่างพลิ้วเป็นคลื่นตามความเร็วของม่าน
     ------------------------------------------------------------------------ */

  function rand(seed) {
    var x = Math.sin(seed * 127.1) * 43758.5453;
    return x - Math.floor(x);
  }

  function easeInOut(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function buildCurtain(poster) {
    var canvas = document.createElement("canvas");
    canvas.className = "intro__curtain";
    canvas.setAttribute("aria-hidden", "true");
    overlay.appendChild(canvas);

    var video = null; /* ใช้ภาพนิ่งเป็นผืนม่าน ไม่มีวิดีโอต้นฉบับ */

    var c = {
      canvas: canvas,
      ctx: canvas.getContext("2d"),
      video: video,
      poster: poster,
      p: 0,
      off: 0,
      lastP: 0,
      lastOff: 0,
      energy: 0,
      lastT: window.performance.now(),
      tweens: [],
      running: true,
      W: 0,
      H: 0,
      N: 12,
      w: 0,
      pw: 0,
      grads: [],
      meta: []
    };

    c.resize = function () {
      var W = window.innerWidth;
      var H = window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      c.W = W;
      c.H = H;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      c.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.N = W < 700 ? 8 : 12;
      c.pw = W / 2 + 1;
      c.w = c.pw / c.N;
      c.meta = [];
      c.grads = [];
      for (var s = 0; s < 2; s++) {
        for (var k = 0; k < c.N; k++) {
          var a = 0.42 + rand(k + (s ? 40 : 1)) * 0.2; /* ความเข้มเงาร่องพับ */
          var b = 0.12 + rand(k * 3 + (s ? 90 : 7)) * 0.12; /* ความสว่างสันพับ */
          var g = c.ctx.createLinearGradient(0, 0, 1, 0);
          g.addColorStop(0, "rgba(8,0,20," + a.toFixed(2) + ")");
          g.addColorStop(0.34, "rgba(255,255,255," + b.toFixed(2) + ")");
          g.addColorStop(0.58, "rgba(255,255,255,0)");
          g.addColorStop(1, "rgba(8,0,20," + a.toFixed(2) + ")");
          c.grads.push(g);
          c.meta.push({ side: s, k: k });
        }
      }
    };

    c.source = function () {
      if (video && video.readyState >= 2 && video.videoWidth) {
        return { el: video, w: video.videoWidth, h: video.videoHeight };
      }
      if (c.poster && c.poster.complete && c.poster.naturalWidth) {
        return { el: c.poster, w: c.poster.naturalWidth, h: c.poster.naturalHeight };
      }
      return null;
    };

    c.draw = function (time) {
      var ctx = c.ctx;
      var W = c.W;
      var H = c.H;
      var src = c.source();
      ctx.clearRect(0, 0, W, H);
      if (!src) {
        return;
      }

      /* ภาพวิดีโอเต็มจอแบบ cover (จอแนวตั้งใช้วิดีโอแนวตั้ง จึงพอดีจอ ไม่ถูกครอปมาก) */
      var scale = Math.max(W / src.w, H / src.h);
      var cw = W / scale;
      var ch = H / scale;
      var cx = (src.w - cw) * 0.5;
      var cy = (src.h - ch) * 0.5;

      var p = c.p;
      var gather = 1 - p * (1 - GATHER);
      var shift = c.off * (GATHER * c.pw + 60);
      var fold = Math.min(1, p * 3);
      fold = fold * fold * (3 - 2 * fold); /* ร่องพับชัดขึ้นเมื่อผ้ากอง */
      var pad = 14 * Math.min(1, p * 4);
      var amp = c.energy;

      /* เงาทอดลงบนหน้าแรกตรงขอบม่านด้านใน */
      if (fold > 0.02) {
        var eL = c.N * c.w * gather - shift;
        var eR = W - c.N * c.w * gather + shift;
        var shadowA = (0.5 * fold).toFixed(3);
        var gl = ctx.createLinearGradient(eL, 0, eL + 56, 0);
        gl.addColorStop(0, "rgba(0,0,0," + shadowA + ")");
        gl.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gl;
        ctx.fillRect(eL, 0, 56, H);
        var gr = ctx.createLinearGradient(eR, 0, eR - 56, 0);
        gr.addColorStop(0, "rgba(0,0,0," + shadowA + ")");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gr;
        ctx.fillRect(eR - 56, 0, 56, H);
      }

      for (var i = 0; i < c.meta.length; i++) {
        var m = c.meta[i];
        var k = m.k;
        var phase = k * 0.9 + (m.side ? 1.7 : 0) - time * 5.2;
        var dy = Math.sin(phase) * 11 * amp;
        var sk = Math.tan((Math.sin(phase + 0.8) * 3.2 * amp * Math.PI) / 180);
        var x0 = m.side ? W - (k + 1) * c.w : k * c.w; /* ตำแหน่งตอนม่านปิด */
        var x = m.side ? W - (k + 1) * c.w * gather + shift : k * c.w * gather - shift;
        var dw = c.w * gather;
        var sx = cx + (x0 / W) * cw;
        var sw = (c.w / W) * cw;
        ctx.save();
        ctx.transform(1, sk, 0, 1, x, dy);
        var sWide = sw * (1 + 0.6 / Math.max(dw, 1));
        ctx.drawImage(src.el, sx, cy, sWide, ch, 0, -pad, dw + 0.6, H + pad);
        if (fold > 0) {
          ctx.scale(dw, 1);
          ctx.globalAlpha = Math.min(
            1,
            fold * (0.8 + 0.2 * p) + Math.abs(Math.sin(phase)) * 0.08 * amp
          );
          ctx.fillStyle = c.grads[i];
          ctx.fillRect(0, -pad, 1, H + pad);
        }
        ctx.restore();
      }
    };

    c.tween = function (name, to, dur, done) {
      c.tweens.push({
        name: name,
        from: name === "p" ? c.p : c.off,
        to: to,
        dur: dur,
        t0: window.performance.now(),
        done: done
      });
    };

    c.frame = function (now) {
      if (!c.running) {
        return;
      }
      var dt = Math.max(0.001, (now - c.lastT) / 1000);
      c.lastT = now;
      for (var i = c.tweens.length - 1; i >= 0; i--) {
        var t = c.tweens[i];
        var u = Math.min(1, Math.max(0, (now - t.t0) / t.dur));
        var v = t.from + (t.to - t.from) * easeInOut(u);
        if (t.name === "p") {
          c.p = v;
        } else {
          c.off = v;
        }
        if (u >= 1) {
          c.tweens.splice(i, 1);
          if (t.done) {
            t.done();
          }
        }
      }
      /* ม่านเคลื่อนเร็วเท่าไร ผ้ายิ่งพลิ้วเท่านั้น */
      var speed =
        Math.abs(c.p - c.lastP) / dt + (0.5 * Math.abs(c.off - c.lastOff)) / dt;
      c.lastP = c.p;
      c.lastOff = c.off;
      c.energy += (Math.min(1, speed * 1.25) - c.energy) * 0.12;
      c.draw(now / 1000);
      if (c.running) {
        rafId = window.requestAnimationFrame(c.frame);
      }
    };

    c.resize();
    return c;
  }

  function openCurtain() {
    if (finished || !curtain) {
      return;
    }
    resumeHero();
    curtain.tween("p", 1, T_OPEN);
    finishTimer = window.setTimeout(function () {
      if (finished || !curtain) {
        return;
      }
      curtain.tween("off", 1, T_AWAY, finish);
    }, T_OPEN - 250);
  }

  function startCurtain(poster) {
    if (started || finished) {
      return;
    }
    started = true;
    window.clearTimeout(fallbackTimer);

    curtain = buildCurtain(poster);
    overlay.classList.add("intro--curtain");
    pauseHero();

    if (curtain.video) {
      var playing = curtain.video.play();
      if (playing && playing.catch) {
        playing.catch(function () {});
      }
    }

    curtain.lastT = window.performance.now();
    rafId = window.requestAnimationFrame(curtain.frame);

    window.addEventListener("resize", function () {
      if (curtain && curtain.running) {
        curtain.resize();
      }
    });

    /* วิดีโอเต็มจอ 1.5 วินาที แล้วเปิดม่าน (รอหน้าเว็บโหลดเสร็จก่อน ไม่เกิน LOAD_WAIT) */
    openTimer = window.setTimeout(function () {
      var opened = false;
      function go() {
        if (opened) {
          return;
        }
        opened = true;
        window.clearTimeout(loadTimer);
        window.removeEventListener("load", go);
        openCurtain();
      }
      if (document.readyState === "complete") {
        go();
        return;
      }
      window.addEventListener("load", go);
      loadTimer = window.setTimeout(go, LOAD_WAIT);
    }, T_HOLD);
  }

  /* รอให้ภาพโปสเตอร์พร้อมก่อนแล้วค่อยเริ่ม (มีเพดานเวลากันค้าง) */
  if (mode === "full") {
    var poster = new Image();
    poster.onload = function () {
      startCurtain(poster);
    };
    poster.onerror = function () {
      startCurtain(poster);
    };
    poster.src = POSTER_SRC;
    fallbackTimer = window.setTimeout(function () {
      startCurtain(poster);
    }, 1600);
  }

  function skip() {
    window.clearTimeout(openTimer);
    window.clearTimeout(finishTimer);
    window.clearTimeout(fallbackTimer);
    window.clearTimeout(loadTimer);
    finish();
  }

  overlay.addEventListener("click", skip);
  window.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      skip();
    }
  });
})();
