# Tableau de bord de la campagne K4 sur pc-utilisateur (lecture seule).
# Usage : powershell -ExecutionPolicy Bypass -File charges.ps1 [-Boucle 10]
# Ordre d'affichage : l'historique d'abord (du plus ancien au plus recent), puis les charges en cours et l'avancement
# TOUT EN BAS, pour qu'ils restent visibles quand l'onglet est moins haut que la sortie.
# Fichiers lus (tenus a jour par la session principale et les sous-agents) :
#   pistes.txt      une ligne "ID;libelle" par piste OUVERTE ;
#   historique.txt  une ligne "AAAA-MM-JJ HH:MM;ID;VERDICT;texte" par piste TERMINEE ;
#   work\<piste>\avancement.txt  une ligne "fait total libelle" ou "@fichier total libelle" (nombre de lignes du fichier).
# Un programme est rattache a sa piste par : sa ligne de commande (work\<piste>), sinon le nom de son script
# (cherche dans work\*\), sinon la ligne de commande de ses parents.
param([int]$Boucle = 0)
$racine = Split-Path -Parent $MyInvocation.MyCommand.Path
$noms = @{}
function Couper([string]$s, [int]$n) {
  if ($null -eq $s) { return '' }
  $s = $s.Trim()
  if ($s.Length -gt $n) { return $s.Substring(0, $n - 3) + '...' }
  return $s
}
function Ligne([string]$nom, [double]$pct, [string]$detail) {
  if ($pct -lt 0) { $pct = 0 }
  if ($pct -gt 100) { $pct = 100 }
  $n = [int][math]::Floor($pct / 5)
  $barre = '[' + ('#' * $n) + ('-' * (20 - $n)) + ']'
  return ('{0,-6} {1} {2,3} %  {3}' -f $nom, $barre, [int][math]::Floor($pct), $detail)
}
$script:hist = @{}
function Duree([double]$sec) {
  if ($sec -lt 90) { return 'reste ~1 min' }
  if ($sec -lt 5400) { return ('reste ~{0} min' -f [int]($sec / 60)) }
  return ('reste ~{0} h {1:00}' -f [int][math]::Floor($sec / 3600), [int][math]::Floor(($sec % 3600) / 60))
}
# Temps restant approximatif : rythme mesure sur les 6 dernieres minutes d affichage, sinon depuis le debut du compteur.
function Reste([string]$cle, [double]$fait, [double]$tot, $debut) {
  $now = Get-Date
  if (-not $script:hist.ContainsKey($cle)) { $script:hist[$cle] = New-Object System.Collections.ArrayList }
  $h = $script:hist[$cle]
  [void]$h.Add(@($now, $fait))
  while ($h.Count -gt 1 -and ($now - $h[0][0]).TotalMinutes -gt 6) { $h.RemoveAt(0) }
  if ($fait -ge $tot) { return 'fini' }
  $rythme = 0.0
  $t0 = $h[0][0]; $f0 = $h[0][1]
  if (($now - $t0).TotalSeconds -ge 60 -and $fait -gt $f0) { $rythme = ($fait - $f0) / ($now - $t0).TotalSeconds }
  elseif ($null -ne $debut -and $fait -gt 0) { $sd = ($now - $debut).TotalSeconds; if ($sd -gt 0) { $rythme = $fait / $sd } }
  if ($rythme -le 0) { return 'reste ?' }
  return (Duree (($tot - $fait) / $rythme))
}
# Piste d'un programme : sa commande, le nom de son script, puis ses parents (6 niveaux au plus).
$script:outils = @('node.exe', 'powershell.exe', 'pwsh.exe', 'bash.exe', 'sh.exe', 'cmd.exe', 'python.exe', 'python3.exe', 'wsl.exe', 'conhost.exe', 'csc.exe')
function Get-Piste([int]$id, $cmd, $par, $index) {
  $cur = $id
  for ($n = 0; $n -lt 6; $n++) {
    if (-not $cmd.ContainsKey($cur)) { break }
    $c = $cmd[$cur]
    $m = [regex]::Matches($c, 'work[\\/](W\d+-[A-Za-z0-9]+)')
    if ($m.Count -gt 0) { return $m[$m.Count - 1].Groups[1].Value }
    if ($n -eq 0) {
      foreach ($t in [regex]::Matches($c, '([A-Za-z0-9_\-]+\.(js|py|exe|ps1|sh|cmd))')) {
        $k = $t.Groups[1].Value.ToLower()
        if ($script:outils -contains $k) { continue }
        if ($index.ContainsKey($k)) { return $index[$k].Piste }
      }
    }
    if (-not $par.ContainsKey($cur) -or $par[$cur] -eq 0 -or $par[$cur] -eq $cur) { break }
    $cur = $par[$cur]
  }
  return 'autre'
}
function Show-Charges {
  # pistes ouvertes
  $decl = New-Object System.Collections.ArrayList
  $fp = Join-Path $racine 'pistes.txt'
  if (Test-Path $fp) { foreach ($l in @(Get-Content $fp)) { $q = $l.Split(';', 2); if ($q.Length -ge 2 -and $q[0].Trim()) { [void]$decl.Add($q[0].Trim()); $noms[$q[0].Trim()] = $q[1].Trim() } } }
  # index des scripts et programmes de chaque piste
  $index = @{}
  $dossiers = @(Get-ChildItem (Join-Path $racine 'work') -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -match '^W\d+-' })
  foreach ($dossier in $dossiers) {
    foreach ($fi in @(Get-ChildItem $dossier.FullName -File -ErrorAction SilentlyContinue)) {
      if (@('.js', '.py', '.exe', '.ps1', '.sh', '.cmd') -notcontains $fi.Extension.ToLower()) { continue }
      $k = $fi.Name.ToLower()
      if (-not $index.ContainsKey($k) -or $fi.LastWriteTime -gt $index[$k].Quand) { $index[$k] = [pscustomobject]@{ Piste = $dossier.Name; Quand = $fi.LastWriteTime } }
    }
  }
  # mesure du processeur par programme sur 3 secondes
  $avant = @{}
  Get-Process | ForEach-Object { if ($null -ne $_.CPU) { $avant[$_.Id] = $_.CPU } }
  $chrono = [System.Diagnostics.Stopwatch]::StartNew()
  Start-Sleep -Seconds 3
  $objets = Get-Process
  $apres = @{}
  foreach ($o in $objets) { if ($null -ne $o.CPU) { $apres[$o.Id] = $o.CPU } }
  $duree = $chrono.Elapsed.TotalSeconds
  $cmd = @{}; $par = @{}
  Get-CimInstance Win32_Process | ForEach-Object { $cmd[[int]$_.ProcessId] = ('' + $_.ExecutablePath + ' ' + $_.CommandLine); $par[[int]$_.ProcessId] = [int]$_.ParentProcessId }
  $gpu = @{}
  try {
    (Get-Counter '\GPU Engine(*)\Utilization Percentage' -ErrorAction Stop).CounterSamples | ForEach-Object {
      if ($_.InstanceName -match 'pid_(\d+)') {
        $id = [int]$Matches[1]
        if (-not $gpu.ContainsKey($id)) { $gpu[$id] = 0 }
        $gpu[$id] += $_.CookedValue
      }
    }
  } catch {}
  $groupes = @{}
  $actives = @{}
  foreach ($p in $objets) {
    if (-not $apres.ContainsKey($p.Id) -or -not $avant.ContainsKey($p.Id) -or $p.Id -eq $PID) { continue }
    $coeurs = ($apres[$p.Id] - $avant[$p.Id]) / $duree
    $g = 0
    if ($gpu.ContainsKey($p.Id)) { $g = $gpu[$p.Id] }
    if ($coeurs -lt 0.3 -and $g -lt 10) { continue }
    $piste = Get-Piste $p.Id $cmd $par $index
    if ($piste -eq 'autre') { continue }
    $cle = $piste + '|' + $p.Name
    if (-not $groupes.ContainsKey($cle)) { $groupes[$cle] = [pscustomobject]@{ Piste = $piste; Programme = $p.Name; N = 0; Coeurs = 0.0; GPU = 0.0 } }
    $groupes[$cle].N += 1
    $groupes[$cle].Coeurs += $coeurs
    $groupes[$cle].GPU += $g
    $debut = Get-Date
    try { $debut = $p.StartTime } catch {}
    if (-not $actives.ContainsKey($piste) -or $debut -lt $actives[$piste]) { $actives[$piste] = $debut }
  }
  # programmes qui tournent sous WSL (invisibles cote Windows) : seulement si WSL est deja demarre
  if (Get-Process -Name 'vmmem*' -ErrorAction SilentlyContinue) {
    $sh = '/mnt/' + $racine.Substring(0, 1).ToLower() + ($racine.Substring(2) -replace '\\', '/') + '/charges_wsl.sh'
    $wl = @()
    try { $wl = @(wsl -e sh $sh) } catch {}
    foreach ($l in $wl) {
      $q = ('' + $l).Split('|', 5)
      if ($q.Length -lt 5) { continue }
      $pc = 0.0
      [void][double]::TryParse($q[0].Trim(), [Globalization.NumberStyles]::Float, [Globalization.CultureInfo]::InvariantCulture, [ref]$pc)
      if ($pc -lt 30) { continue }
      $piste = 'autre'
      $m = [regex]::Match($q[2] + ' ' + $q[4], 'work/(W\d+-[A-Za-z0-9]+)')
      if ($m.Success) { $piste = $m.Groups[1].Value }
      else {
        foreach ($t in [regex]::Matches($q[4], '([A-Za-z0-9_\-]+\.(js|py|sh))')) {
          $k = $t.Groups[1].Value.ToLower()
          if ($index.ContainsKey($k)) { $piste = $index[$k].Piste; break }
        }
      }
      if ($piste -eq 'autre') { continue }
      $nomp = $q[3].Trim() + ' (WSL)'
      $cle = $piste + '|' + $nomp
      if (-not $groupes.ContainsKey($cle)) { $groupes[$cle] = [pscustomobject]@{ Piste = $piste; Programme = $nomp; N = 0; Coeurs = 0.0; GPU = 0.0 } }
      $groupes[$cle].N += 1
      $groupes[$cle].Coeurs += $pc / 100
      $sec = 0.0
      [void][double]::TryParse($q[1].Trim(), [ref]$sec)
      $debut = (Get-Date).AddSeconds(-$sec)
      if (-not $actives.ContainsKey($piste) -or $debut -lt $actives[$piste]) { $actives[$piste] = $debut }
    }
  }
  $cpu = (Get-CimInstance Win32_Processor | Measure-Object LoadPercentage -Average).Average
  $ram =[math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1MB, 1)

  # ---------- 1. historique (en haut : on remonte pour le lire) ----------
  ''
  $fh = Join-Path $racine 'historique.txt'
  $hl = @()
  if (Test-Path $fh) { $hl = @(Get-Content $fh | Where-Object { $_ -match ';' }) }
  'TERMINE (' + $hl.Count + ' lignes, de la plus ancienne a la plus recente ; fichier historique.txt)'
  foreach ($l in $hl) {
    $q = $l.Split(';', 4)
    if ($q.Length -lt 4) { continue }
    $quand = $q[0]
    if ($quand.Length -ge 16) { $quand = $quand.Substring(8, 2) + '/' + $quand.Substring(5, 2) + ' ' + $quand.Substring(11, 5) }
    '{0,-11} {1,-6} {2,-13} {3}' -f $quand, $q[1], $q[2], (Couper $q[3] 62)
  }

  # ---------- 2. charges en cours ----------
  ''
  '=== Charges K4, ' + (Get-Date -Format 'HH:mm:ss') + ' ==='
  $tc = 0.0; $tg = 0.0
  foreach ($x in $groupes.Values) { $tc += $x.Coeurs; $tg += $x.GPU }
  $nlog = [Environment]::ProcessorCount
  $autres = [math]::Max(0, $cpu * $nlog / 100 - $tc)
  'Processeur ' + [int]$cpu + ' % : campagne ' + ('{0:N1}' -f $tc) + ' coeurs, autres programmes ' + ('{0:N1}' -f $autres) + ' (sur ' + $nlog + ')   Carte graphique ' + [int]$tg + ' %   Memoire libre ' + $ram + ' Go'
  ''
  '{0,-6} {1,-26} {2,-18} {3,10} {4,6}' -f 'PISTE', 'QUOI', 'PROGRAMME', 'COEURS CPU', 'GPU %'
  if ($groupes.Count -eq 0) { '(aucun programme de la campagne ne calcule en ce moment)' }
  foreach ($x in ($groupes.Values | Sort-Object Coeurs -Descending)) {
    $nom = $x.Programme
    if ($x.N -gt 1) { $nom = $nom + ' x' + $x.N }
    $quoi = ''
    if ($noms.ContainsKey($x.Piste)) { $quoi = $noms[$x.Piste] }
    '{0,-6} {1,-26} {2,-18} {3,10:N1} {4,6:N0}' -f $x.Piste, (Couper $quoi 26), (Couper $nom 18), $x.Coeurs, $x.GPU
  }

  # ---------- 3. avancement : au moins une ligne par piste ouverte ou active ----------
  ''
  'AVANCEMENT (une ligne au moins par piste ouverte : ' + (($decl | ForEach-Object { $_ }) -join ', ') + ')'
  $ouvertes = @{}
  foreach ($p0 in $decl) { $ouvertes[$p0] = 1 }
  $faites = @{}
  foreach ($dossier in $dossiers) {
    $piste = $dossier.Name
    if (-not ($ouvertes.ContainsKey($piste) -or $actives.ContainsKey($piste))) { continue }
    # tous les fichiers avancement*.txt de la piste (un par calcul si besoin)
    $lignesAv = New-Object System.Collections.ArrayList
    foreach ($fa in @(Get-ChildItem $dossier.FullName -File -Filter 'avancement*.txt' -ErrorAction SilentlyContinue | Sort-Object Name)) {
      foreach ($l0 in @(Get-Content $fa.FullName)) { [void]$lignesAv.Add(@($l0, $fa.LastWriteTime, $fa.Name)) }
    }
    # compteur automatique = lu dans un fichier de sortie (@...) ou ecrit par le programme (avancement_xxx.txt)
    $auto = $false
    foreach ($paire in $lignesAv) { if ($paire[0].TrimStart().StartsWith('@') -or $paire[2] -ne 'avancement.txt') { $auto = $true } }
    $nfinis = 0; $nattente = 0   # calculs finis ou pas commences : une seule ligne par piste, pour garder l'ecran court
    foreach ($paire in $lignesAv) {
      $l = $paire[0]
      $mm = [regex]::Match($l, '^\s*(\S+)\s+(\d+)\s+(.*)$')
      if (-not $mm.Success) { continue }
      $src = $mm.Groups[1].Value; $tot = [int]$mm.Groups[2].Value; $lib = Couper $mm.Groups[3].Value 34
      $fait = 0; $debut = $null; $attente = $false; $maj = $paire[1]
      if ($src.StartsWith('@')) {
        # @fichier = nombre de lignes ; @fic*.txt = somme sur plusieurs fichiers ; @fichier~motif = lignes qui contiennent le motif
        $spec = $src.Substring(1); $motif = $null
        $ix = $spec.IndexOf('~')
        if ($ix -gt 0) { $motif = $spec.Substring($ix + 1); $spec = $spec.Substring(0, $ix) }
        $cibles = @(Get-ChildItem -Path (Join-Path $dossier.FullName $spec) -File -ErrorAction SilentlyContinue)
        if ($cibles.Count -eq 0) { $attente = $true }
        else {
          $maj = $cibles[0].LastWriteTime; $debut = $cibles[0].CreationTime
          foreach ($it in $cibles) {
            $cont = @(Get-Content $it.FullName -ErrorAction SilentlyContinue)
            if ($motif) { $fait += @($cont | Where-Object { $_ -match $motif }).Count }
            else { $fait += @($cont | Where-Object { $_.Trim() }).Count }
            if ($it.LastWriteTime -gt $maj) { $maj = $it.LastWriteTime }
            if ($it.CreationTime -lt $debut) { $debut = $it.CreationTime }
          }
        }
      } elseif ($src -match '^\d+$') { $fait = [int]$src } else { continue }
      if ($tot -lt 1) { $tot = 1 }
      $faites[$piste] = 1
      # etapes notees a la main par le sous-agent : en texte, sans pourcentage, si un vrai compteur existe a cote
      if ($auto -and $paire[2] -eq 'avancement.txt' -and -not $src.StartsWith('@')) {
        '{0,-6} etape {1} sur {2} (notee a la main) : {3}' -f $piste, $fait, $tot, (Couper $mm.Groups[3].Value 56)
        continue
      }
      if ($attente) { $nattente++; continue }
      if ($fait -ge $tot) { $nfinis++; continue }
      if ($actives.ContainsKey($piste)) {
        $r = Reste ($piste + '|' + $lib) $fait $tot $debut
        if ($r -eq 'reste ?') { $r = 'depuis ' + [int]((Get-Date) - $actives[$piste]).TotalMinutes + ' min' }
      } else {
        $r = 'ARRETE depuis ' + [int]((Get-Date) - $maj).TotalMinutes + ' min'
      }
      Ligne $piste (100 * $fait / $tot) ('' + $fait + '/' + $tot + ' ' + $lib + ', ' + $r)
    }
    if ($nfinis -gt 0 -or $nattente -gt 0) {
      $t = @(); if ($nfinis -gt 0) { $t += ('' + $nfinis + ' calcul(s) fini(s)') }; if ($nattente -gt 0) { $t += ('' + $nattente + ' pas commence(s)') }
      '{0,-6} {1}' -f $piste, ($t -join ', ')
    }
  }
  foreach ($piste in @($actives.Keys | Sort-Object)) {
    if ($faites.ContainsKey($piste)) { continue }
    '{0,-6} [  pas de compteur   ]        calcul en cours depuis {1} min' -f $piste, [int]((Get-Date) - $actives[$piste]).TotalMinutes
    $faites[$piste] = 1
  }
  foreach ($piste in $decl) {
    if ($faites.ContainsKey($piste)) { continue }
    $q = ''; if ($noms.ContainsKey($piste)) { $q = ' (' + $noms[$piste] + ')' }
    '{0,-6} sous-agent au travail, pas de calcul local en ce moment{1}' -f $piste, $q
  }
  if ($decl.Count -eq 0 -and $actives.Count -eq 0) { '(aucune piste ouverte)' }
}
if ($Boucle -gt 0) { while ($true) { $s = Show-Charges; Clear-Host; $s; Start-Sleep -Seconds $Boucle } }
else { Show-Charges }
