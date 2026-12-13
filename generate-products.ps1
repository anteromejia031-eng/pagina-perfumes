$ErrorActionPreference = "Stop"
$root = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }
$sourceBytes = [System.IO.File]::ReadAllBytes((Join-Path $root "productos-data.js"))
$source = [System.Text.Encoding]::UTF8.GetString($sourceBytes)
function Repair-Text([string]$text) {
  $text = $text.Replace("Ã¡", "á").Replace("Ã©", "é").Replace("Ã­", "í").Replace("Ã³", "ó").Replace("Ãº", "ú").Replace("Ã±", "ñ").Replace("Ã¼", "ü").Replace("Â·", "·").Replace("Â¿", "¿")
  return $text
}
$pattern = '(?m)^\s*\{brand:"(?<brand>[^"]*)",name:"(?<name>[^"]*)",category:"(?<category>[^"]*)",family:"(?<family>[^"]*)",size:"(?<size>[^"]*)",price:(?<price>\d+),image:"(?<image>[^"]*)"\}'
$productMatches = [regex]::Matches($source, $pattern)
$offerMatch = [regex]::Match($source, 'const offerSlugs = new Set\(\[(?<slugs>[\s\S]*?)\]\);')
$offerSlugs = @([regex]::Matches($offerMatch.Groups["slugs"].Value, '"(?<slug>[^"]+)"') | ForEach-Object { $_.Groups["slug"].Value })

if ($productMatches.Count -eq 0) {
  throw "No product records were found in productos-data.js."
}

$culture = [System.Globalization.CultureInfo]::GetCultureInfo("es-PE")
$outputDirectory = Join-Path $root "productos"
New-Item -ItemType Directory -Force -Path $outputDirectory | Out-Null

