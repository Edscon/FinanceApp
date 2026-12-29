# Publicar el joc a Google Play

De no tenir res a tenir el joc a la botiga, per ordre. El que demana cada servei (compres, anuncis, rànquing, amics) i com es construeix i se signa el joc és a [android/play/LLEGEIX.md](../android/play/LLEGEIX.md). Aquí hi ha la resta.

Els noms dels menús són els de la consola a finals del 2026. Si en canvia algun, val el que digui la consola.

## Què hi ha en aquesta carpeta

| | Què és |
|---|---|
| `icona-512.png` | La icona de la fitxa (512 × 512) |
| `portada.jpg` | La imatge de capçalera (1024 × 500) |
| `en/`, `es/`, `ca/`, `ko/` | El nom, la descripció curta, la llarga i les vuit captures (1080 × 1920) de cada idioma: anglès, castellà, català i coreà |
| `privadesa/` | La política de privacitat, a punt per penjar |
| [NOM.md](NOM.md) | El nom, i què falta mirar abans de publicar-lo |
| [PROVA.md](PROVA.md) | Com fer la prova tancada: a qui, com i què mirar |

Tot surt del joc de debò i es torna a fer sol quan canvia: `node tools/botiga.cjs captures`, `portada` o `video` (vegeu el principi del fitxer). El vídeo no es guarda aquí perquè pesa.

## Els passos

1. **El nom.** És Rebot. Falta mirar que no sigui marca registrada d'algú altre: vegeu [NOM.md](NOM.md). El títol de la fitxa es pot canviar després, però l'identificador (`app.rebot.joc`) no es pot canviar mai.
2. **El compte de desenvolupador.** 25 dòlars un sol cop, tenir 18 anys i verificar la identitat. El nom legal, el país i el correu de contacte es veuen a la fitxa, i com que el joc ven coses, l'adreça també. Val la pena fer un correu només per a això.
3. **La política de privacitat.** Omplir els tres camps entre claudàtors de `privadesa/en.html`, `es.html`, `ca.html` i `ko.html` (nom legal, correu i data) i penjar la carpeta en una adreça pública. Si ja hi ha el projecte de Firebase dels codis d'amic, *Firebase Hosting* serveix i és de franc. L'adreça va a dos llocs: a la consola i a `privadesa=` de `play.properties`.
4. **Construir i pujar** el joc a la prova interna, i engegar els serveis un per un. És tot a [LLEGEIX.md](../android/play/LLEGEIX.md).
5. **La fitxa** i **el contingut de l'aplicació**: els dos apartats de sota.
6. **La prova tancada:** 12 persones apuntades durant 14 dies seguits. Vegeu [PROVA.md](PROVA.md).
7. **Demanar l'accés a producció.** Google pregunta com ha anat la prova i què s'ha canviat: convé haver-ho apuntat.
8. **Publicar a poc a poc:** primer per al 10 % de la gent. Si en dos o tres dies no hi ha errors nous a *Android vitals*, al 50 % i després a tothom.

## La fitxa

*Fes créixer els usuaris › Presència a Play Store › Fitxa principal*. L'idioma per defecte, l'anglès; el castellà, el català i el coreà s'afegeixen com a traduccions.

- **Nom, descripció curta i llarga:** els de cada carpeta. Caben als límits (30, 80 i 4.000 lletres).
- **Icona i portada:** les d'aquesta carpeta.
- **Captures de telèfon:** les vuit, en l'ordre del número.
- **Vídeo:** pujar-lo a YouTube, públic o ocult, sense anuncis i sense límit d'edat, i enganxar-ne l'adreça. És opcional.
- **Categoria** (a *Configuració de la botiga*): Joc, *Acció*. Etiquetes: *Roguelike*, *Acció*, *Fantasia*, *Un sol jugador*, *Sense connexió*.

## Els preus i les monedes

Se n'encarrega Google Play. No cal fer res per a cada país:

- A la consola es posa **un sol preu base en euros** per producte (els de [PRODUCTES.md](../android/play/PRODUCTES.md)). Google en fa el de la resta de països, en la seva moneda, amb el canvi del dia, els impostos on toca i un preu rodó dels que s'hi fan servir. On no hi ha moneda pròpia, surt en dòlars o en euros.
- **El joc ensenya el preu que li dona Google**, ja escrit amb el seu símbol. Si no hi ha connexió no n'ensenya cap, i tothom veu el preu exacte a la pantalla de Google abans de pagar.
- Cada jugador paga en la seva moneda, i Google et paga a tu en la del teu compte.
- El preu de cada país **es pot canviar a mà** (la icona del llapis). Val la pena de fer-ho si en algun lloc surt massa car per al que s'hi guanya.
- El canvi és el del dia que es posa el preu, i no es refà sol: convé repassar-los un cop o dos l'any.

## El contingut de l'aplicació

*Supervisa i millora › Política i programes › Contingut de l'aplicació*. És on hi ha més preguntes. Aquestes són les respostes que toquen amb el joc tal com és ara.

