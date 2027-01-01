import itertools, random, sys, json
from common import *

def solve_mod(A, b, q):
    """A: list of rows (len m), b: list. Retourne None ou (x0, basis) sur GF(q)."""
    m = len(A[0]) if A else 0
    M = [[x % q for x in row] + [bb % q] for row, bb in zip(A, b)]
    piv = []
    r = 0
    for c in range(m):
        pr = None
        for i in range(r, len(M)):
            if M[i][c] % q:
                pr = i; break
        if pr is None:
            continue
        M[r], M[pr] = M[pr], M[r]
        inv = pow(M[r][c], -1, q)
        M[r] = [(x * inv) % q for x in M[r]]
        for i in range(len(M)):
            if i != r and M[i][c]:
                f = M[i][c]
                M[i] = [(x - f * y) % q for x, y in zip(M[i], M[r])]
        piv.append(c); r += 1
    for i in range(r, len(M)):
        if M[i][m] % q:
            return None
    x0 = [0] * m
    for k, c in enumerate(piv):
        x0[c] = M[k][m]
    free = [c for c in range(m) if c not in piv]
    basis = []
    for f in free:
        v = [0] * m
        v[f] = 1
        for k, c in enumerate(piv):
            v[c] = (-M[k][f]) % q
        basis.append(v)
    return x0, basis, len(piv)

def det_mod(M, q):
    n = len(M)
    M = [r[:] for r in M]
    d = 1
    for c in range(n):
        pr = None
        for i in range(c, n):
            if M[i][c] % q:
                pr = i; break
        if pr is None:
            return 0
        if pr != c:
            M[c], M[pr] = M[pr], M[c]; d = -d
        d = d * M[c][c] % q
        inv = pow(M[c][c], -1, q)
        for i in range(c + 1, n):
            f = M[i][c] * inv % q
            M[i] = [(x - f * y) % q for x, y in zip(M[i], M[c])]
    return d % q

def blocks_known(ct, n, phase, plain_known):
    """blocs complets (start) dont toutes les lettres claires sont connues"""
    out = []
    s = phase
    while s + n <= len(ct):
        if all((s + i) in plain_known for i in range(n)):
            out.append(s)
        s += n
    return out

def test_system(ct, n, phase, pa, ca, affine, rng, plain_known=CRIB):
    """Retourne dict: ok (compatible), nblocks, dims, key (si unique), reason"""
    bl = blocks_known(ct, n, phase, plain_known)
    res = {"nblocks": len(bl)}
    P = [[pa.index(plain_known[s + i]) for i in range(n)] for s in bl]
    C = [[ca.index(ct[s + i]) for i in range(n)] for s in bl]
    sols = {}
    totdim = {}
    for q in (2, 13):
        rows = []
        for i in range(n):
            A = [P[b] + ([1] if affine else []) for b in range(len(bl))]
            rhs = [C[b][i] for b in range(len(bl))]
            s = solve_mod(A, rhs, q)
            if s is None:
                res["ok"] = False; res["reason"] = "inconsistent mod %d (ligne %d)" % (q, i)
                return res
            rows.append(s)
        sols[q] = rows
        totdim[q] = sum(len(r[1]) for r in rows)
    res["dims"] = totdim
    # invertibilite : existe-t-il un choix avec det != 0 mod q (pour chaque q) ?
    keyparts = {}
    exact = True
    for q in (2, 13):
        rows = sols[q]
        D = totdim[q]
        found = None
        if q ** D <= 200000:
            ranges = [list(itertools.product(range(q), repeat=len(r[1]))) for r in rows]
            for combo in itertools.product(*ranges):
                rowsx = []
                for (x0, basis, _), coef in zip(rows, combo):
                    x = x0[:]
                    for cf, bv in zip(coef, basis):
                        x = [(a + cf * b2) % q for a, b2 in zip(x, bv)]
                    rowsx.append(x)
                if det_mod([r[:n] for r in rowsx], q) != 0:
                    found = rowsx; break
        else:
            exact = False
            for _ in range(20000):
                rowsx = []
                for (x0, basis, _) in rows:
                    x = x0[:]
                    for bv in basis:
                        cf = rng.randrange(q)
                        x = [(a + cf * b2) % q for a, b2 in zip(x, bv)]
                    rowsx.append(x)
                if det_mod([r[:n] for r in rowsx], q) != 0:
                    found = rowsx; break
        if found is None:
            res["ok"] = False
            res["reason"] = "aucune matrice inversible mod %d (%s)" % (q, "exact" if exact else "echantillon")
            return res
        keyparts[q] = found
    res["ok"] = True
    res["exact_invertibility"] = exact
    res["unique"] = (totdim[2] == 0 and totdim[13] == 0)
    # reconstruction CRT
    key = []
    for i in range(n):
        row = []
        for j in range(n + (1 if affine else 0)):
            a = keyparts[2][i][j]; b = keyparts[13][i][j]
            v = [x for x in range(26) if x % 2 == a and x % 13 == b][0]
            row.append(v)
        key.append(row)
    res["key"] = key
    return res

