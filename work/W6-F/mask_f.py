#!/usr/bin/env python3
# W6-F F1 : rejoue les modeles M1-M6 de work/W3-M/mask.py (E20) sur les 27 jeux de lettres connues.
# Le solveur (solve, forced, analyse : elimination exacte mod 2 et mod 13) est IMPORTE tel quel depuis work/W3-M/mask.py.
# Seules build() et params() sont recopiees ici : build() lit les lettres connues et l'indice de position depuis un jeu
# (au lieu des globales CRIBS/CPOS/LET/N), et gere une lettre chiffree inconnue (None). Rien d'autre ne change.
# Ajouts declares : M3x (progressive sans masque p=1..16, portee E5), M5n et M6n (autoclefs sans masque).
# Lit : jeux.json.  Utilise par f1_valid.py, f1_temoins.py, f1_run.py.   python3 -B (stdlib seule), via WSL.
import sys, json, math, os
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "W3-M"))
import mask as W3M

STD, KRY = W3M.STD, W3M.KRY
J = json.load(open(os.path.join(HERE, "jeux.json")))
PAIRS = J["pairs"]                                  # [{pos, p}] 0-indexe, positions physiques
SETS = J["sets"]
BASE = {"M1": ("M1", True), "M2": ("M2", False), "M3": ("M3", False), "M3x": ("M3", False), "M4": ("M4", True),
        "M5": ("M5", True), "M6": ("M6", True), "M5n": ("M5", False), "M6n": ("M6", False)}

def build(model, ct, alpha, cribs, p=0, p2=0, s=1, L=0, mask=True):
    """Comme W3M.build, mais cribs = {indice logique: lettre claire}, ct = liste de lettres ('?' = inconnue), N = len(ct)."""
    N = len(ct)
    LET = sorted(set(cribs.values()))
    CPOS = sorted(cribs)
    col = {}
    def c(name):
        if name not in col:
            col[name] = len(col)
        return col[name]
    maskcols = [c(("M", x)) for x in LET] if mask else []
    rows = []
    C = [None if ch == "?" else W3M.idx(alpha, ch) for ch in ct]
    def Qterm(i, coef, a, rhs):
        if i in cribs:
            if mask:
                k = c(("M", cribs[i])); a[k] = a.get(k, 0) + coef
            else:
                rhs -= coef * W3M.idx(alpha, cribs[i])
        else:
            k = c(("Q", i)); a[k] = a.get(k, 0) + coef
        return rhs
    positions = range(N) if model == "M6" else CPOS
    for i in positions:
        if C[i] is None:
            continue                                  # lettre chiffree inconnue : pas d'equation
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
                if C[i - L] is None:
                    k = c(("U", i - L)); a[k] = a.get(k, 0) + s
                else:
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

def params(name):
    base, _ = BASE[name]
    if name == "M3x":
        for alpha in ("STD", "KRY"):
            for s in (1, -1):
                for p in range(1, 17):
                    yield dict(alpha=alpha, p=p, s=s)
    else:
        for pr in W3M.params(base):
            yield pr

def logical(ct, st, g=None):
    """Chiffre logique d'un jeu : (cribs, ct_logique, N). g = place de la lettre omise (delta +1, logique 34..63) ou
    position physique de la lettre en trop (delta -1, 34..62). Pour delta = 0, g est ignore."""
    d = st["delta"]; rm = st["remove"]
    cribs = {}; unk = set()
    for k, pr in enumerate(PAIRS):
        idx = pr["pos"] + d if pr["pos"] >= 63 else pr["pos"]
        if k == rm:
            unk.add(idx)
        else:
            cribs[idx] = pr["p"]
    if d == 0:
        L = list(ct)
    elif d == 1:
        L = list(ct[:g]) + ["?"] + list(ct[g:])
    else:
        L = list(ct[:g]) + list(ct[g + 1:])
    for i in unk:
        L[i] = "?"                                      # lettre chiffree retiree : inconnue (contamination de l'autoclef)
    return cribs, L

def gaps(st):
    if st["delta"] == 1:
        return list(range(34, 64))
    if st["delta"] == -1:
        return list(range(34, 63))
    return [None]

def run_model(name, ct, st, min_lfp=2.0, only_g=None):
    """Rend la liste des systemes coherents ET injectifs ET testables (log10(1/FP) >= min_lfp) : [(params, g, lfp)].
    Rend aussi le nombre d'essais (systemes testes, g compris)."""
    base, usemask = BASE[name]
    hits = []; ntr = 0; ntest = 0
    gl = gaps(st) if base in ("M5", "M6") else [None if st["delta"] == 0 else 40]   # M1-M4 : independants de g (une seule valeur factice)
    if only_g is not None:
        gl = [only_g]
    for g in gl:
        cribs, L = logical(ct, st, g if g is not None else 40)
        if base in ("M1", "M2", "M3", "M4"):
            # seules les lettres des positions de crib comptent ; le reste est mis a '?' pour que rien d'autre n'intervienne
            L = [ch if i in cribs else "?" for i, ch in enumerate(L)]
        for pr in params(name):
            alpha = STD if pr["alpha"] == "STD" else KRY
            rows, ncol, mc = build(base, L, alpha, cribs, p=pr.get("p", 0), p2=pr.get("p2", 0), s=pr.get("s", 1), L=pr.get("L", 0), mask=usemask)
            ok, inj, lfp, _ = W3M.analyse(rows, ncol, mc)
            ntr += 1
            if lfp >= min_lfp:
                ntest += 1
                if ok and inj:
                    hits.append((pr, g if (g is not None and base in ("M5", "M6")) else None, round(lfp, 2)))
    return hits, ntr, ntest
