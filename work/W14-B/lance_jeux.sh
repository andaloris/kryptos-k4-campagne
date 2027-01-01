#!/bin/sh
# W14-B lance_jeux.sh : enchaine les calculs des jeux 1-24 (4 lots de 6 jeux) puis 25-26 (B6 seul). Lancement : sh lance_jeux.sh (en arriere-plan)
cd "$(dirname "$0")"
node balayage.js jeux01_06.jsonl 0-30 1-6 E33,B4,B5,B6,B7 3 > jeux01_06_log.txt 2>&1
node balayage.js jeux07_12.jsonl 0-30 7-12 E33,B4,B5,B6,B7 3 > jeux07_12_log.txt 2>&1
node balayage.js jeux13_18.jsonl 0-30 13-18 E33,B4,B5,B6,B7 3 > jeux13_18_log.txt 2>&1
node balayage.js jeux19_24.jsonl 0-30 19-24 E33,B4,B5,B6,B7 3 > jeux19_24_log.txt 2>&1
node balayage.js jeux25_26.jsonl 0-30 25-26 B6 3 > jeux25_26_log.txt 2>&1
echo fini > lance_jeux_fini.txt
