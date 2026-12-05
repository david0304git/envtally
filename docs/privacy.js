/* Envtally 隱私權政策頁：與首頁同步三語與深淺色主題 */

const THEME_KEY = "envtally.site.theme";
const LANG_KEY = "envtally.site.lang";

const PRIVACY_I18N = {
  "zh-TW": {
    title: "隱私權政策 — Envtally",
    backHome: "返回首頁",
    toLight: "切換為淺色",
    toDark: "切換為深色",
    htmlLang: "zh-Hant",
  },
  "zh-CN": {
    title: "隐私政策 — Envtally",
    backHome: "返回首页",
    toLight: "切换为浅色",
    toDark: "切换为深色",
    htmlLang: "zh-Hans",
  },
  en: {
    title: "Privacy Policy — Envtally",
    backHome: "Back to home",
    toLight: "Switch to light theme",
    toDark: "Switch to dark theme",
    htmlLang: "en",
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
    /* ignore */
  }
}

function detectLang() {
  const forced = new URLSearchParams(location.search).get("lang");
  if (forced && forced in PRIVACY_I18N) return forced;
  const saved = readStorage(LANG_KEY);
  if (saved && saved in PRIVACY_I18N) return saved;
  const nav = (navigator.language || "zh-TW").toLowerCase();
  if (nav.startsWith("zh-cn") || nav.startsWith("zh-hans")) return "zh-CN";
  if (nav.startsWith("en")) return "en";
  return "zh-TW";
}

function preferredTheme() {
  const forced = new URLSearchParams(location.search).get("theme");
  if (forced === "light" || forced === "dark") return forced;
  const saved = readStorage(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

let currentLang = detectLang();

function syncThemeButtonLabel(theme) {
  const button = document.getElementById("theme-toggle");
  if (!button) return;
  const dict = PRIVACY_I18N[currentLang] || PRIVACY_I18N["zh-TW"];
  const label = theme === "dark" ? dict.toLight : dict.toDark;
  button.setAttribute("aria-label", label);
  button.title = label;
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  syncThemeButtonLabel(theme);
}

function applyLang(lang) {
  currentLang = lang in PRIVACY_I18N ? lang : "zh-TW";
  const dict = PRIVACY_I18N[currentLang];
  document.documentElement.lang = dict.htmlLang;
  document.title = dict.title;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key && key in dict) el.textContent = dict[key];
  });

  document.querySelectorAll("article[data-lang]").forEach((article) => {
    article.hidden = article.getAttribute("data-lang") !== currentLang;
  });

  const select = document.getElementById("lang-select");
  if (select && select.value !== currentLang) select.value = currentLang;

  syncThemeButtonLabel(document.documentElement.dataset.theme || "light");
}

applyTheme(preferredTheme());
applyLang(currentLang);

document.getElementById("lang-select")?.addEventListener("change", (e) => {
  const next = e.target.value;
  writeStorage(LANG_KEY, next);
  applyLang(next);
});

document.getElementById("theme-toggle")?.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  writeStorage(THEME_KEY, next);
  applyTheme(next);
});