| Apartat | Resposta |
|---|---|
| Política de privacitat | L'adreça del pas 3 |
| Anuncis | Sí, en té |
| Accés a l'aplicació | Tot és accessible sense entrar enlloc |
| Públic objectiu | **De 16 a 17 anys i més de 18.** Cap franja més jove: per a menors hi ha normes d'anuncis i de dades que el joc no segueix |
| Aplicació de notícies, salut, finances o govern | No |
| Identificador d'anuncis | Sí, per a publicitat |

### La classificació per edats

Un qüestionari dona la classificació de cada país. Categoria: *Joc*.

| Pregunta | Resposta |
|---|---|
| Violència | Sí: contra criatures de fantasia, dibuixades i no realistes |
| Sang | Cap sang realista. Alguns efectes són vermells |
| Por | Sí, suau: esquelets, dimonis i ambient fosc |
| Sexe, drogues, llenguatge groller | No |
| Apostes o jocs de casino | No. La ruleta dels cofres d'una partida gasta or d'aquella partida, que no es compra ni surt d'allà |
| Compres dins del joc | Sí |
| **Objectes a l'atzar que es poden pagar** | **Sí.** Els safirs es compren, i serveixen per obrir cofres i gerres |
| Els jugadors es comuniquen | No hi ha xat. Al rànquing es veu el nom de jugador de Google |
| Comparteix la ubicació | No |

Resultat que cal esperar a Europa: **PEGI 16**. És el que hi ha des del juny del 2026 per a qualsevol joc amb objectes a l'atzar de pagament, encara que la resta sigui més suau. Si algun dia es vol baixar a PEGI 12, caldria que els cofres i les gerres no es poguessin pagar amb res que es compri.

Google també demana que **les probabilitats es vegin abans de pagar**. Al joc són al botó «%» i en tocar cada cofre o gerra.

**Corea** també ho demana per llei, i allà és on hi ha més control: les probabilitats hi han de ser en coreà, i ja hi són. A partir de 1.000 instal·lacions noves al dia de mitjana en un any, un joc de fora [hi ha de tenir un representant](https://www.koreaherald.com/article/10593422). Abans d'obrir-hi la venda, val la pena mirar si la llei ha canviat.

Una cosa a tenir present: la xarxa europea de protecció dels consumidors [recomana](https://www.twobirds.com/en/insights/2025/european-move-towards-protecting-users-from-harmful-practices-in-video-games-eu-consumer-protection) que al costat d'un preu en moneda del joc hi hagi l'equivalent en euros. Ara no hi és, com al joc de referència. No ho demana Google Play, i posar-l'hi seria ràpid.

### La seguretat de les dades

Dades que es recullen o es comparteixen: **sí**. Xifrades en trànsit: **sí**. Es pot demanar que s'esborrin: **sí** (al joc, i per correu).

| Dada | Qui | Per a què | Obligatòria |
|---|---|---|---|
| Ubicació aproximada | AdMob (compartida) | Publicitat, estadístiques, prevenció del frau | Sí |
| Interaccions amb l'aplicació | AdMob (compartida) | Publicitat, estadístiques, prevenció del frau | Sí |
| Diagnòstics i registres d'errors | AdMob (compartida) | Publicitat, estadístiques, prevenció del frau | Sí |
| Identificadors del dispositiu | AdMob (compartida) | Publicitat, estadístiques, prevenció del frau | Sí |
| Identificador d'usuari | Play Games i Firebase (recollida) | Que funcioni l'aplicació: rànquing, partida i codis d'amic | No, només si s'hi entra |
| Altres accions: marques i partida desada | Play Games (recollida) | Que funcioni l'aplicació | No, només si s'hi entra |

Les compres no s'hi posen: les cobra Google Play i el joc no n'envia res enlloc. Abans d'enviar-ho, val la pena repassar-ho amb les taules oficials, que manen: [AdMob](https://developers.google.com/admob/android/privacy/play-data-disclosure), [Play Games](https://developer.android.com/games/pgs/data-collection) i [Firebase](https://firebase.google.com/docs/android/play-data-disclosure).

## Què no es pot fer sense tu

- El compte de desenvolupador, el de pagaments i la verificació d'identitat.
- Mirar que el nom no el tingui registrat ningú (vegeu [NOM.md](NOM.md)).
- Que algú que hi entengui es miri la política de privacitat, i que algú que tingui l'anglès de llengua materna, i algú que hi tingui el coreà, es mirin els textos.
- Els impostos del que es vengui, que depenen d'on vius i de si ets autònom o empresa.

## Fonts

[Preus per país](https://support.google.com/googleplay/android-developer/answer/6334373) · [monedes i cobraments](https://support.google.com/googleplay/android-developer/answer/1169947) · [impostos](https://support.google.com/googleplay/android-developer/answer/138000) · [Fitxa i imatges](https://support.google.com/googleplay/android-developer/answer/9866151) · [prova tancada](https://support.google.com/googleplay/android-developer/answer/14151465) · [seguretat de les dades](https://support.google.com/googleplay/android-developer/answer/10787469) · [públic objectiu](https://support.google.com/googleplay/android-developer/answer/9867159) · [classificació per edats](https://support.google.com/googleplay/android-developer/answer/9859455) · [probabilitats a la vista](https://support.google.com/googleplay/android-developer/answer/9858738) · [PEGI i els objectes a l'atzar](https://askaboutgames.com/news/loot-boxes-and-paid-random-items)
