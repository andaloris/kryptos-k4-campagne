#!/usr/bin/env python3
# W6-F F1 : temoins plantes (temoins.json, chiffreur Node ecrit a part) pour M1-M6, M3x, M5n, M6n.
# Pour chaque temoin : le modele plante doit etre retrouve sous le BON jeu (et idealement pas sous la base).
# Lit : temoins.json, jeux.json.  Ecrit : f1_temoins_out.txt.
# Lancer : wsl.exe -d Ubuntu-22.04 -- python3 -B /mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W6-F/f1_temoins.py
import sys, os, json
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import mask_f as F
T = [t for t in json.load(open(os.path.join(HERE, "temoins.json"))) if t["famille"] == "F1"]
out = []; nok = 0
def match(hit_pr, pl):
    for k in ("alpha", "p", "p2", "s", "L"):
        if k in hit_pr and hit_pr[k] != pl.get(k):
            return False
    return True
for t in T:
    name = t["modele"]; pl = t["params"]
    res = {}
    for jeu in (0, t["vrai"]["jeu"]):
        hits, ntr, nte = F.run_model(name, t["ct"], F.SETS[jeu])
        res[jeu] = [h for h in hits if match(h[0], pl)], hits, ntr
    gj = t["vrai"]["jeu"]
    found = res[gj][0]
    found0 = res[0][0]
    gtxt = ""
    if t["erreur"] in ("omise", "ajoutee"):
        gs = sorted(set(h[1] for h in found if h[1] is not None))
        gtxt = " g vrai=%s ; g retrouves=%s" % (t["vrai"].get("g"), gs)
    ok = len(found) > 0 and (t["erreur"] == "faux" or name not in ("M5", "M6", "M5n", "M6n") or t["vrai"].get("g") in set(h[1] for h in found))
    nok += ok
    out.append("TEMOIN %s (%s, %s, %s) bon jeu %d : %s%s ; lfp=%s ; sous la base : %s ; autres coherents testables sous le bon jeu : %d (essais %d)" % (
        t["id"], name, {k: v for k, v in pl.items() if k in ("alpha", "p", "p2", "s", "L")}, t["erreur"], gj, "RETROUVE" if ok else "MANQUE", gtxt,
        found[0][2] if found else "-", "trouve aussi" if found0 else "non trouve", len(res[gj][1]) - len(found), res[gj][2]))
    print(out[-1], flush=True)
out.append("TEMOINS F1 : %d/%d retrouves sous le bon jeu" % (nok, len(T)))
open(os.path.join(HERE, "f1_temoins_out.txt"), "w").write("\n".join(out) + "\n")
print(out[-1])
