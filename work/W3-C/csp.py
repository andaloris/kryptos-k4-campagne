import sys, itertools
sys.setrecursionlimit(10000)

def solve(T, D, R, fixed, required, eqs, node_limit=1500000, want_tables=True):
    """CSP exact. Tables t=0..T-1, D axes, rayon R. fixed[t] = dict sym->tuple ou None.
    required[t] = ensemble de symboles (entiers) qui doivent occuper une case distincte.
    eqs = liste de ((t,s,a),(t,s,a)) : egalite de coordonnees.
    Retourne (statut, info, tables) statut in SAT/UNSAT/UNKNOWN."""
    ncell = R ** D
    cap = R ** (D - 1)
    required = [set(r) for r in required]
    for (t1, s1, a1), (t2, s2, a2) in eqs:
        if fixed[t1] is None: required[t1].add(s1)
        if fixed[t2] is None: required[t2].add(s2)
    for t in range(T):
        if fixed[t] is None and len(required[t]) > ncell:
            return "UNSAT", "pigeonhole table %d: %d lettres > %d cases" % (t, len(required[t]), ncell), None
    # union-find
    parent = {}
    def find(x):
        parent.setdefault(x, x)
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    def union(x, y):
        a, b = find(x), find(y)
        if a != b: parent[a] = b
    def node(t, s, a):
        if fixed[t] is not None:
            return ("K", fixed[t][s][a])
        return (t, s, a)
    for v1, v2 in eqs:
        union(node(*v1), node(*v2))
    classes = {}
    for x in list(parent.keys()):
        classes.setdefault(find(x), []).append(x)
    cls_members = []   # classes assignables
    cls_const = []
    var2cls = {}
    for root, mem in classes.items():
        ks = set(m[1] for m in mem if m[0] == "K")
        if len(ks) > 1:
            return "UNSAT", "conflit de constantes %s" % sorted(ks), None
        vm = [m for m in mem if m[0] != "K"]
        if not vm:
            continue
        if len(vm) == 1 and not ks:
            continue  # variable libre
        cid = len(cls_members)
        cls_members.append(vm)
        cls_const.append(next(iter(ks)) if ks else None)
        for m in vm:
            var2cls[m] = cid
    nfree_tables = [t for t in range(T) if fixed[t] is None]
    # nb d'axes assignables par (t,s)
    nassign = {}
    for t in nfree_tables:
        for s in required[t]:
            nassign[(t, s)] = sum(1 for a in range(D) if (t, s, a) in var2cls)
    # etat
    val = [None] * len(cls_members)
    coords = {(t, s): [None] * D for t in nfree_tables for s in required[t]}
    counts = {(t, a): [0] * R for t in nfree_tables for a in range(D)}
    used = {t: {} for t in nfree_tables}
    nodes = [0]
    sol = [None]

    def assign(c, v):
        """retourne liste d'annulation ou None si conflit"""
        undo = []
        ok = True
        for (t, s, a) in cls_members[c]:
            coords[(t, s)][a] = v
            counts[(t, a)][v] += 1
            undo.append((t, s, a, v))
            if counts[(t, a)][v] > cap:
                ok = False
        if ok:
            for (t, s, a) in cls_members[c]:
                if nassign[(t, s)] == D and all(x is not None for x in coords[(t, s)]):
                    key = tuple(coords[(t, s)])
                    o = used[t].get(key)
                    if o is not None and o != s:
                        ok = False; break
                    used[t][key] = s
        val[c] = v
        return undo, ok

    def unassign(c, undo):
        for (t, s, a, v) in undo:
            key = tuple(coords[(t, s)])
            if nassign[(t, s)] == D and None not in key and used[t].get(key) == s:
                del used[t][key]
        for (t, s, a, v) in undo:
            counts[(t, a)][v] -= 1
            coords[(t, s)][a] = None
        val[c] = None

    def matching():
        res = {}
        for t in nfree_tables:
            syms = sorted(required[t])
            adj = []
            for s in syms:
                cs = coords[(t, s)]
                opts = [()]
                lst = []
                for cell in itertools.product(range(R), repeat=D):
                    if all(cs[a] is None or cs[a] == cell[a] for a in range(D)):
                        lst.append(cell)
                adj.append(lst)
            matchc = {}
            def try_(i, seen):
                for cell in adj[i]:
                    if cell in seen: continue
                    seen.add(cell)
                    if cell not in matchc or try_(matchc[cell], seen):
                        matchc[cell] = i
                        return True
                return False
            for i in range(len(syms)):
                if not try_(i, set()):
                    return None
            res[t] = {syms[i]: cell for cell, i in matchc.items()}
        return res

    # affectations des classes constantes
    for c in range(len(cls_members)):
        if cls_const[c] is not None:
            u, ok = assign(c, cls_const[c])
            if not ok:
                return "UNSAT", "capacite/injectivite violee par constantes", None
    todo = [c for c in range(len(cls_members)) if cls_const[c] is None]
    todo.sort(key=lambda c: -len(cls_members[c]))
    has_fixed = any(f is not None for f in fixed)

    def dfs(k, maxused):
        nodes[0] += 1
        if nodes[0] > node_limit:
            return "UNKNOWN"
        if k == len(todo):
            m = matching()
            if m is None:
                return False
            sol[0] = m
            return True
        c = todo[k]
        top = R if has_fixed else min(R, maxused + 2)
        for v in range(top):
            undo, ok = assign(c, v)
            if ok:
                r = dfs(k + 1, max(maxused, v))
                if r is True or r == "UNKNOWN":
                    return r
            unassign(c, undo)
        return False
    r = dfs(0, -1)
    info = "noeuds=%d classes=%d (const %d)" % (nodes[0], len(cls_members), sum(1 for x in cls_const if x is not None))
    if r is True:
        return "SAT", info, sol[0]
    if r == "UNKNOWN":
        return "UNKNOWN", info, None
    return "UNSAT", info, None
