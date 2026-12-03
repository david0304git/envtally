# Envtally

> **Website**: https://david0304git.github.io/envtally/ · **Downloads**: [GitHub Releases](https://github.com/david0304git/envtally/releases/latest) (macOS Apple Silicon & Intel / Windows x64)

A fast, **read-only** desktop inventory for your local development environments, package managers, and CLI tools — built with Tauri v2, Rust, and React.

See what is installed, which version is active, where it lives, and what is outdated — all in one table, without modifying your system.

---

## Key Features

- **19 Categories, Scanned in Parallel**: Automatically hides ecosystems not installed on your machine.
  - **Package Managers**: Homebrew (macOS), Chocolatey & winget (Windows)
  - **Languages & Runtimes**: Python (`python.org`, Homebrew, `pyenv`, `mise`), Node.js (`nvm`, `fnm`, `mise`, global `npm`), Rust (`rustup`, `cargo install`), Java (JDK), .NET (SDK & runtimes), PHP, Ruby (`gem`), Go (`GOPATH/bin`), Swift (Xcode / CLT), Deno, Bun
  - **Tools & CLI Groups**: R, VirtualBox, `uv`, Global CLI binaries, System tools, plus cross-category **Agent CLI** filtering (`claude`, `codex`, `gemini`, `aider`, `ollama`, etc.)
- **Streaming Update Checks**: Click **Check updates** (or **Check this** for a single category) to query upstream registries and stream results live as each ecosystem finishes. Also checks `.NET` EOL status.
- **Batch Update Commands (Read-Only)**: Copy merged upgrade commands (`brew upgrade ...`, `npm install -g ...`, `pip install -U ...`, `choco upgrade ...`) with one click. Envtally never executes install, upgrade, or uninstall commands on your behalf.
- **One-Click Rebuild Export**: Exports a timestamped rebuild bundle to `~/Downloads/Envtally/` containing `Brewfile`, `choco-packages.config`, `requirements-*.txt`, `npm-globals.sh`, `bun-globals.sh`, `cargo-globals.sh`, `gems.sh`, `go-binaries.txt`, `global.json`, and `REBUILD.md`.
- **Instant Startup & Diff**: Caches the last scan locally so the UI opens immediately, and summarizes changes (`+added`, `↑changed`, `-removed`) when a new scan completes.
- **Tri-Lingual & Themeable**: Traditional Chinese, Simplified Chinese, and English; Auto / Light / Dark themes; full keyboard navigation (`↑`/`↓`, `⌘/Ctrl+F`, `⌘/Ctrl+R`, `⌘/Ctrl+U`, `⌘/Ctrl+E`).

---

## Privacy & Security

- **100% Read-Only**: Local scanning never modifies packages, shell profiles, or system settings.
- **No Telemetry, No Accounts**: Local scans make zero network requests. Network access happens only when you explicitly click **Check updates** (strictly HTTPS to public upstream APIs).
- **Verifiable Downloads**: Every tagged GitHub Release includes `SHA256SUMS.txt` so you can verify installer integrity before opening.

---

## Installation

Download the latest installer from [GitHub Releases](https://github.com/david0304git/envtally/releases/latest):

| Platform | File | Notes |
|---|---|---|
| macOS (Apple Silicon) | `Envtally_<ver>_aarch64.dmg` | macOS 11+. Ad-hoc signed (unsigned/unnotarized): right-click → **Open** on first launch. |
| macOS (Intel) | `Envtally_<ver>_x64.dmg` | macOS 11+. Same first-launch step. |
| Windows (x64) | `Envtally_<ver>_x64-setup.exe` / `.msi` | Windows 10+. Unsigned: click **More info → Run anyway** on SmartScreen. |

To verify checksums after downloading:

```sh
shasum -a 256 -c SHA256SUMS.txt --ignore-missing
```

---

## Development

**Prerequisites**: Node.js 22+, Rust 1.77.2+ (stable), and [Tauri v2 prerequisites](https://v2.tauri.app/start/prerequisites/).

```sh
npm ci                 # Install frontend dependencies
npm run app:dev        # Start Tauri desktop app in dev mode
npm run build          # Frontend TypeScript check + Vite build
cargo test --manifest-path src-tauri/Cargo.toml
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
npm run app:build      # Build release bundle
```

### Project Layout

```text
src/                   React + TypeScript frontend (zero UI framework dependencies)
src-tauri/
  src/lib.rs           Tauri IPC commands (scan_local, check_updates, export_rebuild, reveal_in_finder)
  src/sh.rs            Cross-platform command runner with PATH assembly & timeouts
  src/scan/            Per-ecosystem scanners & streaming upstream version checks
  src/export.rs        Rebuild bundle generator with shell/Ruby/XML/JSON escaping
docs/                  Static project landing page
scripts/               Private-data check & local macOS uninstall helper
```

---

## License

MIT License — see [LICENSE](LICENSE) for details.

Brand icons for ecosystems are sourced from [Simple Icons](https://simpleicons.org) (CC0-1.0) and remain trademarks of their respective owners.
