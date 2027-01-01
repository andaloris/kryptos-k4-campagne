# gouverneur.ps1 : tient la charge totale du processeur pres d'une cible (90 % par defaut, valeur du Gestionnaire des
# taches) en limitant le nombre de coeurs logiques que les calculs de la campagne ont le droit d'utiliser (affinite).
# Il ne tue rien et ne suspend rien. Il remet aussi en priorite basse un calcul lance en priorite normale.
# Calculs vises : tout programme dont l'executable est dans le dossier du projet, et les node.exe lances par les pistes
# (pas ceux des serveurs d'outils : npx, npm-cache, node_modules).
# Usage : powershell -NoProfile -ExecutionPolicy Bypass -File gouverneur.ps1 [-Cible 90] [-Periode 15] [-Depart 8]
# Journal : gouverneur.log (une ligne a chaque changement, et une toutes les 5 minutes environ).
# Arret : Stop-Process -Id (Get-Content gouverneur.pid)
param([int]$Cible = 90, [int]$Periode = 15, [int]$Min = 4, [int]$Max = 11, [int]$Depart = 8)
$racine = Split-Path -Parent $MyInvocation.MyCommand.Path
$log = Join-Path $racine 'gouverneur.log'
Set-Content -Path (Join-Path $racine 'gouverneur.pid') -Value $PID -Encoding ascii
$n = $Depart
$tour = 0
function Charge {
  # moyenne de 3 lectures de l'utilite du processeur (le chiffre du Gestionnaire des taches)
  $s = 0; $k = 0
  for ($i = 0; $i -lt 3; $i++) {
    $v = (Get-CimInstance Win32_PerfFormattedData_Counters_ProcessorInformation -Filter "Name='_Total'").PercentProcessorUtility
    if ($v -ne $null) { $s += [math]::Min(100, [int]$v); $k++ }
    Start-Sleep -Seconds 2
  }
  if ($k -eq 0) { return -1 }
  return [int]($s / $k)
}
function Cibles {
  $ids = @()
  foreach ($p in (Get-CimInstance Win32_Process)) {
    if ($p.ProcessId -eq $PID) { continue }
    $exe = $p.ExecutablePath
    if ($exe -and $exe.StartsWith($racine, [System.StringComparison]::OrdinalIgnoreCase)) { $ids += $p.ProcessId; continue }
    if ($p.Name -eq 'node.exe' -and $p.CommandLine -and $p.CommandLine -notmatch 'npx|npm-cache|node_modules') { $ids += $p.ProcessId }
  }
  return $ids
}
while ($true) {
  $c = Charge
  $ids = Cibles
  $avant = $n
  if ($c -ge 0) {
    if ($c -ge 98 -and $n -gt ($Min + 1)) { $n -= 2 }
    elseif ($c -gt ($Cible + 2) -and $n -gt $Min) { $n-- }
    elseif ($c -lt ($Cible - 6) -and $n -lt $Max) { $n++ }
  }
  $masque = [IntPtr]([int64]((1 -shl $n) - 1))
  $poses = 0
  foreach ($id in $ids) {
    try {
      $pr = Get-Process -Id $id -ErrorAction Stop
      if ($pr.ProcessorAffinity -ne $masque) { $pr.ProcessorAffinity = $masque }
      if ($pr.PriorityClass -eq 'Normal') { $pr.PriorityClass = 'BelowNormal' }
      $poses++
    } catch {}
  }
  if ($n -ne $avant -or ($tour % 15) -eq 0) {
    Add-Content -Path $log -Encoding ascii -Value ("{0} charge={1} coeurs_autorises={2} programmes={3}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $c, $n, $poses)
  }
  $tour++
  Start-Sleep -Seconds $Periode
}
