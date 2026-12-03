//! Windows Package Manager (`winget`)：Windows 10/11 內建的套件管理器。
//!
//! 透過 `winget list --disable-interactivity --accept-source-agreements` 讀取已安裝項目。

use crate::models::Item;
use crate::scan::{pick_version, Part};
use crate::sh;
use std::time::Duration;

/// 解析 `winget list` 的表格輸出，回傳 `(name, id, version)`。
/// winget 表格以一整行 `---` 作為表頭分隔線，之後每列以 2 個以上空白分欄。
fn parse_list(text: &str) -> Vec<(String, String, String)> {
    let mut out = Vec::new();
    let mut started = false;

    for raw_line in text.lines() {
        // winget 有時會先印進度字元（\r 覆蓋），取最後一段
        let line = raw_line.rsplit('\r').next().unwrap_or(raw_line).trim();
        if line.is_empty() {
            continue;
        }
        if !started {
            if line.len() >= 10 && line.chars().all(|c| c == '-' || c == ' ') && line.contains("---") {
                started = true;
            }
            continue;
        }

        // 以 2 個以上連續空白切欄：[Name, Id, Version, (Available?), (Source?)]
        let cols: Vec<&str> = split_columns(line);
        if cols.len() < 3 {
            continue;
        }
        let name = cols[0];
        let id = cols[1];
        let version = cols[2];
        if id.is_empty() || version.is_empty() || version.eq_ignore_ascii_case("Unknown") {
            continue;
        }
        // 只保留有明確 winget package Id（含 '.'）的項目，避免把雜訊系統項目全列進來
        if !id.contains('.') {
            continue;
        }
        out.push((name.to_string(), id.to_string(), version.to_string()));
    }

    out
}

fn split_columns(line: &str) -> Vec<&str> {
    let mut cols = Vec::new();
    let bytes = line.as_bytes();
    let mut i = 0;
    while i < bytes.len() {
        while i < bytes.len() && bytes[i] == b' ' {
            i += 1;
        }
        if i >= bytes.len() {
            break;
        }
        let start = i;
        while i < bytes.len() {
            if bytes[i] == b' ' && i + 1 < bytes.len() && bytes[i + 1] == b' ' {
                break;
            }
            i += 1;
        }
        cols.push(line[start..i].trim());
    }
    cols
}

pub fn scan() -> Result<Part, String> {
    if !cfg!(windows) || !sh::exists("winget") {
        return Ok(Part::absent());
    }

    let mut part = Part::new();

    if let Ok(out) = sh::run("winget", &["--version"], Duration::from_secs(15)) {
        if let Some(version) = pick_version(out.text()) {
            let mut item = Item::new("winget", "winget", "winget", &version)
                .kind("toolchain")
                .about("Windows Package Manager 本體：install / upgrade / list");
            if let Some(path) = sh::which("winget") {
                item = item.at(path.display().to_string());
            }
            part.items.push(item);
            part.headline = Some(version);
        }
    }

    match sh::run(
        "winget",
        &["list", "--disable-interactivity", "--accept-source-agreements"],
        Duration::from_secs(90),
    ) {
        Ok(out) => {
            for (name, id, version) in parse_list(&out.stdout) {
                part.items.push(
                    Item::new("winget", "winget", &name, &version)
                        .kind("package")
                        .about(id.clone())
                        .cmd(format!("winget upgrade --id {id} -e"))
                        .rm(format!("winget uninstall --id {id} -e")),
                );
            }
        }
        Err(err) => part.warn(format!("winget list 失敗：{err}")),
    }

    if part.items.is_empty() {
        return Ok(Part::absent());
    }
    Ok(part)
}

#[cfg(test)]
mod tests {
    use super::parse_list;

    #[test]
    fn parses_winget_table_output() {
        let sample = "\
Name                           Id                             Version        Source
------------------------------------------------------------------------------------
Git                            Git.Git                        2.47.1         winget
Visual Studio Code             Microsoft.VisualStudioCode     1.96.2         winget
Windows Terminal               Microsoft.WindowsTerminal      1.21.2911.0    winget
Some Local MSI                 ARP\\Machine\\X64\\Foo           1.0.0
";
        let rows = parse_list(sample);
        assert_eq!(rows.len(), 3);
        assert_eq!(
            rows[0],
            (
                String::from("Git"),
                String::from("Git.Git"),
                String::from("2.47.1")
            )
        );
        assert_eq!(rows[1].1, "Microsoft.VisualStudioCode");
    }
}
