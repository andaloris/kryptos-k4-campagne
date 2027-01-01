// W2-P1a : substitution periodique (p<=16) x UNE transposition par colonnes, exhaustif par separation-evaluation.
// Meme semantique que code/k4.c (test1) : T[i] = position dans le chiffre de la lettre claire i ;
// ordre 0 = cle indexee par la position du clair ("subst puis transpo"), ordre 1 = par la position du chiffre.
// mode 0 = T (ecriture en lignes, lecture des colonnes dans l'ordre ord), mode 1 = inverse de T.
// Formes : C-P et C+P (la Variante P-C est coherente exactement quand C-P l'est), alphabets std et KRYPTOS.
// Commandes :
//   check w every            compare enumeration naive et separation-evaluation (compte + empreinte), cribs reduits
//   run wmin wmax fils dossier   recherche avec points de reprise (un fichier cp_/hits_ par (w, sens, mode))
//   decode dossier [quadgrammes]  dechiffre et note chaque compatible
//   plant clair w sens mode c4 ordre p cle ord   fabrique un chiffre-temoin
// Option globale en premier argument : ct=XXXX (97 lettres) pour remplacer le chiffre de K4.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Text;
using System.Threading;

static class P1 {
    const int N = 97;
    const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
    static string CT = K4;
    static int npos = 0, every = 1, modeOnly = -1, dirOnly = -1;
    static int[] pos = new int[32];
    static char[] pl = new char[32];
    static readonly string[] ALPH = { "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KRYPTOSABCDEFGHIJLMNQUVWXZ" };
    static readonly string[] AN = { "std", "KRYPTOS" };
    static readonly string[] FN = { "C-P", "C+P" };
    static readonly string[] MN = { "subst-puis-transpo", "transpo-puis-subst" };
    static int[][] IDX = new int[2][];
    static int[] cribAt = new int[N];
    static uint[] KSP;
    static ushort[] divmask = new ushort[N + 1];
    static ushort[] DM0 = new ushort[32 * 32];

    static void Setup() {
        string[] words = { "EAST", "NORTHEAST", "BERLIN", "CLOCK" };
        int[] starts = { 22, 26, 64, 70 };
        npos = 0; int idx = 0;
        for (int q = 0; q < 4; q++)
            for (int i = 0; i < words[q].Length; i++) {
                if (idx % every == 0) { pos[npos] = starts[q] - 1 + i; pl[npos] = words[q][i]; npos++; }
                idx++;
            }
        for (int a = 0; a < 2; a++) { IDX[a] = new int[26]; for (int i = 0; i < 26; i++) IDX[a][ALPH[a][i] - 'A'] = i; }
        for (int i = 0; i < N; i++) cribAt[i] = -1;
        for (int n = 0; n < npos; n++) cribAt[pos[n]] = n;
        PC[0] = 0; for (int i = 0; i < N; i++) PC[i + 1] = PC[i] + (cribAt[i] >= 0 ? 1 : 0);
        PC[N + 1] = PC[N];
        KSP = new uint[32 * N];
        for (int n = 0; n < npos; n++)
            for (int j = 0; j < N; j++) {
                uint v = 0;
                for (int a = 0; a < 2; a++)
                    for (int f = 0; f < 2; f++) {
                        int c = IDX[a][CT[j] - 'A'], p = IDX[a][pl[n] - 'A'];
                        int ks = f == 0 ? (c - p + 26) % 26 : (c + p) % 26;
                        v |= (uint)ks << (8 * (a * 2 + f));
                    }
                KSP[n * N + j] = v;
            }
        divmask[0] = 0xFFFF;
        for (int D = 1; D <= N; D++) { int m = 0; for (int p = 1; p <= 16; p++) if (D % p == 0) m |= 1 << (p - 1); divmask[D] = (ushort)m; }
        for (int n = 0; n < npos; n++) for (int m = 0; m < npos; m++) DM0[n * 32 + m] = divmask[Math.Abs(pos[n] - pos[m])];
    }

