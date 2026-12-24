# Rebot

Roguelike de fona i rebots per a Android. Llances l'heroi arrossegant el dit, rebota per la sala i colpeja els enemics. El combat és per torns: després del teu llançament, els enemics fan el que han anunciat.

## Estil visual

Còmic fosc a tinta i pintura: contorn negre i gruixut, colors treballats, ombra pintada i una llum pròpia a cada figura. No és pixel art. Cada personatge, objecte, sala i icona es modela primer en volum i després es passa a tinta (vegeu `art/README.md`); el joc fa servir les imatges que en surten. No hi ha cap pack d'imatges ni cap dibuix d'altres.

## Estructura

| Carpeta | Què hi ha |
|---|---|
| `web/` | El joc: HTML, CSS i mòduls JavaScript sense empaquetar |
| `art/` | D'on surt tot el dibuix: les maquetes, la tinta i els scripts que passen el resultat al joc |
| `web/assets/art/` | Les imatges acabades (WebP). Les fan `art/al_joc.py` i `art/icones.py`: no es toquen a mà |
| `web/js/imatges.js`, `taula-art.js`, `taula-icones.js` | Càrrega de les imatges, i quant fa cadascuna i on hi té els peus |
| `web/js/art.js` | Personatges i objectes a la mida de la pantalla, amb gir, tint i contorn, i el retrat de cada heroi |
| `web/js/scene.js` | Munta la sala: terra, parets, portes i llums de cada zona |
| `web/js/ink.js` | Línia de tinta per als marcs, els halos i els avisos de terra |
| `web/js/sim.js` | Simulació del combat: físiques, torns i mal. Sense DOM, es pot executar amb Node |
| `web/js/ai.js`, `data.js`, `rooms.js` | Comportament dels enemics i caps finals, fitxes (enemics, objectes, perills) i generació de sales |
| `web/js/run.js`, `relics.js` | Estructura de la partida (calabossos, zones, portes, recompenses) i relíquies. També sense DOM |
| `web/js/meta.js`, `save.js` | Progressió permanent (espurnes, millores, herois, calabossos) i desat al dispositiu, també de la partida a mitges |
| `web/js/herois.js` | Nivell propi de cada heroi: què costa, en vidres, i què dona cada nivell |
| `web/js/cofres.js` | Vidres, cofres, missions del dia i regal diari (només dades i regles) |
| `web/js/inici.js`, `panells.js` | La pantalla d'inici: l'escena amb l'heroi, i els apartats de mapes, cofres, missions, regal i rècords |
| `web/js/mestria.js` | Mestria: els tres reptes de cada heroi, el recompte durant la partida i la variant de l'habilitat que obren |
| `web/js/render.js`, `fx.js`, `icons.js` | Pintat de la sala, efectes i icones (totes en una sola imatge) |
| `web/js/audio.js`, `sons.js` | So i música sintetitzats amb WebAudio (cap fitxer d'àudio) i quin so toca a cada cosa que passa |
| `web/js/ui.js` | Els botons de la pantalla d'inici, herois, millores, còdex i ajustos, i els panells per sobre del joc (tria de relíquia, botiga, pausa, resum), amb marcs dibuixats a tinta |
| `web/js/main.js` | Bucle principal, tacte i connexió entre totes les peces |
| `android/` | L'aplicació Android: una sola pantalla que mostra el joc, i l'script que en fa l'APK |
| `lliurament/` | L'APK de la versió lliurada, llest per instal·lar |
| `tools/` | Eines: bots de prova, captures de pantalla i generador de la web de seguiment |
| `seguiment/` | Web de seguiment (`fases.json` és la font): el pla de millora (`pla`), les idees (`idees`) i les fases ja tancades (`base`) |

## Versions

La primera versió completa (lliurada com a 1.0.0) es compta com a **0.001**. A partir d'aquí cada fase tancada del pla de millora dona una versió nova: 0.002, 0.003… L'última fase del pla és sempre «Pensar com millorar el joc»: una llista viva d'idees que es revisa a cada iteració. Quan s'acaben les altres fases, d'aquesta en surt el pla següent, que torna a acabar igual.

## Com provar-ho

```bash
cd web && python3 -m http.server 8765 --bind 127.0.0.1   # i obre http://127.0.0.1:8765/
node tools/bot.mjs 30 4                                   # 30 sales jugades pel bot, sense pantalla
node tools/proves.mjs                                     # proves de les regles del combat
node tools/partida.mjs 30 0.5                             # 30 partides senceres amb un bot d'habilitat mitjana
node tools/partida.mjs 30 0.5 1 roc 10                    # el mateix amb el Roc de nivell 10
node tools/partida.mjs 30 0.5 1 roc 10 variant            # i jugant amb la variant de la seva habilitat
node tools/caps.mjs 40 0.6 fanaler 6                      # només els combats contra els caps finals: guanyats, torns i vida que costen
node tools/equilibri.mjs 24 4                             # informe d'equilibri (triga uns 10 minuts)
node tools/play.cjs tools/guions/fase1.cjs "seed=21"      # guió de prova al navegador, amb captures
tools/regressio.sh                                        # tots els guions de prova, un darrere l'altre (uns 10 minuts)
node tools/so.cjs                                         # mesura el nivell de cada so i de cada música
node tools/fitxa.cjs herois herois.png                    # full amb els herois ampliats (o `retrats` per als retrats)
node tools/fitxa.cjs guardia,taut enemics.png             # full amb qualsevol dibuix, pel seu nom (també `columna,mur,altar,esquerda`)
node tools/icones.cjs icones.png corona,eco,tempesta      # full amb les icones de les relíquies ampliades (sense noms, totes)
```

El joc s'obre a la pantalla d'inici. Per provar una sala concreta, amb paràmetres a l'adreça es va de dret a la partida:
`?sala=botiga&zona=2&pas=3&or=80&hp=3&reliquies=pedra,molla` (tipus de sala, zona, posició, or, mig cors i relíquies inicials).
Per provar la progressió: `?espurnes=500`, `?vidres=40`, `?cofres=3,1,1` (fusta, ferro i or), `?dia=20000` (fixa el dia de les missions i del regal), `?herois=tots`, `?heroi=guilla`, `?nivell=6` (nivell de l'heroi triat), `?mestria=feta` (o `?mestria=9,20,3`: avenç dels tres reptes de l'heroi triat), `?variant=1` (juga amb la variant), `?millores=max`, `?calabos=torre` (el calabós) i `?dificultat=2` (0 Normal, 1 Difícil, 2 Infern, 3 Abisme; es poden combinar amb els anteriors).
`web/spritetest.html` ensenya tots els personatges i objectes, i `web/audiotest.html` deixa sentir cada so i cada música.

## Aplicació Android

```bash
android/build.sh                # → android/dist/rebot-<versió>.apk (el primer cop baixa les eines oficials amb android/eines.sh)
android/build.sh botiga         # a més, el paquet per a Google Play (.aab), sense signar
node tools/apk-prova.cjs                                                          # obre el joc de dins l'APK en un navegador de mida mòbil
node tools/robustesa.cjs                                                          # què passa si falta un fitxer, falla un fotograma o l'aplicació s'amaga
python3 -I art/icona.py                                                           # torna a fer la icona amb l'art del joc (vegeu art/README.md)
```

L'aplicació (`android/src/.../MainActivity.java`) és un WebView a pantalla completa. Els fitxers de `web/` van dins l'APK i se serveixen des d'una adreça interna (`https://rebot.joc/`), sense xarxa: així els mòduls, el desat i el so funcionen igual que al navegador. El botó «enrere» crida `window.rebotBack()`.

- Cal un JDK 17 o posterior, `curl` i `unzip`. Es construeix amb la plataforma d'Android 16 (API 36), que és la que demana Google Play.
- Funciona a partir d'Android 7 (API 24). Demana un sol permís, el de vibració: sense permís d'Internet, res no pot sortir a la xarxa.
- La versió s'escriu a dos llocs que han de coincidir (`android/AndroidManifest.xml` i `VERSION` a `web/js/data.js`); `build.sh` s'atura si no coincideixen.
- Per instal·lar-lo: copia l'APK al telèfon, obre'l i accepta instal·lar aplicacions d'aquest origen.
- L'APK se signa amb una clau de proves que es crea al primer `build.sh` (`android/debug.keystore`, fora del repositori). Serveix per instal·lar-lo a mà. Un APK signat amb una altra clau no s'instal·la a sobre de l'anterior: cal desinstal·lar primer, i es perd el progrés. Per publicar a Google Play cal una clau pròpia.
- No s'ha provat en cap telèfon: l'entorn on s'ha construït no en té. En un Android 16 emulat s'instal·la i obre la pantalla d'inici, però sense acceleració no s'ha pogut veure el joc en marxa. `tools/apk-prova.cjs` comprova el joc empaquetat, no el codi Java.

## Equilibri

La dificultat s'afina amb bots que juguen partides senceres sense pantalla (`tools/equilibri.mjs`). Els jugadors de referència (novell, mitjà i bo) són **prudents**: no trien el llançament que surt millor sobre el paper, sinó el que surt bé encara que la mà tremoli (`steady`, a `tools/partida.mjs`; `PRUDENT=1` hi fa jugar el bot de partides i el de caps). Sense això el bot tria llançaments al límit, falla per un pèl i fa creure que el joc és molt més difícil del que és per a una persona. L'informe diu quantes partides guanya cada jugador al començament, a mig camí i amb tot comprat; què passa a cada calabós i a cada dificultat; què val cada heroi; com són els combats amb els caps finals, i en quina partida arriba la primera victòria. Les regles que es poden afinar són a `RULES` (`web/js/run.js`), els preus a `web/js/meta.js`, les fitxes d'herois i enemics a `web/js/data.js` i el camí de nivells dels herois a `web/js/herois.js`.

La dificultat puja per quatre camins. La **vida** dels enemics surt de la zona i de la dificultat (`hp` a `ZONES`, `hp` i `big` a `LEVELS`). La **força** dels cops té un mínim per zona (`hit` a `ZONES`): al Pantà i a la Brasa els enemics grossos, els caps i els campions treuen com a mínim un cor sencer, i a la Geoda, tothom; la zona que pica més fort que l'anterior ho diu en entrar-hi (`warn`) i la zona de perill porta un cor dibuixat. L'**amplada** dels atacs creix amb la zona (`hit.wide`, `widen()` a `web/js/sim.js`): queda menys lloc segur per aterrar sense que els combats s'allarguin. I els **caps finals**, a partir del segon, reben un reforç cada quatre torns mentre no n'hi hagi prou de vius (`RULES.call`, `backup()` a `web/js/ai.js`).

En afinar els herois, l'atac gairebé no canvia quantes partides es guanyen: el que pesa és el control (atordir, estirar, aturar-se on es vol) i els cors. Val la pena començar per aquí.

Cada zona té els seus enemics, i cadascun fa una sola cosa que s'anuncia a terra abans de fer-la. La majoria ataquen (zones de color brasa); uns quants ajuden els altres i es dibuixen amb un altre color perquè no es confonguin: el Guardià cobreix amb l'escut els enemics del seu cercle (blau acer, reben la meitat de mal) i el Braser cura els del seu (verd). El Taüt deixa anar rates fins que el trenques, el Mosquit vigila un cercle ample i se't tira a sobre si hi acabes a dins, el Tritó escup un ventall de tres línies i el Caliu deixa foc allà d'on surt. Per afegir un enemic cal la fitxa a `ENEMIES` (`web/js/data.js`), el comportament a `web/js/ai.js`, el dibuix (una maqueta a `art/maquetes` i la seva mida a `art/al_joc.py`) i posar-lo a la llista de la seva zona (`ZONES`, a `web/js/run.js`: pes, sala a partir de la qual surt i màxim per sala). A les proves, `?enemics=rata,guardia:1&n=5` omple la sala només amb aquests enemics (el número de després dels dos punts és el màxim).

Tres enemics **preparen el terreny** en lloc de picar: l'Enterramorts (Cripta) fuig i torna a aixecar l'últim que ha caigut, a mitja vida i sense or (`s.graves`, a `web/js/sim.js`; els que cauen en un forat no hi compten); l'Aranya (Pantà) posa teranyines que aturen l'heroi en sec i es trenquen, i la punteria ja ho ensenya; i el Follet (Brasa) encén el terra allà on t'has aturat. A més, el Guardià es posa entre l'heroi i el company que més val la pena de protegir (`cover()` a `web/js/ai.js`). Aquests enemics surten sobretot en **grups pensats** (`squads` a cada zona, a `web/js/run.js`): el primer va al davant i els altres, darrere. En surt un a sis de cada deu sales de combat, mai a la primera de la zona. I com més avall, més de pressa s'acosten (`hit.pace` a cada zona).

Qualsevol enemic normal pot sortir com a **campió**: porta un tret afegit, té la meitat més de vida i deixa el doble d'or i dues espurnes. Hi ha tres trets (`TRAITS`, a `web/js/data.js`): ràpid (es mou dos cops per torn), blindat (rep menys mal directe; estampar-lo fa el mateix mal de sempre) i explosiu (en morir esclata, fa mal als enemics del voltant i deixa foc). Es reconeixen pel contorn de color i una icona petita. `champOdds()` i `traitsFor()`, a `web/js/run.js`, diuen cada quan surten (cap a les dues primeres sales de la Cripta, més sovint com més avall) i quin tret pot portar cada enemic; els que ajuden els altres i els de les sales d'elit no ho són mai. A les proves, `?campio=tots` reparteix els tres trets entre els enemics de la sala i `?campio=rapid` (o `blindat`, `explosiu`) el posa a tots.

Les sales de combat tenen **formes**: oberta (pedres repartides a l'atzar), columnes (dues fileres, el cinc d'un dau o una rotllana), illes (dues o tres piles de roques) i passadís (murs que fan una essa, un mur al mig o tres carrers). Les formes són a `LAYOUT`, a `web/js/rooms.js`: cada una posa les seves peces fixes abans que es reparteixi la resta, sempre deixa lliure la sortida de l'heroi i no fa cap pas de menys de 36 d'ample. `shapeOf()`, a `web/js/run.js`, tria la forma segons la zona; la primera sala és sempre oberta i no en surten dues d'iguals seguides. Els murs són rectangles (`box` a la fitxa de `PROPS`) i la resta d'objectes, cercles; `hitProp()` i `touches()`, a `web/js/sim.js`, serveixen per a tots dos. A les proves, `?forma=columnes` (o `illes`, `passadis`) tria la forma de la primera sala, que sense això és oberta. Als passadissos, cada forma reserva els passos entre murs (`keep`) perquè no hi caigui cap forat ni cap pedra.

A més del combat normal, el dur i l'elit, hi ha tres **portes amb risc** (`KINDS`, a `web/js/run.js`): el *repte* (un combat amb una condició, netejar la sala en pocs torns o sense perdre vida; només dona relíquia si es compleix: `challengeFor()` i `challengeDone()`), la sala *maleïda* (tots els enemics que poden són campions, a canvi d'una relíquia millor) i l'*altar* (un combat i, amb la sala neta, una ofrena: un cor o dos a canvi d'una relíquia, `RULES.altar` i `altarOffers()`; `pay()`, a `web/js/sim.js`, treu la vida sense comptar-la com a mal rebut). Cada porta té una línia (`hint`) que es llegeix a baix quan s'hi apunta. Les sales de combat també poden amagar un **secret**: un forat de la paret tapat amb pedres (`esquerda`, a `PROPS`) que s'obre amb dos cops i dona or i espurnes (`RULES.secret` diu cada quan). A les proves: `?sala=repte&repte=torns` (o `net`), `?sala=maleida`, `?sala=altar` i `?secret=1`.

