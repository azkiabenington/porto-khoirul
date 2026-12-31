// Feature-detect native popover before loading the polyfill on older browsers.
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@0.5.3/dist/popover.min.js").catch(() => {});
}

const header = document.querySelector(".site-header");
const headerInner = header?.querySelector(".header-inner");
const siteMenu = document.querySelector("#site-menu");
const themeMeta = document.querySelector('meta[name="color-scheme"]');
const themeToggle = document.querySelector("#theme-toggle");

// Collapse header nav to a popover only when the inline row cannot fit.
let lastHeaderWidth = 0;
function syncHeaderLayout(force = false) {
  if (!header || !headerInner || !siteMenu) return;

  const currentWidth = headerInner.getBoundingClientRect().width;
  const wasWide = header.classList.contains("is-wide");
  if (!force && !wasWide && currentWidth <= lastHeaderWidth) {
    lastHeaderWidth = currentWidth;
    return;
  }
  lastHeaderWidth = currentWidth;

  let wasOpen = false;
  if (!wasWide) {
    try {
      wasOpen = siteMenu.matches(":popover-open");
    } catch {}
  }
  header.classList.add("is-measuring", "is-wide");
  siteMenu.removeAttribute("popover");

  const fits = headerInner.scrollWidth <= headerInner.clientWidth;
  if (!fits) {
    header.classList.remove("is-wide");
    siteMenu.setAttribute("popover", "auto");
    if (wasOpen && typeof siteMenu.showPopover === "function") {
      try {
        siteMenu.showPopover();
      } catch {}
    }
  }

  requestAnimationFrame(() => header.classList.remove("is-measuring"));
}

if (header && headerInner && siteMenu) {
  const observer = new ResizeObserver(() => syncHeaderLayout(false));
  observer.observe(header);
  observer.observe(siteMenu);
  syncHeaderLayout(true);

  siteMenu.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    if (!header.classList.contains("is-wide") && typeof siteMenu.hidePopover === "function") {
      try {
        siteMenu.hidePopover();
      } catch {}
    }
  });
}

// Two-state color scheme toggle: store only overrides that diverge from the OS.
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function getStoredScheme() {
  try {
    const value = localStorage.getItem("color-scheme");
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function getRenderedScheme() {
  return getStoredScheme() ?? (systemDark.matches ? "dark" : "light");
}

function applyScheme(value) {
  if (!themeMeta) return;
  themeMeta.content = value ?? "light dark";
}

if (themeToggle && themeMeta) {
  themeToggle.addEventListener("click", () => {
    const target = getRenderedScheme() === "dark" ? "light" : "dark";
    const systemScheme = systemDark.matches ? "dark" : "light";

    try {
      if (target === systemScheme) {
        localStorage.removeItem("color-scheme");
        applyScheme(null);
      } else {
        localStorage.setItem("color-scheme", target);
        applyScheme(target);
      }
    } catch {
      applyScheme(target === systemScheme ? null : target);
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === "color-scheme") {
      applyScheme(getStoredScheme());
    }
  });
}

// Project language filter and keyword search.
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
const searchInput = document.querySelector("#cari-proyek");
const projectRows = Array.from(document.querySelectorAll("#daftar-proyek .project-row"));
const emptyState = document.querySelector("#project-empty");
const statusLine = document.querySelector("#project-status");
const resetButton = document.querySelector("#reset-filter");

let activeFilter = "all";

function updateProjects() {
  const query = (searchInput?.value ?? "").trim().toLowerCase();
  let visibleCount = 0;

  for (const row of projectRows) {
    const lang = row.dataset.lang ?? "";
    const haystack = `${row.dataset.search ?? ""} ${row.textContent ?? ""}`.toLowerCase();
    const matchesLang = activeFilter === "all" || lang === activeFilter;
    const matchesQuery = query === "" || haystack.includes(query);
    const visible = matchesLang && matchesQuery;

    row.hidden = !visible;
    if (visible) visibleCount += 1;
  }

  if (emptyState) {
    emptyState.hidden = visibleCount > 0;
  }
  if (statusLine) {
    statusLine.textContent = `Menampilkan ${visibleCount} dari ${projectRows.length} proyek.`;
  }
}

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter ?? "all";
    for (const item of filterButtons) {
      item.setAttribute("aria-pressed", String(item === button));
    }
    updateProjects();
  });
}

searchInput?.addEventListener("input", updateProjects);

resetButton?.addEventListener("click", () => {
  activeFilter = "all";
  if (searchInput) searchInput.value = "";
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === "all"));
  }
  updateProjects();
  searchInput?.focus();
});

// Copy email action with explicit fallback message.
const copyEmailButton = document.querySelector("#copy-email");
const copyStatus = document.querySelector("#copy-status");

if (copyEmailButton && copyStatus) {
  copyEmailButton.addEventListener("click", async () => {
    const email = copyEmailButton.dataset.email ?? "";
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
      copyStatus.textContent = `Email ${email} sudah disalin.`;
    } catch {
      copyStatus.textContent = `Gagal menyalin otomatis. Salin manual: ${email}`;
    }
  });
}

const yearEl = document.querySelector("#year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
