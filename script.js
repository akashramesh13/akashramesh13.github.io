document.addEventListener("DOMContentLoaded", () => {
  const menu = document.querySelector(".hamburger");
  const links = document.querySelector(".nav-links");
  const anchors = links.querySelectorAll("a");
  const sections = document.querySelectorAll(".section");
  const progress = document.getElementById("scroll-progress");

  function setMenu(open) {
    links.classList.toggle("active", open);
    menu.classList.toggle("active", open);
    menu.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
  }

  menu.addEventListener("click", () => setMenu(!links.classList.contains("active")));
  document.addEventListener("click", event => {
    if (!event.target.closest("nav") || event.target.closest(".nav-links a")) setMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && links.classList.contains("active")) {
      setMenu(false);
      menu.focus();
    }
  });

  function updateScroll() {
    const distance = document.documentElement.scrollHeight - window.innerHeight;
    let active = "home";
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 140) active = section.id;
    }
    if (distance > 0 && window.scrollY >= distance - 2) active = "contact";
    anchors.forEach(link => link.classList.toggle("active", link.hash === "#" + active));
    if (progress) progress.style.width = (distance > 0 ? window.scrollY / distance * 100 : 0) + "%";
  }

  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("resize", updateScroll);
  updateScroll();

  // Scroll Reveal Animations (Apple Clean Fade — reveals once and stays visible)
  const revealElements = document.querySelectorAll(
    "#about h2, .about-text p, #projects h2, .project-card, #contact h2, .contact-text"
  );

  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
            observer.unobserve(entry.target); // Never disappear on scroll once revealed
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: "0px",
      },
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

});

// 3-Way Theme Switcher Logic (System Default + Light + Dark + Light Theme recommendation modal)
document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById("theme-toggle");
  const lightNudgeDialog = document.getElementById("light-theme-dialog");
  const chooseLightBtn = document.getElementById("light-theme-choose-light");
  const chooseDarkBtn = document.getElementById("light-theme-choose-dark");
  const LIGHT_NUDGE_KEY = "portfolio-light-nudge-seen";

  const themes = ["theme-system", "theme-light", "theme-dark"];
  const icons = {
    "theme-system": "icon-system",
    "theme-light": "icon-sun",
    "theme-dark": "icon-moon",
  };

  function getSystemTheme() {
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefersDark ? "theme-dark" : "theme-light";
  }

  let savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "theme-terminal" || savedTheme === "theme-catppuccin") {
    savedTheme = "theme-dark";
    localStorage.setItem("portfolio-theme", savedTheme);
  }
  let currentTheme = themes.includes(savedTheme) ? savedTheme : "theme-system";

  applyTheme(currentTheme, false);

  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", () => {
      if (currentTheme === "theme-system") {
        applyTheme("theme-system", false);
      }
    });

  if (lightNudgeDialog) {
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const rect = lightNudgeDialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      lightNudgeDialog.addEventListener("pointerdown", (e) => {
        pressedOutside = isOutside(e);
      });
      lightNudgeDialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutside(e)) {
          lightNudgeDialog.close();
        }
      });
    }

    chooseLightBtn?.addEventListener("click", () => {
      localStorage.setItem(LIGHT_NUDGE_KEY, "1");
      currentTheme = "theme-light";
      applyTheme("theme-light", true);
      lightNudgeDialog.close();
    });

    chooseDarkBtn?.addEventListener("click", () => {
      localStorage.setItem(LIGHT_NUDGE_KEY, "1");
      currentTheme = "theme-dark";
      applyTheme("theme-dark", true);
      lightNudgeDialog.close();
    });
  }

  themeToggle.addEventListener("click", () => {
    const isSystemDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const cycleOrder = isSystemDark
      ? ["theme-system", "theme-light", "theme-dark"]
      : ["theme-system", "theme-dark", "theme-light"];
    const currentIndex = cycleOrder.indexOf(currentTheme);
    const nextMode = cycleOrder[(currentIndex + 1) % cycleOrder.length];
    const currentResolved =
      currentTheme === "theme-system" ? getSystemTheme() : currentTheme;
    const nextResolved =
      nextMode === "theme-system" ? getSystemTheme() : nextMode;

    const nudgeSeen = localStorage.getItem(LIGHT_NUDGE_KEY) === "1";
    if (
      lightNudgeDialog &&
      !nudgeSeen &&
      (currentResolved === "theme-dark" || nextResolved === "theme-dark")
    ) {
      lightNudgeDialog.showModal();
      return;
    }

    currentTheme = nextMode;

    if (currentTheme === "theme-system") {
      localStorage.removeItem("portfolio-theme");
      applyTheme(currentTheme, false);
    } else {
      applyTheme(currentTheme, true);
    }

    themeToggle.style.transform = "scale(0.9) rotate(45deg)";
    setTimeout(() => {
      themeToggle.style.transform = "";
    }, 200);
  });

  function applyTheme(themeName, saveToStorage = false) {
    const cssTheme = themeName === "theme-system" ? getSystemTheme() : themeName;
    const resolvedMode = cssTheme === "theme-light" ? "light" : "dark";

    document.documentElement.classList.remove("theme-light", "theme-dark", "theme-terminal", "theme-catppuccin");
    document.documentElement.classList.add(cssTheme);
    document.documentElement.setAttribute("data-theme", resolvedMode);
    document.documentElement.style.colorScheme = resolvedMode;

    if (saveToStorage) {
      localStorage.setItem("portfolio-theme", themeName);
    }

    document.querySelectorAll(".theme-svg").forEach((svg) => {
      svg.classList.remove("active");
    });

    const activeIconId = icons[themeName] || "icon-system";
    document.getElementById(activeIconId)?.classList.add("active");

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", resolvedMode === "light" ? "#ffffff" : "#000000");
    }

    updateFavicon(cssTheme);

    document.querySelectorAll(".theme-aware-img").forEach((img) => {
      img.src =
        resolvedMode === "light"
          ? img.getAttribute("data-light")
          : img.getAttribute("data-dark");
    });
  }

  function updateFavicon(themeName) {
    let accentColor = "#0071E3";
    let bgColor = "#FFFFFF";
    let textColor = "#1D1D1F";

    if (themeName !== "theme-light") {
      accentColor = "#0A84FF";
      bgColor = "#000000";
      textColor = "#F5F5F7";
    }

    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <rect width="100" height="100" rx="24" fill="${bgColor}" />
  <text x="50" y="68" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" font-size="46" font-weight="900" fill="${textColor}" text-anchor="middle" letter-spacing="-2">
    <tspan fill="${accentColor}">&lt;</tspan>A<tspan fill="${accentColor}">/&gt;</tspan>
  </text>
</svg>`.trim();

    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = url;
  }
});
