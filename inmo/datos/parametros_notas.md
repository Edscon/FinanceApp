# Parámetros inversión alquiler Catalunya

Fecha: 21-12-2026 · Fichero de datos: `parametros.json`

Tipos de fuente:
- **Oficial**: BOE, DOGC, Generalitat, ayuntamientos, Banco de España, INE.
- **Prensa**: diarios y medios.
- **Comercial**: comparadores, portales y webs de presupuestos. Son estimaciones.

Las leyes se han leído en su **texto consolidado del BOE** (copia en GitHub `legalize-dev/legalize-es`, actualizada a 19-12-2026). Las webs oficiales (boe.es, gencat) no se podían abrir desde aquí, así que el resto viene de los extractos de búsqueda.

---

## 1. Zonas tensionadas (tope de alquiler)

**Cómo está hoy**
- 140 municipios desde el **16-03-2024** (TER/800/2024).
- 131 municipios desde **oct-2024** (TER/2408/2024).
- Revisión 2026:
  - 118 de los 140 se prorrogan hasta **mar-2028** (TER/3739/2026).
  - 22 salen el **16-03-2027**. Hasta esa fecha **siguen tensionados**.
  - 53 entran nuevos (TER/3740/2026, de 16-10-2026). Total: 302.

**Fuentes** (oficial): tabla `Municipis_Tensat.pdf` y lista de la Agència de l'Habitatge. Las salidas y entradas vienen de la prensa.

**Resultado**: 77 de los 78 municipios pedidos están tensionados hoy. **Camprodon = null**: no aparece en ningún extracto, así que probablemente no lo está.

**Salen en marzo de 2027** (de la lista pedida): Lleida, Reus, Granollers, Figueres, Banyoles, Mollet del Vallès, Berga y Tortosa.

**Entran en 2026** (de la lista pedida): Martorell, Vila-seca y Sant Joan de les Abadesses.

**Avisos**
- Fecha de inicio del grupo de 131: la FAQ de la Generalitat y la prensa dicen 10-10-2024; la tabla dice 20/10/2024. He usado el 10-10.
- De los 22 excluidos faltan 3 por identificar. Por eso el "hasta 2028" de los demás es aproximado.
- No he podido verificar la fecha de efectos de los 53 nuevos. Según la prensa, la relación se publicó en el BOE el 9-12-2026 (BOE-A-2026-25915).
- Lista completa oficial: no conseguida (`tensionados_lista_completa = null`).

## 2. Reglas del alquiler en 2026

**Cambio importante**: el RDL 29/2026 (en vigor desde el 8-10-2026) fue **convalidado el 12-11-2026** y reescribe la LAU. En cambio, el RDL 26/2026 y el RDL 28/2026 fueron derogados.

**Renta de un contrato nuevo en zona tensionada**
- Como máximo, la del último contrato de los 5 años anteriores, más su actualización anual.
- Se permite un +10% solo si:
  - hubo rehabilitación, ahorro energético del 30% o mejora de accesibilidad en los 2 años previos, o
  - el contrato es de 10 años o más.

**Índice de referencia (SERPAVI)**
- Es el tope si el propietario es **gran tenedor**: 5 o más viviendas en zona tensionada, según la declaración catalana.
- También es el tope si el piso **no estuvo alquilado en 5 años**.

**Subida anual durante el contrato**
- Nunca más que el IRAV.
- Entre el 8-10-2026 y el 31-12-2027: máximo **2%** sin un nuevo pacto, y **0%** si la renta ya supera el índice.

**IRAV**
- Noviembre 2026: **2,32%** (octubre: 2,57%).
- Fuente secundaria (Rankia, que cita al INE). No lo he comprobado en ine.es.

**Temporada y habitaciones**
- En Catalunya, el alquiler temporal por trabajo o estudios sigue las normas de renta de la vivienda, con topes (Llei 11/2025).
- Por habitaciones: la suma de las rentas no puede superar la renta del piso entero.

**Prórroga a petición del inquilino**: en zona tensionada puede pedir hasta 3 años más en las mismas condiciones (LAU 10.3).

**Lo que no se puede cobrar al inquilino**
- Honorarios de agencia.
- Seguro de impago.
- Tributos, salvo que el inquilino sea el obligado tributario.

## 3. Compra

**ITP en Catalunya**: progresivo, 10% hasta 600.000 €, 11% hasta 900.000 €, 12% hasta 1,5 M€ y 13% por encima.
- Base: el mayor entre el precio y el valor de referencia del Catastro.
- 20% si el comprador es gran tenedor o compra un edificio entero.
- Fuente: oficial, Código tributario de Catalunya art. 641-1, consolidado.

**Obra nueva**: IVA 10% + AJD 1,5% (oficial).

**Gastos** (comercial):
- Notaría + registro + gestoría: 1.200–2.600 €.
- Tasación: 250–600 €.
- El banco paga los gastos de la hipoteca (Ley 5/2019).

## 4. Costes anuales

**IBI**
- Tipos 2026: Barcelona 0,66%, Girona 1,04%, Tarragona 0,953%. Lleida 0,947%, pero sin confirmar el año.
- El % sobre valor de mercado (0,15–0,5%) es una **estimación propia**: el valor catastral es como mucho el 50% del de mercado.
- Los ejemplos en € son cálculos con un valor catastral de 80.000 €.

