// Fallback to published GitHub Pages image assets if index.html is previewed locally without the PNGs
const ASSET_BASE = "https://billfox23.github.io/Allen-s-PC-Monitoring-Utility/";
document.querySelectorAll("img").forEach(img => {
  img.addEventListener("error", function onErr() {
    this.removeEventListener("error", onErr);
    const raw = this.getAttribute("src") || "";
    const file = raw.split("/").pop();
    if (file && !raw.startsWith("http")) this.src = ASSET_BASE + file;
  });
  // Handle images that already errored before script ran
  if (img.complete && img.naturalWidth === 0) {
    const raw = img.getAttribute("src") || "";
    const file = raw.split("/").pop();
    if (file && !raw.startsWith("http")) img.src = ASSET_BASE + file;
  }
});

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

// Highlight active section in header nav while scrolling
const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
const sectionMap = navLinks
  .map(link => ({ link, section: document.querySelector(link.getAttribute("href")) }))
  .filter(item => item.section);

const updateActiveNav = () => {
  if (!sectionMap.length) return;
  const probe = window.scrollY + 160;
  let current = null;
  for (const item of sectionMap) {
    if (item.section.offsetTop <= probe) current = item;
  }
  navLinks.forEach(a => a.classList.toggle("active", Boolean(current && a === current.link)));
};
window.addEventListener("scroll", updateActiveNav, { passive: true });
window.addEventListener("resize", updateActiveNav, { passive: true });
updateActiveNav();

// Theme preview tabs (accessible tablist with ArrowLeft / ArrowRight)
const themeTabs = Array.from(document.querySelectorAll("#themes [role='tab']"));
const themeImg = document.getElementById("theme-img");
const themeTitle = document.getElementById("theme-title");
const themeDesc = document.getElementById("theme-desc");
const themeZoom = document.getElementById("theme-zoom");
const themePanel = document.getElementById("theme-panel");

const resolveAssetSrc = file => {
  if (!themeImg || !file) return file;
  return themeImg.currentSrc && themeImg.currentSrc.startsWith(ASSET_BASE)
    ? ASSET_BASE + file
    : file;
};

const selectThemeTab = tab => {
  themeTabs.forEach(t => t.setAttribute("aria-selected", String(t === tab)));
  const { src, alt, title, desc } = tab.dataset;
  const nextSrc = resolveAssetSrc(src);
  if (themeImg) {
    themeImg.addEventListener("error", function onTabErr() {
      this.removeEventListener("error", onTabErr);
      if (src && !this.src.startsWith(ASSET_BASE)) this.src = ASSET_BASE + src;
    });
    themeImg.src = nextSrc;
    themeImg.alt = alt;
  }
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

// Help tabs (Install / Update) with hash anchor support (#install and #how-to-update)
const helpTabs = Array.from(document.querySelectorAll("#help [role='tab']"));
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
  if (location.hash === "#how-to-update") {
    const t = document.getElementById("tab-update");
    if (t) selectHelpTab(t);
  } else if (location.hash === "#install") {
    const t = document.getElementById("tab-install");
    if (t) selectHelpTab(t);
  }
};
window.addEventListener("hashchange", syncHelpHash);
syncHelpHash();

// Lightbox modal for enlarging screenshots (native <dialog> with Esc & click-outside light dismiss)
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxClose = document.getElementById("lightbox-close");

const openLightbox = (src, caption, trigger) => {
  if (!lightbox || !lightboxImg) return;
  const innerImg = trigger ? trigger.querySelector("img") : null;
  const resolved = (innerImg && innerImg.currentSrc) ? innerImg.currentSrc : src;
  lightboxImg.onerror = () => {
    lightboxImg.onerror = null;
    const file = (src || "").split("/").pop();
    if (file) lightboxImg.src = ASSET_BASE + file;
  };
  lightboxImg.src = resolved;
  lightboxImg.alt = caption || "Screenshot preview";
  if (lightboxCaption) lightboxCaption.textContent = caption || "";
  if (!lightbox.open) lightbox.showModal();
};

