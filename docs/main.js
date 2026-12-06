/* Envtally 官網：三語切換、主題切換、互動介面示範、分類篩選、捲動動態與 GitHub Releases 下載同步 */

const THEME_KEY = "envtally.site.theme";
const LANG_KEY = "envtally.site.lang";
const REPO = "david0304git/envtally";

/* ── 三語字典（繁中 / 简中 / English）──────────────────── */

const I18N = {
  "zh-TW": {
    "page.title": "Envtally — 電腦上裝了什麼，一次看清",
    "theme.toLight": "切換為淺色",
    "theme.toDark": "切換為深色",
    "nav.intro": "簡介",
    "nav.download": "下載",
    "nav.promo": "宣傳影片",
    "nav.features": "功能",
    "nav.categories": "支援偵測",
    "nav.readonly": "唯讀原則",
    "hero.eyebrow": "MIT 開源 · 100% 唯讀",
    "hero.h1a": "電腦上裝了什麼，",
    "hero.h1b": "一次看清。",
    "hero.lead":
      "Envtally 並行掃描本機開發環境與套件——從 Homebrew、winget、Python、Node.js、Rust，到你早就忘記裝過的 CLI 與 Agent CLI。支援串流版本比對、一鍵複製批次升級指令與重建匯出。",
    "hero.ctaDownload": "立即下載",
    "hero.ctaVideo": "觀看 1 分鐘影片",
    "hero.meta1": "多生態系並行盤點",
    "hero.meta2": "免帳號、無遙測",
    "hero.meta3": "支援繁中 / 簡中 / English",
    "demo.export": "匯出清單",
    "demo.scan": "重新掃描",
    "demo.check": "檢查更新",
    "demo.checking": "檢查中…",
    "demo.os": "系統",
    "demo.arch": "架構",
    "demo.cats": "已偵測",
    "demo.items": "已盤點",
    "demo.outdated": "需更新",
    "demo.colName": "名稱",
    "demo.colInstalled": "已安裝",
    "demo.colSource": "來源",
    "demo.colStatus": "狀態",
    "demo.upToDate": "已最新",
    "demo.querying": "查詢中…",
    "demo.npmGlobal": "npm 全域",
    "demo.diff": "距上次掃描：+1 新增 · ↑2 變更",
    "demo.hint": "點左側分類或按「檢查更新」試玩互動效果",
    "demo.step": "正在查詢上游版本…（{n}/6）",
    "demo.done": "串流檢查完成 · 可一鍵複製批次升級指令",
    "dl.title": "下載 Envtally",
    "dl.versionLine": "目前版本 {tag} · 免費開源、免帳號、附 SHA-256 校驗",
    "dl.versionFiles": "目前版本 {tag} · {n} 個發行檔案 · 免費開源、附 SHA-256 校驗",
    "dl.allReleases": "所有發行檔案（GitHub Releases） →",
    "dl.recommended": "推薦",
    "dl.macArmDesc":
      "原生 arm64 編譯，支援 macOS 11 以上。開啟後拖入「應用程式」，首次請右鍵點「打開」。",
    "dl.macArmBtn": "下載 Apple Silicon 版",
    "dl.macX64Desc":
      "專為 Intel 處理器 Mac 建置，支援 macOS 11 以上。同樣未經商業公證，首次請右鍵點「打開」。",
    "dl.macX64Btn": "下載 Intel 版",
    "dl.winDesc":
      "提供安裝精靈（setup.exe）與 MSI。若跳出 SmartScreen，點「更多資訊 → 仍要執行」即可。",
    "dl.winBtn": "下載 Windows 版",
    "verify.title": "SHA-256 檔案完整性校驗",
    "verify.desc":
      "每個正式 Release 皆由 GitHub Actions 自動產出 SHA256SUMS.txt，下載後可立即比對雜湊值。",
    "verify.view": "查看 SHA256SUMS.txt",
    "verify.copy": "複製指令",
    "verify.copied": "已複製",
    "verify.manual": "請手動複製",
    "promo.title": "1 分鐘認識 Envtally",
    "promo.sub": "從本機環境盤點、串流檢查更新到一鍵匯出重建清單",
    "promo.bar": "Envtally Promo · 60 秒導覽",
    "feat.title": "四個核心工作流",
    "feat.sub": "盤點、比對、批次升級、匯出重建——每一步都清楚透明",
    "feat.1t": "並行盤點",
    "feat.1p":
      "並行掃描本機已安裝的開發環境與套件，沒安裝的自動隱藏。內建本機快取讓 App 秒開，掃描完成自動比對與上次的新增、變更與移除差異。",
    "feat.2t": "串流比對",
    "feat.2p":
      "支援全量或「只檢查此分類」，每完成一個上游來源（Homebrew、PyPI、npm、Chocolatey、rustup、Adoptium、.NET EOL）就即時亮燈。",
    "feat.3t": "批次指令",
    "feat.3p":
      "一鍵合併並複製目前畫面所有過期項目的升級指令（如 brew upgrade a b），維持 100% 唯讀、絕不替你執行。",
    "feat.4t": "重建匯出",
    "feat.4p":
      "一鍵產出完整換機包：Brewfile、choco-packages.config、requirements-*.txt、npm/bun/cargo/gems.sh、global.json 與 REBUILD.md。",
    "cat.title": "目前支援偵測的環境與工具",
    "cat.sub": "支援 nvm / fnm / mise / pyenv / rbenv / asdf 等現代版本管理器",
    "cat.fAll": "全部",
    "cat.fPkg": "套件管理",
    "cat.fLang": "語言環境",
    "cat.fCli": "工具與 CLI",
    "cat.cli": "全域指令",
    "cat.sys": "系統工具",
    "cat.note":
      "同一軟體附帶的多支指令會自動收成同一分類（例如 VirtualBox、R、uv）；npm／bun 全域套件各自歸位，不會在「全域指令」重複出現。",
    "agent.title": "跨分類找出所有 Agent CLI",
    "agent.desc":
      "工具列內建 Agent CLI 篩選，不論是透過 npm、uv、Homebrew 或手動安裝的 AI 代理工具，都能一鍵跨分類列出並附上對應的升級指令。",
    "agent.excl": "＋ 排除 SDK 函式庫，避免雜訊",
    "ro.title": "唯讀與安全，是基本底線",
    "ro.desc":
      "Envtally 的職責是「忠實呈現現況」，而不是在背景替你改動系統。所有匯出腳本皆經過嚴格跳脫，所有上游查詢皆強制 HTTPS。",
    "ro.c1": "絕不自動安裝、升級或移除任何套件，所有指令皆為可複製文字",
    "ro.c2": "不修改 shell 設定檔、PATH、登錄檔或任何系統環境",
    "ro.c3": "唯一寫入磁碟的動作是使用者手動觸發「匯出清單」",
    "ro.c4": "本機掃描全程離線；僅在按下「檢查更新」時連線公開 HTTPS API",
    "ro.c5": "免帳號、無遙測、無背景常駐，採 MIT 授權完全公開原始碼",
    "sponsor.eyebrow": "支持開源開發",
    "sponsor.title": "覺得 Envtally 好用嗎？",
    "sponsor.desc":
      "Envtally 桌面應用免費、無廣告、無遙測，以 MIT 授權公開。你的每一筆贊助都能直接支持持續維護、更多生態系支援，以及未來的 macOS 公證與 Windows 程式碼簽章費用。",
    "sponsor.cta": "在 GitHub Sponsors 支持",
    "sponsor.star": "在 GitHub 給顆星 ★",
    "footer.privacy": "隱私權政策",
    "footer.sponsor": "贊助支持",
    "footer.top": "回到頂部",
  },
  "zh-CN": {
    "page.title": "Envtally — 电脑上装了什么，一次看清",
    "theme.toLight": "切换为浅色",
    "theme.toDark": "切换为深色",
    "nav.intro": "简介",
    "nav.download": "下载",
    "nav.promo": "宣传视频",
    "nav.features": "功能",
    "nav.categories": "支持检测",
    "nav.readonly": "只读原则",
    "hero.eyebrow": "MIT 开源 · 100% 只读",
    "hero.h1a": "电脑上装了什么，",
    "hero.h1b": "一次看清。",
    "hero.lead":
      "Envtally 并行扫描本机开发环境与软件包——从 Homebrew、winget、Python、Node.js、Rust，到你早就忘记装过的 CLI 与 Agent CLI。支持流式版本比对、一键复制批量升级命令与重建导出。",
    "hero.ctaDownload": "立即下载",
    "hero.ctaVideo": "观看 1 分钟视频",
    "hero.meta1": "多生态并行盘点",
    "hero.meta2": "免账号、无遥测",
    "hero.meta3": "支持繁中 / 简中 / English",
    "demo.export": "导出清单",
    "demo.scan": "重新扫描",
    "demo.check": "检查更新",
    "demo.checking": "检查中…",
    "demo.os": "系统",
    "demo.arch": "架构",
    "demo.cats": "已检测",
    "demo.items": "已盘点",
    "demo.outdated": "需更新",
    "demo.colName": "名称",
    "demo.colInstalled": "已安装",
    "demo.colSource": "来源",
    "demo.colStatus": "状态",
    "demo.upToDate": "已最新",
    "demo.querying": "查询中…",
    "demo.npmGlobal": "npm 全局",
    "demo.diff": "距上次扫描：+1 新增 · ↑2 变更",
    "demo.hint": "点左侧分类或按「检查更新」试玩交互效果",
    "demo.step": "正在查询上游版本…（{n}/6）",
    "demo.done": "流式检查完成 · 可一键复制批量升级命令",
    "dl.title": "下载 Envtally",
    "dl.versionLine": "当前版本 {tag} · 免费开源、免账号、附 SHA-256 校验",
    "dl.versionFiles": "当前版本 {tag} · {n} 个发行文件 · 免费开源、附 SHA-256 校验",
    "dl.allReleases": "所有发行文件（GitHub Releases） →",
    "dl.recommended": "推荐",
    "dl.macArmDesc":
      "原生 arm64 编译，支持 macOS 11 及以上。打开后拖入「应用程序」，首次请右键点「打开」。",
    "dl.macArmBtn": "下载 Apple Silicon 版",
    "dl.macX64Desc":
      "专为 Intel 处理器 Mac 构建，支持 macOS 11 及以上。同样未经商业公证，首次请右键点「打开」。",
    "dl.macX64Btn": "下载 Intel 版",
    "dl.winDesc":
      "提供安装向导（setup.exe）与 MSI。如弹出 SmartScreen，点「更多信息 → 仍要运行」即可。",
    "dl.winBtn": "下载 Windows 版",
    "verify.title": "SHA-256 文件完整性校验",
    "verify.desc":
      "每个正式 Release 均由 GitHub Actions 自动生成 SHA256SUMS.txt，下载后可立即核对哈希值。",
    "verify.view": "查看 SHA256SUMS.txt",
    "verify.copy": "复制命令",
    "verify.copied": "已复制",
    "verify.manual": "请手动复制",
    "promo.title": "1 分钟认识 Envtally",
    "promo.sub": "从本机环境盘点、流式检查更新到一键导出重建清单",
    "promo.bar": "Envtally Promo · 60 秒导览",
    "feat.title": "四个核心工作流",
    "feat.sub": "盘点、比对、批量升级、导出重建——每一步都清晰透明",
    "feat.1t": "并行盘点",
    "feat.1p":
      "并行扫描本机已安装的开发环境与软件包，未安装的自动隐藏。内置本地缓存让 App 秒开，扫描完成自动对比与上次的新增、变更与移除差异。",
    "feat.2t": "流式比对",
    "feat.2p":
      "支持全量或「仅检查此分类」，每完成一个上游来源（Homebrew、PyPI、npm、Chocolatey、rustup、Adoptium、.NET EOL）即刻更新。",
    "feat.3t": "批量命令",
    "feat.3p":
      "一键合并并复制当前页面所有过期项目的升级命令（如 brew upgrade a b），坚持 100% 只读、绝不代你执行。",
    "feat.4t": "重建导出",
    "feat.4p":
      "一键生成完整换机包：Brewfile、choco-packages.config、requirements-*.txt、npm/bun/cargo/gems.sh、global.json 与 REBUILD.md。",
    "cat.title": "目前支持检测的环境与工具",
    "cat.sub": "支持 nvm / fnm / mise / pyenv / rbenv / asdf 等现代版本管理器",
    "cat.fAll": "全部",
    "cat.fPkg": "包管理器",
    "cat.fLang": "语言环境",
    "cat.fCli": "工具与 CLI",
    "cat.cli": "全局命令",
    "cat.sys": "系统工具",
    "cat.note":
      "同一软件附带的多条命令会自动收归同一分类（如 VirtualBox、R、uv）；npm／bun 全局包各自归位，不会在「全局命令」重复出现。",
    "agent.title": "跨分类找出所有 Agent CLI",
    "agent.desc":
      "工具栏内置 Agent CLI 筛选，无论通过 npm、uv、Homebrew 还是手动安装的 AI 代理工具，都能一键跨分类列出并附上对应升级命令。",
    "agent.excl": "＋ 排除 SDK 库，避免杂讯",
    "ro.title": "只读与安全，是基本底线",
    "ro.desc":
      "Envtally 的职责是「忠实呈现现状」，而不是在后台替你改动系统。所有导出脚本均经过严格转义，所有上游查询均强制 HTTPS。",
    "ro.c1": "绝不自动安装、升级或卸载任何软件包，所有命令均为可复制文本",
    "ro.c2": "不修改 shell 配置文件、PATH、注册表或任何系统环境",
    "ro.c3": "唯一写入磁盘的操作是用户手动点击「导出清单」",
    "ro.c4": "本机扫描全程离线；仅在点击「检查更新」时连接公开 HTTPS API",
    "ro.c5": "免账号、无遥测、无后台常驻，采用 MIT 协议完全开源",
    "sponsor.eyebrow": "支持开源开发",
    "sponsor.title": "觉得 Envtally 好用吗？",
    "sponsor.desc":
      "Envtally 桌面应用免费、无广告、无遥测，以 MIT 协议开源。你的每一笔赞助都能直接支持持续维护、更多生态支持，以及未来的 macOS 公证与 Windows 代码签名费用。",
    "sponsor.cta": "在 GitHub Sponsors 支持",
    "sponsor.star": "在 GitHub 点个星 ★",
    "footer.privacy": "隐私政策",
    "footer.sponsor": "赞助支持",
    "footer.top": "回到顶部",
  },
  en: {
    "page.title": "Envtally — Everything installed on your machine, at a glance",
    "theme.toLight": "Switch to light theme",
    "theme.toDark": "Switch to dark theme",
    "nav.intro": "Overview",
    "nav.download": "Download",
    "nav.promo": "Video",
    "nav.features": "Features",
    "nav.categories": "Ecosystems",
    "nav.readonly": "Read-Only",
    "hero.eyebrow": "MIT Open Source · 100% Read-Only",
    "hero.h1a": "Everything installed,",
    "hero.h1b": "at a glance.",
    "hero.lead":
      "Envtally scans your local dev environments and packages in parallel — from Homebrew, winget, Python, Node.js, and Rust to forgotten CLI tools and Agent CLIs. Stream live update checks, copy merged upgrade commands, and export rebuild bundles.",
    "hero.ctaDownload": "Download now",
    "hero.ctaVideo": "Watch 1-min video",
    "hero.meta1": "Parallel ecosystem scan",
    "hero.meta2": "No account, no telemetry",
    "hero.meta3": "EN / 繁中 / 简中",
    "demo.export": "Export",
    "demo.scan": "Scan",
    "demo.check": "Check updates",
    "demo.checking": "Checking…",
    "demo.os": "OS",
    "demo.arch": "Arch",
    "demo.cats": "Detected",
    "demo.items": "Items",
    "demo.outdated": "Outdated",
    "demo.colName": "Name",
    "demo.colInstalled": "Installed",
    "demo.colSource": "Source",
    "demo.colStatus": "Status",
    "demo.upToDate": "Up to date",
    "demo.querying": "Checking…",
    "demo.npmGlobal": "npm global",
    "demo.diff": "Since last scan: +1 added · ↑2 changed",
    "demo.hint": "Click a category or “Check updates” to try the live preview",
    "demo.step": "Checking upstream versions… ({n}/6)",
    "demo.done": "Streaming check complete · Ready to copy batch commands",
    "dl.title": "Download Envtally",
    "dl.versionLine": "Current release {tag} · Free, open source, SHA-256 verified",
    "dl.versionFiles": "Current release {tag} · {n} release assets · SHA-256 verified",
    "dl.allReleases": "All release assets (GitHub Releases) →",
    "dl.recommended": "Recommended",
    "dl.macArmDesc":
      "Native arm64 build for macOS 11+. Drag to Applications; right-click → Open on first launch.",
    "dl.macArmBtn": "Download Apple Silicon",
    "dl.macX64Desc":
      "Built for Intel Macs running macOS 11+. Unnotarized ad-hoc build; right-click → Open on first launch.",
    "dl.macX64Btn": "Download Intel Mac",
    "dl.winDesc":
      "Installer (setup.exe) and MSI for Windows 10/11 x64. On SmartScreen, click More info → Run anyway.",
    "dl.winBtn": "Download Windows",
    "verify.title": "SHA-256 Checksum Verification",
    "verify.desc":
      "Every tagged release includes SHA256SUMS.txt generated by GitHub Actions so you can verify file integrity.",
    "verify.view": "View SHA256SUMS.txt",
    "verify.copy": "Copy command",
    "verify.copied": "Copied",
    "verify.manual": "Copy manually",
    "promo.title": "Envtally in 60 Seconds",
    "promo.sub": "Local environment inventory, streaming update checks, and one-click rebuild exports",
    "promo.bar": "Envtally Promo · 60s Tour",
    "feat.title": "Four Core Workflows",
    "feat.sub": "Inventory, compare, batch upgrade, and export — transparent at every step",
    "feat.1t": "Parallel Inventory",
    "feat.1p":
      "Scans installed ecosystems in parallel and hides absent ones. Local cache opens instantly and diffs added, changed, and removed items.",
    "feat.2t": "Streaming Checks",
    "feat.2p":
      "Check all or a single category. Results light up live as Homebrew, PyPI, npm, Chocolatey, rustup, Adoptium, and .NET EOL respond.",
    "feat.3t": "Batch Commands",
    "feat.3p":
      "Merge and copy upgrade commands for every outdated item in view (e.g. brew upgrade a b) while staying 100% read-only.",
    "feat.4t": "Rebuild Export",
    "feat.4p":
      "Generate a complete migration bundle: Brewfile, choco-packages.config, requirements-*.txt, npm/bun/cargo/gems.sh, global.json & REBUILD.md.",
    "cat.title": "Supported Environments & Tools",
    "cat.sub": "Detects nvm, fnm, mise, pyenv, rbenv, and asdf automatically",
    "cat.fAll": "All",
    "cat.fPkg": "Managers",
    "cat.fLang": "Languages",
    "cat.fCli": "Tools & CLI",
    "cat.cli": "Global CLI",
    "cat.sys": "System tools",
    "cat.note":
      "Multi-binary suites (VirtualBox, R, uv) are grouped automatically, and global npm/bun packages stay in their own categories.",
    "agent.title": "Spot Every Agent CLI Across Ecosystems",
    "agent.desc":
      "Filter by Agent CLI to list AI command-line tools installed via npm, uv, Homebrew, or manually — with upgrade commands attached.",
    "agent.excl": "+ Excludes SDK libraries to avoid noise",
    "ro.title": "Read-Only by Design",
    "ro.desc":
      "Envtally reports reality without touching your system. Exported scripts are strictly escaped and upstream checks enforce HTTPS.",
    "ro.c1": "Never installs, upgrades, or removes packages — commands are copy-only text",
    "ro.c2": "Never modifies shell profiles, PATH, registry keys, or system configs",
    "ro.c3": "Only writes to disk when you explicitly click Export",
    "ro.c4": "Local scanning is 100% offline; HTTPS calls happen only when you click Check updates",
    "ro.c5": "No account, no telemetry, no background daemon — MIT licensed",
    "sponsor.eyebrow": "Support open source",
    "sponsor.title": "Find Envtally useful?",
    "sponsor.desc":
      "The Envtally desktop app is free, ad-free, telemetry-free, and MIT licensed. Sponsorships directly support ongoing maintenance, new ecosystems, and future macOS notarization & Windows code signing.",
    "sponsor.cta": "Sponsor on GitHub",
    "sponsor.star": "Star on GitHub ★",
    "footer.privacy": "Privacy",
    "footer.sponsor": "Sponsor",
    "footer.top": "Back to top",
  },
};

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* 隱私模式或沙箱環境可能禁止 localStorage */
  }
}

