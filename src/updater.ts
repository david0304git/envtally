import { relaunch } from "@tauri-apps/plugin-process";
import { check, type Update } from "@tauri-apps/plugin-updater";
import { checkAppUpdate } from "./api";
import type { AppUpdateInfo } from "./types";

export interface ResolvedAppUpdate extends AppUpdateInfo {
  /** 有值代表可直接在 App 內下載、驗證簽章、安裝並重啟 */
  nativeUpdate: Update | null;
}

export type InstallStage =
  | { phase: "idle" }
  | { phase: "downloading"; percent: number | null }
  | { phase: "installing" }
  | { phase: "error"; message: string };

const RELEASES_FALLBACK_URL = "https://github.com/david0304git/envtally/releases/latest";

/**
 * 優先透過 Tauri 官方 updater（驗證 latest.json 與 Ed25519 簽章）檢查更新；
 * 若尚未發布 latest.json（或處於瀏覽器預覽模式），自動退回 GitHub Releases API 比對。
 */
export async function checkForAppUpdate(): Promise<ResolvedAppUpdate> {
  try {
    const native = await check();
    if (native) {
      return {
        current: native.currentVersion,
        latest: native.version,
        hasUpdate: true,
        releaseUrl: RELEASES_FALLBACK_URL,
        nativeUpdate: native,
      };
    }
    // updater 回傳 null 代表已是最新；順便補當前版號
    const fallback = await checkAppUpdate().catch(() => null);
    return {
      current: fallback?.current ?? "0.4.2",
      latest: fallback?.current ?? "0.4.2",
      hasUpdate: false,
      releaseUrl: fallback?.releaseUrl ?? RELEASES_FALLBACK_URL,
      nativeUpdate: null,
    };
  } catch {
    const fallback = await checkAppUpdate();
    return {
      ...fallback,
      nativeUpdate: null,
    };
  }
}

/** 在 App 內下載新版、驗證簽章、覆蓋安裝並自動重啟 */
export async function installAndRelaunch(
  update: Update,
  onStage: (stage: InstallStage) => void,
): Promise<void> {
  let totalBytes = 0;
  let downloadedBytes = 0;
  onStage({ phase: "downloading", percent: 0 });

  await update.downloadAndInstall((event) => {
    if (event.event === "Started") {
      totalBytes = event.data.contentLength ?? 0;
      downloadedBytes = 0;
      onStage({ phase: "downloading", percent: totalBytes > 0 ? 0 : null });
    } else if (event.event === "Progress") {
      downloadedBytes += event.data.chunkLength;
      const percent =
        totalBytes > 0 ? Math.min(100, Math.round((downloadedBytes / totalBytes) * 100)) : null;
      onStage({ phase: "downloading", percent });
    } else if (event.event === "Finished") {
      onStage({ phase: "installing" });
    }
  });

  onStage({ phase: "installing" });
  await relaunch();
}
