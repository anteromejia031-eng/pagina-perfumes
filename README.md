# ANTEROPERFUMS

Tienda estática de perfumes árabes y fragancias de diseñador para Perú.

## Abrir la tienda

Abre `index.html` en el navegador. No requiere instalar paquetes ni levantar un servidor.

## Publicar en Cloudflare Pages

El proyecto es HTML estático. En Cloudflare Pages puedes usar **Direct Upload** y seleccionar esta carpeta completa. No configures un comando de build; usa `.` como directorio de salida. También se incluye `wrangler.toml` para Cloudflare.

Si más adelante conectas un repositorio Git, selecciona la raíz del proyecto como directorio de salida. Las fichas viven en `productos/` y deben publicarse junto con los archivos de la raíz.

## Catálogo y fichas

- `productos-data.js` contiene el catálogo base, las ofertas y el ajuste de precios.
- `productos/` contiene un HTML independiente por perfume.
- `producto-page.css` y `producto-offers.css` comparten los estilos de las fichas.
- `cart.js` mantiene la bolsa y genera pedidos para WhatsApp `+51 977 516 534`.
- `generate-products.ps1` regenera las fichas desde el catálogo.
- `wrangler.toml` y `_headers` contienen la configuración básica para Cloudflare Pages.

Para regenerar las fichas en PowerShell desde esta carpeta:

```powershell
Get-Content -Encoding UTF8 .\generate-products.ps1 -Raw | Invoke-Expression
```

En `productos-data.js`, agrega o edita un producto en la lista. Su `price` es el precio base; el sitio aplica el 30% y redondea al sol. Para una oferta, agrega su slug a `offerSlugs`; las ofertas aplican un 10% adicional sobre el precio con margen.

## Imágenes y precios

Las fotografías son ilustrativas de Unsplash, no fotos oficiales de cada envase. Los precios y la disponibilidad son referenciales y deben confirmarse por WhatsApp antes de aceptar un pedido.
