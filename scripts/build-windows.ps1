[CmdletBinding()]
param([switch]$Portable)

Set-StrictMode -Version Latest
$repo = Split-Path $PSScriptRoot -Parent
Set-Location "$repo\apps\windows"

if ($null -eq (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'npm is missing. Run scripts/install-dependencies.ps1 first.' }

npm install
npm run tauri:build
Write-Host "Windows build finished. Inspect src-tauri\target\release\bundle."
