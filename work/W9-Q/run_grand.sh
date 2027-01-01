#!/bin/bash
# W9-Q run_grand.sh : partie 2 sur la GRANDE liste (alph_grand.txt, 1 264 810 alphabets, deux constructions).
# Mode simple : un appel par chiffré (0 = K4, 1-20 = mélanges), 4 fils, décodage des systèmes à >= 4 vérifications.
# Puis QIV, 1 fil (mémoire : 0,93 Go mesuré avec 2 fils), jeux 0, 25, 26, décodage seulement à >= 8 vérifications.
# Reprise : les chiffrés déjà listés dans les compteurs sont sautés.
# Compteurs : avancement_dico_grandk4.txt, avancement_qiv_grandk4.txt (une ligne par chiffré fait).
cd "$(dirname "$0")"
export W9Q_ALPH=alph_grand.txt W9Q_MINCHK=4 W9Q_SUF=_grandk4 W9Q_QIVMIN=8
touch avancement_dico_grandk4_fait.txt avancement_qiv_grandk4_fait.txt
printf '@avancement_dico_grandk4_fait.txt 21 grande liste, simple\n' > avancement_dico_grandk4.txt
printf '@avancement_qiv_grandk4_fait.txt 21 grande liste, QIV\n' > avancement_qiv_grandk4.txt
for c in $(seq 0 20); do grep -qx $c avancement_dico_grandk4_fait.txt || timeout 1750 ./dico2.exe simple $c $((c+1)) 4; done
for c in $(seq 0 20); do grep -qx $c avancement_qiv_grandk4_fait.txt || timeout 1750 ./dico2.exe qiv $c $((c+1)) 1 0,25,26; done
echo FIN $(date)
