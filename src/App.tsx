import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  checkUpdates,
  exportRebuild,
  onUpdateProgress,
  openReleasePage,
  revealInFinder,
  scanLocal,
} from "./api";
import { buildBatchUpdateScript } from "./batchUpdate";
import {
  checkForAppUpdate,
  installAndRelaunch,
  type InstallStage,
  type ResolvedAppUpdate,
} from "./updater";
import {
  diffInventories,
  loadCachedInventory,
  loadCachedUpdates,
  saveCachedInventory,
  saveCachedUpdates,
  type InventoryDiff,
} from "./cache";
import EcosystemRail from "./components/EcosystemRail";
import Inspector from "./components/Inspector";
import InventoryTable from "./components/InventoryTable";
import SpecPlate from "./components/SpecPlate";
import Toolbar from "./components/Toolbar";
import { LANGS, type Lang } from "./i18n";
import { LangProvider, useT } from "./i18nContext";
import { localizeSource, localizeWarning } from "./i18nRuntime";
import {
  ALL_SCOPE,
  buildView,
  ecoLabel,
  formatTime,
  kindKey,
  resolveRows,
  type Row,
  type SortDir,
  type SortKey,
  type StatusFilter,
} from "./rows";
import { matchesQuery } from "./search";
import { SettingsContext, useSettings, type SettingsValue } from "./settings";
import type { ExportResult, Inventory, Patch, UpdateProgress, Updates } from "./types";
import {
  applyThemeMode,
  readLang,
  readThemeMode,
  saveLang,
  saveThemeMode,
  type ThemeMode,
} from "./theme";

