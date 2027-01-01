#!/bin/bash
# W21-C run_lots.sh : enchaine, un a un (3 fils, jamais deux processus en meme temps), le rejeu des temoins avec le programme final puis les passages K4 + melanges
# des lots Gromark (T2c) et T3b (T3k). Usage : bash run_lots.sh      Sorties : run_lots_log.txt, rej_*, k4_T2c_*, k4_T3k_*  (reprise : relancer, saute ce qui a deja un _fait.txt)
cd "$(dirname "$0")"
L=run_lots_log.txt
step() { name="$1"; shift; if [ -f "$name"_fait.txt ]; then echo "$(date +%H:%M:%S) saute $name" >> $L; return; fi; echo "$(date +%H:%M:%S) debut $name : $*" >> $L; "$@" > "$name"_stdout.txt 2>&1; echo "$(date +%H:%M:%S) fin $name" >> $L; }
step rej_T2a ./w21c.exe prog texts=temoins_T2a.txt out=rej_T2a
step rej_T2b ./w21c.exe ac texts=temoins_T2b.txt out=rej_T2b
step rej_T3a ./w21c.exe t3a texts=temoins_T3a.txt out=rej_T3a
step rej_T3ac ./w21c.exe t3ac texts=temoins_T3ac.txt out=rej_T3ac
step rej_T1 ./w21c.exe t1 set=diff texts=temoins_T1.txt out=rej_T1 ids=TC01,TC02,TC03,TC04
step rej_T1b ./w21c.exe t1 set=diff texts=temoins_T1.txt out=rej_T1b ids=TC05 eff=0 pair=4,26 "vname=SSK flux@2 W ea- eb-" recmin=0 wlo=777 whi=778
step rej_T2c_1 ./w21c.exe gr texts=temoins_T2c.txt out=rej_T2c_1 ids=TG01
step rej_T2c_2 ./w21c.exe gr texts=temoins_T2c.txt out=rej_T2c_2 ids=TG02 wlo=0 whi=3000
step rej_T2c_3 ./w21c.exe gr texts=temoins_T2c.txt out=rej_T2c_3 ids=TG03 wlo=0 whi=3000
step k4_T2c_K4 ./w21c.exe gr out=k4_T2c_K4 ids=K4
step rej_T3k ./w21c.exe t3k texts=temoins_T3k.txt out=rej_T3k
step k4_T3k_b1 ./w21c.exe t3k out=k4_T3k_b1 ids=K4,M01,M02,M03,M04
step k4_T3k_b2 ./w21c.exe t3k out=k4_T3k_b2 ids=M05,M06,M07,M08,M09
step k4_T3k_b3 ./w21c.exe t3k out=k4_T3k_b3 ids=M10,M11,M12,M13,M14
step k4_T3k_b4 ./w21c.exe t3k out=k4_T3k_b4 ids=M15,M16,M17,M18,M19
step k4_T3k_b5 ./w21c.exe t3k out=k4_T3k_b5 ids=M20
echo "$(date +%H:%M:%S) TOUT FINI" >> $L
