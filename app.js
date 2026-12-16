(() => {
  "use strict";

  const root = document.documentElement;
  const themeButton = document.querySelector(".theme-toggle");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const menuButton = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector("#mobile-menu");
  const toast = document.querySelector("#toast");
  let toastTimer = 0;

  const themeColors = {
    dark: "#111318",
    light: "#f7f7ff",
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

  function closeMenu() {
    if (!menuButton || !mobileMenu) return;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Открыть меню");
    mobileMenu.hidden = true;
  }

  if (menuButton && mobileMenu) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
      mobileMenu.hidden = !open;
    });
    mobileMenu.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 680) closeMenu();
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
})();