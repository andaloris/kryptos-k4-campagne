// Mesure du debit CPU pour la MEME fonction de note que le noyau GPU (portage ligne a ligne de eval()),
// afin de chiffrer honnetement le gain du GPU. Usage : cpubench [fils] [secondes]
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Threading;

static class CpuBench {
    const int N = 97;
    const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
    static float[] quad;
    static byte[] ct = new byte[N], colOf = new byte[N], rowOf = new byte[N], res0 = new byte[N], modp = new byte[N], cribPos = new byte[24], cribP = new byte[24], a2s = new byte[26];
    const int W = 20, P = 16, DIR = 0, FORM = 0, MODEL = 0, NC = 24;
    static int NL, ROWS;

    static unsafe float Eval(byte* ord, byte* start, byte* x, byte* rr, sbyte* key) {
        int s = 0;
        for (int k = 0; k < W; k++) { int c = ord[k]; start[c] = (byte)s; s += (c < NL) ? ROWS : ROWS - 1; }
        fixed (byte* pct = ct, pcol = colOf, prow = rowOf, pres = res0, pmod = modp, pcp = cribPos, pcP = cribP, pa = a2s) fixed (float* pq = quad) {
            for (int i = 0; i < N; i++) {
                int c = pcol[i], r = prow[i];
                int len = (c < NL) ? ROWS : ROWS - 1;
                int t = start[c] + (DIR != 0 ? len - 1 - r : r);
                x[i] = pct[t];
                rr[i] = MODEL != 0 ? pmod[t] : pres[i];
            }
            for (int r = 0; r < 16; r++) key[r] = -1;
            int mism = 0;
            for (int n = 0; n < NC; n++) {
                int i = pcp[n];
                int ks = FORM != 0 ? x[i] + pcP[n] : x[i] - pcP[n] + 26;
                if (ks >= 26) ks -= 26;
                int r = rr[i];
                if (key[r] < 0) key[r] = (sbyte)ks; else if (key[r] != ks) mism++;
            }
            float sum = 0; int q = 0, valid = 0;
            for (int i = 0; i < N; i++) {
                int k = key[rr[i]];
                if (k < 0) { valid = 0; if (i >= 3) sum += -4.8f; continue; }
                int pt = FORM != 0 ? k - x[i] : x[i] - k;
                if (pt < 0) pt += 26;
                q = (q % 17576) * 26 + pa[pt];
                valid++;
                if (i >= 3) sum += (valid >= 4) ? pq[q] : -4.8f;
            }
            return sum - 12.0f * mism;
        }
    }
    static unsafe long Work(double seconds, int seed) {
        byte* ord = stackalloc byte[32]; byte* start = stackalloc byte[32]; byte* x = stackalloc byte[N]; byte* rr = stackalloc byte[N]; sbyte* key = stackalloc sbyte[16];
        for (int i = 0; i < W; i++) ord[i] = (byte)i;
        uint rng = (uint)seed * 2654435761u + 1; long n = 0; float acc = 0;
        Stopwatch sw = Stopwatch.StartNew();
        while (sw.Elapsed.TotalSeconds < seconds) {
            for (int rep = 0; rep < 2000; rep++) {
                rng ^= rng << 13; rng ^= rng >> 17; rng ^= rng << 5;
                int a = (int)((rng & 0xFFFF) % W), b = (int)((rng >> 16) % W);
                byte t = ord[a]; ord[a] = ord[b]; ord[b] = t;
                acc += Eval(ord, start, x, rr, key); n++;
            }
        }
        if (float.IsNaN(acc)) Console.WriteLine("nan");
        return n;
    }
    static int Main(string[] args) {
        int threads = args.Length > 0 ? int.Parse(args[0]) : 1; double secs = args.Length > 1 ? double.Parse(args[1], CultureInfo.InvariantCulture) : 5;
        quad = new float[26 * 26 * 26 * 26];
        double total = 0; List<KeyValuePair<int, double>> L = new List<KeyValuePair<int, double>>();
        foreach (string line in File.ReadLines(@"C:\Users\utilisateur\Desktop\k4-campagne\work\W2-P4\quadgrams.txt")) {
            string[] f = line.Split(' ');
            if (f.Length < 2 || f[0].Length != 4) continue;
            int id = 0; for (int i = 0; i < 4; i++) id = id * 26 + (f[0][i] - 'A');
            double c = double.Parse(f[1], CultureInfo.InvariantCulture); L.Add(new KeyValuePair<int, double>(id, c)); total += c;
        }
        float floor = (float)Math.Log10(0.01 / total);
        for (int i = 0; i < quad.Length; i++) quad[i] = floor;
        foreach (KeyValuePair<int, double> kv in L) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
        ROWS = (N + W - 1) / W; NL = 0; for (int c = 0; c < W; c++) if ((N - 1 - c) / W + 1 == ROWS) NL++;
        string[] words = { "EAST", "NORTHEAST", "BERLIN", "CLOCK" }; int[] starts = { 22, 26, 64, 70 }; int nn = 0;
        for (int q = 0; q < 4; q++) for (int i = 0; i < words[q].Length; i++) { cribPos[nn] = (byte)(starts[q] - 1 + i); cribP[nn] = (byte)(words[q][i] - 'A'); nn++; }
        for (int i = 0; i < N; i++) { ct[i] = (byte)(K4[i] - 'A'); colOf[i] = (byte)(i % W); rowOf[i] = (byte)(i / W); res0[i] = (byte)(i % P); modp[i] = (byte)(i % P); }
        for (int i = 0; i < 26; i++) a2s[i] = (byte)i;
        long[] cnt = new long[threads]; Thread[] th = new Thread[threads];
        Stopwatch sw = Stopwatch.StartNew();
        for (int t = 0; t < threads; t++) { int tt = t; th[t] = new Thread(delegate() { cnt[tt] = Work(secs, tt + 1); }); th[t].Start(); }
        long sum = 0; for (int t = 0; t < threads; t++) { th[t].Join(); sum += cnt[t]; }
        Console.WriteLine(string.Format(CultureInfo.InvariantCulture, "CPU {0} fil(s) : {1:E2} evaluations/s", threads, sum / sw.Elapsed.TotalSeconds));
        return 0;
    }
}