foreach ($match in $productMatches) {
  $brand = Repair-Text $match.Groups["brand"].Value
  $name = Repair-Text $match.Groups["name"].Value
  $category = Repair-Text $match.Groups["category"].Value
  $family = Repair-Text $match.Groups["family"].Value
  $size = Repair-Text $match.Groups["size"].Value
  $regularPrice = [int][Math]::Round(([int]$match.Groups["price"].Value) * 1.3, 0, [MidpointRounding]::AwayFromZero)
  $image = $match.Groups["image"].Value
  $displayName = "$brand $name"
  $slugSource = "$brand-$name".Normalize([Text.NormalizationForm]::FormD)
  $slug = [regex]::Replace($slugSource, '\p{Mn}', '').ToLowerInvariant()
  $slug = [regex]::Replace($slug, '[^a-z0-9]+', '-').Trim('-')
  $onOffer = $offerSlugs -contains $slug
  $price = if ($onOffer) { [int][Math]::Round($regularPrice * 0.9, 0, [MidpointRounding]::AwayFromZero) } else { $regularPrice }
  $kind = if ($category -eq "arab") { "Perfumeria arabe" } else { "Perfume de disenador" }
  $productType = if ($category -eq "arab") { "arabe" } else { "de disenador" }
  $description = "$displayName es una fragancia $productType con notas de $($family.ToLowerInvariant()), en presentacion $size. Consulta disponibilidad y precio final por WhatsApp."
  $safeName = [System.Net.WebUtility]::HtmlEncode($displayName)
  $safeBrand = [System.Net.WebUtility]::HtmlEncode($brand)
  $safeProduct = [System.Net.WebUtility]::HtmlEncode($name)
  $safeDescription = [System.Net.WebUtility]::HtmlEncode($description)
  $safeFamily = [System.Net.WebUtility]::HtmlEncode($family)
  $safeSize = [System.Net.WebUtility]::HtmlEncode($size)
  $priceText = "S/ " + $price.ToString("N2", $culture)
  $regularPriceText = "S/ " + $regularPrice.ToString("N2", $culture)
  $offerMarkup = if ($onOffer) { '<span class="offer-pill">OFERTA &middot; -10%</span>' } else { "" }
  $regularPriceMarkup = if ($onOffer) { "<del class=`"old-price`">$regularPriceText</del>" } else { "" }
  $aromas = [regex]::Split($family, '\s*[·|]\s*')
  $aromaMarkup = ($aromas | ForEach-Object { '<span>' + [System.Net.WebUtility]::HtmlEncode($_.Trim()) + '</span>' }) -join ''
  $familyLower = $family.ToLowerInvariant()
  $liquidColor = "#b56a32"
  if ($familyLower -match "azul|marinas|limón|lima|menta|citr") { $liquidColor = "#4f8194" }
  elseif ($familyLower -match "rosa|floral|frambuesa|pistacho") { $liquidColor = "#aa6870" }
  elseif ($familyLower -match "vainilla|caramelo|miel|dátiles|gourmand|cacao") { $liquidColor = "#a56a24" }
  elseif ($familyLower -match "oud|tabaco|cuero|ámbar") { $liquidColor = "#70472d" }
  $topNote = if ($aromas.Count -ge 1) { $aromas[0].Trim() } else { $family }
  $heartNote = if ($aromas.Count -ge 2) { $aromas[1].Trim() } elseif ($aromas.Count -eq 1) { "Notas florales o especiadas" } else { $family }
  $baseNote = if ($aromas.Count -ge 3) { $aromas[2].Trim() } elseif ($aromas.Count -eq 2) { $aromas[1].Trim() } else { "Maderas y almizcle" }
  $occasion = if ($familyLower -match 'vainilla|canela|cacao|caramelo|miel|datiles|praline|dulce|gourmand') { "Ideal para reuniones nocturnas, citas y eventos especiales" } elseif ($familyLower -match 'marinas|limon|lima|citricos|menta|manzana|tropical|coco') { "Ideal para el dia, fiestas casuales y clima calido" } elseif ($familyLower -match 'oud|cuero|tabaco|ambar|incienso|pachuli') { "Ideal para reuniones elegantes, cenas y eventos nocturnos" } else { "Versatil para trabajo, encuentros sociales y salidas de fin de semana" }
  $message = "Hola, quiero consultar este perfume:`nProducto: $displayName`nPresentacion: $size`nPrecio referencial: $priceText`n¿Tienen disponibilidad?"
  $whatsAppUrl = "https://wa.me/51977516534?text=$([Uri]::EscapeDataString($message))"
  $productJson = ConvertTo-Json -InputObject ([ordered]@{
      brand = $brand
      name = $name
      category = $category
      family = $family
      size = $size
      price = $price
      regularPrice = $regularPrice
      onOffer = $onOffer
      image = $(if (Test-Path (Join-Path $root "imagenes/$slug.jpg")) { "imagenes/$slug.jpg" } else { $image })
      displayName = $displayName
    }) -Compress
  $productJson = $productJson.Replace("<", "\u003c")
  $localImagePath = Join-Path $root "imagenes/$slug.jpg"
  $imageSource = if (Test-Path $localImagePath) { "../imagenes/$slug.jpg" } else { "https://images.unsplash.com/$image?auto=format&amp;fit=crop&amp;w=1200&amp;q=88" }
  $safeImage = [System.Net.WebUtility]::HtmlEncode($imageSource)

  $html = @"
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#17251f">
  <meta name="description" content="$safeDescription">
  <title>$safeName | Comprar perfume en Peru | ANTEROPERFUMS</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../producto-page.css">
  <link rel="stylesheet" href="../producto-offers.css">
</head>
<body>
  <div class="announcement">ANTEROPERFUMS &middot; Envios a Lima y provincias</div>
  <header class="header"><nav class="nav" aria-label="Navegacion principal">
    <div class="nav-links"><a href="../index.html">Inicio</a><a href="../productos.html">Catalogo</a></div>
    <a class="wordmark" href="../index.html" aria-label="ANTEROPERFUMS, inicio">ANTERO<span>PERFUMS</span></a>
    <div class="nav-actions"><button class="icon-button" id="open-cart" aria-label="Abrir carrito"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l-1.3 12H5.3L4 8Z"></path><path d="M9 9V6a3 3 0 0 1 6 0v3"></path></svg><span class="bag-count" id="bag-count">0</span></button></div>
  </nav></header>
  <main>
    <nav class="breadcrumbs" aria-label="Ruta de navegacion"><a href="../index.html">Inicio</a><span>/</span><a href="../productos.html">Perfumes</a><span>/</span><span>$safeName</span></nav>
    <section class="product-detail">
      <div class="product-photo product-photo-real">
        <img src="$safeImage" alt="Frasco real de $safeName" loading="eager">
        <span class="photo-label">Producto real</span>
      </div>
      <section class="product-info">
        <div class="product-labels"><span class="category">$kind</span>$offerMarkup</div>
        <p class="brand">$safeBrand</p>
        <h1>$safeProduct</h1>
        <p class="description">$safeDescription</p>
        <div class="price-row"><strong class="price">$priceText</strong>$regularPriceMarkup</div>
        <span class="size"><strong>Presentacion:</strong> $safeSize</span>
        <div class="divider"></div>
        <h2>Perfil olfativo</h2>
        <p class="notes">$safeFamily</p>
        <div class="aroma-tags" aria-label="Aromas principales">$aromaMarkup</div>
        <div class="scent-pyramid" aria-label="Piramide olfativa">
          <div><span>Salida</span><strong>$([System.Net.WebUtility]::HtmlEncode($topNote))</strong></div>
          <div><span>Corazon</span><strong>$([System.Net.WebUtility]::HtmlEncode($heartNote))</strong></div>
          <div><span>Base</span><strong>$([System.Net.WebUtility]::HtmlEncode($baseNote))</strong></div>
        </div>
        <div class="occasion-box"><span>Cuando usarlo</span><strong>$occasion</strong></div>
        <p class="notice">Imagen y precio referenciales. Confirma disponibilidad, presentacion y precio final antes de tu pedido.</p>
        <div class="actions"><button class="add-button" id="add-to-cart">Anadir a mi bolsa</button><a class="whatsapp-button" href="$whatsAppUrl" target="_blank" rel="noopener noreferrer">Consultar y pedir por WhatsApp</a></div>
      </section>
    </section>
  </main>
  <footer class="footer"><a class="wordmark" href="../index.html">ANTERO<span>PERFUMS</span></a><span>Perfumeria arabe y de disenador &middot; Peru</span><a href="../productos.html">Volver al catalogo</a></footer>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script>window.PRODUCT=$productJson;</script>
  <script src="../cart.js"></script>
  <script src="../producto-cart.js"></script>
</body>
</html>
"@

  $pagePath = Join-Path $outputDirectory "$slug.html"
  [System.IO.File]::WriteAllText($pagePath, $html, [System.Text.UTF8Encoding]::new($false))
}

Write-Output "Generated $($productMatches.Count) individual product pages."