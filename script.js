/* ============================================================
   ryuk0x01 — portfolio interactions
   Theme, command palette, nav, reveals, scrollspy,
   copy-email, year.
   ============================================================ */

(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  const body = document.body;
  const siteRoot = body.dataset.root || "";

  /* ---------- Theme ---------- */

  const THEME_KEY = "ryuk0x01-theme";
  const themeMeta = document.getElementById("themeColor");
  const themeButtons = Array.from(document.querySelectorAll("[data-theme-toggle]"));

  const syncThemeUi = (theme) => {
    const isLight = theme === "light";
    if (themeMeta) themeMeta.setAttribute("content", isLight ? "#f4f4ef" : "#080808");
    themeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(isLight));
      btn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
      btn.setAttribute("title", isLight ? "Switch to dark theme" : "Switch to light theme");
    });
  };

  const setTheme = (theme, persist = true) => {
    root.setAttribute("data-theme", theme);
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (err) {
        /* storage unavailable — theme still applies for this page */
      }
    }
    syncThemeUi(theme);
  };

  syncThemeUi(root.getAttribute("data-theme") === "light" ? "light" : "dark");

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      setTheme(next);
    });
  });

  /* ---------- Nav: scrolled state ---------- */
  const nav = document.getElementById("nav");

  if (nav) {
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById("burger");
  const navLinks = document.getElementById("navLinks");

  if (burger && navLinks) {
    const setMenu = (open) => {
      navLinks.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      body.classList.toggle("menu-open", open);
    };

    burger.addEventListener("click", () => {
      setMenu(burger.getAttribute("aria-expanded") !== "true");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        burger.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 880 && burger.getAttribute("aria-expanded") === "true") {
        setMenu(false);
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  revealEls.forEach((el) => {
    const delay = el.dataset.delay;
    if (delay) el.style.setProperty("--delay", `${delay}ms`);
  });

  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Active nav link (home sections) ---------- */
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const links = Array.from(document.querySelectorAll(".nav__link"));

  if (sections.length && links.length) {
    const linkMap = new Map();

    links.forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (href.startsWith("#")) linkMap.set(href.slice(1), link);
    });

    if ("IntersectionObserver" in window) {
      const setActive = (id) => {
        links.forEach((link) => link.classList.remove("is-active"));
        const active = linkMap.get(id);
        if (active) active.classList.add("is-active");
      };

      const sectionObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

          if (visible) setActive(visible.target.id);
        },
        { threshold: [0.15, 0.4, 0.7], rootMargin: "-18% 0px -50% 0px" }
      );

      sections.forEach((section) => sectionObserver.observe(section));
    }
  }

  /* ---------- Command palette ---------- */

  const palette = document.createElement("div");
  palette.className = "palette";
  palette.id = "palette";
  palette.setAttribute("role", "dialog");
  palette.setAttribute("aria-modal", "true");
  palette.setAttribute("aria-label", "Command palette");
  palette.setAttribute("aria-hidden", "true");
  palette.innerHTML = `
    <div class="palette__overlay" data-palette-close></div>
    <div class="palette__dialog">
      <div class="palette__field">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
          <circle cx="11" cy="11" r="7"></circle>
          <path d="m20 20-3.6-3.6"></path>
        </svg>
        <input class="palette__input" id="paletteInput" type="text" placeholder="Search sections, links, writeups…" autocomplete="off" spellcheck="false" aria-label="Search" />
        <span class="palette__esc">Esc</span>
      </div>
      <div class="palette__results" id="paletteResults"></div>
      <div class="palette__foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
        <span><kbd>↵</kbd> Open</span>
        <span><kbd>Esc</kbd> Close</span>
      </div>
    </div>
  `;
  body.appendChild(palette);

  const paletteInput = palette.querySelector("#paletteInput");
  const paletteResults = palette.querySelector("#paletteResults");
  const paletteOpeners = Array.from(document.querySelectorAll("[data-palette-open]"));

  const sectionHref = (id) => (siteRoot ? `${siteRoot}index.html#${id}` : `#${id}`);

  const paletteGroups = [
    {
      label: "Sections",
      items: [
        { title: "About", meta: "Section", href: sectionHref("about") },
        { title: "Expertise", meta: "Section", href: sectionHref("expertise") },
        { title: "Write-ups", meta: "Section", href: sectionHref("writeups") },
        { title: "Contact", meta: "Section", href: sectionHref("contact") },
      ],
    },
    {
      label: "Write-ups",
      items: [
        { title: "Halloween Store — Race Condition", meta: "CTF", href: "https://ryuk0x01.netlify.app/posts/Halloween-Store-Write-up/", external: true },
        { title: "LeakyJar — CSRF on the Share Endpoint", meta: "CTF", href: "https://ryuk0x01.netlify.app/posts/intigriti-leakyjar-writeup/", external: true },
      ],
    },
    {
      label: "Elsewhere",
      items: [
        { title: "GitHub", meta: "External", href: "https://github.com/Ryuk0x01", external: true },
        { title: "LinkedIn", meta: "External", href: "https://linkedin.com/in/soufiane-hachimi", external: true },
        { title: "Medium", meta: "External", href: "https://medium.com/@Ryuk0x01", external: true },
        { title: "Hack The Box", meta: "External", href: "https://app.hackthebox.com/users/2802724", external: true },
        { title: "CTFtime", meta: "External", href: "https://ctftime.org/user/246715", external: true },
        { title: "X / Twitter", meta: "External", href: "https://x.com/Ryuk0x01", external: true },
        { title: "Email Soufiane", meta: "Mail", href: "mailto:ryuk0x01@gmail.com" },
      ],
    },
  ];

  let paletteItems = [];
  let activeIndex = -1;
  let lastFocused = null;

  const setActiveItem = (index) => {
    if (!paletteItems.length) {
      activeIndex = -1;
      return;
    }
    activeIndex = (index + paletteItems.length) % paletteItems.length;
    paletteItems.forEach((item, i) => item.classList.toggle("is-active", i === activeIndex));
    const active = paletteItems[activeIndex];
    if (active) active.scrollIntoView({ block: "nearest" });
  };

  const renderPalette = (query = "") => {
    const needle = query.trim().toLowerCase();
    paletteResults.innerHTML = "";
    paletteItems = [];
    activeIndex = -1;

    const fragment = document.createDocumentFragment();
    let matches = 0;

    paletteGroups.forEach((group) => {
      const items = group.items.filter((item) => {
        if (!needle) return true;
        return `${group.label} ${item.title} ${item.meta}`.toLowerCase().includes(needle);
      });

      if (!items.length) return;

      const heading = document.createElement("p");
      heading.className = "palette__group";
      heading.textContent = group.label;
      fragment.appendChild(heading);

      items.forEach((item) => {
        matches += 1;
        const link = document.createElement("a");
        link.className = "palette__item";
        link.href = item.href;
        if (item.external) {
          link.target = "_blank";
          link.rel = "noopener";
        }

        const title = document.createElement("span");
        title.className = "palette__item-title";
        title.textContent = item.title;

        const meta = document.createElement("span");
        meta.className = "palette__item-meta";
        meta.textContent = item.meta;

        link.append(title, meta);
        link.addEventListener("mouseenter", () => setActiveItem(paletteItems.indexOf(link)));
        link.addEventListener("click", () => closePalette(false));
        fragment.appendChild(link);
        paletteItems.push(link);
      });
    });

    if (!matches) {
      const empty = document.createElement("p");
      empty.className = "palette__empty";
      empty.textContent = "Nothing matches that search.";
      fragment.appendChild(empty);
    }

    paletteResults.appendChild(fragment);
    setActiveItem(0);
  };

  const openPalette = () => {
    if (palette.classList.contains("is-open")) return;
    lastFocused = document.activeElement;
    palette.classList.add("is-open");
    palette.setAttribute("aria-hidden", "false");
    body.classList.add("palette-open");
    paletteInput.value = "";
    renderPalette();
    window.requestAnimationFrame(() => paletteInput.focus());
  };

  const closePalette = (restoreFocus = true) => {
    if (!palette.classList.contains("is-open")) return;
    palette.classList.remove("is-open");
    palette.setAttribute("aria-hidden", "true");
    body.classList.remove("palette-open");
    if (restoreFocus && lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  };

  paletteOpeners.forEach((button) => {
    button.addEventListener("click", openPalette);
  });

  palette.querySelectorAll("[data-palette-close]").forEach((el) => {
    el.addEventListener("click", () => closePalette());
  });

  paletteInput.addEventListener("input", () => renderPalette(paletteInput.value));

  paletteInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveItem(activeIndex + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveItem(activeIndex - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = paletteItems[activeIndex];
      if (item) {
        closePalette(false);
        item.click();
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    const isPaletteShortcut = (event.metaKey || event.ctrlKey) && key === "k";

    if (isPaletteShortcut) {
      event.preventDefault();
      if (palette.classList.contains("is-open")) closePalette();
      else openPalette();
      return;
    }

    if (event.key === "Escape" && palette.classList.contains("is-open")) {
      event.preventDefault();
      closePalette();
    }
  });

  /* ---------- Copy email ---------- */
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.top = "-9999px";
    body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    body.removeChild(temp);
  };

  const copyBtn = document.getElementById("copyEmail");
  const copyLabel = document.getElementById("copyEmailText");
  const defaultLabel = copyLabel ? copyLabel.textContent : "Copy address";

  if (copyBtn && copyLabel) {
    let resetTimer = null;

    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "ryuk0x01@gmail.com";

      const flash = (label) => {
        copyLabel.textContent = label;
        copyBtn.classList.add("is-copied");
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          copyLabel.textContent = defaultLabel;
          copyBtn.classList.remove("is-copied");
        }, 2200);
      };

      try {
        await copyText(email);
        flash("Copied");
      } catch (err) {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
