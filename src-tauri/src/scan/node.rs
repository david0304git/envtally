use crate::models::Item;
use crate::scan::{first_line, pick_version, version_key, Part};
use crate::sh;
use serde_json::Value;
use std::path::{Path, PathBuf};
use std::time::Duration;

fn npm_global_root() -> Option<PathBuf> {
    sh::run("npm", &["root", "-g"], Duration::from_secs(30))
        .ok()
        .map(|r| PathBuf::from(r.stdout.trim().to_string()))
        .filter(|p| p.is_dir())
}

/// 全域套件的說明就寫在它自己的 package.json 裡，直接讀檔最快。
fn package_description(root: &Path, name: &str) -> Option<String> {
    let text = std::fs::read_to_string(root.join(name).join("package.json")).ok()?;
    let value: Value = serde_json::from_str(&text).ok()?;
    value
        .get("description")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_string)
}

pub fn scan() -> Result<Part, String> {
    let mut part = Part::new();
    let mut found_anything = false;

    // macOS/Linux：~/.nvm/versions/node；Windows：%APPDATA%\nvm\v24.12.0
    let nvm_root = if cfg!(windows) {
        format!("{}\\nvm", std::env::var("APPDATA").unwrap_or_default())
    } else {
        format!("{}/.nvm/versions/node", sh::home())
    };
    let active_node = sh::which("node")
        .and_then(|p| std::fs::canonicalize(p).ok())
        .map(|p| p.display().to_string());

    let mut versions: Vec<(Vec<u32>, String, std::path::PathBuf)> = Vec::new();
    if let Ok(entries) = std::fs::read_dir(&nvm_root) {
        for entry in entries.flatten() {
            let name = entry.file_name().to_string_lossy().to_string();
            let nums: Vec<u32> = name
                .trim_start_matches('v')
                .split('.')
                .filter_map(|p| p.parse().ok())
                .collect();
            if nums.is_empty() {
                continue;
            }
            versions.push((nums, name, entry.path()));
        }
    }
    versions.sort_by(|a, b| b.0.cmp(&a.0));

    let mut ordered: Vec<(bool, String)> = Vec::new();

    for (_, dir_name, path) in versions {
        found_anything = true;
        let version = dir_name.trim_start_matches('v').to_string();
        let bin = if cfg!(windows) {
            path.join("node.exe").display().to_string()
        } else {
            path.join("bin").join("node").display().to_string()
        };
        let is_active = active_node
            .as_ref()
            .map(|active| active == &bin || active.starts_with(&path.display().to_string()))
            .unwrap_or(false);
        let mut item = Item::new("node", "nvm", "Node.js", &version)
            .kind("runtime")
            .at(path.display().to_string())
            .about("JavaScript 執行環境（nvm 安裝的其中一個版本）")
            .cmd(format!("nvm use {dir_name}"))
            .rm(format!("nvm uninstall {dir_name}"));
        if is_active {
            item = item.note_i18n("目前 PATH 使用中", "note.node.active", &[]);
        }
        ordered.push((is_active, version.clone()));
        part.items.push(item);
    }

    // 額外掃描 fnm 與 mise 管理的 Node.js 版本
    let extra_roots: Vec<(&str, String)> = if cfg!(windows) {
        vec![]
    } else {
        let h = sh::home();
        vec![
            ("fnm", format!("{h}/Library/Application Support/fnm/node-versions")),
            ("fnm", format!("{h}/.local/share/fnm/node-versions")),
            ("mise", format!("{h}/.local/share/mise/installs/node")),
        ]
    };
    for (manager, root) in extra_roots {
        if let Ok(entries) = std::fs::read_dir(&root) {
            for entry in entries.flatten() {
                let dir_name = entry.file_name().to_string_lossy().to_string();
                let version = dir_name.trim_start_matches('v').to_string();
                if !version.chars().next().map(|c| c.is_ascii_digit()).unwrap_or(false) {
                    continue;
                }
                let node_bin = entry.path().join("installation").join("bin").join("node");
                let alt_bin = entry.path().join("bin").join("node");
                let actual_bin = if node_bin.is_file() {
                    node_bin
                } else if alt_bin.is_file() {
                    alt_bin
                } else {
                    continue;
                };
                found_anything = true;
                let is_active = active_node
                    .as_ref()
                    .map(|active| active == &actual_bin.display().to_string())
                    .unwrap_or(false);
                let mut item = Item::new("node", manager, "Node.js", &version)
                    .kind("runtime")
                    .at(entry.path().display().to_string())
                    .about("JavaScript 執行環境");
                if is_active {
                    item = item.note_i18n("目前 PATH 使用中", "note.node.active", &[]);
                }
                ordered.push((is_active, version));
                part.items.push(item);
            }
        }
    }

    if !found_anything {
        if let Ok(out) = sh::run("node", &["-v"], Duration::from_secs(10)) {
            if let Some(version) = pick_version(out.text()) {
                part.items.push(
                    Item::new("node", "PATH", "Node.js", &version)
                        .kind("runtime")
                        .at(
                            sh::which("node")
                                .map(|p| p.display().to_string())
                                .unwrap_or_default(),
                        )
                        .about("JavaScript 執行環境"),
                );
                ordered.push((true, version));
                found_anything = true;
            }
        }
    }

    if let Ok(out) = sh::run("npm", &["-v"], Duration::from_secs(20)) {
        if let Some(version) = pick_version(out.text()) {
            part.items.push(
                Item::new("node", "npm 全域", "npm", &version)
                    .kind("toolchain")
                    .at(
                        sh::which("npm")
                            .map(|p| p.display().to_string())
                            .unwrap_or_default(),
                    )
                    .about("Node.js 的套件管理器本體（全域安裝都用它）"),
            );
        }
    }

    ordered.sort_by(|a, b| {
        b.0.cmp(&a.0)
            .then_with(|| version_key(&b.1).cmp(&version_key(&a.1)))
    });
    if !ordered.is_empty() {
        part.headline = Some(
            ordered
                .iter()
                .map(|(_, version)| version.clone())
                .collect::<Vec<_>>()
                .join(" · "),
        );
    }

    let global_root = npm_global_root();

    match sh::run(
        "npm",
        &["ls", "-g", "--depth=0", "--json"],
        Duration::from_secs(60),
    ) {
        Ok(out) => {
            let json: Option<Value> = serde_json::from_str(&out.stdout).ok();
            match json.as_ref().and_then(|v| v.get("dependencies")) {
                Some(Value::Object(deps)) => {
                    for (name, info) in deps {
                        let version = info
                            .get("version")
                            .and_then(Value::as_str)
                            .unwrap_or("—")
                            .to_string();
                        if name == "npm" {
                            continue;
                        }
                        let mut item = Item::new("node", "npm 全域", name, &version)
                            .kind("package")
                            .cmd(format!("npm install -g {name}@latest"))
                            .rm(format!("npm uninstall -g {name}"));
                        if let Some(desc) =
                            global_root.as_deref().and_then(|root| package_description(root, name))
                        {
                            item = item.about(desc);
                        }
                        part.items.push(item);
                    }
                }
                _ => {
                    let msg = first_line(out.text());
                    if !out.ok() && !msg.is_empty() {
                        part.warn(format!("全域 npm 套件讀取失敗：{msg}"));
                    }
                }
            }
        }
        Err(e) => part.warn(format!("全域 npm 套件讀取失敗：{e}")),
    }

    if !found_anything && part.items.is_empty() {
        return Ok(Part::absent());
    }
    Ok(part)
}
