# W9-D reprise : pilote des passes R1-R3 (d2r.exe). Reprise : une tranche dont la sortie finit par #FIN est sautee. Journal : res/pilote_r.log
# Lancer : powershell -NoProfile -File lancer_r.ps1  (depuis work/W9-D/reprise)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$log = Join-Path $PSScriptRoot 'res/pilote_r.log'
function Say($m) { for ($i=0;$i -lt 5;$i++) { try { [IO.File]::AppendAllText($log, ('{0} {1}' -f (Get-Date -Format 'HH:mm:ss'), $m) + [Environment]::NewLine); return } catch { Start-Sleep -Milliseconds 200 } } }
$threads = 3; $degraded = $false
function WaitLoad {
  if ($script:degraded) { return }
  $waited = 0
  while ($true) {
    $l = (Get-CimInstance Win32_Processor | Measure-Object LoadPercentage -Average).Average
    if ($l -le 88) { return }
    if ($waited -ge 30) { Say "charge $l % apres 30 min : 2 fils"; $script:threads = 2; $script:degraded = $true; return }
    Say "charge $l % > 88 : attente 5 min (cumul $waited min)"; Start-Sleep -Seconds 300; $waited += 5
  }
}
$L1 = '..\..\W9-L\alphabets.txt'; $L2 = '..\..\W9-Q\alph_grand.txt'
function Job($name, $fam, $a, $b, $alph, $prog) {
  $out = "res/$name.txt"
  if ((Test-Path $out) -and ((Get-Content $out -Tail 1) -eq '#FIN')) { Say "saute $name"; return }
  WaitLoad; Say "debut $name ($threads fils)"
  $p = Start-Process -FilePath '.\d2r.exe' -ArgumentList "..\data_cribs.txt ..\textes_k4.txt $fam base $a $b $threads $out res/$prog $alph" -NoNewWindow -PassThru
  $p.PriorityClass = 'BelowNormal'; $p.WaitForExit()
  Say "fin $name"
  if (-not ((Test-Path $out) -and ((Get-Content $out -Tail 1) -eq '#FIN'))) { throw "echec $name" }
}
for ($i=0;$i -lt 2;$i++) { $a=$i*330000; Job "r1c_$i" 'c' $a ($a+330000) $L1 'r1c_prog.txt' }
for ($i=0;$i -lt 2;$i++) { $a=$i*310000; Job "r2a_$i" 'a' $a ($a+310000) $L2 'r2a_prog.txt' }
for ($i=0;$i -lt 2;$i++) { $a=$i*310000; Job "r2c_$i" 'c' $a ($a+310000) $L2 'r2c_prog.txt' }
for ($i=0;$i -lt 2;$i++) { $a=$i*330000; Job "r3d1_$i" 'd' $a ($a+330000) $L1 'r3d1_prog.txt' }
for ($i=0;$i -lt 2;$i++) { $a=$i*310000; Job "r3d2_$i" 'd' $a ($a+310000) $L2 'r3d2_prog.txt' }
for ($i=0;$i -lt 6;$i++) { $a=$i*105000; Job "r2b_$i" 'b' $a ($a+105000) $L2 'r2b_prog.txt' }
Say 'TOUT FINI'