def hill_encrypt(pl, n, phase, pa, ca, M, t):
    out = list(pl)
    s = phase
    while s + n <= len(pl):
        p = [pa.index(pl[s + i]) for i in range(n)]
        for i in range(n):
            v = sum(M[i][j] * p[j] for j in range(n)) + (t[i] if t else 0)
            out[s + i] = ca[v % 26]
        s += n
    return "".join(out)

def rand_inv(n, rng):
    while True:
        M = [[rng.randrange(26) for _ in range(n)] for _ in range(n)]
        if det_mod(M, 2) and det_mod(M, 13):
            return M

if __name__ == "__main__":
    rng = random.Random(20261213)
    alph = {"std": STD, "KA": KA}
    combos = [("std", "std"), ("KA", "KA"), ("std", "KA"), ("KA", "std")]
    log = {"real": [], "control": []}
    trials = 0
    for n in (2, 3):
        for (pn, cn) in combos:
            for phase in range(n):
                for affine in (False, True):
                    trials += 1
                    r = test_system(CT, n, phase, alph[pn], alph[cn], affine, rng)
                    r.update(n=n, phase=phase, pa=pn, ca=cn, affine=affine)
                    log["real"].append(r)
    nok = sum(1 for r in log["real"] if r["ok"])
    print("REEL: systemes=%d compatibles=%d" % (len(log["real"]), nok))
    for r in log["real"]:
        if r["ok"]:
            print("  COMPAT", r)
    # equations disponibles par alignement (n=3)
    for n in (2, 3):
        print("n=%d blocs complets connus par phase:" % n,
              [len(blocks_known(CT, n, ph, CRIB)) for ph in range(n)])
    # temoins
    ctl_ok = 0; ctl_key = 0; ctl_total = 0; fp = 0; fp_total = 0
    for n in (2, 3):
        for (pn, cn) in combos:
            for affine in (False, True):
                phase_true = rng.randrange(n)
                M = rand_inv(n, rng)
                t = [rng.randrange(26) for _ in range(n)] if affine else None
                pl = "".join(fake_plain(rng))
                fct = hill_encrypt(pl, n, phase_true, alph[pn], alph[cn], M, t)
                # les 24 lettres connues = clair planté
                for i, ch in CRIB.items():
                    assert pl[i] == ch
                r = test_system(fct, n, phase_true, alph[pn], alph[cn], affine, rng)
                ctl_total += 1
                ctl_ok += r["ok"]
                if r["ok"] and r["unique"]:
                    key = r["key"]
                    Mk = [row[:n] for row in key]
                    tk = [row[n] for row in key] if affine else None
                    if Mk == M and (tk == t):
                        ctl_key += 1
                    else:
                        print("CLE DIFFERENTE", n, pn, cn, affine)
                for ph in range(n):
                    if ph != phase_true:
                        rr = test_system(fct, n, ph, alph[pn], alph[cn], affine, rng)
                        fp_total += 1; fp += rr["ok"]
    print("TEMOINS: compatibles %d/%d ; cle retrouvee (solution unique) %d ; faux positifs autres phases %d/%d"
          % (ctl_ok, ctl_total, ctl_key, fp, fp_total))
    # reference hasard : permutations du chiffre
    comp = 0; tot = 0
    for _ in range(50):
        cl = list(CT); rng.shuffle(cl); cs = "".join(cl)
        for n in (2, 3):
            for (pn, cn) in combos:
                for phase in range(n):
                    for affine in (False, True):
                        tot += 1
                        comp += test_system(cs, n, phase, alph[pn], alph[cn], affine, rng)["ok"]
    print("HASARD: %d/%d compatibles sur chiffres melanges" % (comp, tot))
    print("essais reels:", trials)
