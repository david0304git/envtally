import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type { AppUpdateInfo, ExportResult, Inventory, UpdateProgress, Updates } from "./types";

/** 掃描本機所有生態系（Rust 端只讀執行，不改任何系統狀態） */
export function scanLocal(): Promise<Inventory> {
  return invoke<Inventory>("scan_local");
}

/** 向各上游檢查是否有新版（會連網，由使用者觸發）；可傳 ecosystems 只查指定分類 */
export function checkUpdates(ecosystems?: string[]): Promise<Updates> {
  return invoke<Updates>("check_updates", {
    ecosystems: ecosystems && ecosystems.length > 0 ? ecosystems : null,
  });
}

/** 訂閱單一生態系檢查完成時的即時進度事件 */
export async function onUpdateProgress(
  handler: (progress: UpdateProgress) => void,
): Promise<() => void> {
  try {
    return await listen<UpdateProgress>("updates-progress", (event) => {
      handler(event.payload);
    });
  } catch {
    // 瀏覽器預覽模式沒有 Tauri event IPC，回傳空解除函式
    return () => {};
  }
}

/** 把目前盤點結果寫成重建清單（Brewfile / requirements / npm / gems / global.json / REBUILD.md） */
export function exportRebuild(inventory: Inventory, lang: string): Promise<ExportResult> {
  return invoke<ExportResult>("export_rebuild", { inventory, lang });
}

/** 在 Finder 裡選取匯出的資料夾 */
export function revealInFinder(path: string): Promise<void> {
  return invoke<void>("reveal_in_finder", { path });
}

/** 檢查 Envtally 應用程式本身在 GitHub Releases 是否有新版 */
export function checkAppUpdate(): Promise<AppUpdateInfo> {
  return invoke<AppUpdateInfo>("check_app_update");
}

/** 在系統預設瀏覽器開啟 Envtally 官方發行頁面 */
export function openReleasePage(url: string): Promise<void> {
  return invoke<void>("open_release_page", { url });
}
