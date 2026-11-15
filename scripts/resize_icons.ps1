Add-Type -AssemblyName System.Drawing

# Builds icons/icon{16,32,48,128}.png from branding/icon.png.
# The logo is cropped to its visible bounds, then scaled to fill the tile so it
# stays readable at toolbar sizes, on a dark rounded tile for contrast.

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$source = Join-Path $root 'branding\icon.png'
$iconDir = Join-Path $root 'icons'
if (-not (Test-Path $iconDir)) { New-Item -ItemType Directory -Path $iconDir -Force | Out-Null }

$src = [System.Drawing.Bitmap]::FromFile($source)

# --- find bounding box of visible (non-transparent, non-black) pixels ---
$rect = New-Object System.Drawing.Rectangle(0, 0, $src.Width, $src.Height)
$data = $src.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$bytes = New-Object byte[] ($data.Stride * $data.Height)
[System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
$src.UnlockBits($data)

$minX = $src.Width; $minY = $src.Height; $maxX = 0; $maxY = 0
for ($y = 0; $y -lt $src.Height; $y += 2) {
    $row = $y * $data.Stride
    for ($x = 0; $x -lt $src.Width; $x += 2) {
        $i = $row + $x * 4
        $a = $bytes[$i + 3]
        $lum = $bytes[$i] + $bytes[$i + 1] + $bytes[$i + 2]
        if ($a -gt 40 -and $lum -gt 45) {
            if ($x -lt $minX) { $minX = $x }
            if ($x -gt $maxX) { $maxX = $x }
            if ($y -lt $minY) { $minY = $y }
            if ($y -gt $maxY) { $maxY = $y }
        }
    }
}
$cropW = $maxX - $minX + 1
$cropH = $maxY - $minY + 1
Write-Output "Logo bounds: x=$minX y=$minY w=$cropW h=$cropH"
$crop = New-Object System.Drawing.Rectangle($minX, $minY, $cropW, $cropH)

function New-RoundedPath([float]$w, [float]$h, [float]$r) {
    $p = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    $p.AddArc(0, 0, $d, $d, 180, 90)
    $p.AddArc($w - $d, 0, $d, $d, 270, 90)
    $p.AddArc($w - $d, $h - $d, $d, $d, 0, 90)
    $p.AddArc(0, $h - $d, $d, $d, 90, 90)
    $p.CloseFigure()
    return $p
}

function Build-Icon([int]$size) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)

    # dark rounded tile with a subtle diagonal gradient
    $radius = [Math]::Max(3, $size * 0.22)
    $path = New-RoundedPath $size $size $radius
    $c1 = [System.Drawing.Color]::FromArgb(255, 11, 42, 38)
    $c2 = [System.Drawing.Color]::FromArgb(255, 5, 18, 22)
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush((New-Object System.Drawing.Rectangle(0, 0, $size, $size)), $c1, $c2, 45)
    $g.FillPath($brush, $path)

    # logo fills ~90% of the tile width (tiny margin at 16px so it stays big)
    $margin = if ($size -le 16) { 0.5 } else { $size * 0.06 }
    $availW = $size - 2 * $margin
    $scale = [Math]::Min($availW / $cropW, $availW / $cropH)
    $dw = $cropW * $scale
    $dh = $cropH * $scale
    $dx = ($size - $dw) / 2
    $dy = ($size - $dh) / 2
    $dest = New-Object System.Drawing.RectangleF($dx, $dy, $dw, $dh)
    $g.DrawImage($src, $dest, (New-Object System.Drawing.RectangleF($crop.X, $crop.Y, $crop.Width, $crop.Height)), [System.Drawing.GraphicsUnit]::Pixel)

    $out = Join-Path $iconDir "icon$size.png"
    $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $bmp.Dispose(); $brush.Dispose(); $path.Dispose()
    Write-Output "Created: $out"
}

foreach ($s in 16, 32, 48, 128) { Build-Icon $s }
$src.Dispose()
