#!/usr/bin/env python3
# driver_E20.py -- audit de work/W3-M/mask.py (E20), SANS le modifier : on l'importe (python3 -B, pas de __pycache__ ecrit).
# Lit : work/W5-A/temoins_E20.json (ct, model, alpha, p/L/s). Ecrit : work/W5-A/verif_E20_out.txt, k4_testable_E20.txt.
# Lancer (depuis Windows) : wsl.exe -d Ubuntu-22.04 -- python3 -B /mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W5-A/driver_E20.py [k4list|wit [fichier.json]]
import sys, json
BASE = "/mnt/c/Users/utilisateur/Desktop/k4-campagne/work/"
sys.path.insert(0, BASE + "W3-M")
sys.dont_write_bytecode = True
import mask

def key(pr):
    return (pr["alpha"], pr.get("p"), pr.get("L"), pr.get("s"))

if sys.argv[1] == "k4list":
    out = []
    for m in ("M1", "M4", "M5"):
        res = mask.run(m, mask.CT)
        test = [(r[0], r[1] and r[2], round(r[3], 1)) for r in res if r[3] >= 2]
        out.append("%s : %d parametres, %d testables (FP<=1e-2) ; coherents testables : %s" % (m, len(res), len(test), [t[0] for t in test if t[1]]))
        if m == "M5":
            out.append("  M5 L testables par alphabet : " + str(sorted(set((t[0]["alpha"], t[0]["L"], t[0]["s"]) for t in test))[:400]))
        else:
            out.append("  %s p testables : %s" % (m, sorted(set((t[0]["alpha"], t[0]["p"]) for t in test))))
    open(BASE + "W5-A/k4_testable_E20.txt", "w").write("\n".join(out) + "\n")
    print("\n".join(out))
else:
    fn = sys.argv[2] if len(sys.argv) > 2 else "temoins_E20.json"
    W = json.load(open(BASE + "W5-A/" + fn))
    lines = []
    for wt in W:
        res = mask.run(wt["model"], wt["ct"])
        want = dict(alpha=wt["alpha_tag"], p=wt.get("p"), L=wt.get("L"), s=wt.get("s"))
        found = None
        for pr, ok, inj, lfp in res:
            if pr["alpha"] == wt["alpha_tag"] and pr.get("p") == wt.get("p") and pr.get("L") == wt.get("L") and (wt.get("s") is None or pr.get("s") == wt["s"]):
                found = (ok, inj, lfp)
        nconsistent = sum(1 for pr, ok, inj, lfp in res if ok and inj and lfp >= 2)
        lines.append("%s %s alpha=%s p=%s L=%s s=%s : programme -> coherent=%s injectif=%s log10(1/FP)=%s ; autres parametres coherents testables : %d / %d" %
                     (wt["id"], wt["model"], wt["alpha_tag"], wt.get("p"), wt.get("L"), wt.get("s"), found and found[0], found and found[1], found and round(found[2], 1), nconsistent - (1 if found and found[0] and found[1] and found[2] >= 2 else 0), len(res)))
    open(BASE + "W5-A/verif_" + fn.replace("temoins_", "").replace(".json", "") + "_out.txt", "w").write("\n".join(lines) + "\n")
    print("\n".join(lines))
