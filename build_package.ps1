$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

$buildDir = Join-Path $env:TEMP ('athar_tab_' + [System.Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $buildDir -Force | Out-Null

$itemsToCopy = @('manifest.json', 'newtab.html', 'offscreen.html', 'icon.png', 'css', 'data', 'fonts', 'icons', 'images', 'js')
foreach ($item in $itemsToCopy) {
    $src = Join-Path $scriptDir $item
    if (Test-Path $src) {
        Copy-Item -Path $src -Destination $buildDir -Recurse -Force
    }
}

$zipPath = Join-Path $scriptDir 'Athar_TAB_v1.0.0.zip'
$rarPath = Join-Path $scriptDir 'Athar_TAB_v1.0.0.rar'

if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
if (Test-Path $rarPath) { Remove-Item $rarPath -Force }

Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($buildDir, $zipPath, [System.IO.Compression.CompressionLevel]::Optimal, $false)

$rarExe = 'C:\Program Files\WinRAR\Rar.exe'
if (Test-Path $rarExe) {
    Push-Location $buildDir
    & $rarExe a -r -ep1 -inul $rarPath *
    Pop-Location
}

Remove-Item -Path $buildDir -Recurse -Force

Write-Host "ZIP Created: $zipPath (" ((Get-Item $zipPath).Length) "bytes)"
if (Test-Path $rarPath) {
    Write-Host "RAR Created: $rarPath (" ((Get-Item $rarPath).Length) "bytes)"
}
