import sys
sys.path.insert(0, "/mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W3-M")
import mask as M
for m in ("M1", "M4"):
    r = M.run(m, M.CT)
    print(m, " ".join("%s%d:%s%.1f" % (pr["alpha"][0], pr["p"], ("C" if ok and inj else ("c" if ok else "-")), l) for pr, ok, inj, l in r))
r = M.run("M5", M.CT)
print("M5 testable range L:", sorted(set(pr["L"] for pr, ok, inj, l in r if l >= 2))[:5], "...", max(pr["L"] for pr, ok, inj, l in r if l >= 2))
# M5 hit details
alpha = M.KRY
print("M5 KRY L52 Q:", [(i + 1, M.CRIBS[i], (alpha.index(M.CT[i]) - alpha.index(M.CT[i - 52])) % 26) for i in M.CPOS if i >= 52])
r = M.run("M2", M.CT)
t = [(pr, l) for pr, ok, inj, l in r if l >= 2]
print("M2 testable max p1+p2:", max(pr["p"] + pr["p2"] for pr, l in t), "min untestable p1+p2:", min(pr["p"] + pr["p2"] for pr, ok, inj, l in r if l < 2))
r = M.run("M6", M.CT)
print("M6 testable L:", sorted(set(pr["L"] for pr, ok, inj, l in r if l >= 2)))
r = M.run("M3", M.CT)
print("M3 untestable p:", sorted(set(pr["p"] for pr, ok, inj, l in r if l < 2)))