export default function App() {
  const [lang, setLangState] = useState<Lang>(readLang);
  const [theme, setThemeState] = useState<ThemeMode>(readThemeMode);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    saveLang(next);
  }, []);
  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    saveThemeMode(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    applyThemeMode(theme);
    if (theme !== "auto" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyThemeMode("auto");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  const settings = useMemo<SettingsValue>(
    () => ({ lang, theme, setLang, setTheme }),
    [lang, theme, setLang, setTheme],
  );

  return (
    <SettingsContext.Provider value={settings}>
      <LangProvider lang={lang}>
        <Workspace />
      </LangProvider>
    </SettingsContext.Provider>
  );
}

/** 把單一生態系的串流進度合併進既有 Updates（只覆蓋該分類，保留其他分類狀態） */
function mergeProgress(prev: Updates | null, progress: UpdateProgress): Updates {
  const eco = progress.ecosystem;
  const prefix = `${eco}|`;
  const existingPatches = (prev?.patches ?? []).filter((patch) => !patch.key.startsWith(prefix));
  const existingChecked = (prev?.checkedEcosystems ?? []).filter((id) => id !== eco);
  const existingWarnings = prev?.warnings ?? [];

  const nextChecked = progress.ok ? [...existingChecked, eco] : existingChecked;
  const nextPatches: Patch[] = progress.ok
    ? [...existingPatches, ...progress.patches]
    : existingPatches;
  const nextWarnings = [...existingWarnings, ...progress.warnings];

  return {
    checkedAtMs: Date.now(),
    checkedEcosystems: nextChecked,
    patches: nextPatches,
    warnings: nextWarnings,
  };
}

/** 把單分類檢查的最終結果合併進既有 Updates */
function mergeScopedResult(prev: Updates | null, targetEco: string, result: Updates): Updates {
  const prefix = `${targetEco}|`;
  const existingPatches = (prev?.patches ?? []).filter((patch) => !patch.key.startsWith(prefix));
  const existingChecked = (prev?.checkedEcosystems ?? []).filter((id) => id !== targetEco);
  const nextChecked = result.checkedEcosystems.includes(targetEco)
    ? [...existingChecked, targetEco]
    : existingChecked;
  return {
    checkedAtMs: result.checkedAtMs,
    checkedEcosystems: nextChecked,
    patches: [...existingPatches, ...result.patches],
    warnings: [...(prev?.warnings ?? []), ...result.warnings],
  };
}

function Workspace() {
  const t = useT();
  // macOS 顯示 ⌘，其他平台顯示 Ctrl+
  const modLabel = useMemo(
    () => (navigator.userAgent.includes("Macintosh") ? "⌘" : "Ctrl+"),
    [],
  );
  const { lang, theme, setLang, setTheme } = useSettings();

  const cachedInitial = useMemo(() => loadCachedInventory(), []);
  const [inventory, setInventory] = useState<Inventory | null>(cachedInitial);
  const [scanDiff, setScanDiff] = useState<InventoryDiff | null>(null);
  const prevInventoryRef = useRef<Inventory | null>(cachedInitial);
  // 第一次載入後預設收合；之後重新掃描保留使用者展開的狀態
  const collapsedInitialized = useRef(cachedInitial !== null);
  const [scanning, setScanning] = useState(true);
  const [scanError, setScanError] = useState<string | null>(null);
  const [updates, setUpdates] = useState<Updates | null>(() => loadCachedUpdates());
  const [checking, setChecking] = useState(false);
  const [checkProgress, setCheckProgress] = useState<{ completed: number; total: number } | null>(
    null,
  );
  const [checkError, setCheckError] = useState<string | null>(null);
  const [batchCopyState, setBatchCopyState] = useState<"idle" | "ok" | "error">("idle");
  const batchCopyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (batchCopyTimerRef.current !== null) window.clearTimeout(batchCopyTimerRef.current);
    };
  }, []);

  const [scope, setScope] = useState<string>(ALL_SCOPE);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(
    () => new Set(cachedInitial?.ecosystems.filter((eco) => eco.available).map((eco) => eco.id) ?? []),
  );

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [appUpdate, setAppUpdate] = useState<ResolvedAppUpdate | null>(null);
  const [appChecking, setAppChecking] = useState(false);
  const [appCheckNote, setAppCheckNote] = useState<"idle" | "latest" | "error">("idle");
  const [updatePopupOpen, setUpdatePopupOpen] = useState(false);
  const [installStage, setInstallStage] = useState<InstallStage>({ phase: "idle" });
  const [warnOpen, setWarnOpen] = useState(false);
  // 使用者按「清除」後就不再顯示那些警告；重新掃描／檢查會清空這個集合
  const [dismissedWarnings, setDismissedWarnings] = useState<Set<string>>(new Set());
  const warnRef = useRef<HTMLDivElement | null>(null);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<
    { kind: "ok"; result: ExportResult } | { kind: "error"; message: string } | null
  >(null);

  const searchRef = useRef<HTMLInputElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const scanningRef = useRef(false);
  const checkingRef = useRef(false);
  const scanGenRef = useRef(0);

  const scan = useCallback(async () => {
    if (scanningRef.current) return;
    scanningRef.current = true;
    const gen = ++scanGenRef.current;
    setScanning(true);
    setScanError(null);
    try {
      const next = await scanLocal();
      if (gen !== scanGenRef.current) return;
      const diff = prevInventoryRef.current
        ? diffInventories(prevInventoryRef.current, next)
        : null;
      prevInventoryRef.current = next;
      saveCachedInventory(next);
      setInventory(next);
      setScanDiff(diff);
      setDismissedWarnings(new Set());
      if (!collapsedInitialized.current) {
        collapsedInitialized.current = true;
        setCollapsedGroups(
          new Set(next.ecosystems.filter((eco) => eco.available).map((eco) => eco.id)),
        );
      }
      // 套件有變動時才清掉舊的版本檢查結果；沒變動則保留近期快取
      if (diff !== null) {
        setUpdates(null);
        saveCachedUpdates(null);
      }
      setSelectedId(null);
      setScope(ALL_SCOPE);
    } catch (error) {
      setScanError(error instanceof Error ? error.message : String(error));
    } finally {
      scanningRef.current = false;
      setScanning(false);
    }
  }, []);

  useEffect(() => {
    void scan();
  }, [scan]);

  // 啟動時背景靜默檢查一次更新，若有新版自動在右下角彈出提示
  useEffect(() => {
    let cancelled = false;
    void checkForAppUpdate()
      .then((info) => {
        if (cancelled) return;
        setAppUpdate(info);
        if (info.hasUpdate) setUpdatePopupOpen(true);
      })
      .catch(() => {
        /* 離線或 API 限流時靜默略過 */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const runAppUpdateCheck = useCallback(async () => {
    if (appChecking) return;
    setAppChecking(true);
    setAppCheckNote("idle");
    try {
      const info = await checkForAppUpdate();
      setAppUpdate(info);
      if (info.hasUpdate) {
        setInstallStage({ phase: "idle" });
        setUpdatePopupOpen(true);
        setSettingsOpen(false);
      } else {
        setAppCheckNote("latest");
      }
    } catch {
      setAppCheckNote("error");
    } finally {
      setAppChecking(false);
    }
  }, [appChecking]);

  const runInAppInstall = useCallback(async () => {
    if (!appUpdate?.nativeUpdate) return;
    if (installStage.phase === "downloading" || installStage.phase === "installing") return;
    try {
      await installAndRelaunch(appUpdate.nativeUpdate, setInstallStage);
    } catch (error) {
      setInstallStage({
        phase: "error",
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }, [appUpdate, installStage.phase]);

  const runCheck = useCallback(async (targetEco?: string) => {
    if (scanningRef.current || checkingRef.current) return;
    checkingRef.current = true;
    const gen = scanGenRef.current;
    setChecking(true);
    setCheckProgress(null);
    setCheckError(null);
    if (!targetEco) {
      // 全量檢查重新累積，讓每個生態系完成時即時亮燈
      setUpdates({ checkedAtMs: Date.now(), checkedEcosystems: [], patches: [], warnings: [] });
      setDismissedWarnings(new Set());
    }

    let streamed = false;
    const unlisten = await onUpdateProgress((progress) => {
      if (gen !== scanGenRef.current) return;
      streamed = true;
      setCheckProgress({ completed: progress.completed, total: progress.total });
      setUpdates((prev) => mergeProgress(prev, progress));
    });

    try {
      const result = await checkUpdates(targetEco ? [targetEco] : undefined);
      // 若檢查期間又重新掃描過，丟棄過期的檢查結果
      if (gen === scanGenRef.current) {
        if (targetEco) {
          setUpdates((prev) => {
            const next = streamed
              ? prev
                ? { ...prev, checkedAtMs: result.checkedAtMs }
                : result
              : mergeScopedResult(prev, targetEco, result);
            saveCachedUpdates(next);
            return next;
          });
        } else {
          setUpdates(result);
          saveCachedUpdates(result);
        }
        setDismissedWarnings(new Set());
      }
    } catch (error) {
      if (gen === scanGenRef.current) {
        setCheckError(error instanceof Error ? error.message : String(error));
      }
    } finally {
      unlisten();
      checkingRef.current = false;
      setChecking(false);
      setCheckProgress(null);
    }
  }, []);

  const runExport = useCallback(async () => {
    if (!inventory || exporting) return;
    setExporting(true);
    try {
      const result = await exportRebuild(inventory, lang);
      setToast({ kind: "ok", result });
    } catch (error) {
      setToast({ kind: "error", message: error instanceof Error ? error.message : String(error) });
    } finally {
      setExporting(false);
    }
  }, [inventory, exporting, lang]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 15000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!warnOpen) return;
    const closeWarn = (event: MouseEvent) => {
      if (!warnRef.current?.contains(event.target as Node)) setWarnOpen(false);
    };
    document.addEventListener("mousedown", closeWarn);
    return () => document.removeEventListener("mousedown", closeWarn);
  }, [warnOpen]);

  useEffect(() => {
    if (!settingsOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!settingsRef.current?.contains(event.target as Node)) setSettingsOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [settingsOpen]);

  const allEcosystems = inventory?.ecosystems ?? [];
  const ecosystems = useMemo(
    () => allEcosystems.filter((eco) => eco.available),
    [allEcosystems],
  );

  const scopeOrder = useMemo(
    () => [ALL_SCOPE, ...ecosystems.map((eco) => eco.id)],
    [ecosystems],
  );

  const cycleScope = useCallback(
    (delta: number) => {
      setScope((current) => {
        const index = scopeOrder.indexOf(current);
        const next = (index + delta + scopeOrder.length) % scopeOrder.length;
        return scopeOrder[next] ?? ALL_SCOPE;
      });
    },
    [scopeOrder],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target instanceof HTMLInputElement || target instanceof HTMLSelectElement;
      const meta = event.metaKey || event.ctrlKey;

      if (meta && event.key.toLowerCase() === "r") {
        event.preventDefault();
        void scan();
        return;
      }
      if (meta && event.key.toLowerCase() === "u") {
        event.preventDefault();
        void runCheck();
        return;
      }
      if (meta && event.key.toLowerCase() === "e") {
        event.preventDefault();
        void runExport();
        return;
      }
      if (meta && (event.key === "[" || event.key === "]")) {
        event.preventDefault();
        cycleScope(event.key === "]" ? 1 : -1);
        return;
      }
      if (meta && event.key === "0") {
        event.preventDefault();
        setScope(ALL_SCOPE);
        return;
      }
      if (meta && event.key.toLowerCase() === "f") {
        event.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
        return;
      }
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
        return;
      }
      if (event.key === "Escape") {
        if (warnOpen) {
          setWarnOpen(false);
          return;
        }
        if (settingsOpen) {
          setSettingsOpen(false);
          return;
        }
        if (typing) {
          setQuery("");
          searchRef.current?.blur();
        } else {
          setSelectedId(null);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [scan, runCheck, runExport, cycleScope, settingsOpen, warnOpen]);

  const checkableEcosystems = useMemo(
    () => new Set(ecosystems.filter((eco) => eco.checkable).map((eco) => eco.id)),
    [ecosystems],
  );

  const allRows = useMemo(() => {
    if (!inventory) return [];
    return resolveRows(
      inventory.ecosystems.flatMap((eco) => eco.items),
      updates,
      checkableEcosystems,
    );
  }, [inventory, updates, checkableEcosystems]);

  const counts = useMemo(() => {
    const map = new Map<string, { total: number; outdated: number }>();
    for (const row of allRows) {
      const entry = map.get(row.ecosystem) ?? { total: 0, outdated: 0 };
      entry.total += 1;
      if (row.statusResolved === "outdated") entry.outdated += 1;
      map.set(row.ecosystem, entry);
    }
    return map;
  }, [allRows]);

  const outdatedTotal = useMemo(
    () => allRows.filter((row) => row.statusResolved === "outdated").length,
    [allRows],
  );

  const visibleRows = useMemo(() => {
    const needle = query.trim();
    let rows = allRows;
    if (scope !== ALL_SCOPE) {
      rows = rows.filter((row) => row.ecosystem === scope);
    }
    if (needle) {
      rows = rows.filter((row) =>
        matchesQuery(needle, [
          row.name,
          row.version,
          row.source,
          localizeSource(row.source, t),
          row.location,
          row.description,
          t(kindKey(row.kind)),
        ]),
      );
    }
    if (filter === "agent") {
      rows = rows.filter((row) => row.agent);
    } else if (filter !== "all") {
      rows = rows.filter((row) => row.statusResolved === filter);
    }
    return rows;
  }, [allRows, scope, query, filter, t]);

  // 有搜尋或篩選時強制展開，否則命中結果會藏在收合的分類裡
  const forceExpand = query.trim() !== "" || filter !== "all";

  // 同一欄再按一次就反向；換欄位則從遞增開始
  const handleSort = useCallback((key: SortKey) => {
    // 收合狀態下排序看不到效果，所以排序時一併展開全部分類
    setCollapsedGroups(new Set());
    setSort((current) => {
      if (current === key) {
        setSortDir((dir) => (dir === "asc" ? "desc" : "asc"));
        return current;
      }
      setSortDir("asc");
      return key;
    });
  }, []);

  const view = useMemo(
    () =>
      buildView(
        visibleRows,
        ecosystems,
        scope === ALL_SCOPE,
        sort,
        sortDir,
        collapsedGroups,
        forceExpand,
      ),
    [visibleRows, ecosystems, scope, sort, sortDir, collapsedGroups, forceExpand],
  );

  const toggleGroup = useCallback((id: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const allGroupsCollapsed =
    ecosystems.length > 0 && ecosystems.every((eco) => collapsedGroups.has(eco.id));

  const toggleAllGroups = useCallback(() => {
    setCollapsedGroups((prev) => {
      const every = ecosystems.length > 0 && ecosystems.every((eco) => prev.has(eco.id));
      return every ? new Set<string>() : new Set(ecosystems.map((eco) => eco.id));
    });
  }, [ecosystems]);

  const selected = useMemo<Row | null>(
    () => allRows.find((row) => row.id === selectedId) ?? null,
    [allRows, selectedId],
  );

  const warnings = useMemo(() => {
    const list: string[] = [];
    for (const eco of ecosystems) {
      const label = ecoLabel(eco.id, eco.label, t);
      if (eco.error) list.push(`${label}：${localizeWarning(eco.error, t)}`);
      for (const warning of eco.warnings) list.push(`${label}：${localizeWarning(warning, t)}`);
    }
    for (const warning of updates?.warnings ?? []) list.push(localizeWarning(warning, t));
    if (scanError) list.push(`scan: ${scanError}`);
    if (checkError) list.push(`check: ${checkError}`);
    return list;
  }, [ecosystems, updates, scanError, checkError, t]);

  const visibleWarnings = useMemo(
    () => warnings.filter((warning) => !dismissedWarnings.has(warning)),
    [warnings, dismissedWarnings],
  );

  const scopeTotal = scope === ALL_SCOPE ? allRows.length : (counts.get(scope)?.total ?? 0);
  const scopeCheckable = scope !== ALL_SCOPE && checkableEcosystems.has(scope);

  const batchPlan = useMemo(() => buildBatchUpdateScript(visibleRows), [visibleRows]);

  const copyBatchUpdates = useCallback(() => {
    if (!batchPlan.command) return;
    void navigator.clipboard
      .writeText(batchPlan.command)
      .then(() => setBatchCopyState("ok"))
      .catch(() => setBatchCopyState("error"))
      .finally(() => {
        if (batchCopyTimerRef.current !== null) window.clearTimeout(batchCopyTimerRef.current);
        batchCopyTimerRef.current = window.setTimeout(() => {
          setBatchCopyState("idle");
          batchCopyTimerRef.current = null;
        }, 2200);
      });
  }, [batchPlan.command]);

  const diffSummary = useMemo(() => {
    if (!scanDiff) return null;
    const parts: string[] = [];
    if (scanDiff.added > 0) parts.push(t("diff.added", { n: scanDiff.added }));
    if (scanDiff.changed > 0) parts.push(t("diff.changed", { n: scanDiff.changed }));
    if (scanDiff.removed > 0) parts.push(t("diff.removed", { n: scanDiff.removed }));
    return parts.join(" · ");
  }, [scanDiff, t]);

  return (
    <div className="app">
      <header className="chrome" data-tauri-drag-region>
        <span className="chrome-title" data-tauri-drag-region>
          Envtally
        </span>
        <span className="chrome-spacer" data-tauri-drag-region />
        <div className="chrome-actions">
          <button
            type="button"
            className="btn"
            onClick={() => void runExport()}
            disabled={!inventory || exporting}
            data-action="export"
            title={`${t("export.tooltip")} · ${t("shortcut.export", { mod: modLabel })}`}
          >
            {exporting ? t("chrome.exporting") : t("chrome.export")}
          </button>
          <button
            type="button"
            className="btn btn--primary"
            data-action="scan"
            onClick={() => void scan()}
            disabled={scanning}
            title={t("shortcut.scan", { mod: modLabel })}
          >
            {scanning ? t("chrome.scanning") : t("chrome.scan")}
          </button>
          <button
            type="button"
            className="btn"
            data-action="check"
            onClick={() => void runCheck()}
            disabled={!inventory || scanning || checking}
            title={t("shortcut.check", { mod: modLabel })}
          >
            {checking ? t("chrome.checking") : t("chrome.check")}
          </button>
          <div className="settings-wrap" ref={warnRef}>
            <button
              type="button"
              className={`btn btn--icon bell${visibleWarnings.length > 0 ? " has-warnings" : ""}`}
              data-action="warnings"
              onClick={() => setWarnOpen((open) => !open)}
              aria-label={t("warn.aria", { n: visibleWarnings.length })}
              aria-expanded={warnOpen}
              title={t("warn.aria", { n: visibleWarnings.length })}
            >
              <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true" fill="none">
                <path
                  d="M3.3 9.7V7.1a3.7 3.7 0 0 1 7.4 0v2.6l.9 1.1H2.4z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M5.9 12.1a1.2 1.2 0 0 0 2.2 0"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
              {visibleWarnings.length > 0 && (
                <span className="bell-badge">{visibleWarnings.length}</span>
              )}
            </button>
            {warnOpen && (
              <div className="settings warn-pop" role="dialog" aria-label={t("warn.title")}>
                <div className="warn-head">
                  <p className="settings-title">
                    {t("warn.title")}
                    {visibleWarnings.length > 0 && (
                      <span className="warn-count">{visibleWarnings.length}</span>
                    )}
                  </p>
                  {visibleWarnings.length > 0 && (
                    <button
                      type="button"
                      className="warn-clear"
                      data-action="clear-warnings"
                      onClick={() => setDismissedWarnings(new Set(warnings))}
                    >
                      {t("warn.clear")}
                    </button>
                  )}
                </div>
                {visibleWarnings.length === 0 ? (
                  <p className="warn-empty">{t("warn.empty")}</p>
                ) : (
                  <ul className="warn-list">
                    {visibleWarnings.map((warning, index) => (
                      <li key={`${index}-${warning}`}>{warning}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
          <div className="settings-wrap" ref={settingsRef}>
            <button
              type="button"
              className={`btn btn--icon gear-btn${appUpdate?.hasUpdate ? " has-update" : ""}`}
              data-action="settings"
              onClick={() => setSettingsOpen((open) => !open)}
              aria-label={t("chrome.settings")}
              aria-expanded={settingsOpen}
              title={t("chrome.settings")}
            >
              {/* 齒輪：厚齒環 + 8 個短齒 */}
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <g fill="currentColor">
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                    <rect
                      key={angle}
                      x="6.15"
                      y="0.5"
                      width="1.7"
                      height="2.2"
                      rx="0.5"
                      transform={`rotate(${angle} 7 7)`}
                    />
                  ))}
                  <circle cx="7" cy="7" r="3.9" fill="none" stroke="currentColor" strokeWidth="1.9" />
                </g>
              </svg>
              {appUpdate?.hasUpdate && <span className="gear-dot" aria-hidden="true" />}
            </button>
            {settingsOpen && (
              <div className="settings" role="dialog" aria-label={t("settings.title")}>
                <p className="settings-title">{t("settings.title")}</p>
                <div className="settings-row">
                  <span className="settings-label">{t("settings.appearance")}</span>
                  <div className="seg seg--sm">
                    {(["auto", "light", "dark"] as ThemeMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        className={theme === mode ? "is-active" : ""}
                        onClick={() => setTheme(mode)}
                      >
                        {t(`settings.${mode}`)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="settings-row">
                  <span className="settings-label">{t("settings.language")}</span>
                  <div className="seg seg--sm">
                    {LANGS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        className={lang === option.id ? "is-active" : ""}
                        onClick={() => setLang(option.id)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="settings-sep" />
                <div className="settings-row settings-row--inline">
                  <span className="settings-label">
                    {t("settings.version")}
                    {appUpdate?.current && (
                      <span className="settings-ver mono"> v{appUpdate.current}</span>
                    )}
                  </span>
                  <button
                    type="button"
                    className="btn btn--tiny"
                    data-action="check-app-update"
                    onClick={() => void runAppUpdateCheck()}
                    disabled={appChecking}
                  >
                    {appChecking ? t("chrome.checking") : t("settings.checkAppUpdate")}
                  </button>
                </div>
                {appCheckNote === "latest" && appUpdate && (
                  <p className="settings-status is-ok">
                    {t("appUpdate.latest", { version: appUpdate.current })}
                  </p>
                )}
                {appCheckNote === "error" && (
                  <p className="settings-status is-err">{t("appUpdate.failed")}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <SpecPlate inventory={inventory} total={allRows.length} outdated={outdatedTotal} />

      <div
        className={`scan-bar ${scanning ? "is-busy" : "is-idle"}`}
        role="progressbar"
        aria-label={t("chrome.scanning")}
      >
        <i />
      </div>

      <div className={`body ${selected ? "has-inspector" : ""}`}>
        <EcosystemRail
          ecosystems={ecosystems}
          counts={counts}
          scope={scope}
          total={allRows.length}
          onSelect={setScope}
        />

        <section className="sheet">
          <Toolbar
            inputRef={searchRef}
            query={query}
            onQuery={setQuery}
            filter={filter}
            onFilter={setFilter}
            shown={visibleRows.length}
            total={scopeTotal}
            checkedAt={updates?.checkedAtMs ?? null}
            onToggleGroups={scope === ALL_SCOPE ? toggleAllGroups : null}
            allGroupsCollapsed={allGroupsCollapsed}
            onCheckScope={scopeCheckable ? () => void runCheck(scope) : null}
            checking={checking}
            scanning={scanning}
            batchUpdateCount={batchPlan.count}
            batchCopyState={batchCopyState}
            onCopyBatchUpdates={copyBatchUpdates}
          />

          <InventoryTable
            view={view}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onToggleGroup={toggleGroup}
            sort={sort}
            sortDir={sortDir}
            onSort={handleSort}
            scanning={scanning}
            hasInventory={inventory !== null}
            hasFilter={query.trim() !== "" || filter !== "all"}
          />
        </section>

        {selected && <Inspector row={selected} onClose={() => setSelectedId(null)} />}
      </div>

      <footer className="footer">
        {scanDiff && diffSummary && (
          <span className="footer-diff mono" title={scanDiff.details.join("\n")}>
            {t("diff.label", { summary: diffSummary })}
          </span>
        )}
        {updates?.appLatest && (
          <span
            className="footer-busy mono"
            title="https://github.com/david0304git/envtally/releases/latest"
          >
            {t("footer.appUpdate", { version: updates.appLatest })}
          </span>
        )}
        <span className="spacer" />
        {checking && (
          <span className="footer-busy">
            {checkProgress
              ? t("footer.checkingProgress", {
                  done: checkProgress.completed,
                  total: checkProgress.total,
                })
              : t("footer.checking")}
          </span>
        )}
        {updates && !checking && (
          <span className="mono">
            {t("footer.checkAt", { time: formatTime(updates.checkedAtMs, lang) })}
          </span>
        )}
        {inventory && (
          <span className="mono">
            {t("footer.scanAt", { time: formatTime(inventory.scannedAtMs, lang) })}
          </span>
        )}
        <span className="mono">{t("footer.ecosystems", { n: ecosystems.length })}</span>
      </footer>

      {toast && (
        <div className={`toast ${toast.kind === "ok" ? "" : "is-error"}`} role="status">
          {toast.kind === "ok" ? (
            <>
              <span className="toast-text">
                {t("export.done", { path: toast.result.folder })}
              </span>
              <span className="toast-files mono">{toast.result.files.join(" · ")}</span>
              <button
                type="button"
                className="btn btn--tiny"
                onClick={() => {
                  void revealInFinder(toast.result.folder).catch((error) => {
                    setToast({
                      kind: "error",
                      message: error instanceof Error ? error.message : String(error),
                    });
                  });
                }}
              >
                {t("export.reveal")}
              </button>
            </>
          ) : (
            <span className="toast-text">{t("export.failed", { message: toast.message })}</span>
          )}
          <button
            type="button"
            className="toast-close"
            onClick={() => setToast(null)}
            aria-label={t("insp.close")}
          >
            ×
          </button>
        </div>
      )}
      {updatePopupOpen && appUpdate?.hasUpdate && (
        <div className="update-popup" role="dialog" aria-label={t("appUpdate.title")}>
          <div className="update-popup__head">
            <span className="update-popup__dot" aria-hidden="true" />
            <strong className="update-popup__title">{t("appUpdate.title")}</strong>
            <button
              type="button"
              className="toast-close"
              disabled={installStage.phase === "downloading" || installStage.phase === "installing"}
              onClick={() => setUpdatePopupOpen(false)}
              aria-label={t("insp.close")}
            >
              ×
            </button>
          </div>
          <p className="update-popup__desc">
            {t("appUpdate.body", { current: appUpdate.current, latest: appUpdate.latest })}
          </p>
          {(installStage.phase === "downloading" || installStage.phase === "installing") && (
            <div className="update-progress">
              <div className="update-progress__track">
                <div
                  className={`update-progress__fill${installStage.phase === "installing" || installStage.percent === null ? " is-indeterminate" : ""}`}
                  style={
                    installStage.phase === "downloading" && installStage.percent !== null
                      ? { width: `${installStage.percent}%` }
                      : undefined
                  }
                />
              </div>
              <span className="update-progress__text mono">
                {installStage.phase === "installing"
                  ? t("appUpdate.installing")
                  : installStage.percent !== null
                    ? t("appUpdate.downloadingPct", { pct: installStage.percent })
                    : t("appUpdate.downloading")}
              </span>
            </div>
          )}
          {installStage.phase === "error" && (
            <p className="settings-status is-err">
              {t("appUpdate.installFailed", { message: installStage.message })}
            </p>
          )}
          <div className="update-popup__actions">
            {appUpdate.nativeUpdate ? (
              <button
                type="button"
                className="btn btn--primary btn--tiny"
                disabled={
                  installStage.phase === "downloading" || installStage.phase === "installing"
                }
                onClick={() => void runInAppInstall()}
              >
                {t("appUpdate.installNow")}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--primary btn--tiny"
                onClick={() => {
                  void openReleasePage(appUpdate.releaseUrl).catch(() => {});
                }}
              >
                {t("appUpdate.download")}
              </button>
            )}
            {installStage.phase === "error" && (
              <button
                type="button"
                className="btn btn--tiny"
                onClick={() => {
                  void openReleasePage(appUpdate.releaseUrl).catch(() => {});
                }}
              >
                {t("appUpdate.download")}
              </button>
            )}
            <button
              type="button"
              className="btn btn--ghost btn--tiny"
              disabled={installStage.phase === "downloading" || installStage.phase === "installing"}
              onClick={() => setUpdatePopupOpen(false)}
            >
              {t("appUpdate.later")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
