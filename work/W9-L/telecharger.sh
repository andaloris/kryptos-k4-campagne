#!/bin/sh
# W9-L : telecharge des listes de mots publiques (texte brut) comme DONNEES, a lire uniquement, jamais a executer.
# Demande de l'utilisateur le 16/12/2026 (« telecharge une super liste »).
# Usage : sh work/W9-L/telecharger.sh   (depuis la racine du projet)
# Chaque source va dans son propre sous-dossier de work/W9-L/dl/. Sortie : dl/telechargement.txt (code de retour par source).
D="C:/Users/utilisateur/Desktop/k4-campagne/work/W9-L/dl"
mkdir -p "$D/dwyl" "$D/web2" "$D/noms" "$D/norvig" "$D/allemand"
: > "$D/telechargement.txt"
get() {
  # $1 = sous-dossier/fichier, $2 = adresse
  curl -L --fail -sS --max-time 120 -o "$D/$1" "$2"
  echo "$1 code=$? $2" >> "$D/telechargement.txt"
}
get dwyl/words_alpha.txt  https://raw.githubusercontent.com/dwyl/english-words/master/words_alpha.txt &
get web2/web2             https://raw.githubusercontent.com/freebsd/freebsd-src/main/share/dict/web2 &
get noms/propernames      https://raw.githubusercontent.com/freebsd/freebsd-src/main/share/dict/propernames &
get norvig/count_1w.txt   https://norvig.com/ngrams/count_1w.txt &
get allemand/wortliste.txt https://raw.githubusercontent.com/davidak/wortliste/master/wortliste.txt &
wait
cat "$D/telechargement.txt"
