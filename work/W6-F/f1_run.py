#!/usr/bin/env python3
# W6-F F1 : lance les 9 modeles (M1-M6, M3x, M5n, M6n) sur K4 et ses melanges, pour les 27 jeux. Points de reprise : f1_run_w<k>.jsonl.
# Lit : melanges.txt (ligne 1 = K4), jeux.json.  Ecrit : f1_run_w<k>.jsonl (une ligne par (chiffre, jeu)), f1_run_w<k>.log.
# Lancer (3 processus, nice) : voir lancer_f1.ps1.  Usage : python3 -B f1_run.py <k> <nworkers> <nmelanges>
import sys, os, json, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import mask_f as F
k = int(sys.argv[1]); nw = int(sys.argv[2]); nm = int(sys.argv[3])
cts = [l.strip() for l in open(os.path.join(HERE, "melanges.txt")) if l.strip()][:1 + nm]
fn = os.path.join(HERE, "f1_run_w%d.jsonl" % k)
done = set()
if os.path.exists(fn):
    for l in open(fn):
        try:
            d = json.loads(l); done.add((d["ct"], d["set"]))
        except Exception:
            pass
MODELS = ["M1", "M2", "M3", "M3x", "M4", "M5", "M6", "M5n", "M6n"]
f = open(fn, "a")
t0 = time.time()
for ci, ct in enumerate(cts):
    if ci % nw != k:
        continue
    for si, st in enumerate(F.SETS):
        if (ci, si) in done:
            continue
        hits = []; ntr = 0; nte = 0
        for m in MODELS:
            h, a, b = F.run_model(m, ct, st)
            ntr += a; nte += b
            for (pr, g, lfp) in h:
                hits.append([m, pr, g, lfp])
        f.write(json.dumps({"ct": ci, "set": si, "hits": hits, "ntr": ntr, "nte": nte}) + "\n"); f.flush()
    open(os.path.join(HERE, "f1_run_w%d.log" % k), "a").write("ct %d fini a %.0f s\n" % (ci, time.time() - t0))
