[CmdletBinding()]
param()

Write-Host "Android setup is intentionally explicit."
Write-Host "1. Install Android Studio"
Write-Host "2. Open SDK Manager and install Android SDK Platform Tools, an Android 14/15 API platform, and NDK"
Write-Host "3. Set ANDROID_HOME or ANDROID_SDK_ROOT"
Write-Host "4. Set JAVA_HOME to the JDK used by Android Studio"
Write-Host "Recommended: Android Studio Configuration > SDK Manager"

& "$PSScriptRoot\check-environment.ps1"
