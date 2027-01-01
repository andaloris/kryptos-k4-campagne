#!/usr/bin/env python3
# W6-F F1 : verifie que mask_f.py (jeu 0, K4) redonne EXACTEMENT les sorties de work/W3-M/mask.py pour M1-M6.
# Lit : jeux.json, work/W3-M/mask.py.  Ecrit : f1_valid_out.txt.
# Lancer : wsl.exe -d Ubuntu-22.04 -- python3 -B /mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W6-F/f1_valid.py
import sys, os
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import mask_f as F
W = F.W3M
out = []
allok = True
for m in ("M1", "M2", "M3", "M4", "M5", "M6"):
    orig = W.run(m, W.CT)                                  # [(pr, ok, inj, lfp)]
    st = F.SETS[0]
    mine = []
    hits_mine = F.run_model(m, W.CT, st)[0]
    # comparaison systeme par systeme
    base, usemask = F.BASE[m]
    cribs, L = F.logical(W.CT, st)
    if base in ("M1", "M2", "M3", "M4"):
        L = [ch if i in cribs else "?" for i, ch in enumerate(L)]
    nd = 0
    for (pr, ok, inj, lfp) in orig:
        alpha = F.STD if pr["alpha"] == "STD" else F.KRY
        rows, ncol, mc = F.build(base, L, alpha, cribs, p=pr.get("p", 0), p2=pr.get("p2", 0), s=pr.get("s", 1), L=pr.get("L", 0), mask=usemask)
        ok2, inj2, lfp2, _ = W.analyse(rows, ncol, mc)
        if (ok, inj, round(lfp, 6)) != (ok2, inj2, round(lfp2, 6)):
            nd += 1
    ho = [(pr, round(lfp, 2)) for (pr, ok, inj, lfp) in orig if ok and inj and lfp >= 2]
    hm = [(pr, lfp) for (pr, g, lfp) in hits_mine]
    same = (nd == 0 and ho == hm)
    allok = allok and same
    out.append("%s : %d systemes, differences systeme par systeme : %d ; coherents testables original %d / copie %d ; %s" % (m, len(orig), nd, len(ho), len(hm), "IDENTIQUE" if same else "DIFFERENT"))
out.append("VALIDATION : " + ("IDENTIQUE a mask.py sur M1-M6 (jeu 0, K4)" if allok else "ECART : ne pas utiliser"))
open(os.path.join(HERE, "f1_valid_out.txt"), "w").write("\n".join(out) + "\n")
print("\n".join(out))
