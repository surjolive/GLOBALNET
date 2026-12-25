[CmdletBinding()]
param([ValidateSet('debug','release','aab')][string]$Target = 'debug')

Set-StrictMode -Version Latest
$repo = Split-Path $PSScriptRoot -Parent
Set-Location "$repo\apps\android"

if ([string]::IsNullOrWhiteSpace($env:ANDROID_HOME)) { throw 'ANDROID_HOME is not configured.' }

switch ($Target) {
    'debug' { npm run android:build:debug }
    'release' { npm run android:build:release }
    'aab' { npm run android:build:aab }
}