    // ---- reference (portage direct de k4.c) ----
    static void Columnar(int w, int[] ord, int dir, int[] T) {
        int o = 0, rows = (N + w - 1) / w;
        for (int k = 0; k < w; k++) {
            int c = ord[k];
            if (dir == 0) { for (int r = 0; r < rows; r++) { int i = r * w + c; if (i < N) T[i] = o++; } }
            else { for (int r = rows - 1; r >= 0; r--) { int i = r * w + c; if (i < N) T[i] = o++; } }
        }
    }
    static bool NextPerm(int[] a, int n) {
        int i = n - 2;
        while (i >= 0 && a[i] >= a[i + 1]) i--;
        if (i < 0) return false;
        int j = n - 1;
        while (a[j] <= a[i]) j--;
        int t = a[i]; a[i] = a[j]; a[j] = t;
        for (int l = i + 1, r = n - 1; l < r; l++, r--) { t = a[l]; a[l] = a[r]; a[r] = t; }
        return true;
    }
    static ulong HitHash(int w, int dir, int mode, int[] ord, int c4, int model, int p) {
        unchecked {
            ulong h = 1469598103934665603UL;
            h = (h ^ (ulong)w) * 1099511628211UL; h = (h ^ (ulong)dir) * 1099511628211UL; h = (h ^ (ulong)mode) * 1099511628211UL;
            for (int i = 0; i < w; i++) h = (h ^ (ulong)ord[i]) * 1099511628211UL;
            h = (h ^ (ulong)c4) * 1099511628211UL; h = (h ^ (ulong)model) * 1099511628211UL; h = (h ^ (ulong)p) * 1099511628211UL;
            h ^= h >> 29; h *= 0xBF58476D1CE4E5B9UL; h ^= h >> 32;
            return h;
        }
    }
    static int[] nks = new int[32], nkey = new int[16];
    static void NaiveTest(int[] Tx, int mode, int w, int dir, int[] ord, ref long cnt, ref ulong hash) {
        for (int a = 0; a < 2; a++)
            for (int f = 0; f < 2; f++) {
                for (int n = 0; n < npos; n++) {
                    int c = IDX[a][CT[Tx[pos[n]]] - 'A'], p = IDX[a][pl[n] - 'A'];
                    nks[n] = f == 0 ? (c - p + 26) % 26 : (c + p) % 26;
                }
                for (int model = 0; model < 2; model++)
                    for (int p = 1; p <= 16; p++) {
                        bool ok = true;
                        for (int r = 0; r < p; r++) nkey[r] = -1;
                        for (int n = 0; n < npos; n++) {
                            int r = (model == 0 ? pos[n] : Tx[pos[n]]) % p;
                            if (nkey[r] < 0) nkey[r] = nks[n];
                            else if (nkey[r] != nks[n]) { ok = false; break; }
                        }
                        if (ok) { cnt++; unchecked { hash += HitHash(w, dir, mode, ord, a * 2 + f, model, p); } }
                    }
            }
    }
    static void Naive(int w, int dir, long[] cnt, ulong[] hash) {
        int[] ord = new int[w], T = new int[N], inv = new int[N];
        for (int i = 0; i < w; i++) ord[i] = i;
        do {
            Columnar(w, ord, dir, T);
            for (int i = 0; i < N; i++) inv[T[i]] = i;
            NaiveTest(T, 0, w, dir, ord, ref cnt[0], ref hash[0]);
            NaiveTest(inv, 1, w, dir, ord, ref cnt[1], ref hash[1]);
        } while (NextPerm(ord, w));
    }

