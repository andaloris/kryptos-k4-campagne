# W9-D : pilote des passes K4 (D1 base, D2 a/b/c base, puis delta). Reprise : une tranche dont res/<nom>.txt finit par #FIN est sautee.
# Lancer : powershell -File lancer.ps1   (en arriere-plan, depuis work/W9-D). Journal : res/pilote.log
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$log = 'res/pilote.log'
function Say($m) { for ($i=0;$i -lt 5;$i++) { try { [IO.File]::AppendAllText((Join-Path $PSScriptRoot $log), ('{0} {1}' -f (Get-Date -Format 'HH:mm:ss'), $m) + [Environment]::NewLine); return } catch { Start-Sleep -Milliseconds 200 } } }
$threads = 3
$script:degraded = $false
function WaitLoad {
  if ($script:degraded) { return }
  $waited = 0
  while ($true) {
    $l = (Get-CimInstance Win32_Processor | Measure-Object LoadPercentage -Average).Average
    if ($l -le 88) { return }
    if ($waited -ge 30) { Say ("charge $l % apres 30 min d'attente : passage a 2 fils"); $script:threads = 2; $script:degraded = $true; return }
    Say ("charge $l % > 88 : attente 5 min (cumul $waited min)"); Start-Sleep -Seconds 300; $waited += 5
  }
}
function Job($name, $exe, $args2) {
  $out = "res/$name.txt"
  if ((Test-Path $out) -and ((Get-Content $out -Tail 1) -eq '#FIN')) { Say "saute $name"; return }
  WaitLoad
  Say "debut $name ($threads fils)"
  $p = Start-Process -FilePath ".\$exe" -ArgumentList ($args2 -replace 'THREADS', $threads) -NoNewWindow -PassThru
  $p.PriorityClass = 'BelowNormal'; $p.WaitForExit()
  Say "fin $name (sortie verifiee par #FIN)"
  if (-not ((Test-Path $out) -and ((Get-Content $out -Tail 1) -eq "#FIN"))) { throw "echec $name" }
}
# D1 base : 8 tranches de 102 000 mots (indices 0..814314)
for ($i = 0; $i -lt 8; $i++) { $a = $i * 102000; $b = $a + 102000; Job "d1_base_$i" 'd1.exe' "data_cribs.txt textes_k4.txt base $a $b THREADS res/d1_base_$i.txt res/d1_base_prog.txt" }
# D2 a, b, c base
for ($i = 0; $i -lt 2; $i++) { $a = $i * 330000; $b = $a + 330000; Job "d2a_base_$i" 'd2.exe' "data_cribs.txt textes_k4.txt a base $a $b THREADS res/d2a_base_$i.txt res/d2a_base_prog.txt" }
for ($i = 0; $i -lt 6; $i++) { $a = $i * 110000; $b = $a + 110000; Job "d2b_base_$i" 'd2.exe' "data_cribs.txt textes_k4.txt b base $a $b THREADS res/d2b_base_$i.txt res/d2b_base_prog.txt" }
for ($i = 0; $i -lt 2; $i++) { $a = $i * 330000; $b = $a + 330000; Job "d2c_base_$i" 'd2.exe' "data_cribs.txt textes_k4.txt c base $a $b THREADS res/d2c_base_$i.txt res/d2c_base_prog.txt" }
# delta : K4 + 5 melanges
for ($i = 0; $i -lt 4; $i++) { $a = $i * 204000; $b = $a + 204000; Job "d1_delta_$i" 'd1.exe' "data_cribs.txt textes_k4_6.txt delta $a $b THREADS res/d1_delta_$i.txt res/d1_delta_prog.txt" }
for ($i = 0; $i -lt 2; $i++) { $a = $i * 330000; $b = $a + 330000; Job "d2c_delta_$i" 'd2.exe' "data_cribs.txt textes_k4_6.txt c delta $a $b THREADS res/d2c_delta_$i.txt res/d2c_delta_prog.txt" }
Say 'TOUT FINI'