const closeLightbox = () => {
  if (!lightbox || !lightbox.open) return;
  lightbox.close();
};

if (lightbox) {
  lightbox.addEventListener("close", () => {
    lightbox.returnValue = "";
    if (lightboxImg) lightboxImg.src = "";
  });
  // Fallback for browsers where <dialog closedby="any"> is not yet supported (e.g. Safari)
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    lightbox.addEventListener("click", e => {
      if (e.target === lightbox) closeLightbox();
    });
  }
}

document.querySelectorAll("[data-zoom]").forEach(btn => {
  btn.addEventListener("click", () => openLightbox(btn.dataset.zoom, btn.dataset.caption, btn));
});
if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);

// Single-source release filename helpers (mirrors Get-SetupFileName & Get-UpdateFileName in app\APM.ps1)
const setupFileFromVersion = ver => {
  const s = String(ver || "").trim();
  const vAt = s.indexOf("V");
  const tag = vAt > 0
    ? s.slice(0, vAt).replace(/\./g, "_") + s.slice(vAt)
    : s.replace(/\W/g, "_");
  return `APM_Utility_Setup_${tag}.bat`;
};
const updateFileFromVersion = ver => `APM_Update_${String(ver || "").trim().replace(/\W/g, "_")}.zip`;

const syncFileNamesFromVersion = ver => {
  if (!ver) return;
  const setupFile = setupFileFromVersion(ver);
  const updateFile = updateFileFromVersion(ver);
  document.querySelectorAll(".setup-name").forEach(el => { el.textContent = setupFile; });
  document.querySelectorAll(".update-name").forEach(el => { el.textContent = updateFile; });
};

const initialVerEl = document.querySelector(".version");
if (initialVerEl && initialVerEl.textContent) syncFileNamesFromVersion(initialVerEl.textContent);

// Newest version, its list of changes, and download counts from GitHub Releases (runs ONLY when functional GitHub API consent is granted).
let releasesLoaded = false;
const loadGitHubReleases = () => {
  if (releasesLoaded) return;
  releasesLoaded = true;
  fetch("https://api.github.com/repos/BiLLFOX23/Allen-s-PC-Monitoring-Utility/releases?per_page=100", { cache: "no-store" })
    .then(reply => reply.ok ? reply.json() : Promise.reject(reply.status))
    .then(releases => {
      const published = releases.filter(r => !r.draft && !r.prerelease)
        .sort((a, b) => b.published_at.localeCompare(a.published_at));
      const newest = published.find(r => r.assets.some(f => /^APM_Update/i.test(f.name)));
      if (newest) {
        if (newest.name) {
          document.querySelectorAll(".version").forEach(place => { place.textContent = newest.name; });
          syncFileNamesFromVersion(newest.name);
        }
        const lines = (newest.body || "").split(/\r?\n/).filter(line => /^\s*[-*] /.test(line));
        const notesEl = document.getElementById("notes");
        if (lines.length && notesEl) {
          notesEl.replaceChildren(...lines.map(line => {
            const item = document.createElement("li");
            item.textContent = line.replace(/^\s*[-*] /, "");
            return item;
          }));
        }
      }
      const files = published.flatMap(r => r.assets);
      for (const [id, pattern, nameSelector] of [
        ["setup", /^APM_Utility_Setup|setup/i, ".setup-name"],
        ["update", /^APM_Update/i, ".update-name"]
      ]) {
        const matches = files.filter(f => pattern.test(f.name));
        if (!matches.length) continue;
        const total = matches.reduce((sum, f) => sum + f.download_count, 0);
        const btn = document.getElementById(id);
        if (btn) btn.href = matches[0].browser_download_url;
        if (matches[0].name) {
          document.querySelectorAll(nameSelector).forEach(el => { el.textContent = matches[0].name; });
        }
        const label = document.getElementById(id + "-count");
        if (label) {
          label.textContent = " · " + total.toLocaleString("en") + (total === 1 ? " download" : " downloads");
          label.hidden = false;
        }
      }
    })
    .catch(() => {});
};

