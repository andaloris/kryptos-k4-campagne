#!/bin/sh
# W15-R lancer_k4.sh : K4 + 20 melanges, 27 jeux, trois familles (route, rail, rot). Lancer depuis work/W15-R. Sorties k_<fam>_*.tsv ; jeux termines : k_<fam>_fait.txt.
./w15r.exe run textes_nul.txt k_route 0-26 perm=route.txt > k_route_log.txt 2> k_route_err.txt
./w15r.exe run textes_nul.txt k_rail 0-26 perm=rail.txt > k_rail_log.txt 2> k_rail_err.txt
./w15r.exe run textes_nul.txt k_rot 0-26 perm=rot.txt > k_rot_log.txt 2> k_rot_err.txt
