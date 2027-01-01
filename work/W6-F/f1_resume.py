#!/usr/bin/env python3
# W6-F F1 : agrege f1_run_w*.jsonl -> f1_out.txt (K4 contre melanges, par groupe de jeux et par modele).
# Un "systeme" = (modele, parametres) coherent + injectif + testable (FP <= 1e-2) dans un jeu ; l'ecart g (jeux 25/26) est replie.
# Lancer : python3 -B f1_resume.py   (WSL ou tout python3)
import sys, os, json, glob, collections
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
rows = collections.defaultdict(dict)   # rows[ct][set] = rec
for fn in glob.glob(os.path.join(HERE, "f1_run_w*.jsonl")):
    for l in open(fn):
        try:
            d = json.loads(l)
        except Exception:
            continue
        rows[d["ct"]][d["set"]] = d
full = sorted(c for c in rows if len(rows[c]) == 27)
out = []
def log(s):
    out.append(s); print(s)
def key(h):
    pr = h[1]
    return (h[0], pr.get("alpha"), pr.get("p"), pr.get("p2"), pr.get("L"), pr.get("s"))
def systems(ct, sets):
    """systemes uniques (jeu, modele, params) avec leur meilleur lfp"""
    res = {}
    for s in sets:
        for h in rows[ct][s]["hits"]:
            k = (s,) + key(h)
            res[k] = max(res.get(k, 0), h[3])
    return res
GROUPS = [("tous les jeux", range(27)), ("base (0)", [0]), ("retraits (1-24)", range(1, 25)), ("decalages (25-26)", [25, 26])]
log("F1 : chiffres complets (27 jeux) : %d (K4 present : %s) ; melanges : %d" % (len(full), 0 in full, len([c for c in full if c != 0])))
if 0 not in full or len(full) < 31:
    log("ATTENTION : calcul incomplet (K4 + 30 melanges attendus)")
ntr = sum(rows[0][s]["ntr"] for s in rows[0]) if 0 in rows else 0
nte = sum(rows[0][s]["nte"] for s in rows[0]) if 0 in rows else 0
log("essais K4 (systemes construits, g compris) : %d ; testables (FP<=1e-2) : %d" % (ntr, nte))
sh = [c for c in full if c != 0]
for gname, gs in GROUPS:
    stat = {}
    for c in full:
        sy = systems(c, gs)
        stat[c] = (len(sy), sum(1 for v in sy.values() if v >= 4), sum(1 for v in sy.values() if v >= 6), max(sy.values()) if sy else 0)
    if 0 not in stat:
        continue
    lab = ["H (coherents testables)", "H4 (FP<=1e-4)", "H6 (FP<=1e-6)", "lfp max"]
    for i in range(4):
        k = stat[0][i]; sm = [stat[c][i] for c in sh]
        if not sm:
            continue
        log("[%s] %s : K4 = %s ; melanges moy %.2f, max %s ; rang K4 (1 = le plus haut, ex aequo compte) %d/%d" % (gname, lab[i], k, sum(sm) / len(sm), max(sm), 1 + sum(1 for x in sm if x >= k), len(sm) + 1))
# par modele (tous jeux)
log("")
log("Par modele (tous jeux, systemes uniques) : K4 / moyenne des melanges / max des melanges")
for m in ["M1", "M2", "M3", "M3x", "M4", "M5", "M6", "M5n", "M6n"]:
    cnt = {c: sum(1 for k in systems(c, range(27)) if k[1] == m) for c in full}
    sm = [cnt[c] for c in sh]
    if 0 in cnt and sm:
        log("  %-4s K4 %3d / moy %.2f / max %d" % (m, cnt[0], sum(sm) / len(sm), max(sm)))
log("")
if 0 in rows:
    log("K4 : systemes coherents testables, avec FP (jeu, modele, parametres, log10(1/FP)) :")
    sy = systems(0, range(27))
    for k, v in sorted(sy.items(), key=lambda kv: -kv[1]):
        log("  jeu %2d %-4s alpha=%s p=%s p2=%s L=%s s=%s  lfp=%.2f" % (k[0], k[1], k[2], k[3], k[4], k[5], k[6], v))
    if not sy:
        log("  AUCUN")
open(os.path.join(HERE, "f1_out.txt"), "w").write("\n".join(out) + "\n")
