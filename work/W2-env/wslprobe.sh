#!/bin/bash
# Sonde WSL, lecture seule.
echo "nproc=$(nproc)"
free -g | head -2
for t in gcc g++ clang python3 pip3 make; do printf '%s => %s\n' "$t" "$(command -v $t || echo absent)"; done
gcc --version 2>/dev/null | head -1
python3 --version 2>&1
for m in numpy numba torch cupy scipy pyopencl; do
  python3 -c "import $m; print('$m', $m.__version__)" 2>/dev/null || echo "$m absent"
done
ls /dev/dxg 2>&1
command -v nvidia-smi clinfo vulkaninfo || echo "pas d'outil GPU"
grep -m1 flags /proc/cpuinfo | tr ' ' '\n' | grep -E '^(avx|avx2|bmi2|sse4_2|popcnt)$' | tr '\n' ' '
echo
ls /mnt/c/Users/utilisateur/Desktop/k4-campagne
