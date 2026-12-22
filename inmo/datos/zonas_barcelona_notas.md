# Notas de datos — zonas_barcelona.json

Fecha de recogida: 21-12-2026. 54 zonas (Barcelona ciudad, 10 distritos, 43 municipios).

## Resumen de cobertura

| Campo | Zonas con dato | Fecha |
|---|---|---|
| `venta_m2` | 54 / 54 | 49 de nov-2026, 3 de sep-2026, 2 de ago-2026 |
| `venta_var_anual` | 50 / 54 | igual que `venta_m2` |
| `alquiler_m2` | 33 / 54 | 15 de nov-2026, 10 de oct-2026 (distritos), resto entre sep-2025 y sep-2026 |
| `alquiler_var_anual` | 32 / 54 | igual que `alquiler_m2` |
| `alquiler_mes_medio` (Incasòl) | 7 / 54 | 2026-T2 (Barcelona + 6 distritos) |
| `renta_hogar` | 0 / 54 | — |
| `renta_indice_bcn` | 7 / 10 distritos | 2018 |
| `poblacion` | 3 / 54 | 2025 |

## Fuentes usadas

- **Venta €/m²**: idealista, "Evolución del precio de la vivienda en venta"
  - Tabla de distritos de Barcelona (nov-2026): `.../venta/cataluna/barcelona-provincia/barcelona/`
  - Tabla provincial de municipios (nov-2026): `.../venta/cataluna/barcelona-provincia/`
  - Páginas propias del municipio cuando no salía en la tabla (Mataró, Vic, Vilafranca, Vilassar, Pineda, Premià, Montcada, Vilanova).
- **Alquiler €/m²**: idealista, "Evolución del precio de la vivienda en alquiler"
  - Barcelona ciudad: nov-2026 (20,4 €/m², +0,2%).
  - Distritos: la última tabla encontrada es de **oct-2026** (no se encontró el desglose de noviembre).
  - Tabla provincial (nov-2026): solo incluye unos 16 municipios. El resto sale de páginas propias, con fechas más antiguas.
- **Alquiler de contratos (Incasòl)**: prensa que cita las fianzas del Incasòl.
  - Último trimestre publicado: **T2 2026** (publicado en nov-2026). El T3 2026 aún no había salido.
  - Barcelona 1.140,89 €/mes (beteve). Distritos: Catalan News (6 de 10 distritos).
- **Renta distritos**: Ajuntament de Barcelona, "Renda de les llars 2018", índice de renta disponible per cápita (Barcelona = 100).
- **Población**: Ajuntament de Barcelona (lectura del padrón a 1-1-2025) y Nació Digital (censo INE a 1-1-2025) para L'Hospitalet y Sant Cugat.

## Avisos importantes

- **Cambio de metodología de idealista en alquiler (julio de 2026)**. Las cifras de alquiler anteriores a jul-2026 no son del todo comparables. Ejemplo: idealista daba 23,8 €/m² para Barcelona a cierre de 2025 y ahora da 20,4 €/m².
- **Precio de oferta ≠ precio de cierre**. Los €/m² de idealista son precios pedidos en anuncios.
- **Variaciones anuales atípicas** (posible ruido de mercados pequeños): Badia del Vallès +32,2%, Igualada +28,5%, Arenys de Mar +22,6%, Gavà alquiler −11,3%.
- **Valores excluidos a propósito**: las páginas "valoración de inmuebles" de idealista dan otras cifras (p. ej. Badalona 2.614 €/m², Santa Coloma alquiler 13,9–14 €/m²). Usan otra metodología y no tienen fecha clara, así que no se mezclaron.
- **Topes de alquiler**: no se verificó municipio por municipio qué zonas están declaradas "mercado residencial tensionado". Comprobarlo en la lista oficial de la Generalitat antes de usarlo en la app.

## Conflictos entre fuentes

