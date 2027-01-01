import sys
sys.path.insert(0, "/mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W3-M")
import mask as M
from collections import Counter
def ioc(v):
    c = Counter(v); n = len(v)
    return sum(x * (x - 1) for x in c.values()) / (n * (n - 1))
alpha = M.KRY
for s in (1, -1):
    for L in (52,):
        Q = [(alpha.index(M.CT[i]) - s * alpha.index(M.CT[i - L])) % 26 for i in range(L, 97)]
        print("s", s, "L", L, "n", len(Q), "IoC %.4f" % ioc(Q))
# distribution of IoC over all L (std and KRY, s=+-1) for reference: English mono ~0.066, random 0.038
vals = []
for a in (M.STD, M.KRY):
    for s in (1, -1):
        for L in range(1, 50):
            Q = [(a.index(M.CT[i]) - s * a.index(M.CT[i - L])) % 26 for i in range(L, 97)]
            vals.append(ioc(Q))
print("max IoC over 196 (L<=49):", "%.4f" % max(vals), "mean %.4f" % (sum(vals) / len(vals)))
