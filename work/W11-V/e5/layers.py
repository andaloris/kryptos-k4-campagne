# K4 : hypotheses "K1/K2 + une couche" SANS transposition.
#  (g) deux substitutions periodiques empilees (periodes p1, p2, alphabets std/KRYPTOS)
#  (h) Vigenere + alphabet masque inconnu (avant ou apres)
import random

CT_REAL = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR"
ALPH = {"std": "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KRYPTOS": "KRYPTOSABCDEFGHIJLMNQUVWXZ"}
IDX = {n: {ch: i for i, ch in enumerate(a)} for n, a in ALPH.items()}
CRIBS = {22: "EAST", 26: "NORTHEAST", 64: "BERLIN", 70: "CLOCK"}
KNOWN = {s - 1 + i: ch for s, w in CRIBS.items() for i, ch in enumerate(w)}
POS = sorted(KNOWN)
TYPES = "VBR"


def enc(t, p, k):
    return (p + k) % 26 if t == "V" else (k - p) % 26 if t == "B" else (p - k) % 26


def key_from(t, p, c):
    return (c - p) % 26 if t == "V" else (c + p) % 26 if t == "B" else (p - c) % 26


def dec(t, c, k):
    return (c - k) % 26 if t == "V" else (k - c) % 26 if t == "B" else (c + k) % 26


def double_layer(ct, p1, p2, a1, t1, a2, t2):
    A1, I1, A2, I2 = ALPH[a1], IDX[a1], ALPH[a2], IDX[a2]
    adj = {}
    for i in POS:
        na, nb = ("a", i % p1), ("b", i % p2)
        adj.setdefault(na, []).append((i, nb))
        adj.setdefault(nb, []).append((i, na))
    seen, comps, sol = set(), 0, {}
    for start in adj:
        if start in seen:
            continue
        comps += 1
        good = None
        for v in range(26):
            val, st, ok = {start: v}, [start], True
            while st and ok:
                n = st.pop()
                for i, m in adj[n]:
                    if n[0] == "a":
                        x = A1[enc(t1, I1[KNOWN[i]], val[n])]
                        need = key_from(t2, I2[x], I2[ct[i]])
                    else:
                        x = A2[dec(t2, I2[ct[i]], val[n])]
                        need = key_from(t1, I1[KNOWN[i]], I1[x])
                    if m in val:
                        if val[m] != need:
                            ok = False
                            break
                    else:
                        val[m] = need
                        st.append(m)
            if ok:
                good = val
                break
        if good is None:
            return None
        seen.update(good)
        sol.update(good)
    return 24 - (len(adj) - comps), sol


def masked(ct, p, a, form):
    # s + sign*k = const   (s : valeur de l'alphabet masque, k : cle periodique)
    I = IDX[a]
    adj = {}
    for i in POS:
        r = ("k", i % p)
        if form == "pre":
            L, const, sign = ("s", KNOWN[i]), I[ct[i]], +1
        else:
            L, pi = ("s", ct[i]), I[KNOWN[i]]
            if form == "postV":
                const, sign = pi, -1
            elif form == "postB":
                const, sign = (-pi) % 26, -1
            else:
                const, sign = pi, +1
        adj.setdefault(L, []).append((r, const, sign))
        adj.setdefault(r, []).append((L, const, sign))
    comps, sol = 0, {}
    for start in adj:
        if start in sol:
            continue
        comps += 1
        val, st = {start: 0}, [start]
        while st:
            n = st.pop()
            for m, const, sign in adj[n]:
                need = ((const - val[n]) * sign) % 26 if n[0] == "s" else (const - sign * val[n]) % 26
                if m in val:
                    if val[m] != need:
                        return None
                else:
                    val[m] = need
                    st.append(m)
        sv = [v for n, v in val.items() if n[0] == "s"]
        if len(set(sv)) != len(sv):
            return None
        sol.update(val)
    return 24 - (len(adj) - comps), sol


def run(ct, name):
    print(f"== {name}")
    n = hits = 0
    for p1 in range(1, 14):
        for p2 in range(1, 14):
            if p1 + p2 > 19:
                continue
            for a1 in ALPH:
                for t1 in TYPES:
                    for a2 in ALPH:
                        for t2 in TYPES:
                            n += 1
                            r = double_layer(ct, p1, p2, a1, t1, a2, t2)
                            if r and r[0] >= 6:
                                hits += 1
                                c, sol = r
                                k1 = "".join(ALPH[a1][sol[("a", x)]] if ("a", x) in sol else "?" for x in range(p1))
                                k2 = "".join(ALPH[a2][sol[("b", x)]] if ("b", x) in sol else "?" for x in range(p2))
                                print(f"  HIT double couche p1={p1} {a1}/{t1} cle~{k1} | p2={p2} {a2}/{t2} cle~{k2} | contraintes={c}")
    print(f"  double couche: {n} combinaisons (p1+p2<=19), {hits} compatibles")
    n = hits = 0
    for a in ALPH:
        for form, pmax in (("pre", 6), ("postV", 5), ("postB", 5), ("postR", 5)):
            for p in range(1, pmax + 1):
                n += 1
                r = masked(ct, p, a, form)
                if r:
                    hits += 1
                    print(f"  HIT alphabet masque {form} alph={a} p={p} contraintes={r[0]}")
    print(f"  alphabet masque: {n} combinaisons, {hits} compatibles")


def plant():
    base = "THEQUICKBROWNFOXJUMPSOVERTHELAZYDOGANDKEEPSRUNNINGTHROUGHTHEFIELDSUNTILNIGHTFALLSOVERTHEQUIETVALLEYBELOW"
    pt = list(base[:97])
    for i, ch in KNOWN.items():
        pt[i] = ch
    return "".join(pt)


if __name__ == "__main__":
    pt = plant()
    # temoin double couche : Vigenere KRYPTOS cle KRYPTOS, puis Beaufort std cle PALIMPSEST
    A1, I1, A2, I2 = ALPH["KRYPTOS"], IDX["KRYPTOS"], ALPH["std"], IDX["std"]
    x = "".join(A1[enc("V", I1[ch], I1["KRYPTOS"[i % 7]])] for i, ch in enumerate(pt))
    c1 = "".join(A2[enc("B", I2[ch], I2["PALIMPSEST"[i % 10]])] for i, ch in enumerate(x))
    run(c1, "temoin double couche (attendu: p1=7 KRYPTOS/V, p2=10 std/B)")
    # temoin alphabet masque : substitution aleatoire puis Vigenere KRYPTOS cle BERLIN
    random.seed(4)
    perm = list(range(26))
    random.shuffle(perm)
    c2 = "".join(A1[(perm[ord(ch) - 65] + I1["BERLIN"[i % 6]]) % 26] for i, ch in enumerate(pt))
    run(c2, "temoin alphabet masque (attendu: pre KRYPTOS p=6)")
    run(CT_REAL, "K4 reel")
