# Zonas resto de Catalunya: notas de datos

Fecha de recogida: 21-12-2026. Fichero de datos: `zonas_resto.json` (38 zonas).

## Cómo se obtuvieron los datos

- No se pudo abrir ninguna web directamente: idealista.com, idescat.cat, ine.es y transparenciacatalunya.cat están bloqueados por la red de esta sesión.
- Todas las cifras salen del texto que devolvió el buscador web (45 búsquedas, el máximo). Son lecturas indirectas de las páginas, así que conviene revisar las cifras clave en la fuente antes de decidir una compra.
- Cuando no había un dato fiable y con fecha, el campo se ha dejado en `null`.

## Fuentes y fechas por campo

### Precio de venta (`venta_m2`)
- **Idealista, informe de noviembre de 2026**:
  - provincias de Girona y Lleida, y Catalunya;
  - las ciudades de Girona, Tarragona y Lleida;
  - 15 municipios de Girona;
  - Mollerussa y Vielha.
- **Idealista, octubre de 2026**: 11 municipios de Tarragona. La tabla provincial solo mostraba octubre y no daba la variación anual.
- **Idealista, julio de 2026**:
  - Balaguer: 622 €/m². Es sospechosamente bajo; hay que contrastarlo con anuncios.
  - Tàrrega: 963 €/m², de la página de valoración, no del informe mensual.
- **Camprodon**: estimación de RealAdvisor de julio de 2026 (código postal 17867). No hay dato de Idealista.
- **Salt (+39,6 % anual) y Mollerussa (+28,2 %)**: son subidas muy fuertes, pero el buscador las devolvió de forma coherente en dos consultas distintas.

### Alquiler por m² (`alquiler_m2`)
- **Idealista, noviembre de 2026**:
  - provincias de Girona, Tarragona y Lleida, y Catalunya;
  - las ciudades de Girona, Tarragona y Lleida.
- **Datos municipales con fecha anterior**, cada uno con su mes real:

| Municipio | Mes del dato |
|---|---|
| Castell-Platja d'Aro | oct-2026 |
| Figueres (página de valoración) | oct-2026 |
| Reus | sep-2026 |
| Calafell | ago-2026 |
| El Vendrell | abr-2026 |
| Cambrils | feb-2026 |
| Blanes | ene-2026 |
| Lloret de Mar | nov-2025 |

- **Reus**: no se identificó la página exacta de Idealista de la que sale la cifra. La URL guardada es la página de Catalunya.

### Alquiler mensual medio de Incasòl (`alquiler_mes_medio`)
- **Provincias, primer trimestre de 2026**:

| Provincia | €/mes |
|---|---|
| Girona | 676,79 |
| Tarragona | 587,84 |
| Lleida | 512,96 |

  Se citan en varias notas de prensa. La URL guardada (NacióDigital, zonas tensionadas) es la candidata más probable, pero no se verificó que la cifra aparezca en ese artículo. El Diari de Tarragona da 587,24 € para Tarragona.
- **Catalunya**: media anual de 2025, 884 €/mes (3Cat).
- **Salou (568 €) y Cambrils (729 €)**: de un artículo del Diari de Tarragona. El trimestre (primer trimestre de 2026) se deduce del contexto del artículo, que lo compara con el cuarto trimestre de 2025.
- **Resto de municipios**: no se encontraron datos. Las tablas municipales de Incasòl solo aparecen en mapas interactivos de 3Cat, sin texto que el buscador pueda leer.
- **Descartado**: los 827 € de Girona ciudad corresponden a la Cambra de la Propietat (primer trimestre de 2025), no a Incasòl.

### Renta por hogar (`renta_hogar`)
- **Sin datos para ninguna zona.**
- El INE publicó el Atlas 2024 el 19-10-2026. La media de España es de 40.605 € por hogar.
- Las tablas por municipio y provincia no aparecen en el texto de las búsquedas (5 intentos).
- Para completarlo: INE, Atlas de distribución de renta, tabla API 31007, o el anexo Excel de la nota de prensa ADRH2024.

### Población (`poblacion`)

