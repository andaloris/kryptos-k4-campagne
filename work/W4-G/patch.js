// W4-G : fabrique gpuanneal2.cs a partir de work/W3-G/gpuanneal.cs (qui reste intact).
// Ajouts : mode inverse (inv=1), note reglable (unk=, lambda=), commande d'etalonnage par temoins plantes (calib).
const fs = require('fs');
let s = fs.readFileSync(__dirname + '/../W3-G/gpuanneal.cs', 'utf8');
function rep(a, b, all) {
  if (!s.includes(a)) { console.error('ABSENT : ' + a.slice(0, 70)); process.exit(1); }
  s = all ? s.split(a).join(b) : s.replace(a, () => b);
}
// --- noyau OpenCL : mode inverse ---
rep('int P, int NC, float LAMBDA, float UNK)', 'int P, int NC, float LAMBDA, float UNK, int INV)');
rep('MODEL, P, NC, LAMBDA, UNK);', 'MODEL, P, NC, LAMBDA, UNK, INV);', true);
const before = s.length;
s = s.replace(/[ \t]*rr\[i\] = MODEL \? modp\[t\] : res0\[i\];\r?\n/, '');
if (s.length === before) { console.error('ABSENT : ligne rr[i]'); process.exit(1); }
rep('x[i] = ct[t];', 'if (INV) { x[t] = ct[i]; rr[t] = MODEL ? res0[i] : modp[t]; } else { x[i] = ct[t]; rr[i] = MODEL ? modp[t] : res0[i]; }');
rep('total = prm[10], init = prm[12];', 'total = prm[10], init = prm[12], INV = prm[13];');
// --- reference CPU : mode inverse ---
rep('int[] T = new int[N]; Columnar(w, ord, dir, T);',
    'int[] T = new int[N]; Columnar(w, ord, dir, T); if (INVM != 0) { int[] U = new int[N]; for (int i = 0; i < N; i++) U[T[i]] = i; T = U; }');
rep('static double duty = 0.9;', `static double duty = 0.9;
    static int INVM = 0, INVMASK = 3, PFIX = 0, WSTEP = 1;
    static List<string> PLAINS = new List<string>();
    const string CTRL = "INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE";
    static string Plant(string plain, int w, int dir, int c4, int model, int p, int[] ord, int[] key) {
        int a = c4 / 2, f = c4 % 2; int[] T = new int[N]; Columnar(w, ord, dir, T);
        if (INVM != 0) { int[] U = new int[N]; for (int i = 0; i < N; i++) U[T[i]] = i; T = U; }
        char[] ct = new char[N];
        for (int i = 0; i < N; i++) {
            int j = T[i]; int k = key[(model == 0 ? i : j) % p]; int pp = IDX[a][plain[i] - 'A'];
            int c = f == 0 ? (pp + k) % 26 : (k - pp + 26) % 26; ct[j] = ALPH[a][c];
        }
        return new string(ct);
    }`);
rep('prm[6] = p; prm[7] = NC;', 'prm[6] = p; prm[7] = NC; prm[13] = INVM;');
rep('else if (kv[0] == "t1") T1 = float.Parse(kv[1], CultureInfo.InvariantCulture);',
    `else if (kv[0] == "t1") T1 = float.Parse(kv[1], CultureInfo.InvariantCulture);
            else if (kv[0] == "unk") UNK = float.Parse(kv[1], CultureInfo.InvariantCulture);
            else if (kv[0] == "inv") INVM = int.Parse(kv[1]);
            else if (kv[0] == "invs") INVMASK = int.Parse(kv[1]);
            else if (kv[0] == "p") PFIX = int.Parse(kv[1]);
            else if (kv[0] == "wstep") WSTEP = int.Parse(kv[1]);
            else if (kv[0] == "plains") { foreach (string l in File.ReadAllLines(kv[1])) { string t = l.Trim().ToUpper(); if (t.Length == N) PLAINS.Add(t); } }`);
rep('foreach (int[] c in cfgs) {', 'for (int im = 0; im < 2; im++) foreach (int[] c in cfgs) { INVM = im;');
rep('for (int w = wmin; w <= wmax; w++)', 'for (int w = wmin; w <= wmax; w += WSTEP) for (int im = 0; im < 2; im++) if ((INVMASK >> im & 1) != 0)');
rep('string id = "w" + w + "_d" + dir + "_c" + c4 + "_m" + model + "_p" + p;',
    'string id = "w" + w + "_i" + im + "_d" + dir + "_c" + c4 + "_m" + model + "_p" + p; INVM = im;');
