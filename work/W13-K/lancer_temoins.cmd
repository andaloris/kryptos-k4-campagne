@echo off
rem W13-K lancer_temoins.cmd : rejoue les 14 temoins du lot A avec le programme FINAL w13k.exe (jeux 0, 4, 25-26), sorties tf0_*, tf4_*, tf5_*.
rem Lancer depuis work\W13-K : lancer_temoins.cmd ; puis node verif.js tf0 verif_tf0.txt (idem tf4, tf5).
.\w13k.exe run temoins.txt tf0 0 tout > tf0_log.txt 2> tf0_err.txt
.\w13k.exe run temoins.txt tf4 4 tout > tf4_log.txt 2> tf4_err.txt
.\w13k.exe run temoins.txt tf5 25-26 tout > tf5_log.txt 2> tf5_err.txt
