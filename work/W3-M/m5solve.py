import sys, math, random
sys.path.insert(0, "/mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W3-M")
import mask as M
QG = {}
tot = 0
for line in open("/mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W2-P4/quadgrams.txt"):
    a = line.split()
    if len(a) == 2:
        QG[a[0]] = int(a[1]); tot += int(a[1])
for k in QG: QG[k] = math.log10(QG[k] / tot)
FLOOR = math.log10(0.01 / tot)
def score(t):
    return sum(QG.get(t[i:i + 4], FLOOR) for i in range(len(t) - 3)) / (len(t) - 3)
STD = M.STD
def solve(Q, fixed, rng, iters=4000, restarts=30):
    # Q: list of ints (masked values); fixed: dict qval->letter
    free_q = [q for q in range(26) if q not in fixed]
    free_l = [l for l in STD if l not in fixed.values()]
    best = (-99, "")
    for _ in range(restarts):
        rng.shuffle(free_l)
        mp = dict(fixed); mp.update(zip(free_q, free_l))
        cur = score("".join(mp[q] for q in Q))
        for _ in range(iters):
            a, b = rng.sample(free_q, 2)
            mp[a], mp[b] = mp[b], mp[a]
            s = score("".join(mp[q] for q in Q))
            if s >= cur: cur = s
            else: mp[a], mp[b] = mp[b], mp[a]
        if cur > best[0]: best = (cur, "".join(mp[q] for q in Q))
    return best
rng = random.Random(7)
def run(ct, alpha, L, s):
    Q = [(alpha.index(ct[i]) - s * alpha.index(ct[i - L])) % 26 for i in range(L, 97)]
    fixed = {}
    for i in M.CPOS:
        if i >= L: fixed[Q[i - L]] = M.CRIBS[i]
    return solve(Q, fixed, rng)
b = run(M.CT, M.KRY, 52, 1)
print("K4 M5 KRY L52: %.3f %s" % b)
# null: 10 random ciphertexts that satisfy the same crib-consistency are hard to build; use shuffled-CT nulls (no crib consistency)
null = []
for k in range(10):
    c = list(M.CT); rng.shuffle(c); null.append(run("".join(c), M.KRY, 52, 1)[0])
print("null shuffled: max %.3f mean %.3f" % (max(null), sum(null) / len(null)))
# control: real English plaintext encrypted with mask + KRY ciphertext autokey L52
pt = ("THEQUICKBROWNFOXJUMPSOVERTHELAZYDOGANDTHENRUNSEASTNORTHEASTTOWARDTHEOLDBERLINCLOCKWHEREPEOPLEWAITEDFORTHEM")
pt = list(pt[:97]);
for i, ch in M.CRIBS.items(): pt[i] = ch
perm = list(range(26)); rng.shuffle(perm)
C = []
for i in range(97):
    v = perm[STD.index(pt[i])] + (M.KRY.index(C[i - 52]) if i >= 52 else rng.randrange(26))
    C.append(M.KRY[v % 26])
bc = run("".join(C), M.KRY, 52, 1)
print("control: %.3f %s | true %s" % (bc[0], bc[1], "".join(pt[52:])))
