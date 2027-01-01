# W5-D : reprise de la passe K4, tranche a (4 608 configurations), apres la mise en attente du 16/12/2026 a 23:54.
# Demande de l'utilisateur le 17/12/2026 (« Reprends W5-D »). Portee inchangee : celle declaree au journal le 16/12 a 21:42
# (double transposition par colonnes a ordres libres, largeurs 9 a 14, x cle periodique p <= 16, sens direct).
# La tranche b n'est PAS lancee par ce script.
# L'etalonnage est fini (108 temoins dans calib.txt) : il n'est pas relance.
# Reprise automatique : le programme saute les configurations deja ecrites dans runK4\double_results_a.txt.
# Relancer ce script suffit pour reprendre apres un arret.
# Avant de lancer, l'ancien journal de la passe est garde sous un nom date (Start-Process ecrase le fichier de sortie).
# Charge visee : carte graphique a 90 % (duty=0.9, valeur par defaut du programme).
# Le programme pilote du GPU est mis en priorite AboveNormal : en priorite basse il est etouffe quand le processeur est plein.
# Sorties : runK4_a_log.txt (une ligne « CANDIDAT » = alerte), runK4_a_err.txt, runK4\double_results_a.txt.
# Usage : powershell -NoProfile -ExecutionPolicy Bypass -File reprise.ps1
$w = "C:\Users\utilisateur\Desktop\k4-campagne\work\W5-D"
$stamp = Get-Date -Format "MMdd_HHmm"
if (Test-Path "$w\runK4_a_log.txt") { Copy-Item "$w\runK4_a_log.txt" "$w\runK4_a_log_avant_$stamp.txt" }
function Set-Prio { Get-Process gpudouble -ErrorAction SilentlyContinue | ForEach-Object { try { $_.PriorityClass = 'AboveNormal' } catch {} } }
$p = Start-Process -FilePath "$w\gpudouble.exe" -ArgumentList "run a 9 14 runK4 32768 24000" -WorkingDirectory $w -WindowStyle Hidden -PassThru -RedirectStandardOutput "$w\runK4_a_log.txt" -RedirectStandardError "$w\runK4_a_err.txt"
Start-Sleep -Seconds 3; Set-Prio
Wait-Process -Id $p.Id