Per comprovar que cap porta és sempre la bona, el bot de partides pot preferir-ne o evitar-ne un tipus: `PORTES=+repte node tools/partida.mjs 50 0.6` (o `PORTES=-altar,maleida`), i `ALTAR=mai` (o `petit`, `gros`) li fixa què fa a l'altar.

Les **relíquies** són a `web/js/relics.js`: cada una suma (`add`) o multiplica (`mul`) valors de `BASE_MODS`, que la simulació llegeix a `s.mods`. Hi ha quatre rareses (l'última, la llegendària, gairebé només surt amb sort) i les **maleïdes** (`curse`), que donen un avantatge fort amb un preu: surten de tant en tant i la sala maleïda en posa sempre una a la tria (`rewardOf()` amb `curse`). Els **conjunts** (`SETS`) agrupen relíquies: amb dues peces del mateix conjunt s'activa un avantatge i amb tres, un altre. `computeMods()` els suma, `setGain()` diu què s'activaria en agafar una relíquia (la targeta ho ensenya abans de triar) i `setState()` fa el resum que surt a la llista de relíquies. La botiga ven dues relíquies a la vista i una **a cegues** (`RULES.blind` i `blindRelic()`, a `web/js/run.js`), que es destapa en pagar-la. Agafar una relíquia que ja es porta la puja a **nivell 2** (`LEVEL2`; es desa amb un `+` al final de l'identificador), i quan dues que lliguen són de nivell 2 es **fonen** (`FUSIONS`, `gain()`): la fusió compta com les dues peces per als conjunts i per al còdex. `RULES.levelUp` diu cada quant una oferta inclou pujar-ne una, i la parella d'una que ja es porta surt més sovint. Per afegir una relíquia cal la fitxa a `RELICS`, la icona (`ic_<nom>` a `art/maquetes/fig_icones*.py`, i tornar a passar `art/icones.py`) i, si porta un efecte nou, el valor a `BASE_MODS` i el seu ús a `web/js/sim.js`; `tools/proves.mjs` comprova que no hi falti res.

