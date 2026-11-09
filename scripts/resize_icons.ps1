Add-Type -AssemblyName System.Drawing

function Resize-ImageFile {
    param(
        [string]$SourcePath,
        [string]$DestPath,
        [int]$Width,
        [int]$Height
    )
    $srcImage = [System.Drawing.Image]::FromFile($SourcePath)
    $bitmap = New-Object System.Drawing.Bitmap($Width, $Height)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.DrawImage($srcImage, 0, 0, $Width, $Height)
    $bitmap.Save($DestPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $graphics.Dispose()
    $bitmap.Dispose()
    $srcImage.Dispose()
    Write-Output "Created: $DestPath"
}

$source = 'c:\Users\EXTRA\Desktop\Athar_Tab\icon.jpg'
$iconDir = 'c:\Users\EXTRA\Desktop\Athar_Tab\icons'
if (-not (Test-Path $iconDir)) { New-Item -ItemType Directory -Path $iconDir -Force }

Resize-ImageFile -SourcePath $source -DestPath "$iconDir\icon16.png" -Width 16 -Height 16
Resize-ImageFile -SourcePath $source -DestPath "$iconDir\icon32.png" -Width 32 -Height 32
Resize-ImageFile -SourcePath $source -DestPath "$iconDir\icon48.png" -Width 48 -Height 48
Resize-ImageFile -SourcePath $source -DestPath "$iconDir\icon128.png" -Width 128 -Height 128
