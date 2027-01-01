// fait_reprise.js : session principale, reprise de la vague 28 (26/12). Ecrit la consigne de REPRISE du sous-agent
// W28-A (work/W28-V/consigne_W28-A_reprise.txt) a partir de la consigne d'origine (consigne_W28-A.txt) : la racine
// de la campagne a change (dossier deplace sous iCloudDrive), et un bloc REPRISE dit comment repartir des fichiers
// laisses par le premier sous-agent, arrete le 19/12 a 14:46 avant sa fiche.
// Usage : node work/W28-V/fait_reprise.js      (depuis la racine de la campagne)
'use strict';
const fs = require('fs');
const ANC = 'C:\\Users\\utilisateur\\Desktop\\k4-campagne', NOUV = 'C:\\Users\\utilisateur\\iCloudDrive\\30 Pro\\k4-campagne';
const L = fs.readFileSync('work/W28-V/consigne_W28-A.txt', 'utf8').split('\n');
if (!L[0].includes(ANC) || L[1] !== '' || !L[2].startsWith("LIS D'ABORD")) throw new Error('structure de la consigne');
L[0] = L[0].replace(ANC, NOUV + ' (chemin avec une ESPACE : guillemets partout ; dossier synchronisé par iCloud : pas de milliers de petits fichiers inutiles, supprime tes fichiers temporaires)');
const reprise = [
  "REPRISE (26/12/2026) — À LIRE AVANT TOUT. Cette piste a été lancée le 19/12 à 13:59 par un premier sous-agent, arrêté à 14:46 à la demande de l'utilisateur (pause), AVANT sa fiche. Depuis, le dossier de la campagne a été DÉPLACÉ (nouvelle racine ci-dessus ; tout chemin « Desktop\\k4-campagne » que tu lirais dans un fichier est périmé). Tu reprends son travail dans work/W28-A/. Tu n'as aucune mémoire de ce qu'il a fait : tout est dans ses fichiers. La consigne d'origine, plus bas, reste entièrement valable (piste, règles 1 à 11) ; là où elle dit « déjà créé, vide », lis « déjà créé, avec le travail du premier sous-agent ».",
  "ORDRE DE REPRISE (obligatoire) :",
  "R1. Lis work/W28-V/pause.md (état à l'arrêt, écrit par la session principale), puis work/W28-A/plan.md EN ENTIER (définitions, critères, amendements), run_k4_28.sh, run_k4_28.log, l'en-tête de chaque programme, res/tableau_sans_texte.txt et les sorties de régression et de témoins déjà présentes dans res/.",
  "R2. AJOUTE en fin de plan.md un amendement daté « REPRISE » (commande date) : ce que tu as trouvé fait, ce que tu gardes, ce que tu refais. Ne réécris rien de ce qui précède.",
  "R3. Avant tout calcul sur K4 ou sur les mélanges : rejoue au nouvel emplacement la régression au jeu de base et TOUS les témoins avec les programmes présents. Si un témoin manque à un lot, plante-le (chiffreur à part) ; si un programme ne tourne plus, corrige-le ; dis-le dans l'amendement.",
  "R4. Lots calculés le 19/12 (Gromark gr_j0 à gr_j24 ; fenêtre rk_j* ; C3 ; p2a ; C5) : ne les prends PAS pour acquis. Vérifie qu'ils sont complets (tous les jeux, toutes les tranches, les 21 textes). Les lots courts (moins de 2 minutes au journal du lanceur : fenêtre, C3, p2a, C5) sont REFAITS en entier ; pour Gromark (14 minutes), refais le jeu 0 et deux jeux tirés au hasard et compare les fichiers de comptes à ceux du 19/12 : identiques, tu gardes le lot ; un écart, tu refais tout et tu le dis.",
  "R5. Lot C4 : interrompu au jeu 15 sur 24. Refais-le EN ENTIER (les fichiers de tranche de res/c4/ sont les tiens : écrase-les ou supprime-les).",
  "R6. Puis les lots non commencés de la partie 2 (acacm, pg, ac, rkf, gr2 dans le lanceur), la synthèse, le rejeu final des témoins, et la fiche results/W28-A.md. Dans la fiche et le rapport, dis ce qui date du 19/12 et ce qui a été refait le 26/12.",
  ''];
L.splice(2, 0, ...reprise);
const out = L.join('\n');
if (out.includes(ANC)) throw new Error('ancien chemin encore present');
fs.writeFileSync('work/W28-V/consigne_W28-A_reprise.txt', out);
console.log('consigne de reprise ecrite : ' + out.split(/\s+/).length + ' mots, ' + L.length + ' lignes');
