# 把 badges/<theme>/*.svg 光栅化成 PNG
# 原因：不少播放器的 SVG 渲染器不支持 <text>，徽章只剩一个深色空框；PNG 在客户端最稳。
# 用法：先跑 build.mjs（生成 _build/<theme>.json + _build/<theme>.html），再执行本脚本。
param(
  [string]$Root = $PSScriptRoot,
  [string]$Edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
  [string[]]$Themes = @('accent', 'mono')
)

Add-Type -AssemblyName System.Drawing

foreach ($theme in $Themes) {
  $metaPath = Join-Path $Root "_build\$theme.json"
  if (-not (Test-Path $metaPath)) { throw "缺少 $metaPath，先运行 build.mjs" }

  $meta = Get-Content $metaPath -Raw | ConvertFrom-Json
  $page = Join-Path $Root "_build\$theme.html"
  $pageUri = "file:///" + ([uri]::EscapeUriString($page.Replace('\', '/')))
  $tall = Join-Path $Root "_build\$theme-tall.png"
  if (Test-Path $tall) { Remove-Item $tall -Force }

  $size = "$($meta.width),$($meta.height)"
  $shot = "--screenshot=$tall"
  & $Edge --headless=new --disable-gpu --hide-scrollbars --default-background-color=00000000 `
    --force-device-scale-factor=1 $shot --window-size=$size $pageUri 2>&1 | Out-Null

  if (-not (Test-Path $tall)) { throw "$theme 截图失败：$tall" }

  $src = [System.Drawing.Image]::FromFile($tall)
  if ($src.Height -lt $meta.height) {
    $src.Dispose()
    throw "$theme 截图高度不足（$($src.Height) < $($meta.height)），窗口被裁剪"
  }

  $outDir = Join-Path $Root "badges\$theme"
  $y = 0
  $n = 0
  foreach ($row in $meta.rows) {
    $rw = [int]$row.w
    $rh = [int]$row.h
    $bmp = New-Object System.Drawing.Bitmap -ArgumentList $rw, $rh
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear([System.Drawing.Color]::Transparent)
    $dest = New-Object System.Drawing.Rectangle -ArgumentList 0, 0, $rw, $rh
    $srcrect = New-Object System.Drawing.Rectangle -ArgumentList 0, $y, $rw, $rh
    $g.DrawImage($src, $dest, $srcrect, [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    $bmp.Save((Join-Path $outDir ($row.id + '.png')), [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    $y += $rh
    $n++
  }
  $src.Dispose()
  Write-Output "$theme : $n 张 PNG -> badges/$theme/"
}
