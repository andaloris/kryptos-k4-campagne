# W4-G : passe K4 sur carte graphique, enchainee des la fin de l'etalonnage pour que la carte ne reste pas inactive.
# Portee declaree au journal avant le calcul : mode T largeurs 18 a 30 ; mode inverse largeurs 18 et 26 a 30 ;
# 256 configurations par largeur et par mode ; 32 768 chaines x 24 000 pas. Reprise possible (gpu_results.txt).
# Le programme pilote du GPU est mis en priorite AboveNormal : en priorite basse il est etouffe quand le processeur est plein.
$w = "C:\Users\utilisateur\Desktop\k4-campagne\work\W4-G"
function Set-Prio { Get-Process gpuanneal2 -ErrorAction SilentlyContinue | ForEach-Object { try { $_.PriorityClass = 'AboveNormal' } catch {} } }
function Run-Gpu([string]$arguments, [string]$nom) {
  $p = Start-Process -FilePath "$w\gpuanneal2.exe" -ArgumentList $arguments -WorkingDirectory $w -WindowStyle Hidden -PassThru -RedirectStandardOutput "$w\$nom`_log.txt" -RedirectStandardError "$w\$nom`_err.txt"
  Start-Sleep -Seconds 3; Set-Prio
  Wait-Process -Id $p.Id
}
$id = [int](Get-Content "$w\etalon.pid")
while (Get-Process -Id $id -ErrorAction SilentlyContinue) { Set-Prio; Start-Sleep -Seconds 15 }
Run-Gpu "invs=1 run 18 30 runK4 32768 24000" "runK4_T"
Run-Gpu "invs=2 run 18 18 runK4 32768 24000" "runK4_I18"
Run-Gpu "invs=2 run 26 30 runK4 32768 24000" "runK4_I26"
