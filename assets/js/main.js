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

// Re-scale when an iframe finishes loading, and start passive slideshow
document.addEventListener("load", (e) => {
  if (e.target.tagName === "IFRAME") {
    const viewport = e.target.closest(".iframe-viewport");
    if (viewport) scaleViewport(viewport);
    // autoplay is started by initIframeInteractivity's per-iframe load listener
  }
}, true);

// ── iframe autoplay messaging ─────────────────────────────────────────────

const AUTOPLAY_INTERVAL = 4500; // ms between slides (passive slideshow)

function startIframeAutoplay(iframe) {
  try {
    iframe.contentWindow.postMessage(
      { source: 'portfolio', type: 'autoplay', interval: AUTOPLAY_INTERVAL },
      '*'
    );
  } catch (_) {}
}

function stopIframeAutoplay(iframe) {
  try {
    iframe.contentWindow.postMessage(
      { source: 'portfolio', type: 'stopplay' },
      '*'
    );
  } catch (_) {}
}

function initIframeInteractivity() {
  document.querySelectorAll(".project-preview--iframe").forEach((preview) => {
    if (preview.dataset.iframeInit) return; // only bind once
    preview.dataset.iframeInit = "1";

    const btn      = preview.querySelector(".iframe-activate");
    const iframe   = preview.querySelector("iframe");
    const viewport = preview.querySelector(".iframe-viewport");

    if (!btn || !iframe || !viewport) return;

    // Start the passive slideshow once the iframe's content has loaded
    iframe.addEventListener("load", () => {
      // Small delay so the presentation's own show(0) has run first
      setTimeout(() => startIframeAutoplay(iframe), 300);
    });

    function activate(e) {
      e.stopPropagation();
      preview.classList.add("is-active");
      iframe.setAttribute("tabindex", "0");
      iframe.removeAttribute("aria-hidden");
      // Stop the automatic slideshow — user is now in control
      stopIframeAutoplay(iframe);
      // Zoom the viewport so the phone / dashboard fills the frame
      zoomViewport(viewport, true);
      iframe.focus();
    }

    function deactivate() {
      preview.classList.remove("is-active");
      iframe.setAttribute("tabindex", "-1");
      iframe.setAttribute("aria-hidden", "true");
      // Restore default scale
      zoomViewport(viewport, false);
      // Resume the passive slideshow
      startIframeAutoplay(iframe);
    }

    btn.addEventListener("click", activate);

    document.addEventListener("click", (e) => {
      if (preview.classList.contains("is-active") && !preview.contains(e.target)) {
        deactivate();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && preview.classList.contains("is-active")) {
        deactivate();
      }
    });
  });
}

/**
 * When activated, zoom the viewport so the phone / dashboard fills ~90% of
 * the visible preview area instead of the default "fit everything" scale.
 * We scale the .iframe-viewport element itself (not the iframe) so the
 * browser's overflow:hidden on the parent clips the edges cleanly.
 */
function zoomViewport(viewport, active) {
  viewport.style.transition = "transform 0.35s cubic-bezier(0.25, 0.8, 0.25, 1)";
  if (active) {
    viewport.style.transform       = "scale(1.6)";
    viewport.style.transformOrigin = "center center";
  } else {
    viewport.style.transform       = "";
    viewport.style.transformOrigin = "";
  }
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
