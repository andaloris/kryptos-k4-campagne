import glob, re, os
D = '/mnt/c/Users/utilisateur/Desktop/k4-campagne/'
words = set()
for f in glob.glob(D + 'work/W2-P4/dl/pg*.txt'):
    with open(f, encoding='utf-8', errors='ignore') as fh:
        for w in re.findall(r'[A-Za-z]+', fh.read()):
            if len(w) >= 3:
                words.add(w.upper())
extra = """KRYPTOS PALIMPSEST ABSCISSA BERLIN CLOCK EGYPT SANBORN SCHEIDT LANGLEY WEBSTER SHADOW ILLUSION IQLUSION
UNDERGRUUND DESPARATLY CARTER TUTANKHAMUN LUCENT NORTHEAST WELTZEITUHR ALEXANDERPLATZ LODESTONE COMPASS MORSE
VIRTUALLY INVISIBLE DIGETAL INTERPRETATIT LAYERTWO POSITION MAGNETIC FIELD QUARTZ PETRIFIED GRANITE COPPER""".split()
words.update(extra)
seen = set(); out = []
for w in sorted(words):
    a = ''
    for c in w + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ':
        if c not in a: a += c
    if a not in seen:
        seen.add(a); out.append((w, a))
with open(D + 'work/W3-P7/alphabets.txt', 'w') as fh:
    for w, a in out: fh.write(w + ' ' + a + '\n')
print(len(words), 'mots', len(out), 'alphabets distincts')
pt = 'THEMESSAGEISHIDDENFAR' + 'EASTNORTHEAST' + 'OFTHEGARDENBYTHEOLDWALLUNDERA' + 'BERLINCLOCK' + 'WHICHCHIMESEVERYHOURNOW'
print(len(pt), pt[21:34], pt[63:74])
