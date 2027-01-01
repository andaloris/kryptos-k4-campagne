// W2-P1b : substitution periodique (p<=16) x DOUBLE transposition par colonnes.
// clair i -> etage A -> etage B -> chiffre : Tx[i] = TB[TA[i]] ; chaque etage = lecture par colonnes (ordre, sens) ou son inverse.
// Place de la substitution : ordre 0 = avant les deux (cle indexee par i), ordre 1 = apres (par Tx[i]), ordre 2 = entre (par TA[i]).
// Methode : on enumere A, puis separation-evaluation sur les colonnes de B (memes tests que p1.cs).
// Commandes : check wmax | run wAmin wAmax wBmin wBmax fils dossier | decode dossier [quadgrammes] [top] | plant ...
// Options en tete : ct=XXXX (97 lettres), every=k (cribs reduits, pour la validation).
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Text;
using System.Threading;

static class P1B {
    const int N = 97;
    const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
    static string CT = K4;
    static int npos = 0, every = 1;
    static int[] pos = new int[32];
    static char[] pl = new char[32];
    static readonly string[] ALPH = { "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KRYPTOSABCDEFGHIJLMNQUVWXZ" };
    static readonly string[] AN = { "std", "KRYPTOS" };
    static readonly string[] FN = { "C-P", "C+P" };
    static readonly string[] MN = { "subst-avant", "subst-apres", "subst-entre" };
    static int[][] IDX = new int[2][];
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

    // ---- reference ----
    static void Columnar(int w, int[] ord, int dir, int[] T) {
        int o = 0, rows = (N + w - 1) / w;
        for (int k = 0; k < w; k++) {
            int c = ord[k];
            if (dir == 0) { for (int r = 0; r < rows; r++) { int i = r * w + c; if (i < N) T[i] = o++; } }
            else { for (int r = rows - 1; r >= 0; r--) { int i = r * w + c; if (i < N) T[i] = o++; } }
        }
    }
    static void Elem(int w, int[] ord, int dir, int inv, int[] T, int[] tmp) {
        if (inv == 0) { Columnar(w, ord, dir, T); return; }
        Columnar(w, ord, dir, tmp);
        for (int i = 0; i < N; i++) T[tmp[i]] = i;
    }
    static bool NextPerm(int[] a, int from, int n) {
        int i = n - 2;
        while (i >= from && a[i] >= a[i + 1]) i--;
        if (i < from) return false;
        int j = n - 1;
        while (a[j] <= a[i]) j--;
        int t = a[i]; a[i] = a[j]; a[j] = t;
        for (int l = i + 1, r = n - 1; l < r; l++, r--) { t = a[l]; a[l] = a[r]; a[r] = t; }
        return true;
    }
    static ulong HitHash(int wA, int dirA, int invA, int[] ordA, int wB, int dirB, int invB, int[] ordB, int c4, int model, int p) {
        unchecked {
            ulong h = 1469598103934665603UL;
            h = (h ^ (ulong)wA) * 1099511628211UL; h = (h ^ (ulong)dirA) * 1099511628211UL; h = (h ^ (ulong)invA) * 1099511628211UL;
            for (int i = 0; i < wA; i++) h = (h ^ (ulong)ordA[i]) * 1099511628211UL;
            h = (h ^ (ulong)(100 + wB)) * 1099511628211UL; h = (h ^ (ulong)dirB) * 1099511628211UL; h = (h ^ (ulong)invB) * 1099511628211UL;
            for (int i = 0; i < wB; i++) h = (h ^ (ulong)ordB[i]) * 1099511628211UL;
            h = (h ^ (ulong)c4) * 1099511628211UL; h = (h ^ (ulong)model) * 1099511628211UL; h = (h ^ (ulong)p) * 1099511628211UL;
            h ^= h >> 29; h *= 0xBF58476D1CE4E5B9UL; h ^= h >> 32;
            return h;
        }
    }
    static void NaiveAll(int wmax, out long cnt, out ulong hash) {
        cnt = 0; hash = 0;
        int[] TA = new int[N], TB = new int[N], tmp = new int[N], Tx = new int[N], ks = new int[32], key = new int[16];
        for (int wA = 2; wA <= wmax; wA++) for (int dirA = 0; dirA < 2; dirA++) for (int invA = 0; invA < 2; invA++) {
            int[] ordA = new int[wA]; for (int i = 0; i < wA; i++) ordA[i] = i;
            do {
                Elem(wA, ordA, dirA, invA, TA, tmp);
                for (int wB = 2; wB <= wmax; wB++) for (int dirB = 0; dirB < 2; dirB++) for (int invB = 0; invB < 2; invB++) {
                    int[] ordB = new int[wB]; for (int i = 0; i < wB; i++) ordB[i] = i;
                    do {
                        Elem(wB, ordB, dirB, invB, TB, tmp);
                        for (int i = 0; i < N; i++) Tx[i] = TB[TA[i]];
                        for (int a = 0; a < 2; a++) for (int f = 0; f < 2; f++) {
                            for (int n = 0; n < npos; n++) {
                                int c = IDX[a][CT[Tx[pos[n]]] - 'A'], p = IDX[a][pl[n] - 'A'];
                                ks[n] = f == 0 ? (c - p + 26) % 26 : (c + p) % 26;
                            }
                            for (int model = 0; model < 3; model++) for (int p = 1; p <= 16; p++) {
                                bool ok = true;
                                for (int r = 0; r < p; r++) key[r] = -1;
                                for (int n = 0; n < npos; n++) {
                                    int r = (model == 0 ? pos[n] : model == 1 ? Tx[pos[n]] : TA[pos[n]]) % p;
                                    if (key[r] < 0) key[r] = ks[n]; else if (key[r] != ks[n]) { ok = false; break; }
                                }
                                if (ok) { cnt++; unchecked { hash += HitHash(wA, dirA, invA, ordA, wB, dirB, invB, ordB, a * 2 + f, model, p); } }
                            }
                        }
                    } while (NextPerm(ordB, 0, wB));
                }
            } while (NextPerm(ordA, 0, wA));
        }
    }

