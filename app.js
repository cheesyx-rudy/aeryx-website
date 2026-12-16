(() => {
  "use strict";

  const root = document.documentElement;
  const userAgent = navigator.userAgent || "";
  const isAppleMobile = /iPad|iPhone|iPod/.test(userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isChromiumEngine = /(?:Chrome|Chromium|Edg|OPR|SamsungBrowser)\//.test(userAgent);
  const supportsSvgBackdropFilter = Boolean(window.CSS && (
    window.CSS.supports("backdrop-filter", "blur(1px) saturate(120%) url(#liquid-glass)")
    || window.CSS.supports("-webkit-backdrop-filter", "blur(1px) saturate(120%) url(#liquid-glass)")
  ));
  root.classList.add(isChromiumEngine && !isAppleMobile && supportsSvgBackdropFilter
    ? "liquid-glass-native"
    : "liquid-glass-fallback");
  const themeButton = document.querySelector(".theme-toggle");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const menuButton = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector("#mobile-menu");
  const toast = document.querySelector("#toast");
  let toastTimer = 0;
  let themeTransitionTimer = 0;
  let menuAnimationTimer = 0;
  let menuAnimationHandler = null;

  const themeColors = {
    dark: "#111318",
    light: "#f8f9fc",
  };

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
  }

  function applyTheme(theme, persist = true) {
    const next = theme === "light" ? "light" : "dark";
    if (persist && root.dataset.theme !== next) {
      root.classList.add("theme-transitioning");
      window.clearTimeout(themeTransitionTimer);
      themeTransitionTimer = window.setTimeout(() => {
        root.classList.remove("theme-transitioning");
      }, 420);
    }
    root.dataset.theme = next;
    root.style.colorScheme = next;
    if (themeColor) themeColor.setAttribute("content", themeColors[next]);
    if (themeButton) {
      const isDark = next === "dark";
      themeButton.setAttribute("aria-checked", String(isDark));
      themeButton.setAttribute("aria-label", isDark ? "Тёмная тема включена. Переключить на светлую" : "Светлая тема включена. Переключить на тёмную");
      themeButton.setAttribute("title", isDark ? "Тёмная тема" : "Светлая тема");
    }
    if (persist) {
      try { localStorage.setItem("aeryx-theme", next); } catch {}
    }
  }

  applyTheme(root.dataset.theme === "light" ? "light" : "dark", false);

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
  }

  function cancelMenuClose() {
    window.clearTimeout(menuAnimationTimer);
    if (menuAnimationHandler) {
      mobileMenu.removeEventListener("animationend", menuAnimationHandler);
      menuAnimationHandler = null;
    }
    mobileMenu.classList.remove("is-closing");
  }

  function closeMenu() {
    if (!menuButton || !mobileMenu) return;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Открыть меню");
    if (mobileMenu.hidden) return;

    cancelMenuClose();
    mobileMenu.classList.add("is-closing");

    const finishClose = () => {
      window.clearTimeout(menuAnimationTimer);
      mobileMenu.removeEventListener("animationend", finishClose);
      menuAnimationHandler = null;
      mobileMenu.classList.remove("is-closing");
      mobileMenu.hidden = true;
    };
    menuAnimationHandler = finishClose;
    mobileMenu.addEventListener("animationend", finishClose);
    menuAnimationTimer = window.setTimeout(finishClose, 460);
  }

  function openMenu() {
    if (!menuButton || !mobileMenu) return;
    cancelMenuClose();
    mobileMenu.hidden = false;
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Закрыть меню");
  }

  if (menuButton && mobileMenu) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      if (open) openMenu();
      else closeMenu();
    });
    mobileMenu.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) closeMenu();
    }, { passive: true });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  async function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return;
    }
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.setAttribute("aria-hidden", "true");
    field.style.position = "fixed";
    field.style.opacity = "0";
    field.style.pointerEvents = "none";
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    if (!copied) throw new Error("Copy command was rejected");
  }

  const checkIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.3 4.3L19 6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy");
      if (!value || button.disabled) return;
      const original = button.innerHTML;
      const isFab = button.classList.contains("primary-fab");
      button.disabled = true;

      try {
        await copyText(value);
        button.classList.add("copied");
        button.innerHTML = isFab ? checkIcon : checkIcon + " Ссылка скопирована";
        if (isFab) button.setAttribute("aria-label", "Основная подписка скопирована");
        showToast("Ссылка скопирована в буфер обмена");
        window.setTimeout(() => {
          button.innerHTML = original;
          button.classList.remove("copied");
          button.disabled = false;
          if (isFab) button.setAttribute("aria-label", "Скопировать основную подписку");
        }, 1700);
      } catch {
        button.disabled = false;
        showToast("Не удалось скопировать. Открой ссылку и скопируй её вручную.");
      }
    });
  });

  // Keep the desktop app bar and mobile Material navigation in sync.
  const navigationLinks = [...document.querySelectorAll("[data-nav]")];
  function setActiveSection(sectionId) {
    navigationLinks.forEach((link) => {
      const active = link.dataset.nav === sectionId;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  const navigationSections = ["subscriptions", "notice", "community"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && navigationSections.length) {
    const navigationObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveSection(visible.target.id);
    }, {
      root: null,
      rootMargin: "-24% 0px -58% 0px",
      threshold: [0, .1, .25, .5],
    });
    navigationSections.forEach((section) => navigationObserver.observe(section));
  }

  navigationLinks.forEach((link) => {
    link.addEventListener("click", () => setActiveSection(link.dataset.nav));
  });

  const year = document.querySelector("#current-year");
  if (year) year.textContent = String(new Date().getFullYear());

  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("js-motion");
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
  }

  // Lightweight canvas snowfall: capped particle count, DPR and frame rate.
  const snowCanvas = document.querySelector("#snow-canvas");
  const snowToggle = document.querySelector(".snow-toggle");
  const snowContext = snowCanvas ? snowCanvas.getContext("2d", { alpha: true }) : null;
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let snowEnabled = true;
  let snowFrame = 0;
  let snowWidth = 0;
  let snowHeight = 0;
  let snowDpr = 1;
  let snowLastFrame = 0;
  let snowflakes = [];

  try {
    snowEnabled = localStorage.getItem("aeryx-snow") !== "off";
  } catch {}

  function createSnowflake(startAnywhere = true) {
    return {
      x: Math.random() * Math.max(1, snowWidth),
      y: startAnywhere ? Math.random() * Math.max(1, snowHeight) : -8 - Math.random() * 18,
      radius: .55 + Math.random() * 1.35,
      speed: .32 + Math.random() * .82,
      drift: .18 + Math.random() * .62,
      phase: Math.random() * Math.PI * 2,
      opacity: .16 + Math.random() * .38,
    };
  }

  function resizeSnowCanvas() {
    if (!snowCanvas || !snowContext) return;

    snowWidth = Math.max(1, window.innerWidth);
    snowHeight = Math.max(1, window.innerHeight);
    snowDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    snowCanvas.width = Math.round(snowWidth * snowDpr);
    snowCanvas.height = Math.round(snowHeight * snowDpr);
    snowCanvas.style.width = snowWidth + "px";
    snowCanvas.style.height = snowHeight + "px";
    snowContext.setTransform(snowDpr, 0, 0, snowDpr, 0, 0);

    const mobile = window.matchMedia("(max-width: 680px)").matches;
    const minCount = mobile ? 14 : 20;
    const maxCount = mobile ? 34 : 66;
    const targetCount = Math.min(maxCount, Math.max(minCount, Math.round((snowWidth * snowHeight) / 28000)));

    while (snowflakes.length < targetCount) snowflakes.push(createSnowflake(true));
    if (snowflakes.length > targetCount) snowflakes.length = targetCount;
  }

  function stopSnow(clearCanvas = true) {
    if (snowFrame) window.cancelAnimationFrame(snowFrame);
    snowFrame = 0;
    snowLastFrame = 0;
    if (clearCanvas && snowContext) {
      snowContext.clearRect(0, 0, snowWidth, snowHeight);
    }
  }

  function drawSnow(timestamp) {
    if (!snowEnabled || reducedMotionQuery.matches || document.hidden || !snowContext) {
      stopSnow();
      return;
    }

    if (timestamp - snowLastFrame < 30) {
      snowFrame = window.requestAnimationFrame(drawSnow);
      return;
    }

    const delta = snowLastFrame ? Math.min((timestamp - snowLastFrame) / 16.67, 2.2) : 1;
    snowLastFrame = timestamp;
    snowContext.clearRect(0, 0, snowWidth, snowHeight);

    for (const flake of snowflakes) {
      flake.y += flake.speed * delta;
      flake.x += (Math.sin(timestamp * .00048 + flake.phase) * flake.drift + .08) * delta;

      if (flake.y > snowHeight + 8) {
        flake.y = -8;
        flake.x = Math.random() * snowWidth;
      }
      if (flake.x > snowWidth + 8) flake.x = -8;
      if (flake.x < -8) flake.x = snowWidth + 8;

      snowContext.beginPath();
      snowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      snowContext.fillStyle = "rgba(218, 235, 250, " + flake.opacity + ")";
      snowContext.fill();
    }

    snowFrame = window.requestAnimationFrame(drawSnow);
  }

  function updateSnowControl() {
    if (!snowToggle) return;
    snowToggle.setAttribute("aria-pressed", String(snowEnabled && !reducedMotionQuery.matches));
    snowToggle.setAttribute("aria-label", snowEnabled ? "Выключить снег" : "Включить снег");
    snowToggle.setAttribute("title", snowEnabled ? "Снег включён" : "Снег выключен");
    snowToggle.disabled = reducedMotionQuery.matches || !snowContext;
    snowToggle.classList.toggle("snow-paused", !snowEnabled || reducedMotionQuery.matches);
  }

  function startSnow() {
    if (!snowCanvas || !snowContext || !snowEnabled || reducedMotionQuery.matches || document.hidden) {
      stopSnow();
      updateSnowControl();
      return;
    }
    if (!snowWidth || !snowHeight) resizeSnowCanvas();
    if (!snowFrame) snowFrame = window.requestAnimationFrame(drawSnow);
    updateSnowControl();
  }

  if (snowCanvas && snowContext) {
    resizeSnowCanvas();
    updateSnowControl();
    startSnow();

    window.addEventListener("resize", resizeSnowCanvas, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopSnow();
      else startSnow();
    });

    if (snowToggle) {
      snowToggle.addEventListener("click", () => {
        if (reducedMotionQuery.matches) return;
        snowEnabled = !snowEnabled;
        try { localStorage.setItem("aeryx-snow", snowEnabled ? "on" : "off"); } catch {}
        if (snowEnabled) startSnow();
        else {
          stopSnow();
          updateSnowControl();
        }
      });
    }

    const handleMotionPreference = () => {
      if (reducedMotionQuery.matches) stopSnow();
      else startSnow();
      updateSnowControl();
    };
    if (typeof reducedMotionQuery.addEventListener === "function") {
      reducedMotionQuery.addEventListener("change", handleMotionPreference);
    } else if (typeof reducedMotionQuery.addListener === "function") {
      reducedMotionQuery.addListener(handleMotionPreference);
    }
  }

  // Local-date countdown, so the wording remains correct across New Year.
  const newYearCountdown = document.querySelector("#new-year-countdown");
  function russianDayWord(value) {
    const lastTwo = value % 100;
    const last = value % 10;
    if (lastTwo >= 11 && lastTwo <= 14) return "дней";
    if (last === 1) return "день";
    if (last >= 2 && last <= 4) return "дня";
    return "дней";
  }
  function updateNewYearCountdown() {
    if (!newYearCountdown) return;
    const now = new Date();
    if (now.getMonth() === 0 && now.getDate() === 1) {
      newYearCountdown.textContent = "С Новым годом!";
      return;
    }
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const nextYear = new Date(now.getFullYear() + 1, 0, 1);
    const days = Math.max(0, Math.ceil((nextYear - today) / 86400000));
    newYearCountdown.textContent = days + " " + russianDayWord(days) + " до Нового года";
  }
  updateNewYearCountdown();

})();