function detectLang() {
  const forced = new URLSearchParams(location.search).get("lang");
  if (forced && forced in I18N) return forced;
  const saved = readStorage(LANG_KEY);
  if (saved && saved in I18N) return saved;
  const nav = (navigator.language || "zh-TW").toLowerCase();
  if (nav.startsWith("zh-cn") || nav.startsWith("zh-hans")) return "zh-CN";
  if (nav.startsWith("en")) return "en";
  return "zh-TW";
}

let currentLang = detectLang();
let latestTag = "v0.4.1";
let latestAssetCount = 0;
let activeDemoCat = "brew";
let demoBusy = false;

function t(key, params) {
  const dict = I18N[currentLang] || I18N["zh-TW"];
  let text = dict[key] ?? I18N["zh-TW"][key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}

function syncVersionText() {
  const key = latestAssetCount > 0 ? "dl.versionFiles" : "dl.versionLine";
  setText("install-version", t(key, { tag: latestTag, n: latestAssetCount }));
}

const PROMO_VIDEOS = {
  "zh-TW": "envtally-promo-zh-TW.mp4",
  "zh-CN": "envtally-promo-zh-CN.mp4",
  en: "envtally-promo.mp4",
};

function syncPromoVideo(lang) {
  const video = document.getElementById("promo-video");
  const source = document.getElementById("promo-source");
  if (!video || !source) return;
  const target = PROMO_VIDEOS[lang] || PROMO_VIDEOS.en;
  if (source.getAttribute("src") === target) return;

  const wasPlaying = !video.paused && !video.ended;
  const resumeAt = Number.isFinite(video.currentTime) ? video.currentTime : 0;
  source.setAttribute("src", target);
  video.load();
  if (resumeAt > 0 || wasPlaying) {
    video.addEventListener(
      "loadedmetadata",
      () => {
        if (resumeAt > 0 && resumeAt < video.duration) {
          video.currentTime = resumeAt;
        }
        if (wasPlaying) {
          video.play().catch(() => {});
        }
      },
      { once: true },
    );
  }
}

function applyLang(lang) {
  currentLang = lang in I18N ? lang : "zh-TW";
  document.documentElement.lang =
    currentLang === "zh-TW" ? "zh-Hant" : currentLang === "zh-CN" ? "zh-Hans" : "en";
  document.title = t("page.title");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key);
  });

  const select = document.getElementById("lang-select");
  if (select && select.value !== currentLang) select.value = currentLang;

  syncVersionText();
  syncThemeButtonLabel(document.documentElement.dataset.theme || "light");
  syncPromoVideo(currentLang);
  renderDemoRows(activeDemoCat, demoBusy);
}

