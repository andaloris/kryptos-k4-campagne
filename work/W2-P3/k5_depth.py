# MODE D'EMPLOI (W2-P3) - attaque "K4 et K5 en profondeur"
# 1. python3 k5_depth.py --k5 <97 lettres A-Z>      : rapport complet sur le vrai K5 (parties 1, 2, 3).
#    Options : --drag mots.txt (un mot par ligne ; sinon liste interne)  --corpus texte.txt (quadrigrammes)  --top N
# 2. python3 k5_depth.py --temoin                    : rejoue les temoins plantes (doit afficher TEMOIN OK).
# 3. Lire d'abord la partie 1 : si C4==C5 sur 64-74 (BERLINCLOCK, meme position selon la lettre de Sanborn), la
#    cle ne depend que de la position ; sinon l'hypothese "profondeur" est morte et les parties 2-3 sont sans objet.
# Bibliotheque standard seule. Positions 1-indexees. Aucun reseau, aucun fichier ecrit.
import sys, math, random, argparse

K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR"
CRIBS = {22: "EASTNORTHEAST", 64: "BERLINCLOCK"}
STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ"

def crib_map(cribs=CRIBS):
    m = {}
    for s, w in cribs.items():
        for j, ch in enumerate(w):
            m[s + j] = ch
    return m

# ---------- tableaux: (nom, chiffrer(p,k), dechiffrer(c,k), cle(c,p)) sur un alphabet ----------
def variants():
    out = []
    for an, A in (("std", STD), ("KRY", KRY)):
        ix = {ch: i for i, ch in enumerate(A)}
        def mk(kind, A=A, ix=ix):
            if kind == "Vig":
                return (lambda p, k: A[(ix[p] + ix[k]) % 26], lambda c, k: A[(ix[c] - ix[k]) % 26],
                        lambda c, p: A[(ix[c] - ix[p]) % 26])
            if kind == "Beau":
                return (lambda p, k: A[(ix[k] - ix[p]) % 26], lambda c, k: A[(ix[k] - ix[c]) % 26],
                        lambda c, p: A[(ix[c] + ix[p]) % 26])
            return (lambda p, k: A[(ix[p] - ix[k]) % 26], lambda c, k: A[(ix[c] + ix[k]) % 26],
                    lambda c, p: A[(ix[p] - ix[c]) % 26])
        for kind in ("Vig", "Beau", "Var"):
            e, d, k = mk(kind)
            out.append((kind + "-" + an, e, d, k))
    return out

# ---------- notation anglaise ----------
FREQ = dict(zip(STD, [8.17,1.49,2.78,4.25,12.70,2.23,2.02,6.09,6.97,0.15,0.77,4.03,2.41,6.75,7.51,1.93,0.10,
                      5.99,6.33,9.06,2.76,0.98,2.36,0.15,1.97,0.07]))
LOGF = {c: math.log(v / 100) for c, v in FREQ.items()}
WORDS = """THE AND THAT HAVE FOR NOT WITH YOU THIS BUT HIS FROM THEY SAY HER SHE WILL ONE ALL WOULD THERE THEIR WHAT
OUT ABOUT WHO GET WHICH WHEN MAKE CAN LIKE TIME JUST HIM KNOW TAKE INTO YEAR YOUR SOME COULD THEM SEE OTHER THAN THEN
NOW LOOK ONLY COME ITS OVER THINK ALSO BACK AFTER USE TWO HOW OUR WORK FIRST WELL WAY EVEN WANT BECAUSE ANY THESE GIVE
DAY MOST WAS WERE BEEN HAD HAS ARE EAST WEST NORTH SOUTH NORTHEAST BERLIN CLOCK WALL EGYPT CAIRO TOMB SLOWLY BURIED
SECRET MESSAGE DELIVER DELIVERED LOCATION SHADOW LIGHT UNDERGROUND MAGNETIC FIELD INVISIBLE DESPARATLY CHAMBER
CANDLE PASSAGE WORLD TIME ZONE HOUR MINUTE DEGREES SECONDS LATITUDE LONGITUDE FEET YARDS DISTANCE POINT KEY CODE
LAYER POSITION NEAR BENEATH UNDER ABOVE BETWEEN WHERE HERE THERE SOMEWHERE OUT BURIED IT REMAINS FOUND FIND
""".split()

class Scorer:
    def __init__(self, corpus=None):
        self.q = None
        if corpus:
            txt = "".join(ch for ch in open(corpus, encoding="utf-8", errors="ignore").read().upper() if ch in FREQ)
            cnt = {}
            for i in range(len(txt) - 3):
                g = txt[i:i + 4]; cnt[g] = cnt.get(g, 0) + 1
            n = sum(cnt.values())
            self.q = {g: math.log(v / n) for g, v in cnt.items()}
            self.qfloor = math.log(0.01 / n)
    def __call__(self, s):
        if self.q and len(s) >= 4:
            return sum(self.q.get(s[i:i + 4], self.qfloor) for i in range(len(s) - 3)) / (len(s) - 3)
        mono = sum(LOGF[c] for c in s) / len(s)
        bonus = sum(len(w) for w in WORDS if len(w) >= 3 and w in s) / len(s)
        return mono + 2.0 * bonus

