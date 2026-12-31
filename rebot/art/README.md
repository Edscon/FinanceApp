# L'art de Rebot

Cada personatge i cada objecte es fa en tres passos, com ho faria un dibuixant que treballa amb una maqueta al davant:

1. **Maqueta** (`maquetes/`). Un fitxer `fig_*.py` explica qui és, què vol i què fa amb les mans, i el modela en volum: cos, roba que cau de debò, eines, llums pròpies. `maq.py` té les formes, `peces.py` les parts que es repeteixen (mans que agafen, botes, cadenes, flames, cristalls, cranis) i `mira.py` la càmera, la llum pintada i la detecció de les línies.
2. **Tinta** (`tinta/`). `volum.js` agafa el pintat i les línies i els repassa amb el pinzell de `ploma.js`: contorn gruixut, plecs prims, repassades i pèls de pinzell sec.
3. **Imatge**. `exporta.cjs` la desa transparent, amb el punt on toca a terra. `al_joc.py` retalla cada dibuix, el posa a la mida del joc i l'ajunta amb els altres del mateix lloc en un full (`web/assets/art/full_*.webp`); els grossos (sales, retrats, herois, terres) van cada un al seu fitxer. `icones.py` ajunta les icones en dos fulls, les de la pantalla d'inici i la resta; `marcs.py`, els marcs de les targetes, i `efectes.py`, els esclats.

```sh
python3 -m venv ~/venv && ~/venv/bin/pip install -r maquetes/requirements.txt
PY=~/venv/bin/python maquetes/fes.sh rata calavera          # ../sortida/<nom>.png i .json
node tinta/exporta.cjs /tmp/fin 14 0.8 rata calavera         # imatges transparents a 14 píxels per unitat
python3 tinta/full.py /tmp/full.png /tmp/fin 2 15 '#8b857d' rata,calavera
python3 maquetes/corre.py llista                             # tots els dibuixos que es poden demanar
```

Per portar-los al joc, cada mena té la seva carpeta dins de `sortida/` (que no va al repositori: són centenars de megues que es poden tornar a fer):

```sh
node tinta/exporta.cjs sortida/fin 14 0.8 rata mur porta_cripta     # enemics, caps, objectes i peces de sala
node tinta/exporta.cjs sortida/fin 14 1.15 ic_pedra                 # icones: la línia més gruixuda, perquè es llegeixin en petit
node tinta/exporta.cjs sortida/gran 17 0.8 fanaler                  # els herois, que a la pantalla d'inici es veuen grossos
node tinta/exporta.cjs sortida/inici 7 0.9 inici_fons               # l'escena de la pantalla d'inici
python3 -I marcs.py                                                 # → web/assets/art/marcs.webp i web/js/taula-marcs.js
python3 -I icones.py                                                # → web/assets/art/icones*.webp i web/js/taula-icones.js
python3 -I efectes.py                                               # → web/assets/art/efectes.webp i web/js/taula-efectes.js
python3 -I atacs.py                                                 # els projectils que volen sencers → web/assets/art/atacs.webp i web/js/taula-atacs.js
python3 -I al_joc.py                                                # → web/assets/art i web/js/taula-art.js. L'últim: també hi apunta quant pesa cada fitxer
python3 -I al_joc.py rata ull                                       # torna a retallar només aquests i refà els fulls (`cap`: només els fulls)
```

Els **atacs** no són mai un sol dibuix: cada un té els fotogrames del principi, del moviment i del final. L'eina surt de la seva maqueta (`maquetes/fig_atacs.py`, `fig_atacs2.py`, `fig_oliba.py`…), i `tinta/anima.js` (i `anima2.js`, per a les armes que es queden al camp) hi pinta a sobre, fotograma a fotograma, el que la fa moure: les estelades del tall, la terra que salta, el fum, com es desfà. `ANIMES` diu quants n'hi ha de cada un, i el joc els demana amb `ATC.fot()` (`web/js/atacs.js`).

```sh
~/venv/bin/python maquetes/corre.py at_dalla                        # la maqueta de l'eina
node tinta/exporta.cjs sortida/eines 10 1.5 at_dalla                # la mateixa eina, transparent: per a la icona i per als fotogrames
node tinta/anima.cjs guadanya                                       # els fotogrames → sortida/anima (sense nom, els fa tots)
python3 -I anima.py                                                 # → web/assets/art/anima.webp i web/js/taula-anima.js
node ../tools/fotogrames.cjs /tmp/tira.png tall:3 16 2              # i mirar-lo al joc, en una tira de fotogrames
```

En quin full va cada dibuix ho diu `FULLS`, a `al_joc.py`: el primer grup que l'accepta se'l queda. Un dibuix nou ha d'anar al full del lloc on surt, perquè no faci baixar res de més: `node tools/proves.mjs` falla si un mapa de L'Eixam demana res que no sigui seu, o si pesa massa. Cap full no passa de 2048 píxels de costat.

Els **herois** (`maquetes/fig_heroi_*.py`) es fan amb `heroi.py` i segueixen una regla: una idea, una silueta, una llum. Cada un té cinc postures al seu fitxer: `<nom>` quiet, `<nom>_a` a punt d'atacar, `<nom>_f` rebent un cop, i `<nom>_c` i `<nom>_d`, els dos passos de caminar. `fig_boles.py` en fa la forma de bola, i `cares.py` retalla el medalló de la cara.

Les **postures** dels enemics (`maquetes/postures.py`) surten de la mateixa maqueta, moguda: `<nom>_a` és el personatge a punt d'atacar. El joc les busca pel nom i, si no hi són, ensenya el dibuix de sempre. `fig_ferits.py` fa el mateix amb els enemics forts a mitja vida (`<nom>_ferit`): agafa la maqueta de sempre i li treu, li trenca o li clava coses. `fig_retrats.py` pinta el lloc que hi ha darrere de cada heroi al seu retrat (`retrat_<nom>`).

La icona de l'aplicació surt de la maqueta `icona_heroi` i la fa `icona.py`. Com de gros es veu cada personatge es decideix a `al_joc.py`. La lletra del joc es fa a part, amb `lletra/fes.sh`.

Unitats: x cap a la dreta, y cap amunt amb el terra a 0, z cap a qui mira. Tot és disseny propi.