/* ── 主題 ─────────────────────────────────────────────── */

function preferredTheme() {
  const forced = new URLSearchParams(location.search).get("theme");
  if (forced === "light" || forced === "dark") return forced;
  const saved = readStorage(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function syncThemeButtonLabel(theme) {
  const button = document.getElementById("theme-toggle");
  if (!button) return;
  const label = theme === "dark" ? t("theme.toLight") : t("theme.toDark");
  button.setAttribute("aria-label", label);
  button.title = label;
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  syncThemeButtonLabel(theme);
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
  writeStorage(THEME_KEY, next);
  fadeTheme();
  applyTheme(next);
});

document.getElementById("lang-select")?.addEventListener("change", (event) => {
  const next = event.target.value;
  writeStorage(LANG_KEY, next);
  applyLang(next);
});

window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", () => {
    if (!readStorage(THEME_KEY)) applyTheme(preferredTheme());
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
      latestTag = tag;
      latestAssetCount = assets.length;
      setText("version-label", tag);
      setText("footer-version", tag);
      syncVersionText();
    }
  } catch {
    /* 離線或 API 限流：維持 HTML 內建的當期版本下載連結 */
  }
}

/* ── 互動介面示範（純 DOM API，無 innerHTML）───────────── */

const DEMO_DATA = {
  brew: [
    { name: "ripgrep", ver: "14.1.1", src: "Homebrew", state: "ok" },
    { name: "ffmpeg", ver: "8.0.1", src: "Homebrew", state: "todo", latest: "8.1.0" },
    { name: "git", ver: "2.49.0", src: "Homebrew", state: "ok" },
    { name: "jq", ver: "1.7.1", src: "Homebrew", state: "todo", latest: "1.8.0" },
  ],
  python: [
    { name: "Python", ver: "3.13.6", src: "pyenv", state: "ok" },
    { name: "numpy", ver: "2.3.1", src: "Python 3.13", state: "todo", latest: "2.4.0" },
    { name: "httpx", ver: "0.28.1", src: "Python 3.13", state: "ok" },
    { name: "ruff", ver: "0.9.4", src: "Python 3.13", state: "todo", latest: "0.11.0" },
  ],
  node: [
    { name: "Node.js", ver: "22.14.0", src: "fnm", state: "ok" },
    { name: "typescript", ver: "5.8.2", srcKey: "demo.npmGlobal", state: "todo", latest: "5.9.0" },
    { name: "pnpm", ver: "10.6.0", srcKey: "demo.npmGlobal", state: "ok" },
    { name: "vite", ver: "7.3.8", srcKey: "demo.npmGlobal", state: "ok" },
  ],
  rust: [
    { name: "stable-aarch64", ver: "1.86.0", src: "rustup", state: "ok" },
    { name: "rustup", ver: "1.28.1", src: "rustup", state: "todo", latest: "1.29.0" },
    { name: "cargo-watch", ver: "8.5.3", src: "cargo install", state: "ok" },
    { name: "fd-find", ver: "10.2.0", src: "cargo install", state: "ok" },
  ],
  winget: [
    { name: "Git", ver: "2.47.1", src: "winget", state: "ok" },
    { name: "VS Code", ver: "1.96.2", src: "winget", state: "todo", latest: "1.98.0" },
    { name: "Windows Terminal", ver: "1.21.2", src: "winget", state: "ok" },
    { name: "PowerShell", ver: "7.5.0", src: "winget", state: "ok" },
  ],
  agent: [
    { name: "claude", ver: "1.0.24", srcKey: "demo.npmGlobal", state: "ok", ai: true },
    { name: "codex", ver: "0.18.0", srcKey: "demo.npmGlobal", state: "todo", latest: "0.21.0", ai: true },
    { name: "gemini", ver: "0.9.1", srcKey: "demo.npmGlobal", state: "ok", ai: true },
    { name: "ollama", ver: "0.6.4", src: "Homebrew", state: "todo", latest: "0.6.8", ai: true },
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
    srcSpan.textContent = item.srcKey ? t(item.srcKey) : item.src;

    const stateSpan = document.createElement("span");
    stateSpan.className = pending ? "state" : `state state--${item.state}`;
    const dot = document.createElement("i");
    stateSpan.appendChild(dot);
    const label = pending ? t("demo.querying") : item.latest || t("demo.upToDate");
    stateSpan.appendChild(document.createTextNode(label));

    row.append(nameSpan, verSpan, srcSpan, stateSpan);
    container.appendChild(row);
  });
}