**Basuras en Barcelona**
- Son dos tasas en la factura del agua: la municipal (27–131 €, dato de 2025) y la TMTR del AMB (38–181 €, 2026).
- Las paga el titular del contrato de agua, normalmente el inquilino.

**Basuras en otros municipios**
- Lleida: 120 € (2026).
- Girona: fragmentos de 360–526 €, sin confirmar.

**Comunidad**: 40–100 €/mes (comercial). El valor típico de 70 € es el punto medio, **no un dato**.

**Seguros**
- Hogar: 100–300 €/año (comercial).
- Impago: 2,7–5% de la renta anual (OCU y comparadores).

**Supuestos sin dato oficial**
- Vacío: 1 mes al año (supuesto de guías).
- Mantenimiento: **null**. Una guía pone de ejemplo 400 €/año.

**Agencia**: la paga el propietario. Lo habitual es 1 mes de renta o el 8–12% anual, más IVA (comercial).

**Documentos obligatorios para alquilar**
- Cédula de habitabilidad: tasa de 18 € (12,60 € online). Los honorarios del técnico **no están verificados**.
- Certificado energético: 80–170 € (comercial), incluido el registro en el ICAEN (11,55 €).

## 5. IRPF

**Contratos desde el 1-12-2026** (RDL 29/2026): nueva escala de reducciones de 100 / 95 / 90 / 85 / 80 / 70 / 60 / 50 / 40–15%.
- El caso típico de un comprador que alquila por primera vez:
  - 100% si la renta queda por debajo del índice.
  - 90% en zona tensionada (95% si el inquilino tiene 18–35 años).
  - 50% si la renta iguala o supera el índice fuera de esos casos.

**Contratos firmados entre el 26-05-2023 y el 1-12-2026**: 90 / 70 / 60 / 50%.

**Contratos anteriores al 26-05-2023**: 60%.

**Amortización**: 3% sobre el mayor entre el coste de adquisición y el valor catastral, sin el suelo.

**Intereses y reparaciones**: se deducen con el límite de los ingresos del piso. El exceso se arrastra 4 años.

Fuente: oficial (Ley IRPF art. 23, DT 38ª y Reglamento arts. 13-14, consolidados).

## 6. Hipoteca

- **Euribor 12 meses**: 3,314% (media de noviembre de 2026).
  - Fuente comercial; el Banco de España coincide en los plazos de 3 y 6 meses.
  - Ha subido más de 1 punto en un año.
- **Diferencial de inversión**: Euribor + 0,5 a 1,3 (comparadores).
- **Financiación**: 60–70% del valor.

## 7. Reforma

**Precios por m² de vivienda** (comercial)
- Integral: 300–1.000 €/m².
- Parcial (cocina + baño): 100–320 €/m², calculado para 70 m².
- Lavado de cara: 13–300 €/m². El rango es muy amplio: va de solo pintar a una "reforma económica".

**Precios por partida**
- Cocina: 3.500–12.500 €.
- Baño: 3.500–10.000 €.

**IVA de la reforma**: desde el 1-12-2026, **10% también para pisos alquilados como vivienda habitual**. Condiciones: vivienda de más de 2 años, materiales de hasta el 40% de la factura y pago bancario. Antes, el arrendador pagaba el 21% (oficial).

**Efecto de la reforma**
- Valor del piso: +20–25% (comercial, sin descontar la obra).
- Renta: **null**, sin datos. En zona tensionada el límite legal es +10% sobre la renta anterior.

**Ayudas**
- Next Generation: probablemente cerradas (las obras debían acabar antes del 30-06-2026).
- Barcelona: hasta 9.000 € (plazo hasta el 31-12-2026).
- Deducción IRPF del 20/40% por eficiencia energética: solo para pagos hasta el 31-12-2026.

---

## Huecos y búsquedas probadas

- **Lista completa de los 302 municipios**: probé "municipis zona tensionada 2026 llista" y búsquedas limitadas a habitatge.gencat.cat por grupos de municipios. La tabla oficial solo salía en extractos.
- **Camprodon**: probé "Camprodon zona tensionada", "Ripollès tensionat" y "Camprodon TER/2408/2024". Sin resultado.
- **Los 3 excluidos que faltan**: probé "22 municipis surten zona tensionada llista" y "deixen de ser zona tensionada 16 de març 2027".
- **Cédula (honorarios del técnico)**: probé "precio cédula habitabilidad segunda ocupación Cataluña 2026". Solo salió la tasa.
- **Subida de renta tras reforma**: probé "cuánto sube el alquiler piso reformado porcentaje estudio". No hay estudio.
- **Mantenimiento en % de la renta**: probé "rentabilidad neta provisión mantenimiento porcentaje". Ninguna fuente da un %.
- **Tasa de basuras de Barcelona 2026**: solo encontré la tabla de 2025 de la tasa municipal.
- **Páginas bloqueadas**: boe.es, gencat.cat, naciodigital.cat y web.archive.org. Si se permiten en la configuración de red, se pueden verificar la lista oficial, el IRAV en ine.es y la URL de SERPAVI.