    // ---- separation-evaluation ----
    sealed class Ctx {
        public int w, dir, mode;
        public int[] len;
        public int[] ord = new int[32];
        public int[][] colN, colRow;
        public int[] kn = new int[32], kt = new int[32];
        public uint[] kk = new uint[32];
        public long nodes, hitCount;
        public ulong hitHash;
        public bool expand;
        public List<string> hits = new List<string>();
        public int task, rows, nL;
        public int[] full = new int[32];
    }
    static int[] PC = new int[N + 2];   // PC[x] = nombre de cribs en position < x
    static Ctx NewCtx(int w, int dir, int mode, bool expand) {
        Ctx c = new Ctx(); c.w = w; c.dir = dir; c.mode = mode; c.expand = expand;
        c.rows = (N + w - 1) / w; c.nL = 0;
        c.len = new int[w];
        for (int col = 0; col < w; col++) { c.len[col] = (N - 1 - col) / w + 1; if (c.len[col] == c.rows) c.nL++; }
        c.colN = new int[w][]; c.colRow = new int[w][];
        for (int col = 0; col < w; col++) {
            List<int> a = new List<int>(), b = new List<int>();
            for (int n = 0; n < npos; n++) if (pos[n] % w == col) { a.Add(n); b.Add(pos[n] / w); }
            c.colN[col] = a.ToArray(); c.colRow[col] = b.ToArray();
        }
        return c;
    }
    static bool Add(Ctx c, int n, int t, ref ulong b0, ref ulong b1, ref int kc) {
        uint ks = KSP[n * N + t];
        for (int i = 0; i < kc; i++) {
            uint x = ks ^ c.kk[i];
            if (x == 0) continue;
            ulong d0 = DM0[n * 32 + c.kn[i]];
            int D1 = t - c.kt[i]; if (D1 < 0) D1 = -D1;
            ulong d1 = divmask[D1];
            ulong k0 = 0, k1 = 0;
            if ((x & 0xFFu) != 0) { k0 |= d0; k1 |= d1; }
            if ((x & 0xFF00u) != 0) { k0 |= d0 << 16; k1 |= d1 << 16; }
            if ((x & 0xFF0000u) != 0) { k0 |= d0 << 32; k1 |= d1 << 32; }
            if ((x & 0xFF000000u) != 0) { k0 |= d0 << 48; k1 |= d1 << 48; }
            b0 &= ~k0; b1 &= ~k1;
            if ((b0 | b1) == 0) return false;
        }
        c.kn[kc] = n; c.kt[kc] = t; c.kk[kc] = ks; kc++;
        return true;
    }
    // place la colonne col au rang k (depart s dans le flux lu) ; faux si plus aucune combinaison coherente
    static bool Place(Ctx c, int s, int col, ref ulong b0, ref ulong b1, ref int kc) {
        int len = c.len[col];
        if (c.mode == 0) {
            int[] cn = c.colN[col], cr = c.colRow[col];
            for (int q = 0; q < cn.Length; q++) {
                int t = s + (c.dir == 0 ? cr[q] : len - 1 - cr[q]);
                if (!Add(c, cn[q], t, ref b0, ref b1, ref kc)) return false;
            }
        } else {
            int hi = s + len, w = c.w;
            for (int j = s; j < hi; j++) {
                int n = cribAt[j];
                if (n < 0) continue;
                int row = c.dir == 0 ? j - s : len - 1 - (j - s);
                if (!Add(c, n, row * w + col, ref b0, ref b1, ref kc)) return false;
            }
        }
        return true;
    }
    static int Pop(ulong x) { int n = 0; while (x != 0) { x &= x - 1; n++; } return n; }
    // Enumere toutes les permutations completes d'une classe : pat[i] >= 0 colonne fixee, -1 = une colonne longue
    // quelconque, -2 = une colonne courte quelconque (i < k) ; les rangs >= k sont libres.
    static void EnumClass(int w, int nL, int[] pat, int k, int[] full, int i, uint used, Action<int[]> f) {
        if (i == w) { f(full); return; }
        if (i < k && pat[i] >= 0) { full[i] = pat[i]; EnumClass(w, nL, pat, k, full, i + 1, used, f); return; }
        int lo = 0, hi = w;
        if (i < k) { if (pat[i] == -1) hi = nL; else lo = nL; }
        for (int col = lo; col < hi; col++) {
            if ((used >> col & 1) != 0) continue;
            full[i] = col;
            EnumClass(w, nL, pat, k, full, i + 1, used | 1u << col, f);
        }
    }
    static uint FixedMask(int[] pat, int k) { uint m = 0; for (int i = 0; i < k; i++) if (pat[i] >= 0) m |= 1u << pat[i]; return m; }
    static long ClassSize(int w, int nL, int[] pat, int k) {
        int dcL = 0, dcS = 0, fixL = 0, fixS = 0;
        for (int i = 0; i < k; i++) { if (pat[i] == -1) dcL++; else if (pat[i] == -2) dcS++; else if (pat[i] < nL) fixL++; else fixS++; }
        long m = 1;
        for (int i = 0; i < dcL; i++) m *= (nL - fixL - i);
        for (int i = 0; i < dcS; i++) m *= (w - nL - fixS - i);
        for (int i = 2; i <= w - k; i++) m *= i;
        return m;
    }
    static void Terminal(Ctx c, int k, uint used, ulong a0, ulong a1) {
        if (c.expand) {
            EnumClass(c.w, c.nL, c.ord, k, c.full, 0, FixedMask(c.ord, k), delegate(int[] full) {
                for (int b = 0; b < 64; b++) {
                    if ((a0 >> b & 1) != 0) { c.hitCount++; unchecked { c.hitHash += HitHash(c.w, c.dir, c.mode, full, b / 16, 0, b % 16 + 1); } }
                    if ((a1 >> b & 1) != 0) { c.hitCount++; unchecked { c.hitHash += HitHash(c.w, c.dir, c.mode, full, b / 16, 1, b % 16 + 1); } }
                }
            });
            return;
        }
        c.hitCount += ClassSize(c.w, c.nL, c.ord, k) * (Pop(a0) + Pop(a1));
        StringBuilder sb = new StringBuilder();
        sb.Append("H ").Append(c.task).Append(' ').Append(c.w).Append(' ').Append(c.dir).Append(' ').Append(c.mode).Append(' ').Append(k).Append(' ');
        for (int i = 0; i < k; i++) { if (i > 0) sb.Append(','); if (c.ord[i] == -1) sb.Append('L'); else if (c.ord[i] == -2) sb.Append('S'); else sb.Append(c.ord[i]); }
        if (k == 0) sb.Append('-');
        sb.Append(' ').Append(a0.ToString("X16")).Append(' ').Append(a1.ToString("X16"));
        c.hits.Add(sb.ToString());
    }
    // mode inverse : un rang sans crib ne compte que par sa longueur (colonne longue ou courte), pas par son identite
    static void DfsB(Ctx c, int k, int s, uint used, ulong a0, ulong a1, int kc, int usedL, int usedS) {
        if (kc == npos || k == c.w) { Terminal(c, k, used, a0, a1); return; }
        int w = c.w, nL = c.nL;
        for (int type = 0; type < 2; type++) {
            if (type == 0 ? usedL >= nL : usedS >= w - nL) continue;
            int len = type == 0 ? c.rows : c.rows - 1;
            if (PC[s + len] - PC[s] == 0) {
                c.nodes++;
                c.ord[k] = -1 - type;
                DfsB(c, k + 1, s + len, used, a0, a1, kc, usedL + (type == 0 ? 1 : 0), usedS + (type == 1 ? 1 : 0));
                continue;
            }
            int lo = type == 0 ? 0 : nL, hi = type == 0 ? nL : w;
            for (int col = lo; col < hi; col++) {
                if ((used >> col & 1) != 0) continue;
                c.nodes++;
                ulong b0 = a0, b1 = a1; int kc2 = kc;
                if (!Place(c, s, col, ref b0, ref b1, ref kc2)) continue;
                c.ord[k] = col;
                DfsB(c, k + 1, s + len, used | 1u << col, b0, b1, kc2, usedL + (type == 0 ? 1 : 0), usedS + (type == 1 ? 1 : 0));
            }
        }
    }
    static void Dfs(Ctx c, int k, int s, uint used, ulong a0, ulong a1, int kc) {
        if (kc == npos || k == c.w) { Terminal(c, k, used, a0, a1); return; }
        int w = c.w;
        for (int col = 0; col < w; col++) {
            if ((used >> col & 1) != 0) continue;
            c.nodes++;
            ulong b0 = a0, b1 = a1; int kc2 = kc;
            if (!Place(c, s, col, ref b0, ref b1, ref kc2)) continue;
            c.ord[k] = col;
            Dfs(c, k + 1, s + c.len[col], used | 1u << col, b0, b1, kc2);
        }
    }
    static void RunTask(Ctx c, int[] prefix) {
        ulong a0 = ulong.MaxValue, a1 = ulong.MaxValue; int kc = 0, s = 0; uint used = 0;
        if (c.mode == 1) { DfsB(c, 0, 0, 0, a0, a1, 0, 0, 0); return; }
        for (int k = 0; k < prefix.Length; k++) {
            int col = prefix[k];
            c.nodes++;
            if (!Place(c, s, col, ref a0, ref a1, ref kc)) return;
            c.ord[k] = col; s += c.len[col]; used |= 1u << col;
        }
        Dfs(c, prefix.Length, s, used, a0, a1, kc);
    }
    static List<int[]> Prefixes(int w, int depth) {
        List<int[]> L = new List<int[]>();
        int[] cur = new int[depth];
        GenPrefix(w, depth, 0, 0, cur, L);
        return L;
    }
    static void GenPrefix(int w, int depth, int k, uint used, int[] cur, List<int[]> L) {
        if (k == depth) { L.Add((int[])cur.Clone()); return; }
        for (int col = 0; col < w; col++) {
            if ((used >> col & 1) != 0) continue;
            cur[k] = col; GenPrefix(w, depth, k + 1, used | 1u << col, cur, L);
        }
    }

