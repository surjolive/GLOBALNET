# GLOBALNET

GLOBALNET is a consent-based, open-source Internet-sharing platform.

## Project status

- Working now: environment checker, React/Tauri foundation, Three.js topology, Node API, password-hashed registration/login, persisted provider availability, consent approval, and Rust core tests.
- Verified boundary: API health and provider consent are real; browser registration and provider availability are persisted locally.
- Not implemented: real forwarding, nearby discovery, tunnels, relay, Android gateway, private-LAN isolation, and independently verified Internet connectivity.

## Run locally

Terminal 1:

```powershell
cd backend
node src/server.js
```

Terminal 2:

```powershell
cd apps/windows
npm run dev
```

Open `http://localhost:1420/`. The API listens on `http://127.0.0.1:3001/`.

## Requirements

Run:

```powershell
Set-ExecutionPolicy -Scope Process Bypass -Force
.\scripts\check-environment.ps1
```

## Windows development

```powershell
cd apps/windows
npm install
npm run tauri:dev
```

## Android development

Android setup and build commands are documented in `docs/ANDROID_BUILD.md`. No APK should be claimed until it is built and verified.

## License

MIT. See `LICENSE`.
