#!/bin/bash
# W9-Q build.sh : compile un programme C# du dossier. Lancer : bash build.sh nom   (nom.cs -> nom.exe)
cd "$(dirname "$0")"
/c/Windows/Microsoft.NET/Framework64/v4.0.30319/csc.exe -nologo -optimize+ -platform:x64 -out:$1.exe $1.cs 2>&1 | grep -v -E "C# 5|Copyright|compiler is provided|^$|Microsoft \(R\)"
