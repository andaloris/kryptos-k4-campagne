#!/bin/bash
# run_k4_24.sh -- W24-C : passes K4 + 20 melanges aux deltas +1 et -1 : lots sans AC puis lots avec AC. Sorties : res_dp1/, res_dm1/ ; journal run24_*.log
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W24-C" || exit 1
./run24.sh 1 res_dp1 noac
./run24.sh -1 res_dm1 noac
./run24.sh 1 res_dp1 ac1
./run24.sh -1 res_dm1 ac1
./run24.sh 1 res_dp1 ac2
./run24.sh -1 res_dm1 ac2
echo FINI > run_k4_24.fini
