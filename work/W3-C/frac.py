import random, sys, time, collections, itertools
from common import *
from csp import solve

CTS = [STD.index(c) for c in CT]
KNOWN = {i: STD.index(c) for i, c in CRIB.items()}

def blocks(n, p, offset):
    out = []
    s = 0
    if offset:
        out.append((0, min(offset, n))); s = offset
    while s < n:
        out.append((s, min(p, n - s))); s += p
    return out

def F(inp, cells, inv, D, p, offset):
    """chiffrement fractionnant : lettres (int) -> lettres ; None si case vide"""
    out = []
    for (s, L) in blocks(len(inp), p, offset):
        digs = []
        for a in range(D):
            digs += [cells[x][a] for x in inp[s:s + L]]
        for j in range(L):
            out.append(inv.get(tuple(digs[D * j:D * j + D])))
    return out

def Finv(outp, cells, inv, D, p, offset):
    res = []
    for (s, L) in blocks(len(outp), p, offset):
        digs = []
        for j in range(L):
            digs += list(cells[outp[s + j]])
        for i in range(L):
            res.append(inv.get(tuple(digs[a * L + i] for a in range(D))))
    return res

def build(ct, known, D, R, p, offset, direction):
    """equations pour la table unique (t=0). ct: liste d'ints. known: pos->int clair.
    direction 'enc': ct = F(clair). 'dec': clair = F(ct)."""
    eqs = []
    n = len(ct)
    for (s, L) in blocks(n, p, offset):
        for k in range(D * L):
            i = k % L; a = k // L; j = k // D; b = k % D
            if direction == "enc":
                if (s + i) in known:
                    eqs.append(((0, known[s + i], a), (0, ct[s + j], b)))
            else:
                if (s + j) in known:
                    eqs.append(((0, known[s + j], b), (0, ct[s + i], a)))
    return eqs

def run_variant(ct, known, D, R, p, offset, direction, nl=26, node_limit=300000):
    eqs = build(ct, known, D, R, p, offset, direction)
    req = [set(range(nl))]
    return solve(1, D, R, [None], req, eqs, node_limit=node_limit)

def variants(maxp=20):
    for p in range(2, maxp + 1):
        for off in range(p):
            for d in ("enc", "dec"):
                yield (p, off, d)
    for d in ("enc", "dec"):
        yield (97, 0, d)

def make_table(D, R, rng, restricted):
    """table aleatoire : 26 lettres. restricted (bifide 6x6) : 25 lettres dans [0,R-1)^D + 1 lettre rare"""
    cellsall = list(itertools.product(range(R), repeat=D))
    if restricted:
        core = [c for c in cellsall if all(x < R - 1 for x in c)]
        rest = [c for c in cellsall if c not in core]
        rng.shuffle(core)
        rare = rng.choice([x for x in range(26) if STD[x] not in "EASTNORHBLICK"])
        others = [x for x in range(26) if x != rare]
        rng.shuffle(others)
        cells = {}
        for x, c in zip(others, core):
            cells[x] = c
        cells[rare] = rng.choice(rest)
        inv = {c: x for x, c in cells.items()}
        return cells, inv, rare
    cs = cellsall[:]
    rng.shuffle(cs)
    cells = {x: cs[x] for x in range(26)}
    inv = {c: x for x, c in cells.items()}
    return cells, inv, None

def make_fake(D, R, p, off, direction, rng, restricted):
    for _ in range(20000):
        cells, inv, rare = make_table(D, R, rng, restricted)
        pl = [rng.randrange(26) for _ in range(97)]
        if rare is not None:
            pl = [x if x != rare else (x + 1) % 26 if (x + 1) % 26 != rare else (x + 2) % 26 for x in pl]
        for i, x in KNOWN.items():
            pl[i] = x
        if direction == "enc":
            ct = F(pl, cells, inv, D, p, off)
        else:
            ct = Finv(pl, cells, inv, D, p, off)
        if None in ct:
            continue
        return pl, ct, cells
    raise RuntimeError("faux chiffre impossible")

def decode_check(ct, tables, D, p, off, direction):
    cells = tables[0]
    inv = {c: s for s, c in cells.items()}
    if direction == "enc":
        pl = Finv(ct, cells, inv, D, p, off)
    else:
        pl = F(ct, cells, inv, D, p, off)
    return pl

def family(name):
    return {"trifid": (3, 3), "bifid6": (2, 6), "bifid5": (2, 5)}[name]

if __name__ == "__main__":
    which = sys.argv[1]
    nfake = int(sys.argv[2]); nshuf = int(sys.argv[3])
    D, R = family(which)
    rng = random.Random(777 + len(which))
    t0 = time.time()
    st = collections.Counter(); reasons = collections.Counter()
    sat_list = []
    for v in variants():
        status, info, tab = run_variant(CTS, KNOWN, D, R, *v)
        st[status] += 1
        if status == "SAT":
            sat_list.append((v, info))
        else:
            reasons[info.split(":")[0].split(" ")[0]] += 1
    print(which, "REEL", dict(st), "variantes", sum(st.values()), "t=%.1f" % (time.time() - t0))
    print("  survivants:", sat_list[:10])
    print("  raisons:", dict(reasons))
    sys.stdout.flush()
    if which == "bifid5":
        sys.exit()
    # temoins
    tot_true = 0; ok_true = 0; dec_ok = 0; fp = 0; fp_tot = 0; unk = 0
    for (p, off) in [(2, 0), (5, 0), (5, 1), (8, 0), (13, 1), (20, 0)]:
        for d in ("enc", "dec"):
            pl, fct, cells = make_fake(D, R, p, off, d, rng, restricted=(which == "bifid6"))
            for v in variants():
                status, info, tab = run_variant(fct, KNOWN, D, R, *v)
                if v == (p, off, d):
                    tot_true += 1
                    ok_true += (status == "SAT")
                    if status == "SAT":
                        dp = decode_check(fct, tab, D, p, off, d)
                        if all(dp[i] == x for i, x in KNOWN.items()):
                            dec_ok += 1
                        else:
                            print("DECODE KO", v)
                    else:
                        print("TEMOIN NON TROUVE", v, status, info)
                else:
                    fp_tot += 1; fp += (status == "SAT"); unk += (status == "UNKNOWN")
    print(which, "TEMOINS vrai variant SAT %d/%d, decodage des 24 cribs OK %d ; autres variantes SAT %d/%d (UNKNOWN %d)" % (ok_true, tot_true, dec_ok, fp, fp_tot, unk))
    sys.stdout.flush()
    # hasard
    hs = 0; ht = 0; hu = 0
    for _ in range(nshuf):
        c = CTS[:]; rng.shuffle(c)
        for v in variants():
            status, info, tab = run_variant(c, KNOWN, D, R, *v)
            ht += 1; hs += (status == "SAT"); hu += (status == "UNKNOWN")
    print(which, "HASARD (chiffre melange): SAT %d/%d (UNKNOWN %d), t=%.1f" % (hs, ht, hu, time.time() - t0))
