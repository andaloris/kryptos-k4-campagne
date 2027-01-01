# W5-D : veille de la passe K4, deuxieme version (lecture seule). Ne lance et n'arrete aucun calcul.
# Sort des qu'il y a PLUS de lignes CANDIDAT dans runK4_a_log.txt que le nombre deja verifie (candidats_vus.txt),
# ou quand la chaine (PID dans chaine.pid) est finie. Les lignes deja verifiees sont dans verif_candidat.txt.
# Apres chaque verification : mettre le nouveau nombre dans candidats_vus.txt puis relancer cette veille.
$w = "C:\Users\utilisateur\Desktop\k4-campagne\work\W5-D"
$id = [int](Get-Content "$w\chaine.pid")
$vus = 0
if (Test-Path "$w\candidats_vus.txt") { $vus = [int](Get-Content "$w\candidats_vus.txt" | Select-Object -First 1) }
while ($true) {
  $c = @(Select-String -Path "$w\runK4_a_log.txt" -Pattern '^CANDIDAT ' -ErrorAction SilentlyContinue)
  if ($c.Count -gt $vus) {
    "NOUVEAU CANDIDAT ($($c.Count) lignes, $vus deja verifiees)"
    $c | Select-Object -Skip $vus | ForEach-Object { $_.Line }
    break
  }
  if (-not (Get-Process -Id $id -ErrorAction SilentlyContinue)) {
    "CHAINE FINIE"
    Get-Content "$w\runK4_a_log.txt" -Tail 5 -ErrorAction SilentlyContinue
    break
  }
  Start-Sleep -Seconds 60
}