    // recherche multi-fil avec points de reprise ; renvoie {noeuds, compatibles, empreinte}
    static object ioLock = new object();
    static void SearchOne(int w, int dir, int mode, int threads, string outdir, bool expand, out long nodesOut, out long hitsOut, out ulong hashOut) {
        List<int[]> tasks = mode == 1 ? Prefixes(w, 0) : Prefixes(w, Math.Min(3, w));
        int nt = tasks.Count;
        bool[] done = new bool[nt];
        long nodes = 0, hitc = 0; ulong hash = 0; int ndone = 0;
        string tag = "w" + w + "_d" + dir + "_m" + mode;
        string cpFile = outdir == null ? null : Path.Combine(outdir, "cp_" + tag + ".txt");
        string hitFile = outdir == null ? null : Path.Combine(outdir, "hits_" + tag + ".txt");
        if (cpFile != null && File.Exists(cpFile)) {
            foreach (string line in File.ReadAllLines(cpFile)) {
                string[] f = line.Split(' ');
                if (f.Length < 3) continue;
                int ti; long a, b;
                if (!int.TryParse(f[0], out ti) || !long.TryParse(f[1], out a) || !long.TryParse(f[2], out b)) continue;
                if (ti < 0 || ti >= nt || done[ti]) continue;
                done[ti] = true; ndone++; nodes += a; hitc += b;
            }
            if (ndone > 0) Console.WriteLine("  reprise {0} : {1}/{2} taches deja faites", tag, ndone, nt);
        }
        int next = -1;
        Stopwatch sw = Stopwatch.StartNew();
        Thread[] th = new Thread[threads];
        for (int ti = 0; ti < threads; ti++) {
            th[ti] = new Thread(delegate() {
                Ctx c = NewCtx(w, dir, mode, expand);
                while (true) {
                    int t = Interlocked.Increment(ref next);
                    if (t >= nt) break;
                    if (done[t]) continue;
                    c.nodes = 0; c.hitCount = 0; c.hitHash = 0; c.hits.Clear(); c.task = t;
                    RunTask(c, tasks[t]);
                    lock (ioLock) {
                        nodes += c.nodes; hitc += c.hitCount; unchecked { hash += c.hitHash; } ndone++;
                        if (hitFile != null && c.hits.Count > 0) File.AppendAllLines(hitFile, c.hits);
                        if (cpFile != null) File.AppendAllText(cpFile, t + " " + c.nodes + " " + c.hitCount + "\n");
                    }
                }
            }, 16 * 1024 * 1024);
            th[ti].Start();
        }
        int ticks = 0;
        while (true) {
            bool alive = false;
            for (int ti = 0; ti < threads; ti++) if (!th[ti].Join(ti == 0 ? 5000 : 0)) alive = true;
            if (!alive) break;
            if (++ticks % 12 == 0 && outdir != null)
                lock (ioLock) Console.WriteLine("  {0} : {1}/{2} taches, {3:E2} noeuds, {4} compatibles, {5:F0} s", tag, ndone, nt, (double)nodes, hitc, sw.Elapsed.TotalSeconds);
        }
        nodesOut = nodes; hitsOut = hitc; hashOut = hash;
        if (outdir != null) {
            string line = string.Format(CultureInfo.InvariantCulture, "FINI w={0} sens={1} mode={2} taches={3} noeuds={4} compatibles={5} secondes={6:F1}", w, dir, mode, nt, nodes, hitc, sw.Elapsed.TotalSeconds);
            Console.WriteLine(line);
            File.AppendAllText(Path.Combine(outdir, "summary.txt"), line + "\n");
        }
    }

