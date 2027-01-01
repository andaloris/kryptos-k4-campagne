// W4-I : recherche locale (grimpe + perturbations) sur l'ordre des colonnes libres des lignes de classes (mode 1 = inverse,
// cle periodique), note par quadgrammes. Meme semantique que work/W2-P1/p1.cs (Columnar, Decrypt, Plant).
// Options (avant la commande) : ct= plain= quad= restarts= iters= seed= out= part=i/n legacy=1 maxlines=
// Commandes :
//   search fichier_ou_dossier_de_hits      recherche locale sur chaque ligne de classe (et chaque combinaison alphabet/forme/modele/p)
//   eval w dir mode c4 model p ord         dechiffre un ordre donne (format de p1.exe decode)
//   exh fichier                            enumeration exhaustive des classes <= 3e6 permutations (validation)
//   selftest                               version rapide == version exacte (copie de p1) sur des ordres aleatoires
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Text;

static class W4 {
    const int N = 97;
    const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
    static string CT = K4, PLAIN = null;
    static int npos = 0;
    static int[] pos = new int[32];
    static char[] pl = new char[32];
    static readonly string[] ALPH = { "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KRYPTOSABCDEFGHIJLMNQUVWXZ" };
    static readonly string[] AN = { "std", "KRYPTOS" };
    static readonly string[] FN = { "C-P", "C+P" };
    static readonly string[] MN = { "subst-puis-transpo", "transpo-puis-subst" };
    static int[][] IDX = new int[2][];
    static float[] quad; static float quadFloor;
    static bool legacy = false;

    static void Setup() {
        string[] words = { "EAST", "NORTHEAST", "BERLIN", "CLOCK" };
        int[] starts = { 22, 26, 64, 70 };
        npos = 0;
        for (int q = 0; q < 4; q++)
            for (int i = 0; i < words[q].Length; i++) { pos[npos] = starts[q] - 1 + i; pl[npos] = words[q][i]; npos++; }
        for (int a = 0; a < 2; a++) { IDX[a] = new int[26]; for (int i = 0; i < 26; i++) IDX[a][ALPH[a][i] - 'A'] = i; }
    }
    static void LoadQuad(string file) {
        quad = new float[26 * 26 * 26 * 26];
        double total = 0; List<KeyValuePair<int, double>> L = new List<KeyValuePair<int, double>>();
        foreach (string line in File.ReadLines(file)) {
            string[] f = line.Split(' ', '\t');
            if (f.Length < 2 || f[0].Length != 4) continue;
            int id = 0; bool ok = true;
            for (int i = 0; i < 4; i++) { int ch = f[0][i] - 'A'; if (ch < 0 || ch > 25) { ok = false; break; } id = id * 26 + ch; }
            double cnt;
            if (!ok || !double.TryParse(f[1], NumberStyles.Float, CultureInfo.InvariantCulture, out cnt)) continue;
            L.Add(new KeyValuePair<int, double>(id, cnt)); total += cnt;
        }
        quadFloor = (float)Math.Log10(0.01 / total);
        for (int i = 0; i < quad.Length; i++) quad[i] = quadFloor;
        foreach (KeyValuePair<int, double> kv in L) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
    }
    static void Columnar(int w, int[] ord, int dir, int[] T) {
        int o = 0, rows = (N + w - 1) / w;
        for (int k = 0; k < w; k++) {
            int c = ord[k];
            if (dir == 0) { for (int r = 0; r < rows; r++) { int i = r * w + c; if (i < N) T[i] = o++; } }
            else { for (int r = rows - 1; r >= 0; r--) { int i = r * w + c; if (i < N) T[i] = o++; } }
        }
    }

