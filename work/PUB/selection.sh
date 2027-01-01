#!/usr/bin/env bash
# work/PUB/selection.sh — Sélection des fichiers de la campagne à publier sur GitHub (écrit le 01/01/2027).
#
# Demande de l'utilisateur (01/01/2027) : publier le résultat du travail et les sources, pas la conversation.
# Ce programme ne publie rien : il dresse l'inventaire du dossier et range chaque fichier en « à publier »
# ou « non publié », avec la raison. L'étape suivante est work/PUB/exporte.js, qui copie la sélection dans
# publication/ en masquant l'identité de l'auteur hors crédits ; c'est publication/ qui est le dépôt git.
#
# Règles (un fichier est écarté à la première règle qui s'applique) :
#   1. JOURNAL.md                      journal de bord : il cite nos échanges
#   2. gouverneur.log, gouverneur.pid  journal technique du régulateur de charge
#   3. work/<piste>/dl/ des pistes à téléchargement : textes de tiers, cités dans SOURCES.md
#   4. K4_BRIEF_avant_*.md             copies de sauvegarde du brief (le brief courant est publié)
#   5. __pycache__, .exe, .pdb, .pyc, .pid, .tmp : binaires compilés et fichiers temporaires
#   6. work/PUB/masque_*               règles et rapports de masquage : ils contiennent ce qu'ils masquent
#   7. taille > 1 Mio                  sorties brutes de calcul, régénérables par les programmes publiés
#
# Sorties : work/PUB/inventaire.tsv (taille, chemin), work/PUB/a_publier.txt (chemins),
#           NON_PUBLIE.tsv à la racine (chemin, octets, raison).
# Usage : bash work/PUB/selection.sh   (depuis n'importe où ; lecture seule hors des trois sorties)
set -euo pipefail
cd "$(dirname "$0")/../.."
LIM=1048576
mkdir -p work/PUB
# Hors inventaire : le dépôt git, la copie à publier, et les sorties de ce programme (NON_PUBLIE.tsv est ajouté à la fin).
find . \( -path ./.git -o -path ./publication \) -prune -o -type f -printf '%s\t%P\n' \
  | awk -F'\t' '$2 != "NON_PUBLIE.tsv" && $2 != ".gitignore" && $2 != "work/PUB/inventaire.tsv" && $2 != "work/PUB/a_publier.txt"' \
  | LC_ALL=C sort -t"$(printf '\t')" -k2 > work/PUB/inventaire.tsv
rm -f work/PUB/a_publier.txt NON_PUBLIE.tsv
awk -F'\t' -v lim="$LIM" '
function raison(p, s,    n, a, f) {
  n = split(p, a, "/"); f = a[n]
  if (p == "JOURNAL.md") return "journal de bord : cite nos echanges"
  if (p == "gouverneur.log" || p == "gouverneur.pid") return "journal technique du regulateur de charge"
  if (p ~ /^work\/(W2-P4|W2-P5|W4-L|W7-M|W9-L|W9-W)\/dl\//) return "texte telecharge chez un tiers : cite dans SOURCES.md"
  if (f ~ /^K4_BRIEF_avant_.*\.md$/) return "copie de sauvegarde du brief"
  if (p ~ /(^|\/)__pycache__\//) return "cache Python"
  if (f ~ /\.(exe|pdb|pyc|pid|tmp)$/) return "binaire compile ou fichier temporaire"
  if (p ~ /^work\/PUB\/masque_/) return "regles et rapports de masquage de l identite"
  if (s + 0 > lim + 0) return "sortie brute de plus de 1 Mio"
  return ""
}
{
  r = raison($2, $1)
  if (r == "") print $2 > "work/PUB/a_publier.txt"
  else printf "%s\t%d\t%s\n", $2, $1, r > "NON_PUBLIE.tsv"
}' work/PUB/inventaire.tsv
echo "NON_PUBLIE.tsv" >> work/PUB/a_publier.txt

echo "inventaire : $(wc -l < work/PUB/inventaire.tsv) fichiers"
echo "a publier  : $(wc -l < work/PUB/a_publier.txt) fichiers"
echo "non publie : $(wc -l < NON_PUBLIE.tsv) fichiers"
awk -F'\t' '{c[$3]++; s[$3]+=$2} END{for (r in c) printf "  %6d fichiers %8.1f Mio  %s\n", c[r], s[r]/1048576, r}' NON_PUBLIE.tsv | sort -k3 -rn
awk -F'\t' 'NR==FNR{t[$2]=$1; next} ($0 in t){n++; s+=t[$0]} END{printf "taille a publier : %.1f Mio pour %d fichiers inventories\n", s/1048576, n}' work/PUB/inventaire.tsv work/PUB/a_publier.txt