    // ---- dechiffrement et note ----
    static float[] quad; static bool haveQuad = false; static float quadFloor;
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
        haveQuad = true;
    }
    // note moyenne par quadgramme (log10) ; les '?' (indice <0) coupent les quadgrammes
    static double Score(int[] p) {
        if (!haveQuad) return 0;
        double s = 0; int n = 0;
        for (int i = 0; i + 3 < N; i++) {
            if (p[i] < 0 || p[i + 1] < 0 || p[i + 2] < 0 || p[i + 3] < 0) continue;
            s += quad[((p[i] * 26 + p[i + 1]) * 26 + p[i + 2]) * 26 + p[i + 3]]; n++;
        }
        return n == 0 ? -99 : s / n;
    }
    // dechiffre avec Tx complet ; cle deduite des cribs, residus inconnus optimises ; renvoie la note
    static double Decrypt(int[] Tx, int c4, int model, int p, out string plain, out string keyStr, out bool cribsOk) {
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
        for (int pass = 0; pass < 3; pass++) {
            for (int i = 0; i < N; i++) { int k = key[res[i]]; pt[i] = k < 0 ? -1 : (f == 0 ? (cc[i] - k + 26) % 26 : (k - cc[i] + 26) % 26); }
            if (!haveQuad) break;
            bool any = false;
            for (int r = 0; r < p; r++) {
                if (known[r]) continue;
                any = true;
                int bestK = key[r]; double best = -1e9;
                for (int k = 0; k < 26; k++) {
                    for (int i = 0; i < N; i++) if (res[i] == r) pt[i] = f == 0 ? (cc[i] - k + 26) % 26 : (k - cc[i] + 26) % 26;
                    double sc = Score(pt);
                    if (sc > best) { best = sc; bestK = k; }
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
        // la note se fait sur les lettres ordinaires A-Z, pas sur les indices de l'alphabet KRYPTOS
        int[] std = new int[N];
        for (int i = 0; i < N; i++) std[i] = pt[i] < 0 ? -1 : ALPH[a][pt[i]] - 'A';
        return Score(std);
    }
    sealed class Dec { public double score; public string text; }
    static void DecodeHit(string line, List<Dec> all, ref long nDec, ref long nBad) {
        string[] f = line.Split(' ');
        int w = int.Parse(f[2]), dir = int.Parse(f[3]), mode = int.Parse(f[4]), k = int.Parse(f[5]);
        int[] pat = new int[w];
        if (k > 0) { string[] o = f[6].Split(','); for (int i = 0; i < k; i++) pat[i] = o[i] == "L" ? -1 : o[i] == "S" ? -2 : int.Parse(o[i]); }
        ulong a0 = ulong.Parse(f[7], NumberStyles.HexNumber), a1 = ulong.Parse(f[8], NumberStyles.HexNumber);
        int nL = 0; for (int col = 0; col < w; col++) if ((N - 1 - col) / w + 1 == (N + w - 1) / w) nL++;
        long comp = ClassSize(w, nL, pat, k);
        if (comp > 20000000) { Console.WriteLine("ATTENTION : classe de {0} permutations, non enumeree : {1}", comp, line); return; }
        int[] T = new int[N], inv = new int[N];
        Dec best = null; long nd = 0, nb = 0;
        EnumClass(w, nL, pat, k, new int[w], 0, FixedMask(pat, k), delegate(int[] ord) {
            Columnar(w, ord, dir, T);
            for (int i = 0; i < N; i++) inv[T[i]] = i;
            int[] Tx = mode == 0 ? T : inv;
            for (int b = 0; b < 64; b++)
                for (int model = 0; model < 2; model++) {
                    if (((model == 0 ? a0 : a1) >> b & 1) == 0) continue;
                    int c4 = b / 16, p = b % 16 + 1;
                    string plain, key; bool ok;
                    double sc = Decrypt(Tx, c4, model, p, out plain, out key, out ok);
                    nd++;
                    if (!ok) { nb++; Console.WriteLine("INCOHERENCE (bogue) : " + line); }
                    if (best == null || sc > best.score) {
                        best = new Dec(); best.score = sc;
                        StringBuilder sb = new StringBuilder();
                        sb.AppendFormat(CultureInfo.InvariantCulture, "{0:F3} w={1} sens={2} mode={3} {4} {5} {6} p={7} cle={8} ord=", sc, w, dir, mode == 0 ? "T" : "inverse", AN[c4 / 2], FN[c4 % 2], MN[model], p, key);
                        for (int i = 0; i < w; i++) { if (i > 0) sb.Append(','); sb.Append(ord[i]); }
                        sb.Append(" clair=").Append(plain);
                        best.text = sb.ToString();
                    }
                }
        });
        nDec += nd; nBad += nb;
        if (best != null) all.Add(best);
    }

    static string Plant(string plain, int w, int dir, int mode, int c4, int model, int p, string key, int[] ord) {
        int a = c4 / 2, f = c4 % 2;
        int[] T = new int[N], inv = new int[N];
        Columnar(w, ord, dir, T);
        for (int i = 0; i < N; i++) inv[T[i]] = i;
        int[] Tx = mode == 0 ? T : inv;
        char[] ct = new char[N];
        for (int i = 0; i < N; i++) {
            int r = (model == 0 ? i : Tx[i]) % p;
            int k = IDX[a][key[r] - 'A'], pp = IDX[a][plain[i] - 'A'];
            int c = f == 0 ? (pp + k) % 26 : (k - pp + 26) % 26;
            ct[Tx[i]] = ALPH[a][c];
        }
        return new string(ct);
    }

    static int Main(string[] args) {
        List<string> A = new List<string>(args);
        while (A.Count > 0 && A[0].Contains("=")) {
            string[] kv = A[0].Split('=');
            if (kv[0] == "ct") CT = kv[1]; else if (kv[0] == "every") every = int.Parse(kv[1]); else if (kv[0] == "mode") modeOnly = int.Parse(kv[1]); else if (kv[0] == "dir") dirOnly = int.Parse(kv[1]);
            A.RemoveAt(0);
        }
        if (CT.Length != N || A.Count == 0) { Console.Error.WriteLine("usage: p1 [ct=..] [every=k] check|run|decode|plant ..."); return 1; }
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
        IDX[0] = new int[26]; IDX[1] = new int[26];
        Setup();
        string cmd = A[0];
        if (cmd == "check") {
            int w = int.Parse(A[1]); bool allOk = true;
            for (int dir = 0; dir < 2; dir++) {
                long[] cnt = new long[2]; ulong[] hash = new ulong[2];
                Naive(w, dir, cnt, hash);
                for (int mode = 0; mode < 2; mode++) {
                    long nodes, hc; ulong hh;
                    SearchOne(w, dir, mode, 4, null, true, out nodes, out hc, out hh);
                    bool ok = hc == cnt[mode] && hh == hash[mode];
                    allOk &= ok;
                    Console.WriteLine("w={0} sens={1} mode={2} cribs={3} : naif {4} compatibles (empreinte {5:X16}) ; separation-evaluation {6} ({7:X16}), {8} noeuds -> {9}",
                        w, dir, mode, npos, cnt[mode], hash[mode], hc, hh, nodes, ok ? "IDENTIQUE" : "DIFFERENT");
                }
            }
            return allOk ? 0 : 2;
        }
        if (cmd == "run") {
            int wmin = int.Parse(A[1]), wmax = int.Parse(A[2]), threads = int.Parse(A[3]); string outdir = A[4];
            Directory.CreateDirectory(outdir);
            Console.WriteLine("chiffre={0} cribs={1} fils={2}", CT == K4 ? "K4" : CT, npos, threads);
            for (int w = wmin; w <= wmax; w++)
                for (int mode = 0; mode < 2; mode++)
                    for (int dir = 0; dir < 2; dir++) {
                        long nodes, hc; ulong hh;
                        if (modeOnly >= 0 && mode != modeOnly) continue; if (dirOnly >= 0 && dir != dirOnly) continue;
                        SearchOne(w, dir, mode, threads, outdir, false, out nodes, out hc, out hh);
                        Console.Out.Flush();
                    }
            Console.WriteLine("TOUT FINI");
            return 0;
        }
        if (cmd == "decode") {
            string outdir = A[1];
            if (A.Count > 2) LoadQuad(A[2]);
            HashSet<string> seen = new HashSet<string>();
            List<Dec> all = new List<Dec>(); long nDec = 0, nBad = 0, nLines = 0;
            foreach (string file in Directory.GetFiles(outdir, "hits_*.txt"))
                foreach (string line in File.ReadLines(file)) {
                    if (!line.StartsWith("H ") || !seen.Add(line)) continue;
                    nLines++;
                    DecodeHit(line, all, ref nDec, ref nBad);
                }
            all.Sort(delegate(Dec x, Dec y) { return y.score.CompareTo(x.score); });
            Console.WriteLine("{0} lignes de compatibles, {1} dechiffrements, {2} incoherences", nLines, nDec, nBad);
            int[] histo = new int[12];
            foreach (Dec d in all) { int b = (int)Math.Floor(-d.score * 2); if (b < 0) b = 0; if (b > 11) b = 11; histo[b]++; }
            for (int b = 0; b < 12; b++) if (histo[b] > 0) Console.WriteLine("  note dans [{0:F1} ; {1:F1}[ : {2}", -(b + 1) / 2.0, -b / 2.0, histo[b]);
            int top = A.Count > 3 ? int.Parse(A[3]) : 25;
            for (int i = 0; i < all.Count && i < top; i++) Console.WriteLine(all[i].text);
            return 0;
        }
        if (cmd == "plant") {
            string plain = A[1]; int w = int.Parse(A[2]), dir = int.Parse(A[3]), mode = int.Parse(A[4]), c4 = int.Parse(A[5]), model = int.Parse(A[6]), p = int.Parse(A[7]);
            string key = A[8]; string[] o = A[9].Split(','); int[] ord = new int[w];
            for (int i = 0; i < w; i++) ord[i] = int.Parse(o[i]);
            Console.WriteLine(Plant(plain, w, dir, mode, c4, model, p, key, ord));
            return 0;
        }
        if (cmd == "calib") {
            LoadQuad(A[1]);
            Random rng = new Random(12345);
            for (int q = 2; q < A.Count; q++) {
                int[] p = new int[N]; for (int i = 0; i < N; i++) p[i] = A[q][i] - 'A';
                Console.WriteLine("{0:F3} {1}", Score(p), A[q]);
            }
            double sum = 0, max = -99; int R = 100000;
            for (int r = 0; r < R; r++) { int[] p = new int[N]; for (int i = 0; i < N; i++) p[i] = rng.Next(26); double s = Score(p); sum += s; if (s > max) max = s; }
            Console.WriteLine("aleatoire uniforme : moyenne {0:F3}, max sur {1} = {2:F3}", sum / R, R, max);
            return 0;
        }
        return 1;
    }
}
