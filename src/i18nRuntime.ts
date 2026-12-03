import type { T } from "./i18nContext";

const SOURCE_KEYS: Record<string, string> = {
  "npm 全域": "src.npmGlobal",
  "bun 全域": "src.bunGlobal",
  "macOS 內建": "src.macosBuiltin",
  "系統內建": "src.systemBuiltin",
  "系統安裝": "src.systemInstall",
  "Xcode 命令列工具": "src.xcodeClt",
  "python.org 安裝": "src.pythonOrg",
  "框架安裝": "src.framework",
  "Deno 安裝器": "src.denoInstaller",
  "Bun 安裝器": "src.bunInstaller",
  "Go 安裝器": "src.goInstaller",
  "其他來源": "src.other",
  ".NET 執行階段": "src.dotnetRuntime",
};

/** 翻譯後端產出的來源標籤（保留原始 Item.key 不受語言影響） */
export function localizeSource(source: string, t: T): string {
  const direct = SOURCE_KEYS[source];
  if (direct) return t(direct);

  // Python 3.13.6（macOS 內建） / Python 3.14.0（Homebrew）
  const pyMatch = /^(Python\s+[\d.]+)（(.+)）$/.exec(source);
  if (pyMatch) {
    const [, prefix, inner] = pyMatch;
    const translatedInner = SOURCE_KEYS[inner] ? t(SOURCE_KEYS[inner]) : inner;
    return t("src.pythonTagged", { prefix, tag: translatedInner });
  }
  return source;
}

/** 翻譯版本欄位中的「未知」 */
export function localizeVersion(version: string, t: T): string {
  return version === "未知" ? t("version.unknown") : version;
}

/** 翻譯群組收合摘要（例如 "12 個指令" / "8 個套件"） */
export function localizeHeadline(headline: string | null, t: T): string | null {
  if (!headline) return null;
  const cmdMatch = /^(\d+)\s*個指令$/.exec(headline);
  if (cmdMatch) return t("headline.commands", { n: cmdMatch[1] });
  const pkgMatch = /^(\d+)\s*個套件$/.exec(headline);
  if (pkgMatch) return t("headline.packages", { n: pkgMatch[1] });
  return headline;
}

/** 翻譯常見的後端警告訊息（保留未命中的原始錯誤細節） */
export function localizeWarning(warning: string, t: T): string {
  const skipMatch = /^找不到\s+(.+?)，跳過\s+(.+?)\s+版本檢查$/.exec(warning);
  if (skipMatch) {
    return t("warn.skipMissing", { tool: skipMatch[1], target: skipMatch[2] });
  }
  const eolTargetMatch = /^\.NET\s+(\S+)\s+已停止支援（EOL），建議移到\s+(.+)$/.exec(warning);
  if (eolTargetMatch) {
    return t("warn.dotnetEolTarget", {
      channel: eolTargetMatch[1],
      target: eolTargetMatch[2].replace("（LTS）", " (LTS)"),
    });
  }
  const eolMatch = /^\.NET\s+(\S+)\s+已停止支援（EOL）$/.exec(warning);
  if (eolMatch) {
    return t("warn.dotnetEol", { channel: eolMatch[1] });
  }
  const maxItemsMatch = /^PATH 上的指令超過\s+(\d+)\s+個，只列出前\s+(\d+)\s+個$/.exec(warning);
  if (maxItemsMatch) {
    return t("warn.cliLimit", { n: maxItemsMatch[1] });
  }
  const goLimitMatch = /^GOPATH\/bin 有\s+(\d+)\s+個執行檔，只列出前\s+(\d+)\s+個$/.exec(warning);
  if (goLimitMatch) {
    return t("warn.goLimit", { total: goLimitMatch[1], max: goLimitMatch[2] });
  }
  return warning;
}
