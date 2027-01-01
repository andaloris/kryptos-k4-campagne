#!/usr/bin/env python3
# W6-F F3 : Hill 2x2 et 3x3 (lineaire et affine, alphabets std/KRYPTOS des deux cotes, toutes phases = 40 systemes) sur les 27 jeux.
# Reutilise work/W3-C/hill.py SANS le modifier (importe) : test_system(..., plain_known=...) accepte deja un ensemble de lettres claires connues.
# Jeux 25/26 : le chiffre logique place les lettres du bloc 2 a l'indice physique+delta ; les blocs de Hill n'utilisent que des lettres connues.
# Lit : jeux.json, melanges.txt, temoins.json.  Ecrit : f3_hill23_out.txt, f3_hill23_data.json.
# Lancer : wsl.exe -d Ubuntu-22.04 -- python3 -B /mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W6-F/f3_hill23.py [nmelanges=200]
import sys, os, json, random
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "W3-C"))
import hill as H
J = json.load(open(os.path.join(HERE, "jeux.json")))
STD, KA = H.STD, H.KA
ALPH = {"std": STD, "KA": KA}
COMBOS = [("std", "std"), ("KA", "KA"), ("std", "KA"), ("KA", "std")]
out = []
def log(s):
    out.append(s); print(s, flush=True)

def jeu(ct, st):
    """(ct_logique, plain_known) du jeu st pour le chiffre physique ct."""
    d = st["delta"]; L = ["A"] * 110; known = {}
    for k, pr in enumerate(J["pairs"]):
        if k == st["remove"]:
            continue
        idx = pr["pos"] + d if pr["pos"] >= 63 else pr["pos"]
        L[idx] = ct[pr["pos"]]; known[idx] = pr["p"]
    return "".join(L[:97]), known

def sweep(ct, st, rng):
    ctl, known = jeu(ct, st)
    res = []
    for n in (2, 3):
        for (pn, cn) in COMBOS:
            for phase in range(n):
                for affine in (False, True):
                    r = H.test_system(ctl, n, phase, ALPH[pn], ALPH[cn], affine, rng, plain_known=known)
                    if r["ok"]:
                        res.append((n, phase, pn, cn, affine, r["nblocks"]))
    return res

rng = random.Random(20261214)
# ---- temoins
T = [t for t in json.load(open(os.path.join(HERE, "temoins.json"))) if t["modele"] in ("Hill2", "Hill3")]
nok = 0
for t in T:
    pl = t["params"]; gj = t["vrai"]["jeu"]
    pn = "std" if pl["pa"] == "STD" else "KA"; cn = "std" if pl["ca"] == "STD" else "KA"
    key = (pl["n"], pl["phi"], pn, cn, pl["affine"])
    r_bon = sweep(t["ct"], J["sets"][gj], rng); r_base = sweep(t["ct"], J["sets"][0], rng)
    found = any(x[:5] == key for x in r_bon); found0 = any(x[:5] == key for x in r_base)
    nok += found
    log("TEMOIN %s (%s, n=%d phase=%d %s->%s %s) bon jeu %d : %s ; sous la base : %s ; autres systemes coherents sous le bon jeu : %d" % (
        t["id"], t["erreur"], pl["n"], pl["phi"], pn, cn, "affine" if pl["affine"] else "lineaire", gj, "RETROUVE" if found else "MANQUE", "trouve aussi" if found0 else "non trouve", len(r_bon) - (1 if found else 0)))
log("TEMOINS Hill 2/3 : %d/%d" % (nok, len(T)))
if nok < len(T):
    log("ECHEC des temoins : arret"); open(os.path.join(HERE, "f3_hill23_out.txt"), "w").write("\n".join(out) + "\n"); sys.exit(1)
# ---- K4 + melanges
nm = int(sys.argv[1]) if len(sys.argv) > 1 else 200
cts = [l.strip() for l in open(os.path.join(HERE, "melanges.txt")) if l.strip()][:1 + nm]
data = []
for ci, ct in enumerate(cts):
    data.append([sweep(ct, st, rng) for st in J["sets"]])
def tot(d, js=None):
    return sum(len(h) for j, h in enumerate(d) if js is None or j in js)
groups = {"tous les jeux": None, "base (0)": [0], "retraits (1-24)": list(range(1, 25)), "decalages (25-26)": [25, 26]}
log("systemes par chiffre : %d (27 jeux x 40)" % (27 * 40))
for g, js in groups.items():
    k = tot(data[0], js); sm = [tot(d, js) for d in data[1:]]
    log("[%s] K4 : %d coherents ; melanges (%d) : moy %.3f, max %d, avec au moins un : %d ; rang K4 %d/%d" % (g, k, nm, sum(sm) / len(sm), max(sm), sum(1 for x in sm if x > 0), 1 + sum(1 for x in sm if x >= k), nm + 1))
log("K4, systemes coherents : " + (str([(j, h) for j, h in enumerate(data[0]) if h]) if tot(data[0]) else "AUCUN"))
open(os.path.join(HERE, "f3_hill23_out.txt"), "w").write("\n".join(out) + "\n")
json.dump(data, open(os.path.join(HERE, "f3_hill23_data.json"), "w"))