# ---------- partie 1 : comparaison position par position ----------
def binom_tail(n, k, p):
    return sum(math.comb(n, j) * p**j * (1 - p)**(n - j) for j in range(k, n + 1))

def part1(c4, c5, cm):
    eq = [i + 1 for i in range(97) if c4[i] == c5[i]]
    p = 1 / 26
    eq_crib = [i for i in eq if i in cm]
    eq_bc = [i for i in eq if 64 <= i <= 74]
    r = {"eq_all": eq, "p_all": binom_tail(97, len(eq), p), "eq_crib": eq_crib,
         "p_crib": binom_tail(len(cm), len(eq_crib), p), "eq_bc": eq_bc, "p_bc": binom_tail(11, len(eq_bc), p)}
    print("== Partie 1 : egalites C4[i]==C5[i] ==")
    print(f"  toutes positions : {len(eq)}/97 (attendu 3.7)  p(hasard)={r['p_all']:.2e}  positions={eq}")
    print(f"  24 positions connues : {len(eq_crib)}/24 (attendu 0.9)  p={r['p_crib']:.2e}")
    print(f"  64-74 (BERLINCLOCK) : {len(eq_bc)}/11  p={r['p_bc']:.2e}")
    if len(eq_bc) == 11:
        print("  => 11/11 : compatible avec une cle dependant de la position seule (profondeur). Parties 2-3 pertinentes.")
    else:
        print("  => si K5 contient bien BERLINCLOCK en 64-74 en CLAIR, une substitution dependant de la position seule")
        print("     donnerait 11/11. Ici non : profondeur exclue (sous cette lecture de la lettre).")
    return r

# ---------- partie 2 : meme cle de position, tableau connu ----------
def part2(c4, c5, cm, scorer, drag_words, top):
    print("== Partie 2 : meme flux de cle, tableau connu (6 variantes) ==")
    res = []
    for name, enc, dec, key in variants():
        rec = {i: dec(c5[i - 1], key(c4[i - 1], cm[i])) for i in sorted(cm)}
        s = "".join(rec[i] for i in sorted(cm))
        res.append((scorer(s), name, s, rec))
    res.sort(reverse=True)
    for sc, name, s, _ in res:
        print(f"  {name:9s} clair K5 aux 24 positions : {s[:13]}|{s[13:]}  score={sc:.2f}")
    # crib-dragging : mot w au clair de l'un -> fragment du clair de l'autre (meme cle)
    print(f"  crib-dragging ({len(drag_words)} mots x 97 positions x 6 variantes x 2 sens), {top} meilleurs :")
    hits = []
    for name, enc, dec, key in variants():
        for w in drag_words:
            L = len(w)
            for s0 in range(97 - L + 1):
                for src, dst, lab in ((c4, c5, "K4->K5"), (c5, c4, "K5->K4")):
                    # respecter les cribs connus de K4 si le mot est pose dans K4
                    if lab == "K4->K5" and any((s0 + j + 1) in cm and cm[s0 + j + 1] != w[j] for j in range(L)):
                        continue
                    # ignorer les zones ou C4==C5 (le mot se recopie lui-meme : aucune information)
                    if sum(c4[s0 + j] == c5[s0 + j] for j in range(L)) * 2 > L:
                        continue
                    frag = "".join(dec(dst[s0 + j], key(src[s0 + j], w[j])) for j in range(L))
                    hits.append((scorer(frag), name, lab, s0 + 1, w, frag))
    hits.sort(reverse=True)
    for h in hits[:top]:
        print(f"    {h[0]:6.2f} {h[1]:9s} {h[2]} pos {h[3]:2d} {h[4]} -> {h[5]}")
    return res

# ---------- partie 3 : substitutions par position inconnues : seules les egalites comptent ----------
def part3(c4, c5, cm):
    print("== Partie 3 : alphabets inconnus par position (seules les egalites) ==")
    out = []
    for i in range(1, 98):
        if c4[i - 1] == c5[i - 1]:
            out.append(cm.get(i, "=") if i in cm else "=")
        else:
            out.append(("~" + cm[i]) if i in cm else ".")
    known = {i: cm[i] for i in cm if c4[i - 1] == c5[i - 1]}
    excl = {i: cm[i] for i in cm if c4[i - 1] != c5[i - 1]}
    print(f"  P5 connu (= P4) aux positions : {sorted(known)} -> {''.join(known[i] for i in sorted(known))}")
    print(f"  P5[i] != P4[i] aux {len(excl)} autres positions connues (exclusion d'une lettre chacune)")
    print("  masque hors cribs ('=' : P5==P4 ; '.' : P5!=P4) : " +
          "".join("=" if c4[i] == c5[i] else "." for i in range(97)))
    return known

