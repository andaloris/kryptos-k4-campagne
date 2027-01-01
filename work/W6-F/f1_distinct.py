#!/usr/bin/env python3
# W6-F F1 : coincidences DISTINCTES (modele + parametres, fusionnees entre jeux et entre ecarts g) pour K4 et chaque melange termine.
# Lit f1_run_w*.jsonl ; ecrit f1_distinct_out.txt.  Lancer : python3 -B f1_distinct.py
import os, json, glob, collections
HERE = os.path.dirname(os.path.abspath(__file__))
rows = collections.defaultdict(dict)
for fn in glob.glob(os.path.join(HERE, "f1_run_w*.jsonl")):
    for l in open(fn):
        try: d = json.loads(l)
        except Exception: continue
        rows[d["ct"]][d["set"]] = d
full = sorted(c for c in rows if len(rows[c]) == 27)
out = []
def log(s): out.append(s); print(s)
def dist(ct):
    D = collections.defaultdict(lambda: [set(), 0, 0])   # cle -> [jeux, lfp min, lfp max]
    for s, r in rows[ct].items():
        for m, pr, g, lfp in r["hits"]:
            k = (m, pr.get("alpha"), pr.get("p"), pr.get("p2"), pr.get("L"), pr.get("s"))
            e = D[k]; e[0].add(s); e[1] = lfp if not e[1] else min(e[1], lfp); e[2] = max(e[2], lfp)
    return D
log("chiffres complets : %s" % full)
for c in full:
    D = dist(c); tot = sum(len(r["hits"]) for r in rows[c].values())
    log("ct %d (%s) : hits bruts %d ; coincidences distinctes %d ; dont lfp max >= 4 : %d ; lfp max global %.2f" % (c, "K4" if c == 0 else "melange", tot, len(D), sum(1 for e in D.values() if e[2] >= 4), max([e[2] for e in D.values()] or [0])))
log("")
log("K4 : coincidences distinctes (modele, alpha, p, p2, L, s) : jeux ou elle apparait ; log10(1/FP) min-max ; FP chance max")
for k, e in sorted(dist(0).items(), key=lambda kv: -kv[1][2]):
    log("  %s : jeux %s ; lfp %.2f-%.2f ; FP par hasard %.1e (ce seul parametre, un jeu)" % (k, sorted(e[0]), e[1], e[2], 10 ** -e[1]))
sm = [c for c in full if c != 0]
if sm:
    nd = [len(dist(c)) for c in sm]; k = len(dist(0))
    log("")
    log("Distinctes : K4 = %d ; melanges %s ; rang K4 %d/%d" % (k, nd, 1 + sum(1 for x in nd if x >= k), len(nd) + 1))
open(os.path.join(HERE, "f1_distinct_out.txt"), "w").write("\n".join(out) + "\n")
