# Windows build

```powershell
cd apps/windows
npm install
npm run tauri:build
```

Or from the repository root:

```powershell
.\scripts\build-windows.ps1
```

The installer and executable are produced under `apps/windows/src-tauri/target/release/bundle` only after a successful build.
