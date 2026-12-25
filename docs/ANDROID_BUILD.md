# Android build

First configure Android Studio, `ANDROID_HOME`, `JAVA_HOME`, SDK Platform Tools, an API platform, and the NDK.

Then initialize Tauri Android support:

```powershell
cd apps/windows
npm run tauri android init
npm run tauri android dev
```

Debug APK:

```powershell
npm run android:build:debug
```

Release APK:

```powershell
npm run android:build:release
```

AAB:

```powershell
npm run android:build:aab
```

No APK or AAB is considered available until a build succeeds and the output file is inspected.
