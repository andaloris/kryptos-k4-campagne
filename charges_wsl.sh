#!/bin/sh
# Appele par charges.ps1 (wsl -e sh charges_wsl.sh). Lecture seule.
# Liste les 15 programmes WSL les plus gourmands, une ligne chacun :
#   pourcentage d'un coeur | secondes depuis le lancement | dossier de travail | nom | commande
for p in $(ps -eo pid= --sort=-pcpu | head -15); do
  c=$(ps -o pcpu= -p "$p" 2>/dev/null) || continue
  e=$(ps -o etimes= -p "$p" 2>/dev/null)
  d=$(readlink "/proc/$p/cwd" 2>/dev/null)
  n=$(ps -o comm= -p "$p" 2>/dev/null)
  a=$(ps -o args= -p "$p" 2>/dev/null)
  echo "$c|$e|$d|$n|$a"
done
