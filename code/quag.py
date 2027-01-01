# Quagmire I-IV : alphabet clair et alphabet chiffre melanges par mot-cle (tout le dictionnaire des deux cotes),
# cle periodique sur les periodes que les indices laissent ouvertes. Jointure par signature (pas de boucle sur les paires).
import numpy as np, sys
from english_words import get_english_words_set as g

CT_REAL = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR"
CRIBS = {22: "EAST", 26: "NORTHEAST", 64: "BERLIN", 70: "CLOCK"}
K = {s - 1 + i: ch for s, w in CRIBS.items() for i, ch in enumerate(w)}
POS = sorted(K)
STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
EXTRA = """KRYPTOS PALIMPSEST ABSCISSA BERLIN CLOCK BERLINCLOCK SHADOWFORCES LUCIDMEMORY DIGETAL IQLUSION
UNDERGRUUND DESPARATLY LAYERTWO IDBYROWS WELTZEITUHR MENGENLEHREUHR ALEXANDERPLATZ URANIA TUTANKHAMUN
HOWARDCARTER LANGLEY WEBSTER SANBORN SCHEIDT CIA CHECKPOINTCHARLIE EGYPT CAIRO GIZA BERLINWALL""".split()

def mixed(word):
    seen = []
    for ch in word.upper():
        if ch not in seen: seen.append(ch)
    return "".join(seen) + "".join(c for c in STD if c not in seen)

words = set(w.upper() for w in g(["web2"], lower=True, alpha=True) | g(["gcide"], lower=True, alpha=True) if len(w) >= 2)
words |= set(EXTRA) | {"A"}
alph = {}
for w in words:
    a = mixed(w)
    if a not in alph or len(w) < len(alph[a]): alph[a] = w   # garde le mot-cle le plus court
ALPHS = sorted(alph)
N = len(ALPHS)
INV = np.zeros((N, 26), dtype=np.int16)
for n, a in enumerate(ALPHS):
    for i, ch in enumerate(a): INV[n, ord(ch) - 65] = i

def search(ct, periods, name):
    Xp = INV[:, [ord(K[i]) - 65 for i in POS]]
    Xc = INV[:, [ord(ct[i]) - 65 for i in POS]]
    total = 0
    for p in periods:
        first = {}
        oth, fst = [], []
        for n, i in enumerate(POS):
            r = i % p
            if r in first: oth.append(n); fst.append(first[r])
            else: first[r] = n
        Dp = (Xp[:, oth] - Xp[:, fst]) % 26
        Dc = (Xc[:, oth] - Xc[:, fst]) % 26
        for kind, D in (("Vigenere", Dp), ("Beaufort", (-Dp) % 26)):
            table = {}
            for n, row in enumerate(D.astype(np.uint8)): table.setdefault(row.tobytes(), []).append(n)
            hits = []
            for n, row in enumerate(Dc.astype(np.uint8)):
                for m in table.get(row.tobytes(), ()): hits.append((m, n))
            total += len(hits)
            for m, n in hits[:12]:
                Ap, Ac = ALPHS[m], ALPHS[n]
                key = {}
                for i in POS:
                    c, pl = Ac.index(ct[i]), Ap.index(K[i])
                    key[i % p] = (c - pl) % 26 if kind == "Vigenere" else (c + pl) % 26
                out = "".join((Ap[(Ac.index(ch) - key[i % p]) % 26] if kind == "Vigenere" else Ap[(key[i % p] - Ac.index(ch)) % 26])
                              if i % p in key else "." for i, ch in enumerate(ct))
                print(f"  HIT p={p} {kind} clair={alph[Ap]} chiffre={alph[Ac]} contraintes={len(oth)} -> {out}")
            if len(hits) > 12: print(f"  ... {len(hits)} au total pour p={p} {kind}")
    print(f"{name}: {N} alphabets x {N} alphabets, periodes {periods}, {total} compatibles")

# temoin : clair melange par SHADOW, chiffre melange par PALIMPSEST, cle ABSCISSA (p=8)
base = "THEQUICKBROWNFOXJUMPSOVERTHELAZYDOGANDKEEPSRUNNINGTHROUGHTHEFIELDSUNTILNIGHTFALLSOVERTHEQUIETVALLEYBELOW"
pt = list(base[:97])
for i, ch in K.items(): pt[i] = ch
Ap, Ac = mixed("SHADOW"), mixed("PALIMPSEST")
temoin = "".join(Ac[(Ap.index(ch) + Ac.index("ABSCISSA"[i % 8])) % 26] for i, ch in enumerate(pt))
search(temoin, [8], "temoin (attendu: clair=SHADOW chiffre=PALIMPSEST)")
search(CT_REAL, [8, 11, 12, 13, 16], "K4 reel")
