# W9-B : lance run_k4.sh en priorite BelowNormal (les fils node heritent de la priorite). Usage : powershell -File lancer_k4.ps1
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$p = Start-Process -FilePath "C:\Program Files\Git\bin\bash.exe" -ArgumentList "run_k4.sh" -WorkingDirectory $dir -WindowStyle Hidden -PassThru
$p.PriorityClass = 'BelowNormal'
"PID " + $p.Id + " " + (Get-Date)
