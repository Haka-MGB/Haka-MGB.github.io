const navWrap = document.getElementById("navWrap");
const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}

const updateNav = () => {
  navWrap?.classList.toggle("scrolled", window.scrollY > 20);
};

updateNav();
window.addEventListener("scroll", updateNav, { passive: true });

// ── iframe preview scaling & interactivity ────────────────────────────────

/**
 * Scale a single .iframe-viewport so its iframe fits without scrollbars.
 */
function scaleViewport(viewport) {
  const iframe = viewport.querySelector("iframe");
  if (!iframe) return;

  const iW = 1280;
  const iH = 800;
  const vW = viewport.clientWidth;
  const vH = viewport.clientHeight;

  // Guard: skip if the element has no layout yet
  if (vW < 10 || vH < 10) return;

  const scale = Math.min(vW / iW, vH / iH);
  const scaledW = iW * scale;
  const scaledH = iH * scale;
  const offsetX = Math.max(0, (vW - scaledW) / 2);
  const offsetY = Math.max(0, (vH - scaledH) / 2);

  iframe.style.transformOrigin = "0 0";
  iframe.style.left = offsetX + "px";
  iframe.style.top  = offsetY + "px";
  iframe.style.transform = "scale(" + scale + ")";
}

function scaleIframePreviews() {
  document.querySelectorAll(".iframe-viewport").forEach(scaleViewport);
}

// Use ResizeObserver so each viewport corrects itself whenever its
// dimensions actually change (after fonts load, layout shifts, etc.)
function observeViewport(viewport) {
  if (!viewport._roAttached && typeof ResizeObserver !== "undefined") {
    viewport._roAttached = true;
    const ro = new ResizeObserver(() => scaleViewport(viewport));
    ro.observe(viewport);
  }
}

// Re-scale on window resize (debounced)
let _scaleTimer;
window.addEventListener("resize", () => {
  clearTimeout(_scaleTimer);
  _scaleTimer = setTimeout(scaleIframePreviews, 80);
}, { passive: true });

// Re-scale when an iframe finishes loading
document.addEventListener("load", (e) => {
  if (e.target.tagName === "IFRAME") {
    const viewport = e.target.closest(".iframe-viewport");
    if (viewport) scaleViewport(viewport);
  }
}, true);

// ── Activate / deactivate interactive mode ───────────────────────────────

function initIframeInteractivity() {
  document.querySelectorAll(".project-preview--iframe").forEach((preview) => {
    if (preview.dataset.iframeInit) return; // only bind once
    preview.dataset.iframeInit = "1";

    const overlay  = preview.querySelector(".iframe-overlay");
    const btn      = preview.querySelector(".iframe-activate");
    const iframe   = preview.querySelector("iframe");

    if (!btn || !iframe) return;

    function activate(e) {
      e.stopPropagation();
      preview.classList.add("is-active");
      iframe.setAttribute("tabindex", "0");
      iframe.removeAttribute("aria-hidden");
      iframe.focus();
    }

    function deactivate() {
      preview.classList.remove("is-active");
      iframe.setAttribute("tabindex", "-1");
      iframe.setAttribute("aria-hidden", "true");
    }

    btn.addEventListener("click", activate);

    // Clicking outside the preview deactivates it
    document.addEventListener("click", (e) => {
      if (preview.classList.contains("is-active") && !preview.contains(e.target)) {
        deactivate();
      }
    });

    // Escape key deactivates
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && preview.classList.contains("is-active")) {
        deactivate();
      }
    });
  });
}

// ── Section loader ────────────────────────────────────────────────────────

const loadSection = async (id, file) => {
  const target = document.getElementById(id);
  if (!target) return;

  try {
    const response = await fetch(file);
    if (!response.ok) {
      throw new Error(`Could not load ${file}: ${response.status}`);
    }
    target.outerHTML = await response.text();
  } catch (error) {
    console.error(error);
    return;
  }

  // Run iframe setup after each section is injected into the DOM
  initIframeInteractivity();

  // Scale at increasing delays to catch layout settling at different stages
  [100, 300, 600, 1200].forEach(ms => setTimeout(scaleIframePreviews, ms));

  // Attach ResizeObservers so viewports self-correct on any size change
  document.querySelectorAll(".iframe-viewport").forEach(observeViewport);
};

loadSection("projects", "sections/projects.html");
loadSection("skills", "sections/skills.html");
loadSection("experience", "sections/experience.html");