    // ---- copie exacte de p1.cs (reference) ----
    static double Score(int[] p) {
        double s = 0; int n = 0;
        for (int i = 0; i + 3 < N; i++) {
            if (p[i] < 0 || p[i + 1] < 0 || p[i + 2] < 0 || p[i + 3] < 0) continue;
            s += quad[((p[i] * 26 + p[i + 1]) * 26 + p[i + 2]) * 26 + p[i + 3]]; n++;
        }
        return n == 0 ? -99 : s / n;
    }
    static double DecryptRef(int[] Tx, int c4, int model, int p, out string plain, out string keyStr, out bool cribsOk) {
        int a = c4 / 2, f = c4 % 2;
        int[] key = new int[16]; bool[] known = new bool[16];
        for (int r = 0; r < p; r++) key[r] = -1;
        cribsOk = true;
        for (int n = 0; n < npos; n++) {
            int c = IDX[a][CT[Tx[pos[n]]] - 'A'], pp = IDX[a][pl[n] - 'A'];
            int ks = f == 0 ? (c - pp + 26) % 26 : (c + pp) % 26;
            int r = (model == 0 ? pos[n] : Tx[pos[n]]) % p;
            if (key[r] < 0) { key[r] = ks; known[r] = true; } else if (key[r] != ks) cribsOk = false;
        }
        int[] res = new int[N], cc = new int[N], pt = new int[N];
        for (int i = 0; i < N; i++) { res[i] = (model == 0 ? i : Tx[i]) % p; cc[i] = IDX[a][CT[Tx[i]] - 'A']; }
        int[] mp = new int[26];
        for (int i = 0; i < 26; i++) mp[i] = legacy ? i : ALPH[a][i] - 'A';
        int[] sc = new int[N];
        for (int pass = 0; pass < 3; pass++) {
            for (int i = 0; i < N; i++) { int k = key[res[i]]; pt[i] = k < 0 ? -1 : (f == 0 ? (cc[i] - k + 26) % 26 : (k - cc[i] + 26) % 26); }
            bool any = false;
            for (int r = 0; r < p; r++) {
                if (known[r]) continue;
                any = true;
                int bestK = key[r]; double best = -1e9;
                for (int k = 0; k < 26; k++) {
                    for (int i = 0; i < N; i++) if (res[i] == r) pt[i] = f == 0 ? (cc[i] - k + 26) % 26 : (k - cc[i] + 26) % 26;
                    for (int i = 0; i < N; i++) sc[i] = pt[i] < 0 ? -1 : mp[pt[i]];
                    double s = Score(sc);
                    if (s > best) { best = s; bestK = k; }
                }
                key[r] = bestK;
                for (int i = 0; i < N; i++) if (res[i] == r) pt[i] = f == 0 ? (cc[i] - bestK + 26) % 26 : (bestK - cc[i] + 26) % 26;
            }
            if (!any) break;
        }
        for (int i = 0; i < N; i++) { int k = key[res[i]]; pt[i] = k < 0 ? -1 : (f == 0 ? (cc[i] - k + 26) % 26 : (k - cc[i] + 26) % 26); }
        StringBuilder sb = new StringBuilder(), kb = new StringBuilder();
        for (int i = 0; i < N; i++) sb.Append(pt[i] < 0 ? '?' : ALPH[a][pt[i]]);
        for (int r = 0; r < p; r++) kb.Append(key[r] < 0 ? '?' : (known[r] ? ALPH[a][key[r]] : char.ToLower(ALPH[a][key[r]])));
        plain = sb.ToString(); keyStr = kb.ToString();
        int[] std = new int[N];
        for (int i = 0; i < N; i++) std[i] = pt[i] < 0 ? -1 : ALPH[a][pt[i]] - 'A';
        return Score(std);
    }

