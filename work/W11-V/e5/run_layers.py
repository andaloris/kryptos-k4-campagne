# W11-V e5/run_layers.py -- lance la fonction run() de code/layers.py (copie NON modifiee : e5/layers.py) sur les
# temoins de l'audit E5 (temoins_E5.txt), a la place de K4. Lancer (WSL) :
#   wsl.exe -d Ubuntu-22.04 -- python3 /mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W11-V/e5/run_layers.py > e5/layers_out.txt
# Lit : ../temoins_E5.txt. Ecrit : sortie standard.
import os, sys
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, D)
import layers
for line in open(os.path.join(D, '..', 'temoins_E5.txt')):
    name, ct = line.strip().split('\t')
    layers.run(ct, name)
