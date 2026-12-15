$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$root = $PSScriptRoot
$fontRoot = Join-Path $root "assets\fonts"
$woffDir = Join-Path $fontRoot "woff2"
$licenseRoot = Join-Path $fontRoot "licenses"
New-Item -ItemType Directory -Force -Path $woffDir, $licenseRoot | Out-Null

# O CSS API oficial entrega os arquivos WOFF2 e os intervalos Unicode necessários.
$cssUrl = 'https://fonts.googleapis.com/css2?family=Amatic+SC:wght@400;700&family=Architects+Daughter&family=Comfortaa:wght@300;400;500;600;700&family=Dancing+Script:wght@400;500;600;700&family=Fredoka:wght@300;400;500;600;700&family=Great+Vibes&family=Kalam:wght@300;400;700&family=Nunito:wght@200;300;400;500;600;700;800;900;1000&family=Oxanium:wght@200;300;400;500;600;700;800&family=Pirata+One&family=Rajdhani:wght@300;400;500;600;700&family=Tangerine:wght@400;700&family=UnifrakturMaguntia&display=swap'
$headers = @{ 'User-Agent' = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/128.0.0.0 Safari/537.36' }
Write-Host "Buscando as 13 famílias tipográficas..." -ForegroundColor Cyan
$css = (Invoke-WebRequest -Uri $cssUrl -Headers $headers -UseBasicParsing).Content
if ([string]::IsNullOrWhiteSpace($css)) { throw "O Google Fonts não retornou a folha de estilos." }
$expectedFamilies = @('Fredoka','Nunito','Comfortaa','Oxanium','Rajdhani','Dancing Script','Great Vibes','Tangerine','UnifrakturMaguntia','Pirata One','Amatic SC','Architects Daughter','Kalam')
foreach ($family in $expectedFamilies) {
    $escapedFamily = [regex]::Escape($family)
    $familyPattern = 'font-family:\s*["'']?' + $escapedFamily + '["'']?\s*;'
    if ($css -notmatch $familyPattern) {
        throw "A API não retornou a família tipográfica esperada: $family. Nenhuma alteração foi aplicada ao index.html."
    }
}

# Captura URL com ou sem aspas. Preserva todos os subconjuntos de caracteres retornados pela API.
$urlPattern = 'url\(([''\"]?)(https://[^)''\"\s]+\.woff2(?:\?[^)''\"\s]*)?)\1\)'
$matches = [regex]::Matches($css, $urlPattern)
$urls = @($matches | ForEach-Object { $_.Groups[2].Value } | Select-Object -Unique)
if ($urls.Count -lt 13) { throw "A API retornou apenas $($urls.Count) arquivos WOFF2. A instalação foi interrompida." }
Write-Host "A API confirmou as 13 famílias e $($urls.Count) arquivos WOFF2/subconjuntos." -ForegroundColor Green

$urlMap = @{}
$index = 0
foreach ($url in $urls) {
    $index++
    $file = ('font-{0:d3}.woff2' -f $index)
    $out = Join-Path $woffDir $file
    Write-Host "Baixando $file ($index/$($urls.Count))..." -ForegroundColor Gray
    Invoke-WebRequest -Uri $url -Headers $headers -OutFile $out -UseBasicParsing
    if ((Get-Item $out).Length -lt 1500) { throw "O arquivo $file parece incompleto." }
    $urlMap[$url] = $file
}

$fontCss = [regex]::Replace($css, $urlPattern, {
    param($m)
    $url = $m.Groups[2].Value
    if (-not $urlMap.ContainsKey($url)) { throw "URL de fonte sem arquivo local correspondente: $url" }
    return "url('woff2/$($urlMap[$url])')"
})
Set-Content -LiteralPath (Join-Path $fontRoot 'font-faces.css') -Value $fontCss -Encoding UTF8

# Baixa a licença OFL.txt original de cada família no repositório oficial.
$families = @('fredoka','nunito','comfortaa','oxanium','rajdhani','dancingscript','greatvibes','tangerine','unifrakturmaguntia','pirataone','amaticsc','architectsdaughter','kalam')
foreach ($slug in $families) {
    $targetDir = Join-Path $licenseRoot $slug
    New-Item -ItemType Directory -Force -Path $targetDir | Out-Null
    $licensePath = Join-Path $targetDir 'OFL.txt'
    $licenseUrl = "https://raw.githubusercontent.com/google/fonts/main/ofl/$slug/OFL.txt"
    Write-Host "Baixando licença OFL: $slug..." -ForegroundColor Gray
    Invoke-WebRequest -Uri $licenseUrl -Headers $headers -OutFile $licensePath -UseBasicParsing
    if ((Get-Item $licensePath).Length -lt 1000) { throw "A licença de $slug parece incompleta." }
}

# Desativa somente o link CDN das 13 fontes; fontes da interface continuam inalteradas.
$indexPath = Join-Path $root 'index.html'
$html = Get-Content -LiteralPath $indexPath -Raw -Encoding UTF8
$html = [regex]::Replace($html, '(?m)^\s*<link id="lettersTypographyCdn"[^>]*>\s*\r?\n?', '<!-- As 13 fontes são carregadas localmente por assets/fonts/font-faces.css. -->' + "`r`n")
Set-Content -LiteralPath $indexPath -Value $html -Encoding UTF8

$installedFonts = @(Get-ChildItem -LiteralPath $woffDir -Filter '*.woff2' -File)
$installedLicenses = @(Get-ChildItem -LiteralPath $licenseRoot -Filter 'OFL.txt' -Recurse -File)
if ($installedFonts.Count -lt 13 -or $installedLicenses.Count -ne 13) { throw "Verificação final falhou: WOFF2=$($installedFonts.Count), licenças=$($installedLicenses.Count)." }
if (-not (Test-Path (Join-Path $fontRoot 'font-faces.css'))) { throw "A folha CSS local não foi gerada." }
Write-Host "Concluído: $($installedFonts.Count) arquivos WOFF2/subconjuntos e 13 licenças oficiais instalados." -ForegroundColor Green
Write-Host "Publique assets/fonts/woff2, assets/fonts/licenses e font-faces.css junto com o site." -ForegroundColor Cyan
