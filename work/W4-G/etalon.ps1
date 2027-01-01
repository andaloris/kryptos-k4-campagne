# W4-G : etalonnage du recuit GPU par temoins plantes (aucun essai sur K4 ici).
# Passe A : note d'origine (unk=-4.8), largeurs 17 a 30, 2 modes, 5 temoins. Passe B : unk=-8 sur un sous-ensemble.
$w = "C:\Users\utilisateur\Desktop\k4-campagne\work\W4-G"
Start-Process -FilePath "$w\gpuanneal2.exe" -ArgumentList "plains=clairs.txt calib 17 30 5 calib_a.txt 32768 24000 4" -WorkingDirectory $w -WindowStyle Hidden -Wait -RedirectStandardOutput "$w\calib_a_log.txt" -RedirectStandardError "$w\calib_a_err.txt"
Start-Process -FilePath "$w\gpuanneal2.exe" -ArgumentList "unk=-8 wstep=4 plains=clairs.txt calib 20 28 5 calib_b.txt 32768 24000 4" -WorkingDirectory $w -WindowStyle Hidden -Wait -RedirectStandardOutput "$w\calib_b_log.txt" -RedirectStandardError "$w\calib_b_err.txt"
