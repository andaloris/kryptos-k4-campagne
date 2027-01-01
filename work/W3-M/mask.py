#!/usr/bin/env python3
# W3-M: exact linear tests of "masking" models over Z26 = Z2 x Z13. Stdlib only.
import sys, random, json, math

CT = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR"
STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ"
CRIBS = {}
for s, w in ((22, "EASTNORTHEAST"), (64, "BERLINCLOCK")):
    for k, ch in enumerate(w):
        CRIBS[s - 1 + k] = ch            # 0-indexed
N = 97
CPOS = sorted(CRIBS)
LET = sorted(set(CRIBS.values()))        # 13 distinct crib letters

def solve(rows, ncol, q):
    """rows: list of (dict col->coef, rhs). Return (consistent, rank, pivrows) mod q."""
    R = []
    for a, b in rows:
        v = [0] * (ncol + 1)
        for c, x in a.items():
            v[c] = (v[c] + x) % q
        v[ncol] = b % q
        R.append(v)
    piv = []
    r = 0
    for c in range(ncol):
        p = None
        for i in range(r, len(R)):
            if R[i][c]:
                p = i; break
        if p is None:
            continue
        R[r], R[p] = R[p], R[r]
        inv = pow(R[r][c], q - 2, q)
        R[r] = [(x * inv) % q for x in R[r]]
        for i in range(len(R)):
            if i != r and R[i][c]:
                f = R[i][c]
                Ri = R[i]; Rr = R[r]
                R[i] = [(Ri[k] - f * Rr[k]) % q for k in range(ncol + 1)]
        piv.append((c, r))
        r += 1
    cons = all(any(R[i][:ncol]) or R[i][ncol] == 0 for i in range(len(R)))
    return cons, r, (R, piv)

def forced(target, ncol, q, sysR):
    R, piv = sysR
    t = [0] * (ncol + 1)
    for c, x in target.items():
        t[c] = x % q
    for c, r in piv:
        if t[c]:
            f = t[c]
            t = [(t[k] - f * R[r][k]) % q for k in range(ncol + 1)]
    if any(t[:ncol]):
        return None
    return (-t[ncol]) % q                # value of target.x

def analyse(rows, ncol, maskcols):
    out = {}
    ok = True; logfp = 0.0
    sy = {}
    for q in (2, 13):
        cons, rank, S = solve(rows, ncol, q)
        sy[q] = S
        ok = ok and cons
        logfp += (len(rows) - rank) * math.log10(q)
    inj = True
    if ok and maskcols:
        for i in range(len(maskcols)):
            for j in range(i + 1, len(maskcols)):
                t = {maskcols[i]: 1, maskcols[j]: -1}
                if forced(t, ncol, 2, sy[2]) == 0 and forced(t, ncol, 13, sy[13]) == 0:
                    inj = False
    return ok, inj, logfp, sy

def idx(alpha, ch):
    return alpha.index(ch)

