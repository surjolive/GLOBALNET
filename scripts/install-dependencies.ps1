[CmdletBinding()]
param([switch]$NoPrompt)

$ErrorActionPreference = 'Stop'

function Confirm-Action([string]$Prompt) {
    if ($NoPrompt) { return $false }
    $answer = Read-Host "$Prompt (Y/N)"
    return $answer -match '^[Yy]'
}

if ($null -eq (Get-Command winget -ErrorAction SilentlyContinue)) {
    Write-Error "winget is unavailable. Install dependencies manually using the instructions in docs/INSTALL.md."
}

if ($null -eq (Get-Command node -ErrorAction SilentlyContinue)) {
    if (Confirm-Action 'Install Node.js LTS with winget?') {
        winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements
    } else { Write-Host 'Skipping Node.js.' }
}

if ($null -eq (Get-Command rustup -ErrorAction SilentlyContinue)) {
    if (Confirm-Action 'Install Rustup with winget?') {
        winget install --id Rustlang.Rustup -e --accept-package-agreements --accept-source-agreements
        if (Get-Command rustup -ErrorAction SilentlyContinue) {
            rustup default stable
        }
    } else { Write-Host 'Skipping Rustup.' }
}

Write-Host "Run scripts/check-environment.ps1 after installing tools and reopening the terminal."