def run(c5, args, quiet=False):
    c5 = "".join(ch for ch in c5.upper() if ch.isalpha())
    assert len(c5) == 97, f"K5 doit faire 97 lettres, recu {len(c5)}"
    cm = crib_map()
    scorer = Scorer(args.corpus)
    words = WORDS if not args.drag else [w.strip().upper() for w in open(args.drag) if w.strip().isalpha()]
    words = sorted(set(w for w in words if 4 <= len(w) <= 13))
    r1 = part1(args.c4, c5, cm)
    r2 = part2(args.c4, c5, cm, scorer, words, args.top)
    r3 = part3(args.c4, c5, cm)
    return r1, r2, r3

# ---------- temoins ----------
P1 = ("THEMESSAGEWASLEFTFORYOUEASTNORTHEASTOFTHEPOOLBENEATHTHESTONESWHERETHEBERLINCLOCKSTANDSINTHESQUAREX")
P2A = ("ITISBURIEDOUTTHERESOMEWHERENEARTHESHADOWOFTHEOLDWALLANDTHEMAPSHOWSTHEBERLINCLOCKTOWERSOUTHOFRIVERS")
P2B = ("WEDELIVEREDTHEMESSAGETOTHECAPTAINATDAWNANDTHENWAITEDINSILENCEFORTHEREPLYTHATNEVERCAMEBACKTOUSTODAY")

def temoin(args):
    # Fix P1 so cribs sit at 22-34 and 64-74 exactly
    p1 = list(("X" * 97))
    filler = "THEMESSAGEWASLEFTFORYOUOFTHEPOOLBENEATHTHESTONESWHERETHEFAMOUSOLDBRIDGESTANDSACROSSTHERIVERTODAYXXXXXXXXXX"
    fi = iter(filler)
    for i in range(1, 98):
        p1[i - 1] = crib_map()[i] if i in crib_map() else next(fi)
    p1 = "".join(p1)
    ok = True
    for lab, p2, bc in (("A (K5 contient BERLINCLOCK en 64-74)", P2A, True), ("B (K5 sans BERLINCLOCK)", P2B, False)):
        p2 = (p2 + "X" * 97)[:97]
        if bc:
            p2 = p2[:63] + "BERLINCLOCK" + p2[74:]
        rng = random.Random(12345)
        ks = "".join(rng.choice(STD) for _ in range(97))
        for vname, enc, dec, key in variants():
            c4 = "".join(enc(p1[i], ks[i]) for i in range(97))
            c5 = "".join(enc(p2[i], ks[i]) for i in range(97))
            cm = crib_map()
            assert all(c4[i - 1] == enc(cm[i], ks[i - 1]) for i in cm)
            # partie 2 sans impression
            best = None
            for name, e2, d2, k2 in variants():
                rec = "".join(d2(c5[i - 1], k2(c4[i - 1], cm[i])) for i in sorted(cm))
                if name == vname:
                    truth = "".join(p2[i - 1] for i in sorted(cm))
                    good = rec == truth
            # partie 1 / 3
            eqbc = sum(c4[i] == c5[i] for i in range(63, 74))
            p3ok = all((c4[i - 1] == c5[i - 1]) == (p1[i - 1] == p2[i - 1]) for i in range(1, 98))
            ok &= good and p3ok and (eqbc == 11) == bc
            if vname == "Vig-KRY":
                print(f"temoin {lab} [{vname}] : clair K5 retrouve aux 24 positions={good} ; egalites 64-74={eqbc}/11 ;"
                      f" masque egalites exact={p3ok}")
    # temoin partie 3 avec alphabets aleatoires par position
    rng = random.Random(7)
    perms = [rng.sample(STD, 26) for _ in range(97)]
    p2 = (P2A + "X" * 97)[:97]; p2 = p2[:63] + "BERLINCLOCK" + p2[74:]
    c4 = "".join(perms[i][STD.index(p1[i])] for i in range(97))
    c5 = "".join(perms[i][STD.index(p2[i])] for i in range(97))
    known = {i: crib_map()[i] for i in crib_map() if c4[i - 1] == c5[i - 1]}
    g = all(p2[i - 1] == ch for i, ch in known.items()) and all(i in known for i in range(64, 75))
    ok &= g
    print(f"temoin alphabets aleatoires par position : {len(known)} lettres de K5 deduites, toutes justes={g}")
    # temoin complet avec impression (Vig-KRY, cas A)
    if not args.quiet:
        A = variants()[3]
        ks = "".join(random.Random(12345).choice(STD) for _ in range(97))
        args.c4 = "".join(A[1](p1[i], ks[i]) for i in range(97))
        run("".join(A[1](p2[i], ks[i]) for i in range(97)), args)
        print("  (vrai clair K5 du temoin aux 24 positions : " + "".join(p2[i - 1] for i in sorted(crib_map())) + ")")
    print("TEMOIN OK" if ok else "TEMOIN ECHEC")
    return ok

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--k5"); ap.add_argument("--temoin", action="store_true")
    ap.add_argument("--drag"); ap.add_argument("--corpus"); ap.add_argument("--top", type=int, default=15)
    ap.add_argument("--quiet", action="store_true"); ap.add_argument("--c4", default=K4)
    a = ap.parse_args()
    if a.temoin:
        sys.exit(0 if temoin(a) else 1)
    elif a.k5:
        run(a.k5, a)
    else:
        ap.print_help()
