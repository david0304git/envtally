use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
// 掃描階段一律是 Unknown；Current / Outdated 由前端的版本檢查結果推導，
// 保留在 Rust 端是為了之後能改成「掃描時就自帶狀態」。
#[allow(dead_code)]
pub enum Status {
    /// 沒有對上游檢查過版本
    Unknown,
    /// 檢查過，已是最新（或本來就沒有「上游」概念，例如系統內建）
    Current,
    /// 有更新
    Outdated,
    /// 讀取失敗
    Error,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Item {
    /// 全域唯一：ecosystem|source|name|version
    pub id: String,
    /// 給「版本檢查」結果比對用：ecosystem|source|name
    pub key: String,
    pub ecosystem: String,
    pub name: String,
    pub version: String,
    pub source: String,
    /// runtime / toolchain / formula / cask / package / gem / sdk / tool
    pub kind: String,
    pub location: Option<String>,
    pub update_command: Option<String>,
    /// 對應的移除指令（只顯示、不執行）
    pub remove_command: Option<String>,
    pub note: Option<String>,
    /// 這個套件／工具在做什麼（來自上游 metadata，不是我手寫的）
    pub description: Option<String>,
    /// 備註的 i18n key（有的話前端優先用它翻譯，note 只是 zh-TW 原文）
    pub note_key: Option<String>,
    pub note_args: Vec<String>,
    /// 是否為 AI／Agent CLI（由 scan::agents 依名稱辨識，跨分類標記）
    pub agent: bool,
    pub status: Status,
    pub latest: Option<String>,
}

impl Item {
    pub fn new(ecosystem: &str, source: &str, name: &str, version: &str) -> Self {
        let key = format!("{ecosystem}|{source}|{name}");
        Item {
            id: format!("{key}|{version}"),
            key,
            ecosystem: ecosystem.to_string(),
            name: name.to_string(),
            version: version.to_string(),
            source: source.to_string(),
            kind: String::from("package"),
            location: None,
            update_command: None,
            remove_command: None,
            note: None,
            description: None,
            note_key: None,
            note_args: Vec::new(),
            agent: false,
            status: Status::Unknown,
            latest: None,
        }
    }

    pub fn kind(mut self, kind: &str) -> Self {
        self.kind = kind.to_string();
        self
    }

    pub fn at(mut self, path: impl Into<String>) -> Self {
        self.location = Some(path.into());
        self
    }

    pub fn cmd(mut self, command: impl Into<String>) -> Self {
        self.update_command = Some(command.into());
        self
    }

    pub fn rm(mut self, command: impl Into<String>) -> Self {
        self.remove_command = Some(command.into());
        self
    }

    /// 不需翻譯的純資料備註（例如「V8 13.0 · TypeScript 5.7」）。
    pub fn note(mut self, text: impl Into<String>) -> Self {
        let text = text.into();
        if !text.trim().is_empty() {
            self.note = Some(text.trim().to_string());
        }
        self
    }

    /// 同時給 zh-TW 原文與 i18n key；前端在非中文語系時用 key 翻譯。
    pub fn note_i18n(mut self, zh_tw: &str, key: &str, args: &[&str]) -> Self {
        self.note = Some(zh_tw.to_string());
        self.note_key = Some(key.to_string());
        self.note_args = args.iter().map(|arg| arg.to_string()).collect();
        self
    }

    pub fn about(mut self, description: impl Into<String>) -> Self {
        let text = description.into();
        let trimmed = text.trim();
        if !trimmed.is_empty() {
            self.description = Some(trimmed.to_string());
        }
        self
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Ecosystem {
    pub id: String,
    pub label: String,
    pub blurb: String,
    pub items: Vec<Item>,
    /// 這台機器有沒有這個環境（false 時前端直接隱藏，不顯示成錯誤）
    pub available: bool,
    /// 這個分類有沒有「向上游比對版本」的能力（沒有就別顯示成「待檢查」）
    pub checkable: bool,
    /// 收合時顯示的環境版本摘要，例如 "3.13.6 · 3.14.7"（不含套件版本）
    pub headline: Option<String>,
    pub error: Option<String>,
    pub warnings: Vec<String>,
    pub duration_ms: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Inventory {
    pub scanned_at_ms: u64,
    pub host: String,
    pub os: String,
    pub arch: String,
    pub model: String,
    pub ecosystems: Vec<Ecosystem>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Patch {
    /// 對應 Item.key
    pub key: String,
    pub latest: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Updates {
    pub checked_at_ms: u64,
    /// 這幾類真的檢查成功了，前端可以把它們標成「已最新」
    pub checked_ecosystems: Vec<String>,
    pub patches: Vec<Patch>,
    pub warnings: Vec<String>,
    /// 若 GitHub Releases 有新版 Envtally，填入版號（只在手動按檢查更新時順帶查一次，失敗靜默略過）
    pub app_latest: Option<String>,
}

/// 單一生態系檢查完成時即時推播給前端的進度事件。
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateProgress {
    pub ecosystem: String,
    pub ok: bool,
    pub patches: Vec<Patch>,
    pub warnings: Vec<String>,
    pub completed: usize,
    pub total: usize,
}

/// Envtally 應用程式本身的版本檢查結果。
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppUpdateInfo {
    pub current: String,
    pub latest: String,
    pub has_update: bool,
    pub release_url: String,
}
