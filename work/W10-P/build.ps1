# W10-P build.ps1 : compile lecture.cs. Lancer : powershell -File build.ps1
Set-Location $PSScriptRoot
& C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /optimize+ /platform:x64 /out:lecture.exe lecture.cs
