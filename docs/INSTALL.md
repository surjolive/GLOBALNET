# Installation

## Required tools

- Git
- Node.js LTS and npm
- Rustup and stable Rust
- Tauri CLI
- Visual Studio C++ Build Tools
- WebView2 Runtime
- Java JDK
- Android Studio and Android SDK
- SDK Platform Tools
- Android NDK and command-line tools

Run `scripts/check-environment.ps1` before building.

`scripts/install-dependencies.ps1` asks before installing Node.js or Rust. It does not silently change system settings.

Visual Studio, WebView2, and Android tools require separate review because installer state differs by machine.
