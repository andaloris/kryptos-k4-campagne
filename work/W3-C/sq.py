import random, sys, time, collections, itertools
from common import *
from csp import solve

CTS = [STD.index(c) for c in CT]
KNOWN = {i: STD.index(c) for i, c in CRIB.items()}
NONCRIB = [STD.index(c) for c in "DFGJMPQUVWXYZ"]

def fixed_table(order, R):
    """dict sym -> (row,col) ; R=5 : J fusionne avec I"""
    letters = [c for c in order if not (R == 5 and c == "J")]
    d = {}
    for k, c in enumerate(letters):
        d[STD.index(c)] = (k // R, k % R)
    if R == 5:
        d[STD.index("J")] = d[STD.index("I")]
    return d

def pairs(n, phase):
    return [(u, u + 1) for u in range(phase, n - 1, 2)]

def kind_tables(kind):
    # (nb tables, fixed spec) ; fixed spec pour T0,T1 en 4-carres
    return 2 if kind in ("2H", "2V") else 4

def build(ct, known, kind, order, phase, R):
    """retourne T, fixed, required, eqs"""
    T = kind_tables(kind)
    fixed = [None] * T
    if kind == "4std":
        fixed[0] = fixed[1] = fixed_table(STD, R)
    elif kind == "4KA":
        fixed[0] = fixed[1] = fixed_table(KA, R)
    required = [set() for _ in range(T)]
    eqs = []
    for (u, w) in pairs(len(ct), phase):
        if order == "xy":
            e1, e2 = ct[u], ct[w]
        else:
            e2, e1 = ct[u], ct[w]
        A = known.get(u); B = known.get(w)
        if kind == "2H":
            tE1, tE2 = 1, 0
            rules = [((tE1, e1, 0), (0, A, 0), A), ((tE1, e1, 1), (1, B, 1), B),
                     ((tE2, e2, 0), (1, B, 0), B), ((tE2, e2, 1), (0, A, 1), A)]
        elif kind == "2V":
            tE1, tE2 = 0, 1
            rules = [((tE1, e1, 0), (0, A, 0), A), ((tE1, e1, 1), (1, B, 1), B),
                     ((tE2, e2, 0), (1, B, 0), B), ((tE2, e2, 1), (0, A, 1), A)]
        else:
            tE1, tE2 = 2, 3
            rules = [((tE1, e1, 0), (0, A, 0), A), ((tE1, e1, 1), (1, B, 1), B),
                     ((tE2, e2, 0), (1, B, 0), B), ((tE2, e2, 1), (0, A, 1), A)]
        required[tE1].add(e1); required[tE2].add(e2)
        if A is not None: required[0].add(A)
        if B is not None: required[1].add(B)
        for v1, v2, need in rules:
            if need is not None:
                eqs.append((v1, v2))
    for t in range(T):
        if fixed[t] is not None:
            required[t] = set()
    return T, fixed, required, eqs

def mk_inv(tb, R, fixed_flag):
    inv = {}
    for s, c in tb.items():
        if fixed_flag and R == 5 and s == STD.index("J"):
            continue
        inv[c] = s
    return inv

def enc_pair(a, b, kind, order, tabs, invs):
    ra, ca = tabs[0][a]; rb, cb = tabs[1][b]
    if kind == "2H":
        c1 = (invs[1].get((ra, cb)), invs[0].get((rb, ca)))
    elif kind == "2V":
        c1 = (invs[0].get((ra, cb)), invs[1].get((rb, ca)))
    else:
        c1 = (invs[2].get((ra, cb)), invs[3].get((rb, ca)))
    if c1[0] is None or c1[1] is None:
        return None
    return c1 if order == "xy" else (c1[1], c1[0])

def make_free_table(R, rng):
    if R == 5:
        omit = rng.choice(NONCRIB)
        letters = [x for x in range(26) if x != omit]
        rng.shuffle(letters)
        return {x: (k // 5, k % 5) for k, x in enumerate(letters)}
    cells = [(r, c) for r in range(6) for c in range(6)]
    rng.shuffle(cells)
    return {x: cells[x] for x in range(26)}

def make_fake(kind, order, phase, R, rng):
    T = kind_tables(kind)
    tabs = []; isfixed = []
    for t in range(T):
        if kind == "4std" and t < 2:
            tabs.append(fixed_table(STD, R)); isfixed.append(True)
        elif kind == "4KA" and t < 2:
            tabs.append(fixed_table(KA, R)); isfixed.append(True)
        else:
            tabs.append(make_free_table(R, rng)); isfixed.append(False)
    invs = [mk_inv(tabs[t], R, isfixed[t]) for t in range(T)]
    role = [[x for x in range(26) if x in invs[t].values()] for t in (0, 1)]
    pl = [None] * 97; out = [None] * 97
    for (u, w) in pairs(97, phase):
        done = False
        for attempt in range(400):
            a = KNOWN[u] if u in KNOWN else rng.choice(role[0])
            b = KNOWN[w] if w in KNOWN else rng.choice(role[1])
            if a not in role[0] or b not in role[1]:
                return None
            r = enc_pair(a, b, kind, order, tabs, invs)
            if r is not None:
                pl[u], pl[w] = a, b; out[u], out[w] = r; done = True; break
            if u in KNOWN and w in KNOWN:
                return None
        if not done:
            return None
    for i in range(97):
        if pl[i] is None:
            pl[i] = KNOWN.get(i, rng.randrange(26)); out[i] = pl[i]
    return pl, out, tabs
def check_eqs(eqs, fixed, tabs):
    for (t1, s1, a1), (t2, s2, a2) in eqs:
        c1 = (fixed[t1] if fixed[t1] is not None else tabs[t1])[s1][a1]
        c2 = (fixed[t2] if fixed[t2] is not None else tabs[t2])[s2][a2]
        if c1 != c2:
            return False
    return True

def variants():
    for kind in ("2H", "2V", "4std", "4KA", "4free"):
        for order in ("xy", "yx"):
            for phase in (0, 1):
                for R in (5, 6):
                    yield (kind, order, phase, R)

def run(ct, known, v, node_limit=300000):
    kind, order, phase, R = v
    T, fixed, required, eqs = build(ct, known, kind, order, phase, R)
    return solve(T, 2, R, fixed, required, eqs, node_limit=node_limit), (T, fixed, required, eqs)

if __name__ == "__main__":
    nshuf = int(sys.argv[1])
    rng = random.Random(4242)
    # pigeonhole parite
    for ph in (0, 1):
        pr = pairs(97, ph)
        c1 = set(CTS[u] for u, w in pr); c2 = set(CTS[w] for u, w in pr)
        print("phase %d : lettres chiffrees distinctes 1er rang %d, 2e rang %d (cases 5x5 = 25)" % (ph, len(c1), len(c2)))
    t0 = time.time()
    res = {}
    for v in variants():
        (status, info, tab), _ = run(CTS, KNOWN, v)
        res[v] = (status, info)
        print("REEL", v, status, info[:70])
    print("statuts reels:", collections.Counter(s for s, _ in res.values()))
    # temoins
    ok = 0; tot = 0; chk = 0; fp = 0; fptot = 0; unk = 0
    for v in variants():
        kind, order, phase, R = v
        for rep in range(3):
            f = None
            while f is None:
                f = make_fake(kind, order, phase, R, rng)
            pl, fct, tabs = f
            (status, info, tab), (T, fixed, required, eqs) = run(fct, KNOWN, v)
            tot += 1
            # equations satisfaites par les tables plantees ?
            if check_eqs(eqs, fixed, tabs):
                chk += 1
            else:
                print("EQUATIONS NON SATISFAITES PAR LE TEMOIN", v)
            if status == "SAT":
                ok += 1
                solt = [tab.get(t) for t in range(T)]
                if not check_eqs(eqs, fixed, solt):
                    print("SOLUTION INCOHERENTE", v)
            else:
                print("TEMOIN NON TROUVE", v, status, info)
            for v2 in variants():
                if v2 != v:
                    (s2, i2, t2), _ = run(fct, KNOWN, v2)
                    fptot += 1; fp += (s2 == "SAT"); unk += (s2 == "UNKNOWN")
    print("TEMOINS: variante vraie SAT %d/%d ; equations satisfaites par les tables plantees %d/%d ; autres variantes SAT %d/%d (UNKNOWN %d) t=%.0f" % (ok, tot, chk, tot, fp, fptot, unk, time.time() - t0))
    sys.stdout.flush()
    hs = collections.Counter(); ht = 0
    for _ in range(nshuf):
        c = CTS[:]; rng.shuffle(c)
        for v in variants():
            (s, i, t), _ = run(c, KNOWN, v)
            hs[(v[0], s)] += 1
    print("HASARD (chiffre melange, %d permutations):" % nshuf, dict(hs), "t=%.0f" % (time.time() - t0))


