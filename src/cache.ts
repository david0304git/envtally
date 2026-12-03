import type { Inventory, Updates } from "./types";

const INV_KEY = "envtally.cache.inventory.v1";
const UPD_KEY = "envtally.cache.updates.v1";
/** 版本檢查快取有效期限（1 小時） */
const UPDATES_TTL_MS = 60 * 60 * 1000;

export interface InventoryDiff {
  added: number;
  removed: number;
  changed: number;
  /** 供 tooltip 顯示的變更摘要（最多前 12 筆） */
  details: string[];
}

export function loadCachedInventory(): Inventory | null {
  try {
    const raw = localStorage.getItem(INV_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Inventory;
    if (!parsed || !Array.isArray(parsed.ecosystems)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCachedInventory(inventory: Inventory): void {
  try {
    localStorage.setItem(INV_KEY, JSON.stringify(inventory));
  } catch {
    /* 容量上限或沙箱環境忽略 */
  }
}

export function loadCachedUpdates(): Updates | null {
  try {
    const raw = localStorage.getItem(UPD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Updates;
    if (!parsed || typeof parsed.checkedAtMs !== "number") return null;
    if (Date.now() - parsed.checkedAtMs > UPDATES_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCachedUpdates(updates: Updates | null): void {
  try {
    if (!updates) {
      localStorage.removeItem(UPD_KEY);
    } else {
      localStorage.setItem(UPD_KEY, JSON.stringify(updates));
    }
  } catch {
    /* 忽略 */
  }
}

/** 比對兩次掃描的差異（以 item.key 為基準，計算新增、移除、版本變更） */
export function diffInventories(prev: Inventory, next: Inventory): InventoryDiff | null {
  const prevMap = new Map<string, { name: string; version: string }>();
  for (const eco of prev.ecosystems) {
    for (const item of eco.items) {
      prevMap.set(item.key, { name: item.name, version: item.version });
    }
  }

  const nextMap = new Map<string, { name: string; version: string }>();
  for (const eco of next.ecosystems) {
    for (const item of eco.items) {
      nextMap.set(item.key, { name: item.name, version: item.version });
    }
  }

  let added = 0;
  let removed = 0;
  let changed = 0;
  const details: string[] = [];
  const pushDetail = (line: string) => {
    if (details.length < 12) details.push(line);
  };

  for (const [key, curr] of nextMap) {
    const old = prevMap.get(key);
    if (!old) {
      added += 1;
      pushDetail(`+ ${curr.name} ${curr.version}`);
    } else if (old.version !== curr.version) {
      changed += 1;
      pushDetail(`↑ ${curr.name}: ${old.version} → ${curr.version}`);
    }
  }

  for (const [key, old] of prevMap) {
    if (!nextMap.has(key)) {
      removed += 1;
      pushDetail(`- ${old.name} ${old.version}`);
    }
  }

  if (added === 0 && removed === 0 && changed === 0) {
    return null;
  }
  return { added, removed, changed, details };
}