def build(model, ct, alpha, p=0, p2=0, s=1, L=0, mask=True):
    """Return rows, ncol, maskcols. Unknown layout: mask cols (13), then keys, then Q_j for non-crib (M6 only)."""
    col = {}
    def c(name):
        if name not in col:
            col[name] = len(col)
        return col[name]
    maskcols = [c(("M", x)) for x in LET] if mask else []
    rows = []
    C = [idx(alpha, ch) for ch in ct]
    def Qterm(i, coef, a, rhs):
        # add coef*Q_i to equation a (dict); return updated rhs
        if i in CRIBS:
            if mask:
                k = c(("M", CRIBS[i])); a[k] = a.get(k, 0) + coef
            else:
                rhs -= coef * idx(alpha, CRIBS[i])
        else:
            k = c(("Q", i)); a[k] = a.get(k, 0) + coef
        return rhs
    positions = range(N) if model == "M6" else CPOS
    for i in positions:
        a = {}; rhs = C[i]
        if model in ("M1", "M2", "M3", "M4"):
            rhs = Qterm(i, s, a, rhs)
            k = c(("k", i % p)); a[k] = a.get(k, 0) + 1
            if model == "M2":
                k = c(("b", i % p2)); a[k] = a.get(k, 0) + 1
            if model in ("M3", "M4"):
                k = c(("d",)); a[k] = a.get(k, 0) + (i // p)
        elif model == "M5":
            rhs = Qterm(i, 1, a, rhs)
            if i >= L:
                rhs -= s * C[i - L]
            else:
                k = c(("pr", i)); a[k] = 1
        elif model == "M6":
            rhs = Qterm(i, 1, a, rhs)
            if i >= L:
                rhs = Qterm(i - L, s, a, rhs)
            else:
                k = c(("pr", i)); a[k] = 1
        rows.append((a, rhs))
    return rows, len(col), maskcols

def params(model):
    for alpha in ("STD", "KRY"):
        if model in ("M1", "M4"):
            for p in range(1, 49):
                yield dict(alpha=alpha, p=p)
        elif model == "M2":
            for s in (1, -1):
                for p1 in range(2, 49):
                    for p2 in range(p1 + 1, 49):
                        if p1 * p2 // math.gcd(p1, p2) > 52:
                            yield dict(alpha=alpha, p=p1, p2=p2, s=s)
        elif model == "M3":
            for s in (1, -1):
                for p in range(17, 49):
                    yield dict(alpha=alpha, p=p, s=s)
        elif model in ("M5", "M6"):
            for s in (1, -1):
                for L in range(1, 97):
                    yield dict(alpha=alpha, L=L, s=s)

def run(model, ct):
    res = []
    for pr in params(model):
        alpha = STD if pr["alpha"] == "STD" else KRY
        rows, ncol, mc = build(model, ct, alpha, p=pr.get("p", 0), p2=pr.get("p2", 0), s=pr.get("s", 1),
                               L=pr.get("L", 0), mask=model not in ("M2", "M3"))
        ok, inj, lfp, _ = analyse(rows, ncol, mc)
        res.append((pr, ok, inj, lfp))
    return res

def encrypt(model, pt, alpha, pr, rng):
    perm = list(range(26)); rng.shuffle(perm)
    mask = model not in ("M2", "M3")
    Q = [perm[STD.index(ch)] if mask else alpha.index(ch) for ch in pt]
    p = pr.get("p", 1); p2 = pr.get("p2", 1); s = pr.get("s", 1); L = pr.get("L", 1)
    k = [rng.randrange(26) for _ in range(p)]; b = [rng.randrange(26) for _ in range(p2)]; d = rng.randrange(1, 26)
    prim = [rng.randrange(26) for _ in range(L)]
    C = []
    for i in range(N):
        if model == "M1": v = Q[i] + k[i % p]
        elif model == "M2": v = s * Q[i] + k[i % p] + b[i % p2]
        elif model in ("M3", "M4"): v = (s if model == "M3" else 1) * Q[i] + k[i % p] + d * (i // p)
        elif model == "M5": v = Q[i] + (s * C[i - L] if i >= L else prim[i])
        elif model == "M6": v = Q[i] + (s * Q[i - L] if i >= L else prim[i])
        C.append(v % 26)
    return "".join(alpha[v] for v in C)

def main():
    rng = random.Random(4242)
    models = sys.argv[1:] or ["M1", "M2", "M3", "M4", "M5", "M6"]
    summary = {}
    for m in models:
        # control: one planted ciphertext per model, parameters picked from its own scope
        allp = list(params(m)); pr = rng.choice(allp)
        pt = list("".join(rng.choice(STD) for _ in range(N)))
        for i, ch in CRIBS.items(): pt[i] = ch
        alpha = STD if pr["alpha"] == "STD" else KRY
        fake = encrypt(m, "".join(pt), alpha, pr, rng)
        rows, ncol, mc = build(m, fake, alpha, p=pr.get("p", 0), p2=pr.get("p2", 0), s=pr.get("s", 1),
                               L=pr.get("L", 0), mask=m not in ("M2", "M3"))
        cok, cinj, clfp, _ = analyse(rows, ncol, mc)
        res = run(m, CT)
        testable = [r for r in res if r[3] >= 2]          # FP <= 1e-2
        hits = [r for r in res if r[1] and r[2]]
        hits_t = [r for r in testable if r[1] and r[2]]
        exp_fp = sum(10 ** -r[3] for r in testable)
        summary[m] = dict(trials=len(res), testable=len(testable), control=(cok and cinj), control_params=pr,
                          consistent_all=len(hits), consistent_testable=len(hits_t), expected_fp_testable=exp_fp,
                          hits_testable=[(r[0], round(r[3], 2)) for r in hits_t][:20],
                          untestable_from=[(r[0]) for r in res if r[3] < 2][:3])
        print(m, json.dumps({k: v for k, v in summary[m].items() if k not in ("untestable_from",)}), flush=True)
    json.dump(summary, open("/mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W3-M/summary_" + "_".join(models) + ".json", "w"), indent=1)

if __name__ == "__main__":
    main()
