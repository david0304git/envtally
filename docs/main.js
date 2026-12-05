/* Envtally 官網：主題切換、互動介面示範、分類篩選、捲動動態與 GitHub Releases 下載同步 */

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

window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", () => {
    if (!readStoredTheme()) applyTheme(preferredTheme());
  });

/* ── 最新版本與多平台下載連結 ─────────────────────────── */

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

function bindDownload(id, asset, extRegex, fallbackExt) {
  if (!asset || !isSafeGitHubDownload(asset.browser_download_url)) return;
  const link = document.getElementById(id);
  if (!link) return;
  link.href = asset.browser_download_url;
  const kbd = link.querySelector(".kbd");
  if (kbd && extRegex) {
    kbd.textContent = asset.name.match(extRegex)?.[0] ?? fallbackExt;
  }
}

async function loadLatest() {
  try {
    const response = await fetch(RELEASES, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) return;
    const release = await response.json();
    const assets = Array.isArray(release.assets) ? release.assets : [];

    const macArm = pickAsset(assets, [/aarch64\.dmg$/i, /arm64\.dmg$/i]);
    const macX64 = pickAsset(assets, [/x64\.dmg$/i, /x86_64\.dmg$/i]);
    const win = pickAsset(assets, [/x64-setup\.exe$/i, /\.exe$/i, /\.msi$/i]);
    const sha256 = pickAsset(assets, [/^SHA256SUMS\.txt$/i]);

    bindDownload("dl-mac", macArm, /\.(dmg|zip)$/i, ".dmg");
    bindDownload("dl-mac-x64", macX64, /\.(dmg|zip)$/i, ".dmg");
    bindDownload("dl-win", win, /\.(exe|msi)$/i, ".exe");
    bindDownload("dl-sha256", sha256, null, "");

    const tag = typeof release.tag_name === "string" ? release.tag_name : "";
    if (tag) {
      setText("version-label", tag);
      setText("footer-version", tag);
      setText(
        "install-version",
        assets.length > 0 ? `目前版本 ${tag} · ${assets.length} 個檔案` : `目前版本 ${tag}`,
      );
    }
  } catch {
    /* 離線或 API 限流：維持 HTML 內建的當期版本下載連結 */
  }
}

/* ── 互動介面示範（純 DOM API，無 innerHTML）───────────── */

const DEMO_DATA = {
  brew: [
    { name: "ripgrep", ver: "14.1.1", src: "Homebrew", state: "ok", label: "已最新" },
    { name: "ffmpeg", ver: "8.0.1", src: "Homebrew", state: "todo", label: "8.1.0" },
    { name: "git", ver: "2.49.0", src: "Homebrew", state: "ok", label: "已最新" },
    { name: "jq", ver: "1.7.1", src: "Homebrew", state: "todo", label: "1.8.0" },
  ],
  python: [
    { name: "Python", ver: "3.13.6", src: "pyenv", state: "ok", label: "已最新" },
    { name: "numpy", ver: "2.3.1", src: "Python 3.13", state: "todo", label: "2.4.0" },
    { name: "httpx", ver: "0.28.1", src: "Python 3.13", state: "ok", label: "已最新" },
    { name: "ruff", ver: "0.9.4", src: "Python 3.13", state: "todo", label: "0.11.0" },
  ],
  node: [
    { name: "Node.js", ver: "22.14.0", src: "fnm", state: "ok", label: "已最新" },
    { name: "typescript", ver: "5.8.2", src: "npm 全域", state: "todo", label: "5.9.0" },
    { name: "pnpm", ver: "10.6.0", src: "npm 全域", state: "ok", label: "已最新" },
    { name: "vite", ver: "7.3.8", src: "npm 全域", state: "ok", label: "已最新" },
  ],
  rust: [
    { name: "stable-aarch64", ver: "1.86.0", src: "rustup", state: "ok", label: "已最新" },
    { name: "rustup", ver: "1.28.1", src: "rustup", state: "todo", label: "1.29.0" },
    { name: "cargo-watch", ver: "8.5.3", src: "cargo install", state: "ok", label: "已最新" },
    { name: "fd-find", ver: "10.2.0", src: "cargo install", state: "ok", label: "已最新" },
  ],
  winget: [
    { name: "Git", ver: "2.47.1", src: "winget", state: "ok", label: "已最新" },
    { name: "VS Code", ver: "1.96.2", src: "winget", state: "todo", label: "1.98.0" },
    { name: "Windows Terminal", ver: "1.21.2", src: "winget", state: "ok", label: "已最新" },
    { name: "PowerShell", ver: "7.5.0", src: "winget", state: "ok", label: "已最新" },
  ],
  agent: [
    { name: "claude", ver: "1.0.24", src: "npm 全域", state: "ok", label: "已最新", ai: true },
    { name: "codex", ver: "0.18.0", src: "npm 全域", state: "todo", label: "0.21.0", ai: true },
    { name: "gemini", ver: "0.9.1", src: "npm 全域", state: "ok", label: "已最新", ai: true },
    { name: "ollama", ver: "0.6.4", src: "Homebrew", state: "todo", label: "0.6.8", ai: true },
  ],
};

