$(document).ready(function () {
  // Mobile Nav Drawer - Flawless execution
  $(".hamburger").on("click", function (e) {
    e.stopPropagation();
    $(".nav-links").toggleClass("active");
    $(this).toggleClass("active");
    $("body").toggleClass("menu-open");
  });

  $(".nav-links a").on("click", function () {
    $(".nav-links").removeClass("active");
    $(".hamburger").removeClass("active");
    $("body").removeClass("menu-open");
  });

  $(document).on("click", function (e) {
    if (!$(e.target).closest("nav").length) {
      $(".nav-links").removeClass("active");
      $(".hamburger").removeClass("active");
      $("body").removeClass("menu-open");
    }
  });

  // Scrollspy with bottom-of-page detection
  function updateScrollspy() {
    let scrollPosition = $(window).scrollTop();
    let windowHeight = $(window).height();
    let docHeight = $(document).height();

    // If scrolled to the bottom of the page (within 60px), highlight Contact
    if (scrollPosition + windowHeight >= docHeight - 60) {
      $(".nav-links a").removeClass("active");
      $(".nav-links a[href='#contact']").addClass("active");
      return;
    }

    let activeId = "";
    $(".section").each(function () {
      let sectionTop = $(this).offset().top - 140;
      let sectionBottom = sectionTop + $(this).outerHeight();
      let sectionId = $(this).attr("id");
      if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
        activeId = sectionId;
      }
    });

    if (activeId) {
      $(".nav-links a").removeClass("active");
      $(".nav-links a[href='#" + activeId + "']").addClass("active");
    }
  }

  $(window).on("scroll", updateScrollspy);
  updateScrollspy();

  // Scroll Progress Bar
  const progressBar = document.getElementById("scroll-progress");
  if (progressBar) {
    $(window).on("scroll", function () {
      const scrollTotal = $(document).height() - $(window).height();
      const scrollPosition = $(window).scrollTop();
      const scrollPercent = (scrollPosition / scrollTotal) * 100;
      progressBar.style.width = scrollPercent + "%";
    });
  }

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

// Typing Hook
// Add this small modification to your existing Typed.js setup
document.addEventListener("DOMContentLoaded", function () {
  const targetElement = document.getElementById("typed-output");
  if (targetElement) {
    new Typed("#typed-output", {
      strings: [
        "build things I wish existed.",
        "think moves ahead, usually.",
        "prefer privacy over convenience.",
        "believe less is more.",
        "debug for fun sometimes.",
        "play the French. No regrets.",
      ],
      typeSpeed: 45,
      backSpeed: 20,
      backDelay: 2500, // Slightly longer pause to let the reader read
      startDelay: 400,
      loop: true,
    });
  }

  // Easter Egg logic remains exactly the same...
});
// The rest of your JS for themes and navigation remains entirely unchanged.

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
