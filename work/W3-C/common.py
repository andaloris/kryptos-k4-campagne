import random
CT = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR"
STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ"
assert len(CT) == 97 and sorted(KA) == sorted(STD)
CRIB = {}
for i, ch in enumerate("EASTNORTHEAST"):
    CRIB[21 + i] = ch
for i, ch in enumerate("BERLINCLOCK"):
    CRIB[63 + i] = ch
assert len(CRIB) == 24
# verifie les chiffres connus
assert "".join(CT[i] for i in range(21, 34)) == "FLRVQQPRNGKSS"
assert "".join(CT[i] for i in range(63, 74)) == "NYPVTTMZFPK"


def fake_plain(rng, n=97):
    p = [rng.choice(STD) for _ in range(n)]
    for i, ch in CRIB.items():
        p[i] = ch
    return p
