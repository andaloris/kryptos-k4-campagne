# W5-D : veille de la passe K4 (lecture seule). Sort des qu'une ligne CANDIDAT apparait dans runK4_a_log.txt,
# ou quand la chaine (chaine.ps1) est finie. Ne lance et n'arrete aucun calcul.
$w = "C:\Users\utilisateur\Desktop\k4-campagne\work\W5-D"
$id = [int](Get-Content "$w\chaine.pid")
while ($true) {
  $c = Select-String -Path "$w\runK4_a_log.txt" -Pattern 'CANDIDAT' -ErrorAction SilentlyContinue
  if ($c) { "CANDIDAT"; $c | Select-Object -First 5 | ForEach-Object { $_.Line }; break }
  if (-not (Get-Process -Id $id -ErrorAction SilentlyContinue)) {
    "CHAINE FINIE"
    Get-Content "$w\calib2_log.txt" -Tail 3 -ErrorAction SilentlyContinue
    Get-Content "$w\runK4_a_log.txt" -Tail 5 -ErrorAction SilentlyContinue
    break
  }
  Start-Sleep -Seconds 60
}
