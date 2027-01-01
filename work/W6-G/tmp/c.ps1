$csc = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
Set-Location C:\Users\utilisateur\Desktop\k4-campagne\work\W6-G
& $csc /nologo /optimize+ /platform:x64 testB.cs
& $csc /nologo /optimize+ /platform:x64 testC.cs
