/* Envtally 官網：主題切換 + 從 GitHub API 取得最新版本的下載連結 */

const THEME_KEY = "envtally.site.theme";
const REPO = "david0304git/envtally";

/* ── 主題 ─────────────────────────────────────────────── */

function readStoredTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function saveStoredTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* 隱私模式或沙箱環境可能禁止 localStorage */
  }
}

function preferredTheme() {
  // ?theme=light|dark 可強制指定（截圖與分享連結用，不寫入 localStorage）
  const forced = new URLSearchParams(location.search).get("theme");
  if (forced === "light" || forced === "dark") return forced;
  const saved = readStoredTheme();
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const button = document.getElementById("theme-toggle");
  if (button) {
    button.setAttribute("aria-label", theme === "dark" ? "切換為淺色" : "切換為深色");
    button.title = button.getAttribute("aria-label");
  }
}

applyTheme(preferredTheme());

/* 切換主題時短暫開啟顏色過渡（只在 html 加 class，不寫 inline style，符合嚴格 CSP） */
let themeFadeTimer = 0;

function fadeTheme() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  root.classList.add("theme-fade");
  clearTimeout(themeFadeTimer);
  themeFadeTimer = setTimeout(() => root.classList.remove("theme-fade"), 320);
}

document.getElementById("theme-toggle")?.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  saveStoredTheme(next);
  fadeTheme();
  applyTheme(next);
});

/* 跟隨系統變化（使用者沒有手動選過時） */
window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", () => {
    if (!readStoredTheme()) applyTheme(preferredTheme());
  });

/* ── 最新版本與下載連結 ───────────────────────────────── */

const RELEASES = `https://api.github.com/repos/${REPO}/releases/latest`;

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function pickAsset(assets, patterns) {
  for (const pattern of patterns) {
    const hit = assets.find((asset) => pattern.test(asset.name));
    if (hit) return hit;
  }
  return null;
}

function isSafeGitHubDownload(url) {
  return typeof url === "string" && url.startsWith(`https://github.com/${REPO}/releases/download/`);
}

async function loadLatest() {
  try {
    const response = await fetch(RELEASES, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) return;
    const release = await response.json();
    const assets = Array.isArray(release.assets) ? release.assets : [];

    const mac = pickAsset(assets, [/aarch64\.dmg$/i, /\.dmg$/i]);
    const win = pickAsset(assets, [/x64-setup\.exe$/i, /\.exe$/i, /\.msi$/i]);

    if (mac && isSafeGitHubDownload(mac.browser_download_url)) {
      const link = document.getElementById("dl-mac");
      if (link) link.href = mac.browser_download_url;
    }
    if (win && isSafeGitHubDownload(win.browser_download_url)) {
      const link = document.getElementById("dl-win");
      if (link) link.href = win.browser_download_url;
    }

    // 同步版本字串（標題、安裝區、頁尾）
    const tag = typeof release.tag_name === "string" ? release.tag_name : "";
    if (tag) {
      setText("version-label", tag);
      setText("footer-version", tag);
      setText(
        "install-version",
        assets.length > 0 ? `目前版本 ${tag} · ${assets.length} 個檔案` : `目前版本 ${tag}`,
      );
    }
    // 副檔名提示跟著實際檔案走
    const macKbd = document.querySelector("#dl-mac .kbd");
    const winKbd = document.querySelector("#dl-win .kbd");
    if (mac && macKbd) macKbd.textContent = mac.name.match(/\.(dmg|zip)$/i)?.[0] ?? ".dmg";
    if (win && winKbd) winKbd.textContent = win.name.match(/\.(exe|msi)$/i)?.[0] ?? ".exe";
  } catch {
    /* 離線或 API 限流：維持 HTML 內建的當期版本下載連結 */
  }
}

/* 除錯用：?debug=1 會在頁尾顯示實際視窗寬度 */
if (new URLSearchParams(location.search).get("debug") === "1") {
  const el = document.getElementById("footer-version");
  const paint = () => {
    if (el) el.textContent = `${innerWidth}×${innerHeight} · dpr ${devicePixelRatio}`;
  };
  paint();
  addEventListener("resize", paint);
}

/* ── 動態：捲動進場、數字計數、頂欄陰影 ───────────────── */

const REVEAL_GROUPS = [
  [".section-head", 0],
  [".cols .col", 90],
  [".section-pad > .plate-panel", 60],
  [".readonly", 50],
  [".checks li", 55],
  [".install .card", 90],
  [".limits p", 50],
  ["footer .footer__inner", 60],
];

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function initReveal() {
  const targets = [];
  for (const [selector, step] of REVEAL_GROUPS) {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.setAttribute("data-reveal", "");
      el.style.setProperty("--reveal-delay", `${Math.min(index, 5) * step}ms`);
      targets.push(el);
    });
  }
  if (!targets.length) return;
  /* 進場完成後移除標記，否則 [data-reveal].is-visible 的 transform 會蓋掉 hover 效果 */
  const reveal = (el) => {
    el.classList.add("is-visible");
    const delay = parseFloat(el.style.getPropertyValue("--reveal-delay")) || 0;
    setTimeout(() => {
      el.removeAttribute("data-reveal");
      el.classList.remove("is-visible");
    }, delay + 700);
  };
  if (reducedMotion() || !("IntersectionObserver" in window)) {
    targets.forEach(reveal);
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveal(entry.target);
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -4% 0px", threshold: 0.08 },
  );
  targets.forEach((el) => observer.observe(el));
}

/* 示範面板的大數字：捲到可見時由 0 數上去 */
function initCounts() {
  const nodes = document.querySelectorAll("[data-count]");
  if (!nodes.length || reducedMotion() || !("IntersectionObserver" in window)) return;

  const run = (el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const duration = 1100;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = String(target);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        run(entry.target);
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.5 },
  );
  nodes.forEach((el) => observer.observe(el));
}

/* 頂欄捲動後加深陰影 */
function initTopbar() {
  const topbar = document.querySelector(".topbar");
  if (!topbar) return;
  const sync = () => topbar.classList.toggle("is-scrolled", scrollY > 6);
  sync();
  addEventListener("scroll", sync, { passive: true });
}

try {
  document.documentElement.classList.add("js");
  initReveal();
  initTopbar();
  initCounts();
} catch {
  /* 動畫是加分項：失敗就維持全部可見，不留白畫面 */
  document.documentElement.classList.remove("js");
}

loadLatest();
