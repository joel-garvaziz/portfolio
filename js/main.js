/* ==========================================================================
   JOEL GARVAZIZ — PERSONAL WEBSITE
   Vanilla JavaScript. No dependencies.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------------------------------------------------------------
     Small helpers
     --------------------------------------------------------------------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  var toastEl = $("#toast");
  var toastTimer;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2600);
  }

  /* ---------------------------------------------------------------------
     Theme: light / dark switch
     The <head> script already applied the saved theme before paint; this
     keeps the button, meta colour and storage in sync.
     --------------------------------------------------------------------- */
  var root = document.documentElement;
  var themeBtn = $("#themeToggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var flipBtn = $("#photoFlip");

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function syncThemeUI(theme) {
    var light = theme === "light";
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", light ? "true" : "false");
      themeBtn.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
      themeBtn.setAttribute("title", light ? "Switch to dark theme" : "Switch to light theme");
    }
    if (themeMeta) themeMeta.setAttribute("content", light ? "#fdf4ea" : "#0b0614");
  }

  // Dark shows the photo card; light shows the original photo.
  function syncFlipWithTheme(theme) {
    if (!flipBtn) return;
    var flipped = theme === "dark";
    flipBtn.classList.toggle("is-flipped", flipped);
    var card = flipBtn.closest(".idcard__media");
    if (card) card.classList.toggle("is-flipped", flipped);
    flipBtn.setAttribute("aria-pressed", flipped ? "true" : "false");
    flipBtn.setAttribute("aria-label", flipped ? "Switch to light theme and show original photo" : "Switch to dark theme and show photo card");
    flipBtn.setAttribute("title", flipped ? "Light theme · original photo" : "Dark theme · photo card");
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    syncThemeUI(theme);
    syncFlipWithTheme(theme);
    if (persist) {
      try { localStorage.setItem("jg-theme", theme); } catch (e) { /* private mode */ }
    }
  }

  syncThemeUI(currentTheme());
  syncFlipWithTheme(currentTheme());

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "light" ? "dark" : "light";
      applyTheme(next, true);
      toast(next === "light" ? "Lights on // daytime Vice" : "Lights off // after hours");
    });
  }

  // Clicking the photo flips it and switches to the theme that matches it.
  if (flipBtn) {
    flipBtn.addEventListener("click", function () {
      var next = currentTheme() === "light" ? "dark" : "light";
      applyTheme(next, true);
      toast(next === "light" ? "Lights on // daytime Vice" : "Lights off // after hours");
    });
  }

  // Enable theme transitions only after the first paint.
  requestAnimationFrame(function () {
    root.classList.add("theme-ready");
  });

  /* ---------------------------------------------------------------------
     1. Boot sequence
     --------------------------------------------------------------------- */
  var boot = $("#boot");
  var bootFill = boot ? boot.querySelector(".boot__bar i") : null;
  var bootPct = $("#bootPct");
  var bootStatus = $("#bootStatus");
  var bootSkip = $("#bootSkip");
  var booted = false;

  function finishBoot() {
    if (booted) return;
    booted = true;
    try { sessionStorage.setItem("jg-boot", "1"); } catch (e) { /* private mode */ }
    if (boot) {
      boot.classList.add("is-done");
      setTimeout(function () { boot.remove(); }, 900);
    }
    document.body.classList.remove("is-locked");
    document.body.classList.add("is-ready");
  }

  function setProgress(value) {
    if (bootFill) bootFill.style.width = value + "%";
    if (bootPct) bootPct.textContent = value + "%";
    if (boot.querySelector) {
      var bar = boot.querySelector(".boot__bar");
      if (bar) bar.setAttribute("aria-valuenow", String(value));
    }
    if (bootStatus) {
      if (value < 30) bootStatus.textContent = "LOADING ASSETS";
      else if (value < 58) bootStatus.textContent = "CALIBRATING NEON";
      else if (value < 86) bootStatus.textContent = "SYNCING SATELLITE";
      else bootStatus.textContent = "READY TO PLAY";
    }
  }

  if (boot) {
    var seen = false;
    try { seen = sessionStorage.getItem("jg-boot") === "1"; } catch (e) { seen = false; }

    if (reduceMotion || seen) {
      setProgress(100);
      finishBoot();
    } else {
      document.body.classList.add("is-locked");
      var start = null;
      var duration = 1350;
      var started = false;

      var tick = function (now) {
        if (booted) return;
        if (start === null) start = now;
        var p = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - p, 2.4);
        setProgress(Math.round(eased * 100));
        if (p < 1) {
          requestAnimationFrame(tick);
        } else {
          setTimeout(finishBoot, 340);
        }
      };

      var begin = function () {
        if (started || booted) return;
        started = true;
        requestAnimationFrame(tick);
      };

      // Start once webfonts are ready so the intro plays at full quality,
      // with a hard cap so a slow font request never stalls the page.
      var fontFallback = setTimeout(begin, 900);
      if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
        document.fonts.ready.then(function () {
          clearTimeout(fontFallback);
          begin();
        });
      } else {
        begin();
      }

      bootSkip.addEventListener("click", finishBoot);
      document.addEventListener("keydown", finishBoot, { once: true });
    }
  } else {
    document.body.classList.add("is-ready");
  }

  /* ---------------------------------------------------------------------
     2. Navigation: sticky state, scroll progress, active section
     --------------------------------------------------------------------- */
  var nav = $("#nav");
  var progressBar = $("#progressBar");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;

    if (nav) nav.classList.toggle("is-stuck", y > 24);

    if (progressBar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? (y / max) * 100 : 0;
      progressBar.style.width = Math.min(100, Math.max(0, pct)) + "%";
    }

    if (heroBg && !reduceMotion) {
      var offset = Math.min(y * 0.22, 220);
      heroBg.style.transform = "translate3d(0," + offset + "px,0)";
    }

    ticking = false;
  }

  var heroBg = $("#heroBg");

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  onScroll();

  // Active nav link
  var sectionIds = ["home", "character", "loadout", "missions", "journey", "credentials", "contact"];
  var navAnchors = $$(".nav__links a");

  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navAnchors.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });

    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---------------------------------------------------------------------
     3. Mobile menu
     --------------------------------------------------------------------- */
  var menu = $("#mobileMenu");
  var navToggle = $("#navToggle");
  var menuClose = $("#menuClose");

  function openMenu() {
    if (!menu) return;
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    document.body.classList.add("menu-open");
    if (navToggle) navToggle.setAttribute("aria-expanded", "true");
    var first = menu.querySelector("a");
    if (first) setTimeout(function () { first.focus(); }, 120);
  }

  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    document.body.classList.remove("menu-open");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.focus();
    }
  }

  if (navToggle) navToggle.addEventListener("click", openMenu);
  if (menuClose) menuClose.addEventListener("click", closeMenu);
  if (menu) {
    $$("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
  }

  // Keep keyboard focus inside the open menu
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || !menu || !menu.classList.contains("is-open")) return;
    var focusables = $$("a, button", menu).filter(function (el) { return el.offsetParent !== null; });
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu && menu.classList.contains("is-open")) closeMenu();
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 1080 && menu && menu.classList.contains("is-open")) closeMenu();
  });

  /* ---------------------------------------------------------------------
     4. Scroll reveals + stat bars
     --------------------------------------------------------------------- */
  var revealEls = $$(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    $$(".stats").forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealer = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        var stats = entry.target.querySelector(".stats");
        if (stats) stats.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    revealEls.forEach(function (el) { revealer.observe(el); });
  }

  /* ---------------------------------------------------------------------
     5. Dossier tilt (desktop only)
     --------------------------------------------------------------------- */
  var idcard = $("#idcard");
  if (idcard && finePointer && !reduceMotion) {
    var maxTilt = 7;
    idcard.addEventListener("pointermove", function (e) {
      var rect = idcard.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width - 0.5;
      var py = (e.clientY - rect.top) / rect.height - 0.5;
      idcard.style.transform =
        "perspective(900px) rotateX(" + (-py * maxTilt) + "deg) rotateY(" + (px * maxTilt) + "deg)";
    });
    idcard.addEventListener("pointerleave", function () {
      idcard.style.transform = "perspective(900px) rotateX(0) rotateY(0)";
    });
  }

  /* ---------------------------------------------------------------------
     6. Custom cursor (desktop only, native cursor stays visible)
     --------------------------------------------------------------------- */
  var cursor = $("#cursor");
  var cursorDot = $("#cursorDot");

  if (cursor && cursorDot && finePointer && !reduceMotion) {
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = -200, ry = -200;

    document.addEventListener("mousemove", function (e) {
      if (!document.body.classList.contains("has-cursor")) {
        document.body.classList.add("has-cursor");
        rx = e.clientX;
        ry = e.clientY;
      }
      mx = e.clientX;
      my = e.clientY;
      cursorDot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
    }, { passive: true });

    var loop = function () {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      cursor.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    var hoverables = "a, button, .mission, .loadout__card, .idcard";
    document.addEventListener("mouseover", function (e) {
      if (e.target.closest && e.target.closest(hoverables)) cursor.classList.add("is-hover");
    });
    document.addEventListener("mouseout", function (e) {
      if (e.target.closest && e.target.closest(hoverables)) cursor.classList.remove("is-hover");
    });
  }

  /* ---------------------------------------------------------------------
     7. IST clock
     --------------------------------------------------------------------- */
  var clockEl = $("#clock");
  if (clockEl) {
    var fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
    var updateClock = function () {
      clockEl.textContent = "IST " + fmt.format(new Date());
    };
    updateClock();
    setInterval(updateClock, 30000);
  }

  /* ---------------------------------------------------------------------
     8. Copy email
     --------------------------------------------------------------------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  var copyBtn = $("#copyMail");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var mail = copyBtn.getAttribute("data-mail") || "";
      copyText(mail).then(function (ok) {
        toast(ok ? "Email copied to clipboard" : "Copy failed — email: " + mail);
      });
    });
  }

  /* ---------------------------------------------------------------------
     9. Ambient audio (WebAudio synth, off by default)
     --------------------------------------------------------------------- */
  var soundBtn = $("#soundBtn");
  var audioCtx = null;
  var master = null;
  var audioPlaying = false;

  function buildAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audioCtx = new AC();

    master = audioCtx.createGain();
    master.gain.value = 0;
    master.connect(audioCtx.destination);

    var filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 780;
    filter.Q.value = 0.7;
    filter.connect(master);

    // A minor 9 pad: A2, E3, A3, C4, B4
    var voices = [110, 164.81, 220, 261.63, 493.88];
    voices.forEach(function (freq, i) {
      var osc = audioCtx.createOscillator();
      osc.type = i % 2 === 0 ? "sawtooth" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = (i - 2) * 5;

      var gain = audioCtx.createGain();
      gain.gain.value = 0.14 / (i + 1.4);

      var lfo = audioCtx.createOscillator();
      lfo.frequency.value = 0.05 + i * 0.017;
      var lfoGain = audioCtx.createGain();
      lfoGain.gain.value = 0.045;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);

      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      lfo.start();
    });

    return true;
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", function () {
      if (!audioCtx && !buildAudio()) {
        toast("Audio not supported in this browser");
        return;
      }

      if (audioCtx.state === "suspended") audioCtx.resume();

      audioPlaying = !audioPlaying;
      var now = audioCtx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(audioPlaying ? 0.09 : 0, now + 1.2);

      soundBtn.classList.toggle("is-playing", audioPlaying);
      soundBtn.setAttribute("aria-pressed", audioPlaying ? "true" : "false");
      soundBtn.setAttribute("aria-label", audioPlaying ? "Mute ambient sound" : "Play ambient sound");
      toast(audioPlaying ? "Ambient audio on" : "Ambient audio off");
    });
  }

  /* ---------------------------------------------------------------------
     10. Unassigned links
     --------------------------------------------------------------------- */
  document.addEventListener("click", function (e) {
    var link = e.target.closest ? e.target.closest('a[href="#"]') : null;
    if (!link) return;
    e.preventDefault();
    toast("Link coming soon");
  });

  /* ---------------------------------------------------------------------
     11. Easter egg: type VICE
     --------------------------------------------------------------------- */
  var buffer = "";
  var viceOn = false;

  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.target.isContentEditable) return;
    if (e.key.length !== 1) return;

    buffer = (buffer + e.key.toLowerCase()).slice(-8);
    if (buffer.indexOf("vice") !== -1) {
      buffer = "";
      viceOn = !viceOn;
      document.body.classList.toggle("vice", viceOn);
      toast(viceOn ? "Vice mode // palette swapped" : "Vice mode off");
    }
  });

})();