// Mandatory 21+ Age Gate + Cookie & Local Storage Banner with Essential-Only Opt-Out
const ageGate = document.getElementById("age-gate");
const ageLegalCheck = document.getElementById("age-legal-check");
const ageConfirm = document.getElementById("age-confirm");
const ageUnder = document.getElementById("age-under");
const ageBlocked = document.getElementById("age-blocked");
const siteShell = document.getElementById("site-shell");
const cookieBanner = document.getElementById("cookie-banner");
const cookieAccept = document.getElementById("cookie-accept");
const cookieEssential = document.getElementById("cookie-essential");
const consentStatus = document.getElementById("consent-status");
const openCookieSettings = document.getElementById("open-cookie-settings");

const readStore = key => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const writeStore = (key, val) => {
  try { localStorage.setItem(key, val); } catch {}
};

const syncCookieBannerState = () => {
  const choice = readStore("apm-cookie-consent");
  if (consentStatus) {
    consentStatus.textContent = choice === "all"
      ? "Functional GitHub Release Info Allowed"
      : (choice === "essential" ? "Essential Only (Opted Out of GitHub API)" : "Essential Only (Pending choice)");
  }
  if (choice === "all") {
    if (cookieBanner) cookieBanner.hidden = true;
    document.documentElement.style.scrollPaddingBottom = "";
    loadGitHubReleases();
  } else if (choice === "essential") {
    if (cookieBanner) cookieBanner.hidden = true;
    document.documentElement.style.scrollPaddingBottom = "";
  } else if (readStore("apm-age-21") === "verified") {
    if (cookieBanner) cookieBanner.hidden = false;
    document.documentElement.style.scrollPaddingBottom = "120px";
  }
};

const lockUnder21 = () => {
  try { sessionStorage.setItem("apm-under-21", "blocked"); } catch {}
  try { localStorage.removeItem("apm-age-21"); } catch {}
  if (ageGate && ageGate.open) ageGate.close();
  if (cookieBanner) cookieBanner.hidden = true;
  if (siteShell) siteShell.hidden = true;
  if (ageBlocked) ageBlocked.hidden = false;
};

if (ageGate) {
  // Prevent Esc from bypassing the 21+ age gate where closedby="none" is unsupported
  ageGate.addEventListener("cancel", e => e.preventDefault());
}
if (ageLegalCheck && ageConfirm) {
  ageLegalCheck.addEventListener("change", () => {
    ageConfirm.disabled = !ageLegalCheck.checked;
  });
}
if (ageUnder) {
  ageUnder.addEventListener("click", lockUnder21);
}
if (ageConfirm) {
  ageConfirm.addEventListener("click", () => {
    if (ageLegalCheck && !ageLegalCheck.checked) return;
    writeStore("apm-age-21", "verified");
    if (ageGate && ageGate.open) ageGate.close();
    syncCookieBannerState();
  });
}
if (cookieAccept) {
  cookieAccept.addEventListener("click", () => {
    writeStore("apm-cookie-consent", "all");
    syncCookieBannerState();
  });
}
if (cookieEssential) {
  cookieEssential.addEventListener("click", () => {
    writeStore("apm-cookie-consent", "essential");
    syncCookieBannerState();
  });
}
if (openCookieSettings) {
  openCookieSettings.addEventListener("click", () => {
    if (cookieBanner) {
      cookieBanner.hidden = false;
      document.documentElement.style.scrollPaddingBottom = "120px";
      if (cookieEssential) cookieEssential.focus();
    }
  });
}

let blockedSession = false;
try { blockedSession = sessionStorage.getItem("apm-under-21") === "blocked"; } catch {}
if (blockedSession) {
  lockUnder21();
} else if (readStore("apm-age-21") === "verified") {
  syncCookieBannerState();
} else if (ageGate && typeof ageGate.showModal === "function") {
  ageGate.showModal();
}
