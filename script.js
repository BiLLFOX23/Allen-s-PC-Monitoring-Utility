// Light / dark theme toggle (remembered in localStorage)
const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("apm-theme", next); } catch {}
  });
}

// Mobile menu drawer
const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");
const setMenuOpen = open => {
  if (!menuToggle || !navMenu) return;
  navMenu.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
};
if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => setMenuOpen(!navMenu.classList.contains("open")));
  navMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenuOpen(false)));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && navMenu.classList.contains("open")) setMenuOpen(false);
  });
}

// Highlight active section link while scrolling
const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
const sectionMap = navLinks
  .map(link => ({ link, section: document.querySelector(link.getAttribute("href")) }))
  .filter(item => item.section);

if ("IntersectionObserver" in window && sectionMap.length) {
  const observer = new IntersectionObserver(entries => {
    const visible = entries
      .filter(e => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navLinks.forEach(a => a.classList.remove("active"));
    const match = sectionMap.find(item => item.section === visible.target);
    if (match) match.link.classList.add("active");
  }, { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.3, 0.6] });

  sectionMap.forEach(item => observer.observe(item.section));
}

// Theme preview tabs (accessible tablist with ArrowLeft / ArrowRight)
const themeTabs = Array.from(document.querySelectorAll(".theme-tabs [role='tab']"));
const themeImg = document.getElementById("theme-img");
const themeTitle = document.getElementById("theme-title");
const themeDesc = document.getElementById("theme-desc");
const themeZoom = document.getElementById("theme-zoom");
const themePanel = document.getElementById("theme-panel");

const selectThemeTab = tab => {
  themeTabs.forEach(t => t.setAttribute("aria-selected", String(t === tab)));
  const { src, alt, title, desc } = tab.dataset;
  if (themeImg) { themeImg.src = src; themeImg.alt = alt; }
  if (themeTitle) themeTitle.textContent = title;
  if (themeDesc) themeDesc.textContent = desc;
  if (themeZoom) {
    themeZoom.dataset.zoom = src;
    themeZoom.dataset.caption = `${title} — ${desc}`;
  }
  if (themePanel) themePanel.setAttribute("aria-labelledby", tab.id);
};

themeTabs.forEach((tab, idx) => {
  tab.addEventListener("click", () => selectThemeTab(tab));
  tab.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = themeTabs[(idx + (e.key === "ArrowRight" ? 1 : -1) + themeTabs.length) % themeTabs.length];
      selectThemeTab(next);
      next.focus();
    }
  });
});

// Help tabs (Install / Update) with hash anchor support
const helpTabs = Array.from(document.querySelectorAll(".help-tabs [role='tab']"));
const selectHelpTab = (tab, moveFocus = false) => {
  helpTabs.forEach(t => {
    const active = t === tab;
    t.setAttribute("aria-selected", String(active));
    const panel = document.getElementById(t.getAttribute("aria-controls"));
    if (panel) panel.hidden = !active;
  });
  if (moveFocus) tab.focus();
};

helpTabs.forEach((tab, idx) => {
  tab.addEventListener("click", () => selectHelpTab(tab));
  tab.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = helpTabs[(idx + (e.key === "ArrowRight" ? 1 : -1) + helpTabs.length) % helpTabs.length];
      selectHelpTab(next, true);
    }
  });
});

const syncHelpHash = () => {
  const hash = location.hash;
  if (hash === "#how-to-update") {
    const t = document.getElementById("tab-update");
    if (t) selectHelpTab(t);
  } else if (hash === "#install") {
    const t = document.getElementById("tab-install");
    if (t) selectHelpTab(t);
  }
};
window.addEventListener("hashchange", syncHelpHash);
syncHelpHash();

// Lightbox modal for enlarging screenshots (click outside or press Esc to close)
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxClose = document.getElementById("lightbox-close");
let lastTrigger = null;

const openLightbox = (src, caption, trigger) => {
  if (!lightbox || !lightboxImg) return;
  lastTrigger = trigger || null;
  lightboxImg.src = src;
  lightboxImg.alt = caption || "Screenshot preview";
  if (lightboxCaption) lightboxCaption.textContent = caption || "";
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  if (lightboxClose) lightboxClose.focus();
};

const closeLightbox = () => {
  if (!lightbox || lightbox.hidden) return;
  lightbox.hidden = true;
  if (lightboxImg) lightboxImg.src = "";
  document.body.style.overflow = "";
  if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
};

document.querySelectorAll("[data-zoom]").forEach(btn => {
  btn.addEventListener("click", () => openLightbox(btn.dataset.zoom, btn.dataset.caption, btn));
});
if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
if (lightbox) {
  lightbox.addEventListener("click", e => {
    if (e.target === lightbox) closeLightbox();
  });
}
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && lightbox && !lightbox.hidden) closeLightbox();
});

// Newest version, its list of changes, and the download counter from GitHub Releases.
// Installer: a file with "Setup" in its name. Update: a file whose name starts with "APM_Update".
// Until such a file exists, the buttons keep their links in index.html and no count is shown.
fetch("https://api.github.com/repos/BiLLFOX23/Allen-s-PC-Monitoring-Utility/releases?per_page=100")
  .then(reply => reply.ok ? reply.json() : Promise.reject(reply.status))
  .then(releases => {
    const published = releases.filter(r => !r.draft && !r.prerelease)
      .sort((a, b) => b.published_at.localeCompare(a.published_at));
    const newest = published.find(r => r.assets.some(f => /^APM_Update/i.test(f.name)));
    if (newest) {
      if (newest.name) document.querySelectorAll(".version").forEach(place => { place.textContent = newest.name; });
      const lines = (newest.body || "").split(/\r?\n/).filter(line => /^\s*[-*] /.test(line));
      const notesEl = document.getElementById("notes");
      if (lines.length && notesEl) {
        notesEl.replaceChildren(...lines.map(line => {
          const item = document.createElement("li");
          item.textContent = line.replace(/^\s*[-*] /, ""); // plain text, never HTML
          return item;
        }));
      }
    }
    const files = published.flatMap(r => r.assets);
    for (const [id, pattern] of [["setup", /setup/i], ["update", /^APM_Update/i]]) {
      const matches = files.filter(f => pattern.test(f.name));
      if (!matches.length) continue;
      const total = matches.reduce((sum, f) => sum + f.download_count, 0);
      const btn = document.getElementById(id);
      if (btn) btn.href = matches[0].browser_download_url; // newest release
      const label = document.getElementById(id + "-count");
      if (label) {
        label.textContent = total.toLocaleString("en") + (total === 1 ? " download" : " downloads");
        label.hidden = false;
      }
    }
  })
  .catch(() => {}); // if GitHub can't be reached, the buttons still work
