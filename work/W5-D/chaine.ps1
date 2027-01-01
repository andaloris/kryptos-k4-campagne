# W5-D : fin de l'etalonnage (6 temoins restants : 14x13 et 14x14) puis passe K4, tranche a (4 608 configurations).
# Demande de l'utilisateur le 16/12/2026 (« termine ca »). Portee declaree au journal avant le calcul.
# Reprise automatique : relancer ce script suffit (calib.txt et runK4\double_results_a.txt servent de points de reprise).
# Charge visee : carte graphique a 90 % (duty=0.9, valeur par defaut du programme).
# Le programme pilote du GPU est mis en priorite AboveNormal : en priorite basse il est etouffe quand le processeur est plein.
# Sorties : calib2_log.txt (etalonnage), runK4_a_log.txt (passe K4 ; une ligne « CANDIDAT » = alerte).
$w = "C:\Users\utilisateur\Desktop\k4-campagne\work\W5-D"
function Set-Prio { Get-Process gpudouble -ErrorAction SilentlyContinue | ForEach-Object { try { $_.PriorityClass = 'AboveNormal' } catch {} } }
function Run-Gpu([string]$arguments, [string]$nom) {
  $p = Start-Process -FilePath "$w\gpudouble.exe" -ArgumentList $arguments -WorkingDirectory $w -WindowStyle Hidden -PassThru -RedirectStandardOutput "$w\$nom`_log.txt" -RedirectStandardError "$w\$nom`_err.txt"
  Start-Sleep -Seconds 3; Set-Prio
  Wait-Process -Id $p.Id
}
Run-Gpu "plains=..\W4-G\clairs.txt calib 9 14 3 calib.txt 32768 24000 4" "calib2"
Run-Gpu "run a 9 14 runK4 32768 24000" "runK4_a"
