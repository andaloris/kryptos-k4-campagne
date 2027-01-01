# Table de quadgrammes anglais a partir du corpus du domaine public (dl/pg*.txt, donnees lues, jamais executees).
# Lettres A-Z seules, espaces et ponctuation retires (comme un chiffre sans separateurs).
import glob, os, re, sys
from collections import Counter

here = os.path.dirname(os.path.abspath(__file__))
counts = Counter()
total_letters = 0
for path in sorted(glob.glob(os.path.join(here, "dl", "pg*.txt"))):
    with open(path, encoding="utf-8", errors="ignore") as f:
        txt = f.read()
    a = txt.find("*** START OF")
    b = txt.find("*** END OF")
    if a >= 0 and b > a:
        txt = txt[txt.index("\n", a) + 1:b]
    s = re.sub("[^A-Z]", "", txt.upper())
    total_letters += len(s)
    for i in range(len(s) - 3):
        counts[s[i:i + 4]] += 1
    print(os.path.basename(path), len(s), "lettres")
out = os.path.join(here, "quadgrams.txt")
with open(out, "w") as f:
    for q, c in counts.most_common():
        f.write("%s %d\n" % (q, c))
print("total", total_letters, "lettres,", len(counts), "quadgrammes distincts ->", out)