    // ---- version rapide (memes resultats, tampons reutilises, arret quand une passe ne change rien) ----
    sealed class Ev {
        public int[] key = new int[16], res = new int[N], cc = new int[N], pt = new int[N], sc = new int[N];
        public bool[] known = new bool[16];
        public int[][] lst = new int[16][]; public int[] cnt = new int[16];
        public int[] mp = new int[26];
        public Ev() { for (int r = 0; r < 16; r++) lst[r] = new int[N]; }
        double ScoreArr(int[] a) {
            double s = 0; int n = 0;
            for (int i = 0; i + 3 < N; i++) {
                int x0 = a[i], x1 = a[i + 1], x2 = a[i + 2], x3 = a[i + 3];
                if ((x0 | x1 | x2 | x3) < 0) continue;
                s += quad[((x0 * 26 + x1) * 26 + x2) * 26 + x3]; n++;
            }
            return n == 0 ? -99 : s / n;
        }
        public double Run(int[] Tx, int c4, int model, int p, out bool cribsOk, bool wantText, out string plain, out string keyStr) {
            int a = c4 / 2, f = c4 % 2;
            string al = ALPH[a];
            for (int r = 0; r < p; r++) { key[r] = -1; known[r] = false; cnt[r] = 0; }
            cribsOk = true;
            int[] idx = IDX[a];
            for (int n = 0; n < npos; n++) {
                int c = idx[CT[Tx[pos[n]]] - 'A'], pp = idx[pl[n] - 'A'];
                int ks = f == 0 ? (c - pp + 26) % 26 : (c + pp) % 26;
                int r = (model == 0 ? pos[n] : Tx[pos[n]]) % p;
                if (key[r] < 0) { key[r] = ks; known[r] = true; } else if (key[r] != ks) cribsOk = false;
            }
            for (int i = 0; i < N; i++) {
                int r = (model == 0 ? i : Tx[i]) % p; res[i] = r; cc[i] = idx[CT[Tx[i]] - 'A'];
                lst[r][cnt[r]++] = i;
            }
            for (int i = 0; i < 26; i++) mp[i] = legacy ? i : al[i] - 'A';
            bool anyUnknown = false;
            for (int r = 0; r < p; r++) if (!known[r]) { anyUnknown = true; break; }
            if (anyUnknown) {
                for (int pass = 0; pass < 3; pass++) {
                    for (int i = 0; i < N; i++) { int k = key[res[i]]; sc[i] = k < 0 ? -1 : mp[f == 0 ? (cc[i] - k + 26) % 26 : (k - cc[i] + 26) % 26]; }
                    bool changed = false;
                    for (int r = 0; r < p; r++) {
                        if (known[r]) continue;
                        int bestK = key[r]; double best = -1e9;
                        int[] L = lst[r]; int cn = cnt[r];
                        for (int k = 0; k < 26; k++) {
                            for (int q = 0; q < cn; q++) { int i = L[q]; sc[i] = mp[f == 0 ? (cc[i] - k + 26) % 26 : (k - cc[i] + 26) % 26]; }
                            double s = ScoreArr(sc);
                            if (s > best) { best = s; bestK = k; }
                        }
                        if (bestK != key[r]) changed = true;
                        key[r] = bestK;
                        for (int q = 0; q < cn; q++) { int i = L[q]; sc[i] = mp[f == 0 ? (cc[i] - bestK + 26) % 26 : (bestK - cc[i] + 26) % 26]; }
                    }
                    if (!changed && pass > 0) break;
                }
            }
            // note finale sur lettres ordinaires
            for (int i = 0; i < N; i++) { int k = key[res[i]]; pt[i] = k < 0 ? -1 : (f == 0 ? (cc[i] - k + 26) % 26 : (k - cc[i] + 26) % 26); sc[i] = pt[i] < 0 ? -1 : al[pt[i]] - 'A'; }
            double score = ScoreArr(sc);
            plain = null; keyStr = null;
            if (wantText) {
                StringBuilder sb = new StringBuilder(), kb = new StringBuilder();
                for (int i = 0; i < N; i++) sb.Append(pt[i] < 0 ? '?' : al[pt[i]]);
                for (int r = 0; r < p; r++) kb.Append(key[r] < 0 ? '?' : (known[r] ? al[key[r]] : char.ToLower(al[key[r]])));
                plain = sb.ToString(); keyStr = kb.ToString();
            }
            return score;
        }
    }

