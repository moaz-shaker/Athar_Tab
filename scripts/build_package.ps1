$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $scriptDir

$buildDir = Join-Path $env:TEMP ('athar_tab_' + [System.Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $buildDir -Force | Out-Null

$itemsToCopy = @('manifest.json', 'newtab.html', 'popup.html', 'offscreen.html', 'css', 'data', 'fonts', 'icons', 'images', 'js')
foreach ($item in $itemsToCopy) {
    $src = Join-Path $scriptDir $item
    if (Test-Path $src) {
        Copy-Item -Path $src -Destination $buildDir -Recurse -Force
    }
}

# Never ship API keys: drop the secrets file and the unused example from the package.
# If a proxy URL is set locally, ship a stub that carries only that URL.
foreach ($unused in @('js/secrets.example.js', 'js/secrets.local.js')) {
    Remove-Item -Path (Join-Path $buildDir $unused) -Force -ErrorAction SilentlyContinue
}
$secretsSrc = Join-Path $scriptDir 'js/secrets.local.js'
$proxyBase = ''
if (Test-Path $secretsSrc) {
    $m = [regex]::Match((Get-Content $secretsSrc -Raw -Encoding UTF8), "API_PROXY_BASE\s*=\s*['""]([^'""]+)['""]")
    if ($m.Success) { $proxyBase = $m.Groups[1].Value }
}
if ($proxyBase) {
    $stub = "export const API_PROXY_BASE = '$proxyBase';`n"
    [System.IO.File]::WriteAllText((Join-Path $buildDir 'js/secrets.local.js'), $stub, (New-Object System.Text.UTF8Encoding $false))
} else {
    Write-Warning 'No API_PROXY_BASE set: the package has no API keys, so Pixabay backgrounds will not work (weather falls back to Open-Meteo) (see proxy/README.md).'
}

$version = (Get-Content (Join-Path $scriptDir 'manifest.json') -Raw -Encoding UTF8 | ConvertFrom-Json).version
$zipPath = Join-Path $scriptDir "Athar_TAB_v$version.zip"
$rarPath = Join-Path $scriptDir "Athar_TAB_v$version.rar"

if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
if (Test-Path $rarPath) { Remove-Item $rarPath -Force }

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open($zipPath, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    $baseLen = $buildDir.TrimEnd('\', '/').Length + 1
    Get-ChildItem -Path $buildDir -Recurse -File | Sort-Object FullName | ForEach-Object {
        $entryName = $_.FullName.Substring($baseLen) -replace '\\', '/'
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $entryName, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
} finally {
    $zip.Dispose()
}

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

# Also maintain standard unversioned copies for convenience
$genericZip = Join-Path $scriptDir "Athar_Tab.zip"
$genericRar = Join-Path $scriptDir "Athar_Tab.rar"
Copy-Item $zipPath $genericZip -Force
Write-Host "Generic ZIP Updated: $genericZip"
if (Test-Path $rarPath) {
    Copy-Item $rarPath $genericRar -Force
    Write-Host "Generic RAR Updated: $genericRar"
}
