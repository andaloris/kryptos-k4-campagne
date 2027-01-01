import sys, math, random
D = '/mnt/c/Users/utilisateur/Desktop/k4-campagne/work/'
K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR"
A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
q = {}; tot = 0
for line in open(D + 'W2-P4/quadgrams.txt'):
    g, n = line.split(); q[g] = int(n); tot += int(n)
FLOOR = math.log10(0.01 / tot)
Q = {g: math.log10(n / tot) for g, n in q.items()}
def score(t): return sum(Q.get(t[i:i+4], FLOOR) for i in range(len(t) - 3)) / (len(t) - 3)
cribs = {}
for s, w in ((21, 'EASTNORTHEAST'), (63, 'BERLINCLOCK')):
    for j, c in enumerate(w): cribs[s + j] = c
def kwalph(w, rev):
    a = ''
    for c in w + A:
        if c not in a: a += c
    return a[::-1] if rev else a
def key(b, L, rule, pr):
    k = pr[:]
    while len(k) < 97: k.append((k[-L] + k[-L+1]) % b if rule == 1 else (k[-1] + k[-L]) % b)
    return k
def solve(ct, side, b, L, rule, pr, word, rev, rng):
    k = key(b, L, rule, pr); kw = kwalph(word, rev)
    if side == 'P':
        ip = {c: i for i, c in enumerate(kw)}
        y = {}
        for i, p in cribs.items(): y[ct[i]] = (ip[p] + k[i]) % 26
        freeL = [c for c in A if c not in y]; freeI = [i for i in range(26) if i not in y.values()]
        def dec(asg):
            yy = dict(y); yy.update(zip(freeL, asg))
            return ''.join(kw[(yy[ct[i]] - k[i]) % 26] for i in range(97))
    else:
        ic = {c: i for i, c in enumerate(kw)}
        x = {}
        for i, p in cribs.items(): x[(ic[ct[i]] - k[i]) % 26] = p
        slots = [i for i in range(26) if i not in x]; freeI = [c for c in A if c not in x.values()]
        def dec(asg):
            xx = dict(x); xx.update(zip(slots, asg))
            return ''.join(xx[(ic[ct[i]] - k[i]) % 26] for i in range(97))
    # check cribs
    best = None
    for rs in range(6):
        asg = freeI[:]; rng.shuffle(asg); cur = score(dec(asg)); T = 0.3
        for it in range(6000):
            i, j = rng.randrange(len(asg)), rng.randrange(len(asg))
            asg[i], asg[j] = asg[j], asg[i]
            s = score(dec(asg))
            if s >= cur or rng.random() < math.exp((s - cur) / T): cur = s
            else: asg[i], asg[j] = asg[j], asg[i]
            T = max(0.002, T * 0.999)
        pt = dec(asg)
        if best is None or cur > best[0]: best = (cur, pt)
    ok = all(best[1][i] == c for i, c in cribs.items())
    return best[0], ok, best[1]
rng = random.Random(7)
ct = K4 if sys.argv[1] == 'K4' else sys.argv[1]
for line in open(sys.argv[2]):
    t = line.split()
    if not t: continue
    s, ok, pt = solve(ct, t[0], int(t[1]), int(t[2]), int(t[3]), [int(v) for v in t[4].split(',')], t[5], int(t[6]), rng)
    print('%.3f %s %s %s' % (s, 'cribs24' if ok else 'CRIBFAIL', ' '.join(t), pt))
print('ref anglais (clair temoin):', round(score('THEMESSAGEISHIDDENFAREASTNORTHEASTOFTHEGARDENBYTHEOLDWALLUNDERABERLINCLOCKWHICHCHIMESEVERYHOURNOW'), 3))