| Año | Zonas |
|---|---|
| 2024 (INE, vía Diari de Girona) | Girona, Figueres, Lloret, Blanes, Olot, Salt, Palafrugell (24.300, cifra redondeada) |
| 2024 (Foro-Ciudad, a partir del INE) | Lleida |
| 2025 | Tarragona, Reus, provincias de Tarragona y Lleida |
| 2026 | Cunit, Catalunya (8.206.276 según Idescat; la estimación provisional es 8.210.710) |

- El resto queda en `null`. Las cifras oficiales a 1-1-2025 están en el Real Decreto 1117/2025 (BOE), pero sin desglose en el texto de búsqueda.

### Mercado turístico o estacional (`estacional`)
- **`true`, con fuente**: Salou, Cambrils, Roses, L'Escala, Lloret de Mar y Castell-Platja d'Aro.
- **`null`**: municipios de costa o de montaña sin fuente encontrada:
  - Blanes, Palafrugell, Sant Feliu de Guíxols;
  - Calafell, Cunit, Torredembarra, El Vendrell, Vila-seca;
  - Puigcerdà, Vielha e Mijaran, Camprodon.
  - No se han marcado como `false` para no dar por hecho que no son turísticos.
- **`false`**: municipios de interior o ciudades sin perfil turístico marcado.

## Diferencias entre fuentes

- **Alquiler en Girona**: Fotocasa da 16,27 €/m² para la provincia y 18,01 €/m² para la ciudad (noviembre de 2026). Idealista da 13,6 y 12,7 €/m². Se ha usado Idealista.
- **Venta en la provincia de Tarragona**: 1.955 €/m² (noviembre de 2026) frente a 1.947 €/m² (octubre de 2026), según la página de Idealista consultada.
- **Alquiler en Castell-Platja d'Aro**: la variación anual cambia de signo según el mes (+20 % en octubre de 2026, -8,9 % en abril de 2026).
- **Páginas de valoración de Idealista**: a menudo no tienen fecha. Esos valores se descartaron, por ejemplo:
  - Roses: 14 €/m² de alquiler;
  - Sant Feliu de Guíxols: 13,6 €/m²;
  - Tortosa: 7,9 €/m²;
  - Salou: 11,6 €/m²;
  - La Seu d'Urgell: 2.648 €/m² de venta.

## Tope de alquiler (zonas tensionadas)

- Revisión de julio de 2026: la lista pasa de 271 a 302 municipios. Entran 53 y salen 22.
- **Salen**: Lleida, Reus y Tortosa (Diari de Tarragona, eldiario.es, Moncloa.com). Según NacióDigital, también Banyoles; está pendiente de verificar en el DOGC.
- No se pudo confirmar el estado del resto de municipios. Hay que consultar el DOGC (núm. 9775) o el BOE del 9-12-2026.

## Campos y zonas que faltan

- **Sant Joan de les Abadesses y La Seu d'Urgell**: sin precio de venta ni de alquiler.
- **Sin alquiler por m²**:
  - Salt, Olot, Palafrugell, Sant Feliu de Guíxols, Roses, L'Escala, Banyoles, Ripoll, Camprodon, Sant Joan de les Abadesses, Puigcerdà;
  - Salou, Vila-seca, Cunit, Valls, Tortosa, Amposta, Torredembarra;
  - Balaguer, Tàrrega, Mollerussa, La Seu d'Urgell, Vielha.
- **Sin variación anual de venta**: los municipios de Tarragona y la provincia de Tarragona.

## Búsquedas probadas

- "idealista precio vivienda noviembre 2026 Girona municipios"
- Consultas limitadas a idealista.com con listas de municipios por provincia, para venta y alquiler.
- "preu mitjà lloguer tercer trimestre 2026 Incasòl comarques gironines"
- "Incasòl lloguer tercer trimestre 2026 demarcació"
- "Diari de Girona lloguer 2026 Incasòl municipis"
- "lloguer mitjà 2026 Incasòl Tarragona Reus Salou…"
- "Segre lloguer mitjà 2026 Incasòl Lleida…"
- "INE Atlas distribución renta hogares … municipios Girona"
- "renda neta mitjana per llar 2024 INE municipis gironins"
- "renta media por hogar 2024 Tarragona Reus Salou…"
- "padró 2025 població municipis …", por provincia
- "xifres oficials població 1 de gener 2026"
- Fotocasa (alquiler por m² en Girona) y RealAdvisor (Camprodon)
- Revisión de zonas tensionadas 2026
- Pisos turísticos y tasa turística por municipio