Per mesurar què fa una relíquia, el bot pot començar la partida amb les que es diguin: `RELIQUIES=eco,tempesta node tools/partida.mjs 50 0.6`.

Els **caps finals** tenen dues fases (`phase2` a la fitxa de l'enemic, a `web/js/data.js`; els atacs, a `web/js/ai.js`). A mitja vida el cop s'atura, el cap queda protegit fins al final del llançament (`shift()` a `web/js/sim.js`), crida reforços i canvia de nom, de dibuix i d'atacs. A la segona fase cada cap té una regla pròpia que no es resol esquivant: la campana prepara un toc de morts que arriba a tota la sala i que només es para fent-li prou mal abans que soni; la flor es tanca i punxa mentre treu arrels; el forjador està roent mentre fa ploure brases i llança raigs, i tocar-lo crema. Després del seu atac gros, el cap queda atordit un torn i rep el doble de mal (`open`). La línia de sobre la barra de vida diu sempre en quin estat està. `node tools/caps.mjs` mesura només aquests combats, i `?fase=2` a l'adreça de proves fa començar el cap a la segona fase.

La quarta zona, la **Geoda**, gira al voltant dels miralls. Un enemic amb `front` a la fitxa porta un mirall: desa a `mem.mir` cap on el té girat i a `mem.arc` quanta part tapa, i el cop de contacte que li ve de cara només fa aquesta part del mal (`mirrored()` i `glances()` a `web/js/ai.js`); per darrere, estampat o amb una habilitat, el mal entra sencer. El Reflex salta al punt emmirallat de la sala quan el toquen (`mirrorSpot()` a `web/js/sim.js`), el Prisma llança un raig que rebota a la paret (`bounceRay()`) i el Diapasó canta més lluny com més rebots ha fet l'últim llançament. La **drusa** (`PROPS.drusa`) és un objecte que fa mal a l'heroi si hi rebota i multiplica el mal de qui hi és estampat. El cap, la Mirallera, queda atordida a la primera fase si la seva envestida falla; a la segona, només trencant-li el mirall amb dos cops per darrere (`phase2.cracks`). Afegir una zona és una entrada a `ZONES` (`web/js/run.js`), un tema a `THEMES` (`web/js/scene.js` i `web/js/audio.js`) i les fitxes dels seus enemics.

Els **calabossos** (`DUNGEONS` a `web/js/run.js`) són l'estructura de tot el joc: cada un té les seves zones, i les de la Baixada són `ZONES`. `base` diu per quina duresa comença (`stage()` = `base` + zona: enemics per sala, campions, formes i reforços) i `sparks`, quant més paga. Vèncer-ne un obre el següent. Cada un té **quatre dificultats** (`LEVELS`, `run.level` de 0 a 3): cada una suma la seva regla a les anteriors, obre la següent i dona un cofre el primer cop. El desat guarda a `save.won` quantes se n'han vençut. Els desats d'abans, que tenien fondàries, es converteixen a `normalize()`.

La **Torre del Rellotge** té tres zones, el Taller, la Maquinària i el Campanar, i una regla pròpia: les **rodes dentades** (`TRAPS.roda`) no fan mal però corben el camí de tot el que hi passa (`wheel()` a `web/js/sim.js`, també a la punteria). El Soldat de corda envesteix tres cops i s'atura; el Cucut gairebé no rep mal tancat a casa (`shut` a la fitxa, `closed()`); l'Engranatge roda fins a la paret; el Rellotge de sorra cura els altres si no el toques, i el Pèndol escombra la sala d'un costat a l'altre. Els caps són el Cucut Major, que s'ha de picar quan surt; el Gran Rellotge, que només s'atura tocant els dos contrapesos (`PROPS.pes`, `lower()` i `raise()`), i els Bessons de l'Hora: el Sol és el cap i la Lluna hi va lligada (`twin` i `link` a la fitxa; tot el mal que rep el perd ell, `bodyOf()`), piquen per torns i queden atordits si els toques tots dos en un mateix llançament (`both()` a `web/js/ai.js`). Per mesurar-la: `CALABOS=2 PRUDENT=1 node tools/caps.mjs 14 0.5` i `CALABOS=2 PRUDENT=1 node tools/partida.mjs 6 0.5 7 fanaler 6`. Recorreguts al navegador: `tools/guions/calabossos.cjs`.

La **Vila Buida** és el tercer calabós i comença per l'**Hort**. La seva regla són les **carbasses** (`PROPS.carbassa`): quan les piques roden (`putt()`, `rollers()` i `bowl()` a `web/js/sim.js`), enxampen el primer enemic que troben amb un mal que cap closca no para, i a la tercera topada rebenten; la punteria ja ensenya fins on arribaran (`preview().rolls`). El Porquet envesteix fins a la paret i, si falla, l'olla li tapa els ulls un torn. La Mandràgora compta els rebots de cada llançament (`ears` a la fitxa): al quart crida (`shriek()`), t'atura en sec i fa mal a tothom del voltant, tret que abans la facis callar d'un cop. El cap és l'Espantall, que és de palla (`shut` i `straw`): els cops gairebé no hi entren, però una carbassa li fa saltar el cap i queda obert tot el llançament següent; a mitja vida s'encén, i tocar-lo crema. Per mesurar-lo: `CALABOS=6 PRUDENT=1 node tools/caps.mjs 14 0.5`. Recorreguts al navegador: `tools/guions/hort.cjs`.

Cada **cap final** té una manera pròpia de vèncer-lo, que el joc insinua a la línia de sota el nom i als consells (`TIPS`). La Campana fa caure trossos de volta (`PROPS.runa`) i, si envesteix amb una pedra al mig, hi topa (`ram()`, `crash()`); a la Flor se li ennuega un llotet estampat (`eats` a la fitxa, `gulp()`) i les seves arrels enfanguen la sala; el Forjador es refreda si trenques una bóta d'aigua a prop (`PROPS.bota`, `quench`, `soak()`), i l'aigua també apaga el foc. Tots queden atordits de la mateixa manera (`stagger()` a `web/js/sim.js`): perden l'atac que preparaven i passen el torn següent obert, rebent el doble de mal. L'**entrada** de cada cap (`entry` a la fitxa: `cau`, `brota`, `foc`, `vidre` o `fosca`) la dibuixa `entrance()` a `web/js/render.js`; dura un segon i mig, no deixa apuntar i se salta amb un toc. Recorreguts al navegador: `tools/guions/caps-regla.cjs`.

La **Vetlla** és el segon mode: una nit de dotze hores en una sola sala al ras, amb un foc al mig. És un calabós més de `DUNGEONS` (`vigil: true`), però amb quatre sales per part (`len`) i sense portes entre hora i hora: triada la relíquia, la següent comença al mateix lloc (`auto` a `enterRoom()`, i `tick()` a `web/js/main.js`). Els enemics venen a onades: `hordeOf()` (`web/js/run.js`) diu qui ve i a quin ritme, i `tide()` (`web/js/sim.js`) els anuncia a terra un torn abans, amb un parell d'ulls. Són molts i més fluixos (`RULES.horde`). Cada quatre hores hi ha un cap, triat d'una llista segons la llavor, i després passa el Mercader. Tocar el foc (`foc_viu`) escalfa l'heroi: en aquell llançament pica més fort (`HEAT`). S'obre en vèncer el primer cap d'una partida (`isOpen()` a `web/js/meta.js`) i guarda el rècord d'hores a `save.rec`.

El **Pou** és el tercer mode i no s'acaba mai: trams de quatre sales i un cap (`well: true` a `DUNGEONS`). `wellZones()` (a `web/js/run.js`) hi fa sortir les zones de tots els calabossos, amb la vida i els cops que diu `WELL` segons el tram. En baixar s'ha de signar un pacte per força. Cada tram deixa un cofre (`chestsOf` a `web/js/cofres.js`), i es pot començar des de l'últim que s'ha superat (`startAt`), amb relíquies i or. Mesurat amb el bot: qui comença arriba al tram 2 o 3; amb l'heroi al nivell 10 i totes les millores, entre el 6 i el 16. Per provar-lo: `?calabos=pou&record=4`, i `&avall=si` per començar avall.

La **Mina** és un repte curt: tres sales amb una norma especial que canvia cada dia (`NORMES`, `normaOf()` a `web/js/run.js`), i el premi es tria abans d'entrar. Recorregut: `tools/guions/mina.cjs`.

Els **pactes de zona** (`PACTS` a `web/js/run.js`) són una manera de triar més risc: abans de baixar a una zona nova, un plafó n'ofereix dos (`pactOffers`, amb un atzar propi que no mou la resta de la partida) i es pot baixar sense cap. El triat es desa a `run.nextPact` i passa a `run.pact` en entrar a la zona (`enterRoom` amb `next`); dura fins que cau el cap, que paga el premi (`pactPrize`, dins de `rewardOf`). Un pacte pot afegir enemics (`more`), campions segurs (`champ`), trampes (`spikes`), vida als enemics (`hp`) o modificadors com els d'una relíquia (`mods`), i `prize` multiplica el premi dels que costen més. Per afegir-ne un n'hi ha prou amb una línia a `PACTS`. `PACTES=sempre node tools/partida.mjs 50 0.6 1 fanaler 6` fa que el bot en triï sempre un (o `PACTES=ferro`, sempre aquell) per mesurar quant costa; `?pacte=ferro` comença una sala de proves amb el pacte posat.

El **cap amagat** (`DEEP` a `web/js/run.js`) només surt a la Baixada a partir de la dificultat Infern (`DEEP_LEVEL`): després de la Mirallera hi ha una porta més, «El fons», amb l'Apagallums i tres fanals de peu (`PROPS.fanal`). La seva regla és la claror: a les fosques només rep el 20 % del mal (`shade` a la fitxa, aplicat a `shielded`, de manera que la punteria ja ho diu), i dins la claror d'un fanal encès (`LIGHT`, `lamps`, `inLight`, `shaded` a `web/js/sim.js`) el rep sencer. Un fanal s'encén quan l'heroi el toca i crema tres torns; l'Apagallums hi va per ofegar-lo, i aquest torn és la finestra per picar-lo. A la segona fase fa un eclipsi cada tres torns (zona `dark`: tota la sala menys la claror dels fanals; el primer els apaga tots). Per mesurar-lo: `MILLORES=max ZONA=5 node tools/caps.mjs 20 0.6 fanaler 10 1`, i per jugar partides senceres fins al fons, `FOSC=1 MILLORES=max node tools/partida.mjs 30 0.6 1 fanaler 10`. Recorreguts al navegador: `tools/guions/fons.cjs`.

El **còdex** (`web/js/codex.js`, només dades i regles) s'obre des de la pantalla d'inici i té tres pestanyes: enemics (per zones, amb silueta i «???» fins que es troben, i quants se n'han vençut), relíquies trobades i **fites**. La partida apunta el que troba i venç (`run.seen`, `run.slain`, amb `RUN.note` i `RUN.slay`) i `META.bankRun` ho passa al desat (`save.dex`, `save.fites`, `stats.pactes`). Cada fita (`FITES`) té un objectiu i un premi en espurnes que es cobra un sol cop tocant-la (`CODEX.claim`); el llibre porta un punt d'avís mentre n'hi ha alguna per cobrar. Dues millores permanents noves: **Regateig** (botiga un 10 % més barata per nivell, `meta.price`) i **Butxaca** (una relíquia comuna per començar, `meta.start`, triada amb un atzar propi que no mou la resta de la partida). Per a proves: `?codex=mig` o `?codex=ple` omplen el còdex i les estadístiques.

El **tutorial** (`TUTOR` a `web/js/run.js`) són tres sales fixes de tipus `guia` abans de la primera partida: llançar, llegir els avisos i fer servir l'habilitat. No avancen la zona (`run.step` es queda a 0, `run.tutor` compta les sales), a dins no s'hi pot caure (`spec.safe`) i en sortir-ne la partida comença amb tots els cors. Surt sol mentre `save.tutor` és fals; es pot saltar des de la pausa i repetir des dels ajustos del campament. La línia de consell de cada sala és a `tutorHint` (`web/js/main.js`). La primera partida de totes (`run.gentle`) té un enemic menys per sala a la primera zona. A les tres primeres partides, si l'heroi rep dos cops a la mateixa sala o tres del mateix enemic, la línia de consell ho recorda (`stung`). Per a proves: `tools/play.cjs` afegeix `?tutorial=no` a tots els recorreguts; `?tutorial=si` el torna a posar.

El **so** (`web/js/audio.js`) és tot sintetitzat. Cada zona (`THEMES`) té la seva tonalitat, un instrument per a la melodia (`voice`: campana, canya, vidre, corda picada), un motiu propi (`motif`) que sona un compàs sí i un no, un pols (`beat`) i un so d'ambient (`amb`, a `AMBIENT`: gotes, aiguamoll, forja, cristalls, buit i foc). Contra el cap final el motiu sona a cada compàs, més greu i doblat, amb tambor i un baix que no para. L'ambient va amb l'interruptor del so, no amb el de la música. Els efectes canvien amb la força (`hit`, `bounce`, `launch`) i la ratxa de rebots sona en arribar a 4, 8 i 12 (`streak`). `tools/guions/so.cjs` renderitza cada tema fora de temps real (`OfflineAudioContext`) i comprova volums, pics, que l'ambient no tapi la música i que res no saturi amb tot sonant alhora.

Els **idiomes** (`web/js/i18n.js`) són tres: català, castellà i anglès. El text en català fa de clau i `web/js/lang.js` en té les traduccions (`TEXTS[català] = [castellà, anglès]`). Els textos fixos es tradueixen en arribar a la pantalla (`tr`), els que es componen passen per `T('Nivell {n}', { n })` i les taules de dades (`web/js/taules.js`) es tradueixen al seu lloc en canviar d'idioma. Per defecte surt l'idioma del telèfon; es canvia als ajustos. Les proves al navegador van en català; `?idioma=es|en|auto` el força. `I18N.missing()` diu quins textos han arribat a la pantalla sense traducció: en afegir un text nou, cal afegir-lo a `lang.js`, i les proves avisen si falta.

L'**accessibilitat** (`web/js/acces.js`) té tres ajustos: mida del text (normal, gran i molt gran), colors per a daltònics (avisos en ambre i blau, amb el ratllat més marcat, i punts a les rareses) i menys moviment. Per provar-los: `?text=2&daltonic=1&calma=1`.

Hi ha vuit herois, cadascun amb una habilitat que es fa tocant la pantalla en ple vol: Fanaler (clavada), Guilla (gir), Arna (aleteig), Roc (terratrèmol), Cremallot (deixa flames que esclaten quan s'atura), Pescallunes (estira els enemics cap a ell), Escuder (salta de l'armadura i la deixa plantada: els enemics l'ataquen a ella) i Carter (envia una carta que va i torna).

L'**armadura** de l'Escuder és un objecte de la sala (`s.suit`): mentre és dreta, els enemics decideixen com si l'heroi fos allà (`fooled` a `web/js/sim.js`), aguanta uns quants cops (`clank`) i l'Escuder la recupera passant-hi per sobre, quan cau o quan la sala és neta (`wear`). Les **cartes** del Carter (`s.shot.mail`) les mou `post`: travessen els enemics, es claven a la paret i tornen quan ell s'atura (`recall`).

Per afegir un heroi cal la fitxa a `web/js/data.js`, l'habilitat a `skill()` de `web/js/sim.js` i el dibuix, dret i fet una bola, a `art/maquetes`; `tools/proves.mjs` comprova que no hi falti res.

Cada heroi té un nivell propi, de l'1 al 10, que es paga amb **vidres** (`PRICE` a `web/js/herois.js`). Els vidres no tenen res a veure amb les espurnes de les millores: en deixen els enemics d'elit i els campions (un cada un), els caps (quatre), els cofres, les missions i el regal del dia. Els **cofres** (fusta, ferro i or) es guanyen vencent caps, partides i missions, i el d'or porta una relíquia per començar la partida següent. No es pot comprar res amb diners. Els nivells donen atac, un cor, tres rangs de la seva habilitat i dos avantatges propis. Les millores del campament són a part i valen per a tots els herois.

Cada heroi té també tres reptes de mestria, pensats per a la seva habilitat (`REPTES` a `web/js/mestria.js`). L'avenç es compta a partir dels fets del combat i es desa en acabar la partida. Amb els tres reptes fets s'obre una variant de l'habilitat (`alt` a la fitxa de l'heroi, a `web/js/data.js`), que es tria a la targeta de l'heroi: Clavada carregada, Gir fantasma, Mitja volta, Rèplica, Guspira, Reflux, Armadura encantada i Correu urgent.

Els bots trien el millor d'uns quants llançaments provats sobre una còpia de la sala, i això els fa més precisos que una persona: els percentatges serveixen per comparar, no per predir què farà cada jugador.

## Web de seguiment

1. Edita `seguiment/fases.json` (estat, què s'ha fet, captures a `seguiment/shots/`).
2. `node tools/seguiment.cjs` regenera `seguiment/index.html`.

## Crèdits

Vegeu `CREDITS.md`.