    // ---- separation-evaluation sur l'etage B ----
    sealed class Ctx {
        public int w, dir, mode, wA, dirA, invA, task;
        public int[] ordA = new int[16], ord = new int[16], len = new int[16], full = new int[16];
        public int[] TA = new int[N], tmp = new int[N], u = new int[32], cribAtU = new int[N];
        public int[] colCnt = new int[16], colN = new int[16 * 32], colRow = new int[16 * 32];
        public ushort[] DM2 = new ushort[32 * 32];
        public int[] kn = new int[32], kt = new int[32];
        public uint[] kk = new uint[32];
        public long nodes, hitCount, nA;
        public ulong hitHash;
        public bool expand;
        public List<string> hits = new List<string>();
    }
    static bool Add(Ctx c, int n, int t, ref ulong b0, ref ulong b1, ref ulong b2, ref int kc) {
        uint ks = KSP[n * N + t];
        for (int i = 0; i < kc; i++) {
            uint x = ks ^ c.kk[i];
            if (x == 0) continue;
            int m = c.kn[i];
            ulong d0 = DM0[n * 32 + m], d2 = c.DM2[n * 32 + m];
            int D1 = t - c.kt[i]; if (D1 < 0) D1 = -D1;
            ulong d1 = divmask[D1];
            ulong k0 = 0, k1 = 0, k2 = 0;
            if ((x & 0xFFu) != 0) { k0 |= d0; k1 |= d1; k2 |= d2; }
            if ((x & 0xFF00u) != 0) { k0 |= d0 << 16; k1 |= d1 << 16; k2 |= d2 << 16; }
            if ((x & 0xFF0000u) != 0) { k0 |= d0 << 32; k1 |= d1 << 32; k2 |= d2 << 32; }
            if ((x & 0xFF000000u) != 0) { k0 |= d0 << 48; k1 |= d1 << 48; k2 |= d2 << 48; }
            b0 &= ~k0; b1 &= ~k1; b2 &= ~k2;
            if ((b0 | b1 | b2) == 0) return false;
        }
        c.kn[kc] = n; c.kt[kc] = t; c.kk[kc] = ks; kc++;
        return true;
    }
    static bool Place(Ctx c, int s, int col, ref ulong b0, ref ulong b1, ref ulong b2, ref int kc) {
        int len = c.len[col];
        if (c.mode == 0) {
            int cnt = c.colCnt[col], off = col * 32;
            for (int q = 0; q < cnt; q++) {
                int row = c.colRow[off + q];
                int t = s + (c.dir == 0 ? row : len - 1 - row);
                if (!Add(c, c.colN[off + q], t, ref b0, ref b1, ref b2, ref kc)) return false;
            }
        } else {
            int hi = s + len, w = c.w;
            for (int j = s; j < hi; j++) {
                int n = c.cribAtU[j];
                if (n < 0) continue;
                int row = c.dir == 0 ? j - s : len - 1 - (j - s);
                if (!Add(c, n, row * w + col, ref b0, ref b1, ref b2, ref kc)) return false;
            }
        }
        return true;
    }
    static int Pop(ulong x) { int n = 0; while (x != 0) { x &= x - 1; n++; } return n; }
    static void ExpandHits(Ctx c, int k, uint used, ulong a0, ulong a1, ulong a2) {
        if (k == c.w) {
            for (int b = 0; b < 64; b++) {
                if ((a0 >> b & 1) != 0) { c.hitCount++; unchecked { c.hitHash += HitHash(c.wA, c.dirA, c.invA, c.ordA, c.w, c.dir, c.mode, c.full, b / 16, 0, b % 16 + 1); } }
                if ((a1 >> b & 1) != 0) { c.hitCount++; unchecked { c.hitHash += HitHash(c.wA, c.dirA, c.invA, c.ordA, c.w, c.dir, c.mode, c.full, b / 16, 1, b % 16 + 1); } }
                if ((a2 >> b & 1) != 0) { c.hitCount++; unchecked { c.hitHash += HitHash(c.wA, c.dirA, c.invA, c.ordA, c.w, c.dir, c.mode, c.full, b / 16, 2, b % 16 + 1); } }
            }
            return;
        }
        for (int col = 0; col < c.w; col++) {
            if ((used >> col & 1) != 0) continue;
            c.full[k] = col;
            ExpandHits(c, k + 1, used | 1u << col, a0, a1, a2);
        }
    }
    static void Terminal(Ctx c, int k, uint used, ulong a0, ulong a1, ulong a2) {
        if (c.expand) { for (int i = 0; i < k; i++) c.full[i] = c.ord[i]; ExpandHits(c, k, used, a0, a1, a2); return; }
        long comp = 1; for (int i = 2; i <= c.w - k; i++) comp *= i;
        c.hitCount += comp * (Pop(a0) + Pop(a1) + Pop(a2));
        StringBuilder sb = new StringBuilder();
        sb.Append("H ").Append(c.task).Append(' ').Append(c.wA).Append(' ').Append(c.dirA).Append(' ').Append(c.invA).Append(' ');
        for (int i = 0; i < c.wA; i++) { if (i > 0) sb.Append(','); sb.Append(c.ordA[i]); }
        sb.Append(' ').Append(c.w).Append(' ').Append(c.dir).Append(' ').Append(c.mode).Append(' ').Append(k).Append(' ');
        for (int i = 0; i < k; i++) { if (i > 0) sb.Append(','); sb.Append(c.ord[i]); }
        if (k == 0) sb.Append('-');
        sb.Append(' ').Append(a0.ToString("X16")).Append(' ').Append(a1.ToString("X16")).Append(' ').Append(a2.ToString("X16"));
        c.hits.Add(sb.ToString());
    }
    static void Dfs(Ctx c, int k, int s, uint used, ulong a0, ulong a1, ulong a2, int kc) {
        if (kc == npos || k == c.w) { Terminal(c, k, used, a0, a1, a2); return; }
        int w = c.w;
        for (int col = 0; col < w; col++) {
            if ((used >> col & 1) != 0) continue;
            c.nodes++;
            ulong b0 = a0, b1 = a1, b2 = a2; int kc2 = kc;
            if (!Place(c, s, col, ref b0, ref b1, ref b2, ref kc2)) continue;
            c.ord[k] = col;
            Dfs(c, k + 1, s + c.len[col], used | 1u << col, b0, b1, b2, kc2);
        }
    }
    // pour un A fixe (c.TA rempli) : tous les B de largeur wBmin..wBmax
    static void SearchB(Ctx c, int wBmin, int wBmax) {
        c.nA++;
        for (int n = 0; n < npos; n++) c.u[n] = c.TA[pos[n]];
        for (int n = 0; n < npos; n++) for (int m = 0; m < npos; m++) c.DM2[n * 32 + m] = divmask[Math.Abs(c.u[n] - c.u[m])];
        for (int i = 0; i < N; i++) c.cribAtU[i] = -1;
        for (int n = 0; n < npos; n++) c.cribAtU[c.u[n]] = n;
        for (int w = wBmin; w <= wBmax; w++) {
            c.w = w;
            for (int col = 0; col < w; col++) { c.len[col] = (N - 1 - col) / w + 1; c.colCnt[col] = 0; }
            for (int n = 0; n < npos; n++) { int col = c.u[n] % w; int q = c.colCnt[col]++; c.colN[col * 32 + q] = n; c.colRow[col * 32 + q] = c.u[n] / w; }
            for (int mode = 0; mode < 2; mode++)
                for (int dir = 0; dir < 2; dir++) {
                    c.mode = mode; c.dir = dir;
                    Dfs(c, 0, 0, 0, ulong.MaxValue, ulong.MaxValue, ulong.MaxValue, 0);
                }
        }
    }
    // tache = (wA, dirA, invA, premiere colonne c0) : toutes les permutations de A commencant par c0
    static void RunTask(Ctx c, int[] task, int wBmin, int wBmax) {
        int wA = task[0]; c.wA = wA; c.dirA = task[1]; c.invA = task[2];
        c.ordA[0] = task[3]; int q = 1;
        for (int col = 0; col < wA; col++) if (col != task[3]) c.ordA[q++] = col;
        do {
            Elem(wA, c.ordA, c.dirA, c.invA, c.TA, c.tmp);
            SearchB(c, wBmin, wBmax);
        } while (NextPerm(c.ordA, 1, wA));
    }
    static object ioLock = new object();
    static void Search(int wAmin, int wAmax, int wBmin, int wBmax, int threads, string outdir, bool expand, out long nodesOut, out long hitsOut, out ulong hashOut, out long nAOut) {
        List<int[]> tasks = new List<int[]>();
        for (int wA = wAmax; wA >= wAmin; wA--) for (int dirA = 0; dirA < 2; dirA++) for (int invA = 0; invA < 2; invA++) for (int c0 = 0; c0 < wA; c0++)
            tasks.Add(new int[] { wA, dirA, invA, c0 });
        int nt = tasks.Count;
        bool[] done = new bool[nt];
        long nodes = 0, hitc = 0, nA = 0; ulong hash = 0; int ndone = 0;
        string tag = "A" + wAmin + "-" + wAmax + "_B" + wBmin + "-" + wBmax;
        string cpFile = outdir == null ? null : Path.Combine(outdir, "cp_" + tag + ".txt");
        string hitFile = outdir == null ? null : Path.Combine(outdir, "hits_" + tag + ".txt");
        if (cpFile != null && File.Exists(cpFile)) {
            foreach (string line in File.ReadAllLines(cpFile)) {
                string[] f = line.Split(' ');
                if (f.Length < 4) continue;
                int ti; long a, b, d;
                if (!int.TryParse(f[0], out ti) || !long.TryParse(f[1], out a) || !long.TryParse(f[2], out b) || !long.TryParse(f[3], out d)) continue;
                if (ti < 0 || ti >= nt || done[ti]) continue;
                done[ti] = true; ndone++; nodes += a; hitc += b; nA += d;
            }
            if (ndone > 0) Console.WriteLine("  reprise {0} : {1}/{2} taches deja faites", tag, ndone, nt);
        }
        int next = -1;
        Stopwatch sw = Stopwatch.StartNew();
        Thread[] th = new Thread[threads];
        for (int ti = 0; ti < threads; ti++) {
            th[ti] = new Thread(delegate() {
                Ctx c = new Ctx(); c.expand = expand;
                while (true) {
                    int t = Interlocked.Increment(ref next);
                    if (t >= nt) break;
                    if (done[t]) continue;
                    c.nodes = 0; c.hitCount = 0; c.hitHash = 0; c.nA = 0; c.hits.Clear(); c.task = t;
                    RunTask(c, tasks[t], wBmin, wBmax);
                    lock (ioLock) {
                        nodes += c.nodes; hitc += c.hitCount; nA += c.nA; unchecked { hash += c.hitHash; } ndone++;
                        if (hitFile != null && c.hits.Count > 0) File.AppendAllLines(hitFile, c.hits);
                        if (cpFile != null) File.AppendAllText(cpFile, t + " " + c.nodes + " " + c.hitCount + " " + c.nA + "\n");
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
        nodesOut = nodes; hitsOut = hitc; hashOut = hash; nAOut = nA;
        if (outdir != null) {
            string line = string.Format(CultureInfo.InvariantCulture, "FINI {0} taches={1} etagesA={2} noeuds={3} compatibles={4} secondes={5:F1}", tag, nt, nA, nodes, hitc, sw.Elapsed.TotalSeconds);
            Console.WriteLine(line);
            File.AppendAllText(Path.Combine(outdir, "summary.txt"), line + "\n");
        }
    }

    // ---- dechiffrement et note ----
    static float[] quad; static bool haveQuad = false;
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
        float floor = (float)Math.Log10(0.01 / total);
        for (int i = 0; i < quad.Length; i++) quad[i] = floor;
        foreach (KeyValuePair<int, double> kv in L) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
        haveQuad = true;
    }
    static double Score(int[] p) {
        if (!haveQuad) return 0;
        double s = 0; int n = 0;
        for (int i = 0; i + 3 < N; i++) {
            if (p[i] < 0 || p[i + 1] < 0 || p[i + 2] < 0 || p[i + 3] < 0) continue;
            s += quad[((p[i] * 26 + p[i + 1]) * 26 + p[i + 2]) * 26 + p[i + 3]]; n++;
        }
        return n == 0 ? -99 : s / n;
    }
    static double Decrypt(int[] Tx, int[] TA, int c4, int model, int p, out string plain, out string keyStr, out bool cribsOk) {
        int a = c4 / 2, f = c4 % 2;
        int[] key = new int[16]; bool[] known = new bool[16];
        for (int r = 0; r < p; r++) key[r] = -1;
        cribsOk = true;
        int[] res = new int[N], cc = new int[N], pt = new int[N], std = new int[N];
        for (int i = 0; i < N; i++) { res[i] = (model == 0 ? i : model == 1 ? Tx[i] : TA[i]) % p; cc[i] = IDX[a][CT[Tx[i]] - 'A']; }
        for (int n = 0; n < npos; n++) {
            int c = cc[pos[n]], pp = IDX[a][pl[n] - 'A'];
            int ks = f == 0 ? (c - pp + 26) % 26 : (c + pp) % 26;
            int r = res[pos[n]];
            if (key[r] < 0) { key[r] = ks; known[r] = true; } else if (key[r] != ks) cribsOk = false;
        }
        for (int pass = 0; pass < 3 && haveQuad; pass++) {
            bool any = false;
            for (int r = 0; r < p; r++) {
                if (known[r]) continue;
                any = true;
                int bestK = 0; double best = -1e9;
                for (int k = 0; k < 26; k++) {
                    key[r] = k;
                    for (int i = 0; i < N; i++) { int kx = key[res[i]]; std[i] = kx < 0 ? -1 : ALPH[a][f == 0 ? (cc[i] - kx + 26) % 26 : (kx - cc[i] + 26) % 26] - 'A'; }
                    double sc = Score(std);
                    if (sc > best) { best = sc; bestK = k; }
                }
                key[r] = bestK;
            }
            if (!any) break;
        }
        for (int i = 0; i < N; i++) { int k = key[res[i]]; pt[i] = k < 0 ? -1 : (f == 0 ? (cc[i] - k + 26) % 26 : (k - cc[i] + 26) % 26); }
        StringBuilder sb = new StringBuilder(), kb = new StringBuilder();
        for (int i = 0; i < N; i++) sb.Append(pt[i] < 0 ? '?' : ALPH[a][pt[i]]);
        for (int r = 0; r < p; r++) kb.Append(key[r] < 0 ? '?' : (known[r] ? ALPH[a][key[r]] : char.ToLower(ALPH[a][key[r]])));
        plain = sb.ToString(); keyStr = kb.ToString();
        for (int i = 0; i < N; i++) std[i] = pt[i] < 0 ? -1 : ALPH[a][pt[i]] - 'A';
        return Score(std);
    }
    sealed class Dec { public double score; public string text; }
    static int[] ParseList(string s, int n) { int[] r = new int[n]; if (s == "-") return r; string[] o = s.Split(','); for (int i = 0; i < o.Length; i++) r[i] = int.Parse(o[i]); return r; }
    static string Join(int[] a, int n) { StringBuilder sb = new StringBuilder(); for (int i = 0; i < n; i++) { if (i > 0) sb.Append(','); sb.Append(a[i]); } return sb.ToString(); }
    static void DecodeHit(string line, List<Dec> all, ref long nDec, ref long nBad) {
        string[] f = line.Split(' ');
        int wA = int.Parse(f[2]), dirA = int.Parse(f[3]), invA = int.Parse(f[4]);
        int[] ordA = ParseList(f[5], wA);
        int wB = int.Parse(f[6]), dirB = int.Parse(f[7]), modeB = int.Parse(f[8]), k = int.Parse(f[9]);
        int[] ordB = ParseList(f[10], wB);
        ulong[] am = { ulong.Parse(f[11], NumberStyles.HexNumber), ulong.Parse(f[12], NumberStyles.HexNumber), ulong.Parse(f[13], NumberStyles.HexNumber) };
        uint used = 0; for (int i = 0; i < k; i++) used |= 1u << ordB[i];
        int nr = 0; int[] rest = new int[wB - k];
        for (int col = 0; col < wB; col++) if ((used >> col & 1) == 0) rest[nr++] = col;
        int[] TA = new int[N], TB = new int[N], tmp = new int[N], Tx = new int[N];
        Elem(wA, ordA, dirA, invA, TA, tmp);
        Dec best = null;
        do {
            for (int i = 0; i < nr; i++) ordB[k + i] = rest[i];
            Elem(wB, ordB, dirB, modeB, TB, tmp);
            for (int i = 0; i < N; i++) Tx[i] = TB[TA[i]];
            for (int model = 0; model < 3; model++)
                for (int b = 0; b < 64; b++) {
                    if ((am[model] >> b & 1) == 0) continue;
                    int c4 = b / 16, p = b % 16 + 1;
                    string plain, key; bool ok;
                    double sc = Decrypt(Tx, TA, c4, model, p, out plain, out key, out ok);
                    nDec++;
                    if (!ok) { nBad++; Console.WriteLine("INCOHERENCE (bogue) : " + line); }
                    if (best == null || sc > best.score) {
                        best = new Dec(); best.score = sc;
                        best.text = string.Format(CultureInfo.InvariantCulture, "{0:F3} A[w={1} sens={2} {3} ord={4}] B[w={5} sens={6} {7} ord={8}] {9} {10} {11} p={12} cle={13} clair={14}",
                            sc, wA, dirA, invA == 0 ? "T" : "inverse", Join(ordA, wA), wB, dirB, modeB == 0 ? "T" : "inverse", Join(ordB, wB), AN[c4 / 2], FN[c4 % 2], MN[model], p, key, plain);
                    }
                }
        } while (NextPerm(rest, 0, nr));
        if (best != null) all.Add(best);
    }
    static string Plant(string plain, int wA, int dirA, int invA, int[] ordA, int wB, int dirB, int invB, int[] ordB, int c4, int model, int p, string key) {
        int a = c4 / 2, f = c4 % 2;
        int[] TA = new int[N], TB = new int[N], tmp = new int[N];
        Elem(wA, ordA, dirA, invA, TA, tmp); Elem(wB, ordB, dirB, invB, TB, tmp);
        char[] ct = new char[N];
        for (int i = 0; i < N; i++) {
            int tx = TB[TA[i]];
            int r = (model == 0 ? i : model == 1 ? tx : TA[i]) % p;
            int k = IDX[a][key[r] - 'A'], pp = IDX[a][plain[i] - 'A'];
            ct[tx] = ALPH[a][f == 0 ? (pp + k) % 26 : (k - pp + 26) % 26];
        }
        return new string(ct);
    }

    static int Main(string[] args) {
        List<string> A = new List<string>(args);
        while (A.Count > 0 && A[0].Contains("=")) {
            string[] kv = A[0].Split('=');
            if (kv[0] == "ct") CT = kv[1]; else if (kv[0] == "every") every = int.Parse(kv[1]);
            A.RemoveAt(0);
        }
        if (CT.Length != N || A.Count == 0) { Console.Error.WriteLine("usage: p1b [ct=..] [every=k] check|run|decode|plant ..."); return 1; }
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
        Setup();
        string cmd = A[0];
        if (cmd == "check") {
            int wmax = int.Parse(A[1]);
            long cnt, nodes, hc, nA; ulong hash, hh;
            NaiveAll(wmax, out cnt, out hash);
            Search(2, wmax, 2, wmax, 4, null, true, out nodes, out hc, out hh, out nA);
            bool ok = cnt == hc && hash == hh;
            Console.WriteLine("largeurs 2..{0} cribs={1} : naif {2} compatibles (empreinte {3:X16}) ; separation-evaluation {4} ({5:X16}), {6} etages A, {7} noeuds -> {8}",
                wmax, npos, cnt, hash, hc, hh, nA, nodes, ok ? "IDENTIQUE" : "DIFFERENT");
            return ok ? 0 : 2;
        }
        if (cmd == "run") {
            int wAmin = int.Parse(A[1]), wAmax = int.Parse(A[2]), wBmin = int.Parse(A[3]), wBmax = int.Parse(A[4]), threads = int.Parse(A[5]); string outdir = A[6];
            Directory.CreateDirectory(outdir);
            Console.WriteLine("chiffre={0} cribs={1} fils={2}", CT == K4 ? "K4" : CT, npos, threads);
            long nodes, hc, nA; ulong hh;
            Search(wAmin, wAmax, wBmin, wBmax, threads, outdir, false, out nodes, out hc, out hh, out nA);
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
            int[] histo = new int[20];
            foreach (Dec d in all) { int b = (int)Math.Floor(-d.score * 2); if (b < 0) b = 0; if (b > 19) b = 19; histo[b]++; }
            for (int b = 0; b < 20; b++) if (histo[b] > 0) Console.WriteLine("  note dans [{0:F1} ; {1:F1}[ : {2}", -(b + 1) / 2.0, -b / 2.0, histo[b]);
            int top = A.Count > 3 ? int.Parse(A[3]) : 25;
            for (int i = 0; i < all.Count && i < top; i++) Console.WriteLine(all[i].text);
            return 0;
        }
        if (cmd == "plant") {
            // plant clair wA dirA invA ordA wB dirB invB ordB c4 ordre p cle
            string plain = A[1];
            int wA = int.Parse(A[2]), dirA = int.Parse(A[3]), invA = int.Parse(A[4]); int[] ordA = ParseList(A[5], wA);
            int wB = int.Parse(A[6]), dirB = int.Parse(A[7]), invB = int.Parse(A[8]); int[] ordB = ParseList(A[9], wB);
            Console.WriteLine(Plant(plain, wA, dirA, invA, ordA, wB, dirB, invB, ordB, int.Parse(A[10]), int.Parse(A[11]), int.Parse(A[12]), A[13]));
            return 0;
        }
        return 1;
    }
}
