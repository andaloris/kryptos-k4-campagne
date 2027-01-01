@echo off
rem Campagne K4 - etape 1 : sonde du materiel (lecture seule, quelques secondes).
cd /d "%~dp0"
echo Sonde du PC en cours...
python probe.py > sonde_log.txt 2>&1
if errorlevel 1 (
  py -3 probe.py > sonde_log.txt 2>&1
)
type sonde_log.txt
echo.
echo Termine. Tu peux fermer cette fenetre.
pause