function renderDemoRows(category, pending) {
  const container = document.getElementById("demo-rows");
  const rows = DEMO_DATA[category];
  if (!container || !rows) return;
  container.textContent = "";

  rows.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "trow is-switching";
    row.style.setProperty("animation-delay", `${index * 45}ms`);

    const nameSpan = document.createElement("span");
    nameSpan.className = "name";
    nameSpan.textContent = item.name;
    if (item.ai) {
      const tag = document.createElement("span");
      tag.className = "tag-ai";
      tag.textContent = "AI";
      nameSpan.appendChild(tag);
    }

    const verSpan = document.createElement("span");
    verSpan.className = "mono";
    verSpan.textContent = item.ver;

    const srcSpan = document.createElement("span");
    srcSpan.className = "src";
    srcSpan.textContent = item.src;

    const stateSpan = document.createElement("span");
    stateSpan.className = pending ? "state" : `state state--${item.state}`;
    const dot = document.createElement("i");
    stateSpan.appendChild(dot);
    stateSpan.appendChild(document.createTextNode(pending ? "查詢中…" : item.label));

    row.append(nameSpan, verSpan, srcSpan, stateSpan);
    container.appendChild(row);
  });
}

function initDemo() {
  let activeCat = "brew";
  let busy = false;
  const tabs = document.querySelectorAll("[data-demo-cat]");
  const checkBtn = document.getElementById("demo-check");
  const bar = document.getElementById("demo-bar");
  const statusEl = document.getElementById("demo-status");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const cat = tab.getAttribute("data-demo-cat");
      if (!cat || cat === activeCat) return;
      activeCat = cat;
      tabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderDemoRows(cat, busy);
    });
  });

  if (checkBtn) {
    checkBtn.addEventListener("click", () => {
      if (busy) return;
      busy = true;
      checkBtn.disabled = true;
      checkBtn.textContent = "檢查中…";
      bar?.classList.add("is-busy");
      renderDemoRows(activeCat, true);

      const steps = [
        [240, "正在查詢上游版本…（2/6）"],
        [560, "正在查詢上游版本…（4/6）"],
        [920, "正在查詢上游版本…（6/6）"],
      ];
      steps.forEach(([delay, msg]) => {
        setTimeout(() => {
          if (statusEl) statusEl.textContent = msg;
        }, delay);
      });

      setTimeout(() => {
        busy = false;
        checkBtn.disabled = false;
        checkBtn.textContent = "檢查更新";
        bar?.classList.remove("is-busy");
        renderDemoRows(activeCat, false);
        if (statusEl) statusEl.textContent = "串流檢查完成 · 可一鍵複製批次升級指令";
      }, 1150);
    });
  }
}

/* ── 分類篩選器 + 複製校驗指令 ─────────────────────────── */

function initCategoryFilter() {
  const buttons = document.querySelectorAll("[data-cat-filter]");
  const chips = document.querySelectorAll("#category-chips .chip");
  if (!buttons.length || !chips.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const group = btn.getAttribute("data-cat-filter");
      buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
      chips.forEach((chip) => {
        const match = group === "all" || chip.getAttribute("data-group") === group;
        chip.classList.toggle("is-dimmed", !match);
      });
    });
  });
}

function initCopyVerify() {
  const btn = document.getElementById("copy-verify");
  const cmd = document.getElementById("verify-cmd");
  if (!btn || !cmd) return;
  let timer = 0;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(cmd.textContent || "");
      btn.textContent = "已複製";
    } catch {
      btn.textContent = "請手動複製";
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      btn.textContent = "複製指令";
    }, 2000);
  });
}

/* ── 動態：捲動進場、數字計數、頂欄進度條 ─────────────── */

const REVEAL_GROUPS = [
  [".section-head", 0],
  [".dl-card", 85],
  [".verify-box", 70],
  [".promo-stage", 60],
  [".cols .col", 80],
  [".section-pad > .plate-panel", 60],
  [".readonly", 50],
  [".checks li", 50],
  [".limits p", 45],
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

function initCounts() {
  const nodes = document.querySelectorAll("[data-count]");
  if (!nodes.length || reducedMotion() || !("IntersectionObserver" in window)) return;

  const run = (el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const duration = 950;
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

function initTopbar() {
  const topbar = document.querySelector(".topbar");
  const progress = document.getElementById("scroll-progress");
  if (!topbar) return;
  const sync = () => {
    topbar.classList.toggle("is-scrolled", scrollY > 6);
    if (progress && !reducedMotion()) {
      const max = document.documentElement.scrollHeight - innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    }
  };
  sync();
  addEventListener("scroll", sync, { passive: true });
}

try {
  document.documentElement.classList.add("js");
  initReveal();
  initTopbar();
  initCounts();
  initDemo();
  initCategoryFilter();
  initCopyVerify();
} catch {
  document.documentElement.classList.remove("js");
}

loadLatest();