    // ---- lignes de classes ----
    sealed class Line {
        public string raw; public int w, dir, mode, k, nL; public int[] pat; public ulong a0, a1;
        public List<int[]> combos = new List<int[]>(); // {c4, model, p}
    }
    static Line Parse(string line) {
        string[] f = line.Split(' ');
        Line L = new Line(); L.raw = line;
        L.w = int.Parse(f[2]); L.dir = int.Parse(f[3]); L.mode = int.Parse(f[4]); L.k = int.Parse(f[5]);
        L.pat = new int[L.w];
        for (int i = 0; i < L.w; i++) L.pat[i] = -3;
        if (L.k > 0) { string[] o = f[6].Split(','); for (int i = 0; i < L.k; i++) L.pat[i] = o[i] == "L" ? -1 : o[i] == "S" ? -2 : int.Parse(o[i]); }
        L.a0 = ulong.Parse(f[7], NumberStyles.HexNumber); L.a1 = ulong.Parse(f[8], NumberStyles.HexNumber);
        L.nL = 0; for (int col = 0; col < L.w; col++) if ((N - 1 - col) / L.w + 1 == (N + L.w - 1) / L.w) L.nL++;
        for (int b = 0; b < 64; b++) for (int model = 0; model < 2; model++)
            if ((((model == 0 ? L.a0 : L.a1) >> b) & 1) != 0) L.combos.Add(new int[] { b / 16, model, b % 16 + 1 });
        return L;
    }
    static bool OkType(int t, int col, int nL) { return t == -3 || (t == -1 ? col < nL : t == -2 ? col >= nL : false); }

    static string Fmt(double sc, int w, int dir, int mode, int c4, int model, int p, string key, int[] ord, string plain) {
        StringBuilder sb = new StringBuilder();
        sb.AppendFormat(CultureInfo.InvariantCulture, "{0:F3} w={1} sens={2} mode={3} {4} {5} {6} p={7} cle={8} ord=", sc, w, dir, mode == 0 ? "T" : "inverse", AN[c4 / 2], FN[c4 % 2], MN[model], p, key);
        for (int i = 0; i < w; i++) { if (i > 0) sb.Append(','); sb.Append(ord[i]); }
        sb.Append(" clair=").Append(plain);
        return sb.ToString();
    }

