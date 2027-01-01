# Modele additif "cle de colonne + cle de ligne" : K4 ecrit en lignes de largeur w, k(ligne,col) = b_col + rho_ligne.
# Score = nb max de positions connues expliquees (tolerant aux erreurs). Null : lettres chiffrees permutees.
import random, sys, itertools
ct = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR"
CRIBS = {22:"EAST", 26:"NORTHEAST", 64:"BERLIN", 70:"CLOCK"}
K = {s-1+i: ch for s,w in CRIBS.items() for i,ch in enumerate(w)}
POS = sorted(K); P = [K[i] for i in POS]
A = {"std":"ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KA":"KRYPTOSABCDEFGHIJLMNQUVWXZ"}
def best_w(ks, w, off):
    rows = sorted(set((i+off)//w for i in POS))
    cells = [((i+off)//w, (i+off)%w, k) for i,k in zip(POS,ks)]
    if len(rows) > 5: return None                      # trop de lignes libres : modele non teste
    best = 0; arg = None
    for rho in itertools.product(range(26), repeat=len(rows)-1):
        rh = dict(zip(rows, (0,)+rho))
        cnt = {}
        for r,c,k in cells:
            key = (c, (k-rh[r]) % 26); cnt[key] = cnt.get(key,0)+1
        b = {}
        for (c,m),v in cnt.items():
            if v > b.get(c,0): b[c] = v
        sc = sum(b.values())
        if sc > best: best, arg = sc, rho
    return best, arg, rows
def scan(C, widths):
    out = []
    for an, al in A.items():
        ci = [al.index(c) for c in C]; pi = [al.index(p) for p in P]
        for kind, ks in (("C-P", [(c-p)%26 for c,p in zip(ci,pi)]), ("C+P", [(c+p)%26 for c,p in zip(ci,pi)])):
            for w in widths:
                r = best_w(ks, w, 0)
                if r: out.append((r[0], an, kind, w, r[1], r[2]))
    return out
C = [ct[i] for i in POS]
widths = [int(x) for x in sys.argv[2].split(",")]
obs = sorted(scan(C, widths), reverse=True)
for row in obs[:6]: print("  ", row)
random.seed(8); N = int(sys.argv[1]); ge = 0; tot = 0; top = obs[0][0]
for _ in range(N):
    cs = C[:]; random.shuffle(cs)
    v = max(scan(cs, widths))[0]; tot += v; ge += (v >= top)
print(f"largeurs {widths} : null {N} permutations, max moyen {tot/N:.2f}, P(max >= {top}) = {ge/N:.3f}")