- **Barcelona venta**: las noticias de idealista dan cifras distintas a la tabla (p. ej. Sarrià 7.211 €/m² en sep-2026 en la noticia frente a la serie de la tabla). Se usó siempre la tabla de nov-2026.
- **Tabla provincial vs página propia**: a menudo no coinciden. Ejemplos: Terrassa (2.322 nov-2026 en la tabla; 2.079 mar-2026 en su página), Badalona (2.774 en la tabla; 2.670 ago-2026 en su página), Sant Quirze (3.125 en la tabla; 2.970 sep-2026 en su página). Se priorizó la tabla porque es la más reciente.
- **Incasòl Barcelona**: T1 2026 1.137,35 €; T2 2026 1.140,89 €; T4 2025 1.160 €. Se usó el T2 2026.
- **Población (Wikipedia, NO usada)**: dio cifras "2025" que no cuadran entre páginas. Ejemplos: Terrassa 233.270, Badalona 231.542, Sabadell 225.368, Mataró 130.887, Santa Coloma 120.903, Rubí 82.823, Manresa 80.974 / 79.737, Castelldefels 69.196, Viladecans 67.179, Granollers 63.897, Mollet 52.045 / 52.990, Vic 49.333, Gavà 47.961 / 48.243, Esplugues 47.700 / 48.221. No se pasaron al JSON por no ser fuente oficial y por las contradicciones.

## Datos que faltan y búsquedas hechas

- **`alquiler_m2` (21 zonas sin dato)**: Santa Coloma, Sant Adrià, El Prat, Sant Feliu, Molins de Rei, Ripollet, Montcada, Badia, Sant Quirze, Barberà, Mollet, Martorell, Esparreguera, Premià, El Masnou, Vilassar, Arenys, Calella, Pineda, Malgrat, Berga.
  - Buscado: tabla provincial de alquiler de idealista y `"Evolución del precio de la vivienda en alquiler en" <municipio>`. Estos municipios no salen en la tabla provincial y sus páginas no aparecieron en el buscador.
- **`alquiler_mes_medio` (Incasòl) por municipio**: ninguno.
  - Buscado: "preu mitjà lloguer segon trimestre 2026 Incasòl <municipios>", "consulta el teu municipi" (3Cat), idealista/news, Catalan News, Nació Digital. La prensa solo da Cataluña (877,81 €; zonas tensionadas 894 €; resto 648,22 €) y Barcelona.
  - Faltan también 4 distritos: Sants-Montjuïc, Gràcia, Horta-Guinardó, Sant Andreu.
- **`renta_hogar` (INE Atlas)**: ninguno.
  - El INE publicó el Atlas con datos de **2024** el 19-10-2026 (media España: 40.605 € por hogar).
  - Buscado: "renta neta media por hogar 2024 <municipios>", versión en catalán, datosmacro/elEconomista. No sale ningún dato municipal en los resultados.
  - El acceso directo a ine.es, idescat.cat y las APIs de datos abiertos está bloqueado por la red de este entorno.
- **`renta_indice_bcn`**: faltan Sants-Montjuïc, Horta-Guinardó y Sant Andreu. Solo se encontró el 2018. Dato extra: Sarrià-Sant Gervasi 2022 = 35.062 € por cápita (+52% sobre Barcelona).
- **`poblacion`**: solo hay 3 zonas.
  - Buscado: cifras oficiales INE 1-1-2025, Idescat, Observatori del Baix Llobregat, Wikipedia (ver conflictos).
  - Recomendación: descargar la tabla de Idescat o INE (1-1-2025) si la red lo permite.
- **`venta_var_anual` sin dato**: Barberà, Martorell, Esparreguera y Sant Quirze. El buscador dio su €/m² de nov-2026 pero no la variación anual.

## Bloqueos técnicos

- WebFetch a idealista.com: el host no resuelve (está fuera de la red permitida).
- curl a servicios.ine.es, api.idescat.cat, analisi.transparenciacatalunya.cat y opendata-ajuntament.barcelona.cat: rechazado por el proxy (403).
- Se hicieron 45 búsquedas web, el máximo del presupuesto.
