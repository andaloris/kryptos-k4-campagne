# Cle progressive "partielle" : k_i = base[i mod p] + s*floor(i/p), score = nb de positions connues expliquees
# (somme sur les residus de la plus grande classe d'accord). Null : lettres chiffrees permutees entre positions.
import random, sys
ct = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR"
CRIBS = {22:"EAST", 26:"NORTHEAST", 64:"BERLIN", 70:"CLOCK"}
K = {s-1+i: ch for s,w in CRIBS.items() for i,ch in enumerate(w)}
POS = sorted(K)
A = {"std":"ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KA":"KRYPTOSABCDEFGHIJLMNQUVWXZ"}
P = [K[i] for i in POS]
def scan(C, offs=(0,)):
    out = []
    for an, al in A.items():
        ci = [al.index(c) for c in C]; pi = [al.index(p) for p in P]
        for kind, ks in (("C-P", [(c-p) % 26 for c,p in zip(ci,pi)]), ("C+P", [(c+p) % 26 for c,p in zip(ci,pi)])):
            for p in range(2, 17):
                for off in range(p):                    # alignement des lignes
                    rows = [(i+off)//p for i in POS]; res = [(i+off) % p for i in POS]
                    for s in range(26):
                        cnt = {}
                        for k, r, w in zip(ks, res, rows):
                            key = (r, (k - s*w) % 26)
                            cnt[key] = cnt.get(key, 0) + 1
                        best = {}
                        for (r, m), v in cnt.items():
                            if v > best.get(r, 0): best[r] = v
                        out.append((sum(best.values()), an, kind, p, off, s))
    return out
C = [ct[i] for i in POS]
obs = scan(C)
obs.sort(reverse=True)
print("meilleurs modeles sur K4 (score = positions expliquees sur 24) :")
for row in obs[:8]: print("  ", row)
seven = [r for r in obs if r[3] == 7][:4]
print("meilleurs en periode 7 :", seven)
random.seed(5)
N = int(sys.argv[1]) if len(sys.argv) > 1 else 300
mx = []; mx7 = []
for _ in range(N):
    cs = C[:]; random.shuffle(cs)
    sc = scan(cs)
    mx.append(max(sc)[0]); mx7.append(max(r[0] for r in sc if r[3] == 7))
top = obs[0][0]; top7 = seven[0][0]
print(f"null ({N} permutations) : max global moyen {sum(mx)/N:.1f}, P(max >= {top}) = {sum(1 for x in mx if x>=top)/N:.3f}")
print(f"                          max periode 7 moyen {sum(mx7)/N:.1f}, P(max7 >= {top7}) = {sum(1 for x in mx7 if x>=top7)/N:.3f}")
