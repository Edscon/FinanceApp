# La versió de Google Play

Hi ha dues versions del mateix joc:

| | S'hi fa | Què porta |
|---|---|---|
| Per instal·lar a mà | `android/build.sh` | El joc sencer, sense connexió. Els anuncis i les compres hi són apagats |
| Per a Google Play | `android/play/construeix.sh` | A més, compres, anuncis, rànquing, partida al compte de Google i codis d'amic |

Cada servei s'engega tot sol quan té el seu identificador a `play.properties`. Sense, el joc funciona igual i aquella part queda apagada. Així es poden activar un per un, en l'ordre d'aquí sota.

## Abans de res

1. **Compte de desenvolupador** a [Google Play Console](https://play.google.com/console/signup): 25 dòlars, un sol cop, i verificar la identitat. Com que el joc ven coses, Google n'ensenya el nom legal i l'adreça a la fitxa. Un compte personal nou ha de fer, a més, una prova tancada amb 12 persones durant 14 dies seguits abans de publicar.
2. **Compte de pagaments** (el demana la mateixa consola), per cobrar.
3. Crear-hi l'aplicació amb l'identificador `app.rebot.joc`. **No es pot canviar mai més**: si el joc s'ha de dir d'una altra manera, s'ha de decidir abans (és a `play/build.gradle`, a `../AndroidManifest.xml` i a les carpetes de `src/`). En crear-la, la consola el [registra a nom vostre](https://developer.android.com/developer-verification/guides/google-play-console). Com que les versions per instal·lar a mà ja el fan servir, pot demanar que es demostri que la clau amb què s'han signat és vostra (`android/debug.keystore`); si no la teniu, abans de publicar res encara es pot canviar l'identificador als tres llocs de més amunt.
4. `cp play.exemple.properties play.properties`. Aquest fitxer no va al repositori, i `signatura.properties` tampoc.
5. **La política de privacitat**: omplir i penjar les pàgines de `../../botiga/privadesa/`, i posar-ne l'adreça a `privadesa=`. S'obre des d'*Ajustos › Privacitat*. Sense, Google no deixa publicar.

La fitxa, les preguntes de la consola i la prova tancada són a [botiga/PUBLICAR.md](../../botiga/PUBLICAR.md).

## Signar

Google guarda la clau amb què signa el joc de debò. Aquí només cal una clau per pujar-l'hi, que es fa un sol cop:

```bash
keytool -genkeypair -keystore ~/rebot-pujada.jks -alias pujada -keyalg RSA -keysize 4096 -validity 10000
```

I a `play/signatura.properties`:

```properties
fitxer=/camí/fins/a/rebot-pujada.jks
nom=pujada
clau.fitxer=…
clau=…
```

Guardeu el fitxer i les contrasenyes en un lloc segur, fora d'aquest repositori.

Amb això, `./construeix.sh` fa `dist/rebot-<versió>-play.aab`, que és el que es puja a la consola. Les compres i el rànquing només responen si el joc s'ha instal·lat des de Google Play, encara que sigui des de la prova interna.

## Compres

1. Pujar un primer AAB a la prova interna. Fins llavors la consola no deixa crear productes.
2. *Monetitza amb Play › Productes › Productes d'un sol pagament*: crear els 27 de [PRODUCTES.md](PRODUCTES.md), amb l'identificador exacte, i activar-los. La consola ja no admet pujar-los amb un fitxer.
3. La clau de llicència és a la configuració de la monetització, a l'apartat de llicències. Va a `compres.clau`: amb ella, el joc comprova que cada compra ve de Google.
4. Afegir els comptes que han de provar a *Proves de llicència*: compren igual que tothom, però no paguen.

A cada producte s'hi posa només el preu base, en euros: Google en fa el de cada país, amb la seva moneda i els seus impostos, i és el que s'ensenya al joc i el que es cobra. Mentre no se sap (sense connexió), el botó no diu cap preu. Si es canvia un preu base, també s'ha de canviar a `web/js/productes.js`, que és el que es veu a les versions on no es pot comprar.

## Anuncis

1. A [AdMob](https://apps.admob.com): crear l'aplicació i, a dins, un bloc d'anuncis **amb recompensa**. El codi de l'aplicació (amb `~`) va a `anuncis.app`, i el del bloc (amb `/`), a `anuncis.premi`.
2. *Privadesa i missatges*: crear i publicar el missatge del reglament europeu. Sense, a Europa gairebé no surten anuncis.
3. Quan el joc sigui públic, enllaçar-lo a AdMob i posar el fitxer `app-ads.txt` a l'arrel de la web del desenvolupador (la mateixa adreça que surt a la fitxa de Google Play). És [obligatori per a les aplicacions noves](https://support.google.com/admob/answer/14538460): mentre AdMob no el troba, surten molt pocs anuncis. Pot trigar uns dies.
4. A AdMob, omplir les dades de cobrament. Els diners arriben quan se'n junten prou (el mínim depèn de la moneda) i s'ha verificat l'adreça.

Mentre es prova, feu servir els de mostra que ja hi ha a l'exemple. Tocar els anuncis propis pot fer tancar el compte.

## Rànquing i partida al compte

1. *Fes créixer els usuaris › Serveis de Play Games › Configuració*: crear el joc. El número del projecte va a `jocs.app`.
2. Afegir-hi una credencial d'Android amb el SHA-1 de la **clau de signatura de l'aplicació** (*Prova i llança › Configuració › Signatura de l'aplicació*), no el de la clau de pujada.
3. A les propietats del joc, activar **Partides desades**. Pot trigar fins a un dia.
4. Crear set marcadors, tots de format **número** i «com més gran, millor», i posar els seus codis a `marcador.…`:

| | Què compta |
|---|---|
| `arena` | Els segons que s'aguanta a l'Arena |
| `cementiri`, `panta`, `farga`, `vila`, `geoda` | El nivell de l'Abisme de cada mapa |
| `viatge` | Els punts del viatge al far |

5. Publicar la configuració dels serveis de Play Games. Fins llavors només hi entren els comptes que hi hagi com a provadors.

## Codis d'amic

1. A [Firebase](https://console.firebase.google.com): crear un projecte i una aplicació web. L'identificador del projecte va a `amics.projecte`, i la clau web, a `amics.clau`.
2. *Authentication*: activar l'entrada **anònima**. El joc no demana ni correu ni nom.
3. *Firestore*: crear la base de dades en mode de producció i enganxar-hi les regles de `../servidor/firestore.rules`.

Cadascú pot esborrar el que hi té des d'*Ajustos › Privacitat*: el codi, qui l'ha fet servir i l'usuari anònim. És el que demana Google a qualsevol joc que desi dades de la gent.

Es pot provar tot sense compte amb `tools/convits/prova.sh`, que engega un simulador de Firebase i en comprova les regles.

## Què està provat i què no

Provat: que es construeix, que passa la revisió de codi d'Android i la de `bundletool`, les regles de les compres, els anuncis i la partida al compte (`tools/proves.mjs`), i els codis d'amic contra el simulador.

**No provat**, perquè cal el compte: una compra, un anunci, una entrada amb Play Games i una partida recuperada en un altre mòbil, de debò. És el primer que s'ha de fer amb la prova interna:

- [ ] Comprar cada mena de producte (safirs, un lot, un passi, la guardiola) amb un compte de proves.
- [ ] Comprar, tancar el joc abans que arribi i tornar-lo a obrir: el que s'ha pagat hi ha de ser, un sol cop.
- [ ] Pagar amb el mètode de prova lent, que queda pendent.
- [ ] Veure un anunci sencer (dona el premi) i tancar-ne un a mitges (no en dona).
- [ ] Entrar amb el compte, fer una marca i veure-la al rànquing.
- [ ] Instal·lar el joc en un altre mòbil amb el mateix compte i recuperar-hi la partida i el passi.
- [ ] Obrir l'enllaç d'un amic i instal·lar el joc des d'allà.
- [ ] Esborrar els codis des d'*Ajustos › Privacitat* i veure que a Firebase no hi queda res.
