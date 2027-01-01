#!/bin/bash
# chronometre les modeles de W3-M sur K4 (lecture seule de work/W3-M)
cd /mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W3-M
for m in M1 M2 M3 M4 M5 M6; do
  s=$(date +%s.%N)
  python3 -B -c "
import mask
r=mask.run('$m', mask.CT)
print('$m', len(r))
"
  e=$(date +%s.%N)
  echo "$m $(echo "$e - $s" | bc) s"
done
