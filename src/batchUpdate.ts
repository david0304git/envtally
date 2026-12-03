import type { Row } from "./rows";

export interface BatchUpdatePlan {
  command: string;
  count: number;
}

/**
 * 把多筆可更新項目的更新指令合併成一段可直接貼進終端機的批次指令（純文字，不執行）。
 * 同類型的套件管理器（brew / cask / npm / pip / gem / choco）會合併成單行，
 * 其餘指令去重後逐行保留。
 */
export function buildBatchUpdateScript(rows: Row[]): BatchUpdatePlan {
  const outdated = rows.filter(
    (row) => row.statusResolved === "outdated" && Boolean(row.updateCommand?.trim()),
  );
  if (outdated.length === 0) {
    return { command: "", count: 0 };
  }

  const brewFormulae: string[] = [];
  const brewCasks: string[] = [];
  const npmSpecs: string[] = [];
  const chocoPkgs: string[] = [];
  const gems: string[] = [];
  const pipByBin = new Map<string, string[]>();
  const others: string[] = [];

  const pushUnique = (list: string[], value: string) => {
    if (!list.includes(value)) list.push(value);
  };

  for (const row of outdated) {
    const cmd = row.updateCommand!.trim();

    if (cmd.startsWith("brew upgrade --cask ")) {
      pushUnique(brewCasks, cmd.slice("brew upgrade --cask ".length).trim());
      continue;
    }
    if (cmd.startsWith("brew upgrade ")) {
      pushUnique(brewFormulae, cmd.slice("brew upgrade ".length).trim());
      continue;
    }
    if (cmd.startsWith("npm install -g ")) {
      pushUnique(npmSpecs, cmd.slice("npm install -g ".length).trim());
      continue;
    }
    if (cmd.startsWith("gem update ")) {
      pushUnique(gems, cmd.slice("gem update ".length).trim());
      continue;
    }
    if (cmd.startsWith("choco upgrade ") && cmd.endsWith(" -y") && cmd !== "choco upgrade chocolatey -y") {
      const pkg = cmd.slice("choco upgrade ".length, -" -y".length).trim();
      if (pkg) {
        pushUnique(chocoPkgs, pkg);
        continue;
      }
    }
    const pipMatch = /^(.+ -m pip install -U)\s+(\S+)$/.exec(cmd);
    if (pipMatch) {
      const prefix = pipMatch[1];
      const pkg = pipMatch[2];
      const list = pipByBin.get(prefix) ?? [];
      pushUnique(list, pkg);
      pipByBin.set(prefix, list);
      continue;
    }

    pushUnique(others, cmd);
  }

  const lines: string[] = [];
  if (brewFormulae.length > 0) lines.push(`brew upgrade ${brewFormulae.join(" ")}`);
  if (brewCasks.length > 0) lines.push(`brew upgrade --cask ${brewCasks.join(" ")}`);
  if (chocoPkgs.length > 0) lines.push(`choco upgrade ${chocoPkgs.join(" ")} -y`);
  for (const [prefix, pkgs] of pipByBin) {
    lines.push(`${prefix} ${pkgs.join(" ")}`);
  }
  if (npmSpecs.length > 0) lines.push(`npm install -g ${npmSpecs.join(" ")}`);
  if (gems.length > 0) lines.push(`gem update ${gems.join(" ")}`);
  lines.push(...others);

  return {
    command: lines.join("\n"),
    count: outdated.length,
  };
}