function initDemo() {
  const tabs = document.querySelectorAll("[data-demo-cat]");
  const checkBtn = document.getElementById("demo-check");
  const bar = document.getElementById("demo-bar");
  const statusEl = document.getElementById("demo-status");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const cat = tab.getAttribute("data-demo-cat");
      if (!cat || cat === activeDemoCat) return;
      activeDemoCat = cat;
      tabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderDemoRows(cat, demoBusy);
    });
  });

  if (checkBtn) {
    checkBtn.addEventListener("click", () => {
      if (demoBusy) return;
      demoBusy = true;
      checkBtn.disabled = true;
      checkBtn.textContent = t("demo.checking");
      bar?.classList.add("is-busy");
      renderDemoRows(activeDemoCat, true);

      [
        [240, 2],
        [560, 4],
        [920, 6],
      ].forEach(([delay, n]) => {
        setTimeout(() => {
          if (statusEl) statusEl.textContent = t("demo.step", { n });
        }, delay);
      });

      setTimeout(() => {
        demoBusy = false;
        checkBtn.disabled = false;
        checkBtn.textContent = t("demo.check");
        bar?.classList.remove("is-busy");
        renderDemoRows(activeDemoCat, false);
        if (statusEl) statusEl.textContent = t("demo.done");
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
      btn.textContent = t("verify.copied");
    } catch {
      btn.textContent = t("verify.manual");
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      btn.textContent = t("verify.copy");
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
  [".sponsor-card", 60],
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

function initTechMotion() {
  if (reducedMotion()) return;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (!finePointer) return;

  // 卡片與 Hero 區域跟隨游標光暈
  const glowTargets = document.querySelectorAll(
    ".hero-band, .dl-card, .plate-panel, .verify-box, .sponsor-card, .promo-stage",
  );
  glowTargets.forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // 互動示範視窗微幅 3D 科技透視傾斜
  const shot = document.querySelector(".shot");
  if (shot) {
    shot.addEventListener("pointermove", (e) => {
      const rect = shot.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      shot.style.setProperty("--rx", `${(-ny * 3.2).toFixed(2)}deg`);
      shot.style.setProperty("--ry", `${(nx * 4.2).toFixed(2)}deg`);
    });
    shot.addEventListener("pointerleave", () => {
      shot.style.setProperty("--rx", "0deg");
      shot.style.setProperty("--ry", "0deg");
    });

    // 初次載入觸發一次科技掃描光束
    shot.classList.add("is-scanning");
    setTimeout(() => shot.classList.remove("is-scanning"), 1600);

    // 點擊「檢查更新」時再次觸發掃描光束
    document.getElementById("demo-check")?.addEventListener("click", () => {
      shot.classList.remove("is-scanning");
      void shot.offsetWidth;
      shot.classList.add("is-scanning");
      setTimeout(() => shot.classList.remove("is-scanning"), 1600);
    });
  }
}

function applyDetectedOS(os) {
  if (!os) return;
  const cards = document.querySelectorAll("[data-os-card]");
  cards.forEach((card) => {
    const isMatch = card.getAttribute("data-os-card") === os;
    card.classList.toggle("dl-card--featured", isMatch);
    const btn = card.querySelector(".dl-card__btn");
    if (btn) btn.classList.toggle("btn--primary", isMatch);
    const badge = card.querySelector(".dl-badge");
    if (badge) {
      badge.classList.toggle("dl-badge--amber", isMatch);
      if (isMatch) {
        badge.setAttribute("data-i18n", "dl.recommended");
        badge.textContent = t("dl.recommended");
      } else {
        badge.removeAttribute("data-i18n");
        badge.textContent = badge.getAttribute("data-default-badge") || "";
      }
    }
  });

  const kbd = document.getElementById("hero-os-kbd");
  if (kbd) {
    if (os === "win") kbd.textContent = "Windows .exe";
    else if (os === "mac-x64") kbd.textContent = "Intel Mac .dmg";
    else if (os === "mac-arm") kbd.textContent = "Apple Silicon .dmg";
  }

  const verifyCmd = document.getElementById("verify-cmd");
  if (verifyCmd) {
    verifyCmd.textContent =
      os === "win"
        ? "Get-FileHash .\\Envtally_*_x64-setup.exe -Algorithm SHA256"
        : "shasum -a 256 -c SHA256SUMS.txt --ignore-missing";
  }
}

function initOSDetect() {
  const forced = new URLSearchParams(location.search).get("os");
  if (forced === "win" || forced === "mac-arm" || forced === "mac-x64") {
    applyDetectedOS(forced);
    return;
  }

  const ua = navigator.userAgent || "";
  const plat = (navigator.userAgentData?.platform || navigator.platform || "").toLowerCase();

  if (plat.includes("win") || /Windows/i.test(ua)) {
    applyDetectedOS("win");
    return;
  }

  if (plat.includes("mac") || (/Macintosh|Mac OS X/i.test(ua) && !/iPhone|iPad|iPod/i.test(ua))) {
    applyDetectedOS("mac-arm");
    if (navigator.userAgentData?.getHighEntropyValues) {
      navigator.userAgentData
        .getHighEntropyValues(["architecture"])
        .then((info) => {
          if (info?.architecture === "x86") applyDetectedOS("mac-x64");
          else if (info?.architecture === "arm") applyDetectedOS("mac-arm");
        })
        .catch(() => {});
    }
  }
}

function initAds() {
  const slots = document.querySelectorAll("ins.adsbygoogle");
  slots.forEach(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // ignore if blocked by adblocker or not yet loaded
    }
  });
}

try {
  document.documentElement.classList.add("js");
  applyLang(currentLang);
  initOSDetect();
  initReveal();
  initTopbar();
  initCounts();
  initDemo();
  initCategoryFilter();
  initCopyVerify();
  initTechMotion();
  initAds();
} catch {
  document.documentElement.classList.remove("js");
}

loadLatest();
