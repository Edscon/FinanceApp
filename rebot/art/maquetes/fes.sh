#!/bin/bash
# fes.sh nom nom… — construeix les maquetes que es demanen, quatre alhora. PY és el Python que té les biblioteques.
cd "$(dirname "$0")"; mkdir -p ../sortida/log
printf '%s\n' "$@" | xargs -P 4 -I{} sh -c '"${PY:-python3}" corre.py {} > ../sortida/log/{}.log 2>&1; tail -4 ../sortida/log/{}.log'
