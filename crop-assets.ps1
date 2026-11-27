Add-Type -AssemblyName System.Drawing

$srcPath = "C:\Users\Acer\.gemini\antigravity\brain\e6dc56ef-d841-4988-9c00-b92b4fb67de0\.user_uploaded\media_1795670622133_c27df873.jpg"
$img = [System.Drawing.Image]::FromFile($srcPath)

$baseDir = "C:\Users\Acer\Desktop\hack 2 projects\challenge 6\client\public\assets"

$dirs = @('robot', 'chatbot', 'aqi', 'plants', 'environment', 'transport', 'backgrounds', 'health')
foreach ($d in $dirs) {
    $dirPath = Join-Path $baseDir $d
    if (-not (Test-Path $dirPath)) {
        New-Item -ItemType Directory -Path $dirPath -Force | Out-Null
    }
}

function Crop-Image($x, $y, $w, $h, $outFile) {
    $rect = New-Object System.Drawing.Rectangle($x, $y, $w, $h)
    $bmp = New-Object System.Drawing.Bitmap($w, $h)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $destRect = New-Object System.Drawing.Rectangle(0, 0, $w, $h)
    $g.DrawImage($img, $destRect, $rect, [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    $bmp.Save($outFile, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
}

# 1. Main AI Robot mascot (thumbs up)
Crop-Image 20 18 180 210 (Join-Path $baseDir 'robot\mascot-hero.png')

# 2. Smaller AI Robot (with laptop)
Crop-Image 225 35 170 195 (Join-Path $baseDir 'robot\mascot-laptop.png')

# 3. Chatbot Head / Icon
Crop-Image 400 170 100 65 (Join-Path $baseDir 'chatbot\chat-head.png')

# 4. Chat prompt bubbles (How can I help you today?)
Crop-Image 385 20 260 80 (Join-Path $baseDir 'chatbot\chat-bubble.png')

# 5. Air Purifier
Crop-Image 495 235 90 115 (Join-Path $baseDir 'plants\air-purifier.png')

# 6. Green Potted Plant (leaves)
Crop-Image 585 200 120 145 (Join-Path $baseDir 'plants\indoor-plant.png')

# 7. Flower Pot (pink blooms)
Crop-Image 725 205 115 140 (Join-Path $baseDir 'plants\flower-pot.png')

# 8. Earth Globe in Green Hands
Crop-Image 860 205 130 130 (Join-Path $baseDir 'environment\eco-globe.png')

# 9. Large Tree
Crop-Image 10 310 180 180 (Join-Path $baseDir 'plants\tree.png')

# 10. Glowing Green Leaf
Crop-Image 195 325 95 105 (Join-Path $baseDir 'environment\green-leaf.png')

# 11. Green Shield / Safe Icon
Crop-Image 290 330 65 80 (Join-Path $baseDir 'environment\shield-safe.png')

# 12. Warning Alert Triangle
Crop-Image 365 330 75 75 (Join-Path $baseDir 'health\warning-alert.png')

# 13. Electric Bus (Clean City)
Crop-Image 145 425 210 95 (Join-Path $baseDir 'transport\electric-bus.png')

# 14. Green Bicycle
Crop-Image 365 430 118 90 (Join-Path $baseDir 'transport\green-bike.png')

# 15. Electric Car & Charging Station
Crop-Image 495 440 170 80 (Join-Path $baseDir 'transport\ev-car.png')

# 16. Green Recycle Bin
Crop-Image 680 430 75 90 (Join-Path $baseDir 'environment\recycle-bin.png')

# 17. Air Quality Map with red pin
Crop-Image 770 340 220 105 (Join-Path $baseDir 'health\map-graphic.png')

# 18. Health Tips Card with Mask
Crop-Image 780 450 210 120 (Join-Path $baseDir 'health\health-tips-card.png')

# 19. Delhi Skyline Panorama (India Gate to Red Fort/Modern Skyline)
Crop-Image 0 515 780 167 (Join-Path $baseDir 'backgrounds\delhi-skyline.png')

# 20. Together for Cleaner Delhi badge
Crop-Image 780 580 225 70 (Join-Path $baseDir 'environment\cleaner-delhi-badge.png')

$img.Dispose()
Write-Output "ALL_ASSETS_CROPPED_SUCCESSFULLY"