    sealed class Searcher {
        public Line L; public int c4, model, p; public Ev ev = new Ev(); public Random rng;
        int[] T = new int[N], inv = new int[N];
        int[] ord; int[] free; int nf; public long evals = 0;
        public double Eval(int[] o) {
            Columnar(L.w, o, L.dir, T);
            int[] Tx;
            if (L.mode == 0) Tx = T; else { for (int i = 0; i < N; i++) inv[T[i]] = i; Tx = inv; }
            bool ok; string a, b; evals++;
            return ev.Run(Tx, c4, model, p, out ok, false, out a, out b);
        }
        void Init(int[] o) {
            int w = L.w; bool[] used = new bool[w];
            for (int i = 0; i < L.k; i++) if (L.pat[i] >= 0) { o[i] = L.pat[i]; used[L.pat[i]] = true; }
            List<int> fl = new List<int>(), fs = new List<int>();
            for (int c = 0; c < w; c++) if (!used[c]) (c < L.nL ? fl : fs).Add(c);
            Shuffle(fl); Shuffle(fs);
            int il = 0, isx = 0;
            for (int i = 0; i < L.k; i++) { if (L.pat[i] == -1) o[i] = fl[il++]; else if (L.pat[i] == -2) o[i] = fs[isx++]; }
            List<int> rest = new List<int>();
            while (il < fl.Count) rest.Add(fl[il++]);
            while (isx < fs.Count) rest.Add(fs[isx++]);
            Shuffle(rest);
            int ri = 0;
            for (int i = L.k; i < w; i++) o[i] = rest[ri++];
        }
        void Shuffle(List<int> l) { for (int i = l.Count - 1; i > 0; i--) { int j = rng.Next(i + 1); int t = l[i]; l[i] = l[j]; l[j] = t; } }
        bool CanSwap(int[] o, int a, int b) { return OkType(L.pat[a], o[b], L.nL) && OkType(L.pat[b], o[a], L.nL); }
        double Climb(int[] o, double cur) {
            int[] pairs = new int[nf * nf * 2];
            bool improved = true;
            while (improved) {
                improved = false;
                int np = 0;
                for (int x = 0; x < nf; x++) for (int y = x + 1; y < nf; y++) { pairs[2 * np] = free[x]; pairs[2 * np + 1] = free[y]; np++; }
                for (int i = np - 1; i > 0; i--) { int j = rng.Next(i + 1); int t0 = pairs[2 * i], t1 = pairs[2 * i + 1]; pairs[2 * i] = pairs[2 * j]; pairs[2 * i + 1] = pairs[2 * j + 1]; pairs[2 * j] = t0; pairs[2 * j + 1] = t1; }
                for (int q = 0; q < np; q++) {
                    int a = pairs[2 * q], b = pairs[2 * q + 1];
                    if (o[a] == o[b] || !CanSwap(o, a, b)) continue;
                    int t = o[a]; o[a] = o[b]; o[b] = t;
                    double s = Eval(o);
                    if (s > cur + 1e-9) { cur = s; improved = true; }
                    else { t = o[a]; o[a] = o[b]; o[b] = t; }
                }
            }
            return cur;
        }
        // renvoie la meilleure note ; best = ordre correspondant
        public double Run(int restarts, int iters, int[] best) {
            int w = L.w;
            List<int> fr = new List<int>();
            for (int i = 0; i < w; i++) if (!(i < L.k && L.pat[i] >= 0)) fr.Add(i);
            free = fr.ToArray(); nf = free.Length;
            ord = new int[w];
            double gbest = -1e9;
            for (int r = 0; r < restarts; r++) {
                Init(ord);
                double cur = Eval(ord);
                if (nf >= 2) cur = Climb(ord, cur);
                int[] bo = (int[])ord.Clone(); double bs = cur;
                for (int it = 0; it < iters && nf >= 2; it++) {
                    int[] o2 = (int[])bo.Clone();
                    int nsw = 2 + rng.Next(3);
                    for (int q = 0; q < nsw; q++) {
                        for (int tries = 0; tries < 20; tries++) {
                            int a = free[rng.Next(nf)], b = free[rng.Next(nf)];
                            if (a == b || o2[a] == o2[b] || !CanSwap(o2, a, b)) continue;
                            int t = o2[a]; o2[a] = o2[b]; o2[b] = t; break;
                        }
                    }
                    double s = Climb(o2, Eval(o2));
                    if (s >= bs) { bs = s; bo = o2; }
                }
                if (bs > gbest) { gbest = bs; Array.Copy(bo, best, w); }
            }
            return gbest;
        }
    }

    static List<string> ReadLines(string path) {
        List<string> res = new List<string>(); HashSet<string> seen = new HashSet<string>();
        List<string> files = new List<string>();
        if (Directory.Exists(path)) { files.AddRange(Directory.GetFiles(path, "hits_*.txt")); files.Sort(); } else files.Add(path);
        foreach (string f in files) foreach (string l in File.ReadLines(f)) if (l.StartsWith("H ") && seen.Add(l)) res.Add(l);
        return res;
    }
    static int Matches(string a, string b) { int m = 0; for (int i = 0; i < N && i < a.Length && i < b.Length; i++) if (a[i] == b[i]) m++; return m; }