// --- commande d'etalonnage ---
const calib = `if (cmd == "eval") {
            int w = int.Parse(A[1]), dir = int.Parse(A[2]), c4 = int.Parse(A[3]), model = int.Parse(A[4]), p = int.Parse(A[5]); string[] os = A[6].Split(',');
            int[] ord = new int[w]; for (int i = 0; i < w; i++) ord[i] = int.Parse(os[i]);
            int mm; string pp, kk2; double aq; double sc = EvalCpu(w, dir, c4, model, p, ord, out mm, out pp, out kk2, out aq);
            Console.WriteLine(string.Format(CultureInfo.InvariantCulture, "note={0:F1} cribs_incoherents={1} quad_moyen={2:F3} cle={3}", sc, mm, aq, kk2)); Console.WriteLine("clair=" + pp);
            return 0;
        }
        if (cmd == "calib") {
            // calib wmin wmax ntemoins fichier [chaines] [pas] [multMax] : temoins plantes, budget x1, x4, x16...
            int wmin = int.Parse(A[1]), wmax = int.Parse(A[2]), nwit = int.Parse(A[3]); string outFile = A[4];
            int chains = A.Count > 5 ? int.Parse(A[5]) : 32768, steps0 = A.Count > 6 ? int.Parse(A[6]) : 6000, maxMult = A.Count > 7 ? int.Parse(A[7]) : 16;
            if (PLAINS.Count == 0) PLAINS.Add(CTRL);
            foreach (string pt in PLAINS) for (int n = 0; n < NC; n++) if (pt[pos[n]] != pl[n]) { Console.Error.WriteLine("clair temoin sans les lettres connues en place"); return 3; }
            HashSet<string> done = new HashSet<string>();
            if (File.Exists(outFile)) foreach (string line in File.ReadLines(outFile)) { string[] f = line.Split('\\t'); if (f.Length > 5) done.Add(f[0]); }
            InitCL(chains);
            Console.WriteLine(string.Format(CultureInfo.InvariantCulture, "etalonnage : largeurs {0}-{1} pas {2}, {3} temoins, chaines={4}, pas={5} x1..x{6}, lambda={7}, unk={8}, clairs={9}, deja faits={10}", wmin, wmax, WSTEP, nwit, chains, steps0, maxMult, LAMBDA, UNK, PLAINS.Count, done.Count));
            int found = 0, tot = 0;
            for (int w = wmin; w <= wmax; w += WSTEP) for (int im = 0; im < 2; im++) if ((INVMASK >> im & 1) != 0) for (int k = 0; k < nwit; k++) {
                string id = "w" + w + "_i" + im + "_k" + k;
                if (done.Contains(id)) continue;
                Random rnd = new Random(100000 * w + 1000 * im + k);
                int dir = rnd.Next(2), c4 = rnd.Next(4), model = rnd.Next(2), p = PFIX > 0 ? PFIX : 1 + rnd.Next(16);
                int[] ord = new int[w]; for (int i = 0; i < w; i++) ord[i] = i;
                for (int i = w - 1; i > 0; i--) { int j = rnd.Next(i + 1); int t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
                int[] key = new int[p]; for (int i = 0; i < p; i++) key[i] = rnd.Next(26);
                string plain = PLAINS[k % PLAINS.Count];
                INVM = im; CT = Plant(plain, w, dir, c4, model, p, ord, key);
                int m0; string pl0, ks0; double aq0;
                double trueScore = EvalCpu(w, dir, c4, model, p, ord, out m0, out pl0, out ks0, out aq0);
                int known0 = 0; for (int i = 0; i < N; i++) if (pl0[i] == plain[i]) known0++;
                Res r = null; int used = 0, match = 0, kk = 0, kn = 0; string verdict = "ECHEC"; Stopwatch sw = Stopwatch.StartNew();
                for (int mult = 1; mult <= maxMult; mult *= 4) {
                    used = mult;
                    r = RunConfig(w, dir, c4, model, p, steps0 * mult, 5000 + 97 * k + mult);
                    match = 0; for (int i = 0; i < N; i++) if (r.plain[i] == plain[i]) match++;
                    kk = 0; kn = 0; for (int i = 0; i < p; i++) if (ks0[i] != '?') { kn++; if (r.key[i] == ks0[i]) kk++; }
                    if (r.mism == 0 && r.avgQuad > -5.2 && kk * 10 >= kn * 8) { verdict = match * 10 >= known0 * 9 ? "TROUVE_EXACT" : "TROUVE_CLE"; break; }
                }
                if (verdict == "ECHEC") verdict = r.score > trueScore + 0.5 ? "ECHEC_NOTE" : "ECHEC_RECHERCHE";
                tot++; if (verdict.StartsWith("TROUVE")) found++;
                string line2 = string.Format(CultureInfo.InvariantCulture, "{0}\\t{1}\\tx{2}\\tw={3} inv={4} sens={5} c4={6} modele={7} p={8}\\tvraie={9:F1} (incoh {10}, connus {11}, quad {12:F3})\\ttrouvee={13:F1} (incoh {14}, justes {15}, quad {16:F3}, cle {18}/{19})\\t{17:F0} s",
                    id, verdict, used, w, im, dir, c4, model, p, trueScore, m0, known0, aq0, r.score, r.mism, match, r.avgQuad, sw.Elapsed.TotalSeconds, kk, kn);
                File.AppendAllText(outFile, line2 + "\\n"); Console.WriteLine(line2);
            }
            Console.WriteLine("ETALONNAGE FINI : {0}/{1} temoins retrouves dans cette passe", found, tot);
            return 0;
        }
        `;
const at = s.lastIndexOf('return 1;');
if (at < 0) { console.error('ABSENT : return 1 final'); process.exit(1); }
s = s.slice(0, at) + calib + s.slice(at);
fs.writeFileSync(__dirname + '/gpuanneal2.cs', s);
console.log('gpuanneal2.cs ecrit, ' + s.length + ' octets');
