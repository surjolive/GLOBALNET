# GLOBALNET

**One World. One Connected Network.**

GLOBALNET is a consent-based, open-source Internet-sharing platform in active development. It currently provides a working React/Tauri interface, a persistent local API, account authentication, provider availability, and consent-based connection lifecycle controls.

> Real Internet forwarding is not implemented yet. The dashboard clearly distinguishes verified functionality from untested architecture.

![GLOBALNET dashboard](docs/screenshots/dashboard.png)

## Platform Status

| Area | Status |
| --- | --- |
| Futuristic React dashboard | Working |
| Three.js network topology | Working |
| Tauri desktop foundation | Working |
| Local Node.js API | Working |
| Password-hashed accounts | Working |
| Provider availability persistence | Working |
| Provider-only connection approval | Working |
| Environment and build scripts | Working |
| Rust core tests | Working |
| Real traffic forwarding | Not implemented |
| Nearby discovery | Not implemented |
| Direct P2P and relay | Not implemented |
| Android gateway | Not implemented |
| Private-LAN isolation | Not implemented |
| Independent Internet verification | Not implemented |

## Features

- Dark futuristic dashboard with responsive navigation
- Animated network architecture visualization
- Account registration and login
- Explicit provider sharing controls
- Provider availability stored through the local API
- Connection request and provider approval API
- Secure password hashing with Node.js `crypto.scrypt`
- Bearer-token authenticated API operations
- Windows and Android build scripts
- GitHub Actions for frontend, Rust, Windows, and Android workflows

## Architecture

```text
React + TypeScript UI
        |
        v
Tauri 2 Desktop Shell
        |
        v
Local Coordination API
        |
        v
Persistent JSON Store
```

The coordination API authenticates users and tracks providers and consent. It does not create or provide Internet access. A real gateway must supply and independently verify the upstream Internet path.

## Run Locally

### 1. Start the API

```powershell
cd backend
npm start
```

The API listens at `http://127.0.0.1:3001`.

### 2. Start the desktop UI

```powershell
cd apps/windows
npm install
npm run dev
```

Open `http://localhost:1420`.

To run the Tauri desktop shell:

```powershell
cd apps/windows
npm run tauri:dev
```

## Environment Check

```powershell
Set-ExecutionPolicy -Scope Process Bypass -Force
.\scripts\check-environment.ps1
```

The setup scripts support Windows dependency detection and explicit installation prompts:

- `scripts/check-environment.ps1`
- `scripts/install-dependencies.ps1`
- `scripts/setup-android.ps1`
- `scripts/build-windows.ps1`
- `scripts/build-android.ps1`

## Testing

```powershell
cd backend
npm test

cd ..
cargo test -p globalnet-core

cd apps/windows
npm run build
```

## Build Commands

### Windows

```powershell
cd apps/windows
npm run tauri:build
```

### Android debug APK

```powershell
cd apps/windows
npm run android:build:debug
```

No APK or Windows installer is claimed until the corresponding build completes and the artifact is verified.

## API Endpoints

- `POST /v1/auth/register`
- `POST /v1/auth/login`
- `GET /v1/devices`
- `POST /v1/devices`
- `GET /v1/providers`
- `POST /v1/providers`
- `POST /v1/connections/request`
- `POST /v1/connections/approve`
- `POST /v1/connections/disconnect`
- `GET /v1/usage`
- `GET /v1/health`

## Documentation

- [Installation](docs/INSTALL.md)
- [Windows build](docs/WINDOWS_BUILD.md)
- [Android build](docs/ANDROID_BUILD.md)
- [Gateway architecture](docs/GATEWAY_ARCHITECTURE.md)
- [Network architecture](docs/NETWORK_ARCHITECTURE.md)
- [Security](docs/SECURITY.md)
- [Roadmap](docs/ROADMAP.md)

## Security Boundary

GLOBALNET does not bypass Wi-Fi passwords, ISP restrictions, hotspot restrictions, operating-system security controls, or private LAN protections. Real forwarding will require explicit consent, authenticated sessions, traffic isolation, bandwidth limits, private-LAN blocking, and independent connectivity tests.

## License

[MIT](LICENSE)
