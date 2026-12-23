# L'art de Rebot

Cada personatge i cada objecte es fa en tres passos, com ho faria un dibuixant que treballa amb una maqueta al davant:

1. **Maqueta** (`maquetes/`). Un fitxer `fig_*.py` explica qui és, què vol i què fa amb les mans, i el modela en volum: cos, roba que cau de debò, eines, llums pròpies. `maq.py` té les formes, `peces.py` les parts que es repeteixen (mans que agafen, botes, cadenes, flames, cristalls, cranis) i `mira.py` la càmera, la llum pintada i la detecció de les línies.
2. **Tinta** (`tinta/`). `volum.js` agafa el pintat i les línies i els repassa amb el pinzell de `ploma.js`: contorn gruixut, plecs prims, repassades i pèls de pinzell sec.
3. **Imatge**. `exporta.cjs` la desa transparent, amb el punt on toca a terra.

```sh
python3 -m venv ~/venv && ~/venv/bin/pip install -r maquetes/requirements.txt
PY=~/venv/bin/python maquetes/fes.sh rata calavera          # ../sortida/<nom>.png i .json
node tinta/exporta.cjs /tmp/fin 14 0.8 rata calavera         # imatges transparents a 14 píxels per unitat
python3 tinta/full.py /tmp/full.png /tmp/fin 2 15 '#8b857d' rata,calavera
python3 maquetes/corre.py llista                             # tots els dibuixos que es poden demanar
```

Unitats: x cap a la dreta, y cap amunt amb el terra a 0, z cap a qui mira. Tot és disseny propi.