    static int Main(string[] args) {
        List<string> A = new List<string>(args);
        Dictionary<string, string> opt = new Dictionary<string, string>();
        while (A.Count > 0 && A[0].Contains("=") && !A[0].StartsWith("H ")) { int e = A[0].IndexOf('='); opt[A[0].Substring(0, e)] = A[0].Substring(e + 1); A.RemoveAt(0); }
        if (opt.ContainsKey("ct")) CT = opt["ct"];
        if (opt.ContainsKey("plain")) PLAIN = opt["plain"];
        if (opt.ContainsKey("legacy")) legacy = opt["legacy"] == "1";
        string quadFile = opt.ContainsKey("quad") ? opt["quad"] : @"C:\Users\utilisateur\Desktop\k4-campagne\work\W2-P4\quadgrams.txt";
        int restarts = opt.ContainsKey("restarts") ? int.Parse(opt["restarts"]) : 10;
        int iters = opt.ContainsKey("iters") ? int.Parse(opt["iters"]) : 20;
        int seed = opt.ContainsKey("seed") ? int.Parse(opt["seed"]) : 1;
        int part = 0, nparts = 1;
        if (opt.ContainsKey("part")) { string[] pp = opt["part"].Split('/'); part = int.Parse(pp[0]); nparts = int.Parse(pp[1]); }
        int maxlines = opt.ContainsKey("maxlines") ? int.Parse(opt["maxlines"]) : int.MaxValue;
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
        Setup(); LoadQuad(quadFile);
        if (CT.Length != N || A.Count == 0) { Console.Error.WriteLine("usage"); return 1; }
        string cmd = A[0];
        if (cmd == "eval") {
            int w = int.Parse(A[1]), dir = int.Parse(A[2]), mode = int.Parse(A[3]), c4 = int.Parse(A[4]), model = int.Parse(A[5]), p = int.Parse(A[6]);
            string[] o = A[7].Split(','); int[] ord = new int[w]; for (int i = 0; i < w; i++) ord[i] = int.Parse(o[i]);
            int[] T = new int[N], inv = new int[N]; Columnar(w, ord, dir, T); for (int i = 0; i < N; i++) inv[T[i]] = i;
            string plain, key; bool ok;
            double s = DecryptRef(mode == 0 ? T : inv, c4, model, p, out plain, out key, out ok);
            Console.WriteLine(Fmt(s, w, dir, mode, c4, model, p, key, ord, plain) + " cribsOk=" + ok);
            return 0;
        }
        if (cmd == "selftest") {
            Random rng = new Random(99); long bad = 0, tot = 0; Ev ev = new Ev();
            foreach (int lg in new int[] { 0, 1 }) {
                legacy = lg == 1;
                for (int t = 0; t < 300; t++) {
                    int w = new int[] { 21, 25, 19 }[rng.Next(3)]; int[] ord = new int[w]; for (int i = 0; i < w; i++) ord[i] = i;
                    for (int i = w - 1; i > 0; i--) { int j = rng.Next(i + 1); int x = ord[i]; ord[i] = ord[j]; ord[j] = x; }
                    int[] T = new int[N], inv = new int[N]; int dir = rng.Next(2); Columnar(w, ord, dir, T); for (int i = 0; i < N; i++) inv[T[i]] = i;
                    int c4 = rng.Next(4), model = rng.Next(2), p = 1 + rng.Next(16), mode = rng.Next(2);
                    int[] Tx = mode == 0 ? T : inv;
                    string p1, k1, p2, k2; bool o1, o2;
                    double s1 = DecryptRef(Tx, c4, model, p, out p1, out k1, out o1);
                    double s2 = ev.Run(Tx, c4, model, p, out o2, true, out p2, out k2);
                    tot++; if (Math.Abs(s1 - s2) > 1e-9 || p1 != p2 || k1 != k2 || o1 != o2) bad++;
                }
            }
            Console.WriteLine("selftest : {0} comparaisons, {1} differences", tot, bad);
            return bad == 0 ? 0 : 2;
        }
        if (cmd == "exh") {
            List<string> lines = ReadLines(A[1]);
            foreach (string raw in lines) {
                Line L = Parse(raw);
                int[] fix = new int[L.w]; int nfix = 0; bool[] used = new bool[L.w];
                int dcL = 0, dcS = 0;
                for (int i = 0; i < L.k; i++) { if (L.pat[i] >= 0) used[L.pat[i]] = true; else if (L.pat[i] == -1) dcL++; else dcS++; }
                // enumeration naive recursive
                double best = -1e9; int[] bo = new int[L.w]; int[] cur = new int[L.w]; long cntp = 0; int bc4 = 0, bm = 0, bp = 0;
                Searcher S = new Searcher(); S.L = L; S.rng = new Random(1);
                long limit = 3000000;
                bool aborted = false;
                Action<int, uint> rec = null;
                rec = delegate(int i, uint u) {
                    if (aborted) return;
                    if (i == L.w) {
                        cntp++; if (cntp > limit) { aborted = true; return; }
                        foreach (int[] cb in L.combos) {
                            S.c4 = cb[0]; S.model = cb[1]; S.p = cb[2];
                            double s = S.Eval(cur);
                            if (s > best) { best = s; Array.Copy(cur, bo, L.w); bc4 = cb[0]; bm = cb[1]; bp = cb[2]; }
                        }
                        return;
                    }
                    if (i < L.k && L.pat[i] >= 0) { cur[i] = L.pat[i]; rec(i + 1, u); return; }
                    for (int col = 0; col < L.w; col++) {
                        if (((u >> col) & 1) != 0) continue;
                        if (!OkType(L.pat[i], col, L.nL)) continue;
                        cur[i] = col; rec(i + 1, u | 1u << col);
                    }
                };
                uint u0 = 0; for (int i = 0; i < L.k; i++) if (L.pat[i] >= 0) u0 |= 1u << L.pat[i];
                rec(0, u0);
                if (aborted) { Console.WriteLine("classe trop grande (> {0}) : {1}", limit, raw); continue; }
                Console.WriteLine("exh {0} permutations, meilleur {1:F3} c4={2} model={3} p={4} ord={5}", cntp, best, bc4, bm, bp, string.Join(",", Array.ConvertAll(bo, delegate(int x) { return x.ToString(); })));
            }
            return 0;
        }
        if (cmd == "search") {
            List<string> lines = ReadLines(A[1]);
            string outFile = opt.ContainsKey("out") ? opt["out"] : null;
            List<string> results = new List<string>();
            Stopwatch sw = Stopwatch.StartNew(); long totEval = 0; int done = 0;
            for (int li = 0; li < lines.Count && li < maxlines; li++) {
                if (li % nparts != part) continue;
                Line L = Parse(lines[li]);
                for (int ci = 0; ci < L.combos.Count; ci++) {
                    Searcher S = new Searcher(); S.L = L; S.c4 = L.combos[ci][0]; S.model = L.combos[ci][1]; S.p = L.combos[ci][2];
                    S.rng = new Random(seed * 100003 + li * 7919 + ci);
                    int[] best = new int[L.w];
                    double sc = S.Run(restarts, iters, best);
                    // texte final
                    int[] T = new int[N], inv = new int[N]; Columnar(L.w, best, L.dir, T); for (int i = 0; i < N; i++) inv[T[i]] = i;
                    string plain, key; bool ok;
                    double s2 = DecryptRef(L.mode == 0 ? T : inv, S.c4, S.model, S.p, out plain, out key, out ok);
                    int known = 0; for (int n = 0; n < npos; n++) if (plain[pos[n]] == pl[n]) known++;
                    string rl = Fmt(s2, L.w, L.dir, L.mode, S.c4, S.model, S.p, key, best, plain) + " ligne=" + li + " crib=" + known + "/" + npos + (PLAIN != null ? " match=" + Matches(plain, PLAIN) : "") + " evals=" + S.evals;
                    results.Add(rl); totEval += S.evals; done++;
                    Console.WriteLine("[{0:F0}s] ligne {1} : {2:F3} crib={3}/{4}{5}", sw.Elapsed.TotalSeconds, li, s2, known, npos, PLAIN != null ? " match=" + Matches(plain, PLAIN) : "");
                    Console.Out.Flush();
                    if (outFile != null) File.AppendAllText(outFile, rl + "\n");
                }
            }
            results.Sort(delegate(string x, string y) { return string.CompareOrdinal(y, x); });
            Console.WriteLine("FINI {0} (ligne,combinaison), {1} evaluations, {2:F0} s", done, totEval, sw.Elapsed.TotalSeconds);
            return 0;
        }
        return 1;
    }
}
