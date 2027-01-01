@echo off
rem W7-Q : lance H2 puis H3 sur un fichier de chiffres. Lit chiffres %1.txt ; ecrit h2_hits_%1.txt h3_hits_%1.txt (+ h2_prog_%1.txt h3_prog_%1.txt).
rem Lancer : lancer.bat k4   (ou mel_a, mel_b)    depuis work\W7-Q
cd /d %~dp0
del h2_prog_%1.txt h3_prog_%1.txt fini_%1.txt 2>nul
.\h2.exe %1.txt h2_hits_%1.txt h2_prog_%1.txt 4e6 6 > h2_%1_stdout.txt
.\h3.exe ..\W3-P7\alphabets.txt %1.txt h3_hits_%1.txt h3_prog_%1.txt 6 > h3_%1_stdout.txt
echo fini > fini_%1.txt
