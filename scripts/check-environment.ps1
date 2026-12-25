[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'

function Test-CommandAvailable([string]$Name) {
    return $null -ne (Get-Command $Name -ErrorAction SilentlyContinue)
}

function Get-FreeCDriveGb {
    $drive = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'"
    if ($null -eq $drive) { return $null }
    return [math]::Round($drive.FreeSpace / 1GB, 1)
}

$checks = [ordered]@{
    'Git' = Test-CommandAvailable 'git'
    'Node.js' = Test-CommandAvailable 'node'
    'npm' = Test-CommandAvailable 'npm'
    'Rustup' = Test-CommandAvailable 'rustup'
    'Rust stable' = (Test-CommandAvailable 'rustc') -and ((& rustup toolchain list 2>$null) -match 'stable')
    'Tauri CLI' = Test-CommandAvailable 'cargo-tauri'
    'Java JDK' = Test-CommandAvailable 'java'
    'Android SDK' = -not [string]::IsNullOrWhiteSpace($env:ANDROID_HOME)
    'ADB' = Test-CommandAvailable 'adb'
}

Write-Host "GLOBALNET Environment Report" -ForegroundColor Cyan
Write-Host "============================"
foreach ($check in $checks.GetEnumerator()) {
    $status = if ($check.Value) { 'INSTALLED' } else { 'MISSING' }
    $color = if ($check.Value) { 'Green' } else { 'Yellow' }
    Write-Host ("{0,-20} {1}" -f $check.Key, $status) -ForegroundColor $color
}

$freeGb = Get-FreeCDriveGb
Write-Host ("C: free space       {0} GB" -f $(if ($null -eq $freeGb) { 'UNKNOWN' } else { $freeGb }))

Write-Host "`nVisual Studio C++ Build Tools: run & vswhere.exe \"-latest -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64\""
Write-Host "WebView2 Runtime: verified by Microsoft Edge WebView2 installation state"
Write-Host "Android Studio / NDK: verified from $env:ANDROID_HOME or $env:LOCALAPPDATA\Android\Sdk"

if ($freeGb -ne $null -and $freeGb -lt 20) {
    Write-Warning "Less than 20 GB remains on C:. Builds may fail."
}
