Add-Type -AssemblyName System.Drawing

$scriptDir = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $scriptDir

$assetsDir = Join-Path $scriptDir 'store_assets'
if (-not (Test-Path $assetsDir)) {
    New-Item -ItemType Directory -Path $assetsDir -Force | Out-Null
}

function Resize-Direct($srcPath, $destPath, $w, $h) {
    $src = [System.Drawing.Bitmap]::FromFile($srcPath)
    $dest = New-Object System.Drawing.Bitmap($w, $h)
    $g = [System.Drawing.Graphics]::FromImage($dest)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

    $g.DrawImage($src, 0, 0, $w, $h)

    $g.Dispose()
    $src.Dispose()
    $dest.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $dest.Dispose()
}

function Resize-FramedBanner($srcPath, $destPath, $w, $h) {
    $src = [System.Drawing.Bitmap]::FromFile($srcPath)
    $dest = New-Object System.Drawing.Bitmap($w, $h)
    $g = [System.Drawing.Graphics]::FromImage($dest)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

    # 1. Ambient blurred background
    $ratioW = $w / $src.Width
    $ratioH = $h / $src.Height
    $scaleCover = [Math]::Max($ratioW, $ratioH)
    $covW = [int]($src.Width * $scaleCover)
    $covH = [int]($src.Height * $scaleCover)
    $covX = [int](($w - $covW) / 2)
    $covY = [int](($h - $covH) / 2)
    $g.DrawImage($src, $covX, $covY, $covW, $covH)

    # 2. Dark tint
    $tintBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(160, 15, 20, 28))
    $g.FillRectangle($tintBrush, 0, 0, $w, $h)
    $tintBrush.Dispose()

    # 3. Framed crisp content
    $scaleFit = ($h - 36) / $src.Height
    $fitW = [int]($src.Width * $scaleFit)
    $fitH = [int]($src.Height * $scaleFit)
    $fitX = [int](($w - $fitW) / 2)
    $fitY = 18

    # Drop shadow
    $shadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(110, 0, 0, 0))
    $g.FillRectangle($shadowBrush, $fitX - 8, $fitY - 4, $fitW + 16, $fitH + 16)
    $shadowBrush.Dispose()

    # Border glow
    $borderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(60, 255, 255, 255), 1)
    $g.DrawRectangle($borderPen, $fitX - 1, $fitY - 1, $fitW + 2, $fitH + 2)
    $borderPen.Dispose()

    $g.DrawImage($src, $fitX, $fitY, $fitW, $fitH)

    $g.Dispose()
    $src.Dispose()
    $dest.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $dest.Dispose()
}

$images = @(
    @{ Name = '1'; File = '1.png' },
    @{ Name = '2'; File = '2.PNG' },
    @{ Name = '3'; File = '3.PNG' }
)

$sizes = @(
    @{ W = 1280; H = 800; Label = '1280x800' },
    @{ W = 440;  H = 280; Label = '440x280' },
    @{ W = 1400; H = 560; Label = '1400x560' }
)

foreach ($img in $images) {
    $srcFile = Join-Path $scriptDir $img.File
    if (-not (Test-Path $srcFile)) {
        Write-Warning "File not found: $srcFile"
        continue
    }

    foreach ($s in $sizes) {
        $outName = "$($img.Name)_$($s.Label).png"
        $outPathRoot = Join-Path $scriptDir $outName
        $outPathFolder = Join-Path $assetsDir $outName

        Resize-Direct $srcFile $outPathFolder $s.W $s.H
        Copy-Item -Path $outPathFolder -Destination $outPathRoot -Force
        Write-Host "Created: $outName ($($s.W)x$($s.H))"
    }

    # Also create the framed banner version for 1400x560
    $framedName = "$($img.Name)_1400x560_framed.png"
    $framedPathRoot = Join-Path $scriptDir $framedName
    $framedPathFolder = Join-Path $assetsDir $framedName
    Resize-FramedBanner $srcFile $framedPathFolder 1400 560
    Copy-Item -Path $framedPathFolder -Destination $framedPathRoot -Force
    Write-Host "Created: $framedName (1400x560 Framed Pro Banner)"
}

Write-Host "All store assets successfully created!"
