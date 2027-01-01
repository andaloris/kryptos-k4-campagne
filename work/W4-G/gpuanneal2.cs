// W3-G : recuit simule sur GPU (OpenCL, Radeon) pour "substitution periodique x transposition par colonnes LARGE".
// Etat d'une chaine = ordre des colonnes (largeur w). La cle periodique est deduite des 24 lettres connues ;
// note = somme des quadgrammes du clair dechiffre - LAMBDA x (cribs incoherents). Memes conventions que p1.cs, mode T.
// Commandes :
//   selftest                                   compare la note GPU et la note CPU sur des ordres aleatoires
//   one w sens c4 ordre p [chaines] [pas]      une configuration, affiche le meilleur
//   run wmin wmax dossier [chaines] [pas]      toutes les configurations, avec points de reprise
// Options en tete : ct=XXXX (97 lettres), quad=chemin, duty=0.9 (part du temps ou le GPU travaille)
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

static class GA {
    const string DLL = "OpenCL.dll";
    [DllImport(DLL)] static extern int clGetPlatformIDs(uint n, [Out] IntPtr[] p, out uint np);
    [DllImport(DLL)] static extern int clGetDeviceIDs(IntPtr p, ulong type, uint n, [Out] IntPtr[] d, out uint nd);
    [DllImport(DLL)] static extern int clGetDeviceInfo(IntPtr d, uint name, IntPtr size, byte[] val, out IntPtr ret);
    [DllImport(DLL)] static extern IntPtr clCreateContext(IntPtr props, uint n, IntPtr[] d, IntPtr cb, IntPtr ud, out int err);
    [DllImport(DLL)] static extern IntPtr clCreateCommandQueue(IntPtr ctx, IntPtr d, ulong props, out int err);
    [DllImport(DLL, CharSet = CharSet.Ansi)] static extern IntPtr clCreateProgramWithSource(IntPtr ctx, uint count, string[] src, IntPtr[] lens, out int err);
    [DllImport(DLL, CharSet = CharSet.Ansi)] static extern int clBuildProgram(IntPtr prog, uint n, IntPtr[] d, string opts, IntPtr cb, IntPtr ud);
    [DllImport(DLL)] static extern int clGetProgramBuildInfo(IntPtr prog, IntPtr d, uint name, IntPtr size, byte[] val, out IntPtr ret);
    [DllImport(DLL, CharSet = CharSet.Ansi)] static extern IntPtr clCreateKernel(IntPtr prog, string name, out int err);
    [DllImport(DLL)] static extern IntPtr clCreateBuffer(IntPtr ctx, ulong flags, IntPtr size, IntPtr host, out int err);
    [DllImport(DLL)] static extern int clSetKernelArg(IntPtr k, uint idx, IntPtr size, ref IntPtr val);
    [DllImport(DLL)] static extern int clEnqueueNDRangeKernel(IntPtr q, IntPtr k, uint dim, IntPtr[] off, IntPtr[] gsz, IntPtr[] lsz, uint nw, IntPtr wl, IntPtr ev);
    [DllImport(DLL)] static extern int clEnqueueReadBuffer(IntPtr q, IntPtr buf, uint blocking, IntPtr off, IntPtr size, IntPtr ptr, uint nw, IntPtr wl, IntPtr ev);
    [DllImport(DLL)] static extern int clEnqueueWriteBuffer(IntPtr q, IntPtr buf, uint blocking, IntPtr off, IntPtr size, IntPtr ptr, uint nw, IntPtr wl, IntPtr ev);
    [DllImport(DLL)] static extern int clFinish(IntPtr q);

    const string SRC = @"
inline uint xs(uint *s) { uint x = *s; x ^= x << 13; x ^= x >> 17; x ^= x << 5; *s = x; return x; }

float eval(const uchar *ord, __global const uchar *ct, __global const uchar *colOf, __global const uchar *rowOf,
           __global const uchar *res0, __global const uchar *modp, __global const uchar *cribPos, __global const uchar *cribP,
           __global const uchar *a2s, __global const float *quad,
           int W, int NL, int ROWS, int DIR, int FORM, int MODEL, int P, int NC, float LAMBDA, float UNK, int INV)
{
    uchar start[32];
    int s = 0;
    for (int k = 0; k < W; k++) { int c = ord[k]; start[c] = (uchar)s; s += (c < NL) ? ROWS : ROWS - 1; }
    uchar x[97]; uchar rr[97];
    for (int i = 0; i < 97; i++) {
        int c = colOf[i], r = rowOf[i];
        int len = (c < NL) ? ROWS : ROWS - 1;
        int t = start[c] + (DIR ? len - 1 - r : r);
        if (INV) { x[t] = ct[i]; rr[t] = MODEL ? res0[i] : modp[t]; } else { x[i] = ct[t]; rr[i] = MODEL ? modp[t] : res0[i]; }
    }
    char key[16];
    for (int r = 0; r < 16; r++) key[r] = -1;
    int mism = 0;
    for (int n = 0; n < NC; n++) {
        int i = cribPos[n];
        int ks = FORM ? (int)x[i] + (int)cribP[n] : (int)x[i] - (int)cribP[n] + 26;
        if (ks >= 26) ks -= 26;
        int r = rr[i];
        if (key[r] < 0) key[r] = (char)ks; else if (key[r] != ks) mism++;
    }
    float sum = 0.0f;
    int q = 0, valid = 0;
    for (int i = 0; i < 97; i++) {
        int k = key[rr[i]];
        if (k < 0) { valid = 0; if (i >= 3) sum += UNK; continue; }
        int pt = FORM ? k - (int)x[i] : (int)x[i] - k;
        if (pt < 0) pt += 26;
        q = (q % 17576) * 26 + a2s[pt];
        valid++;
        if (i >= 3) sum += (valid >= 4) ? quad[q] : UNK;
    }
    return sum - LAMBDA * (float)mism;
}

__kernel void anneal(__global uchar *ordBuf, __global float *curBuf, __global float *bestBuf, __global uchar *bestOrdBuf, __global uint *rngBuf,
                     __global const uchar *ct, __global const uchar *colOf, __global const uchar *rowOf, __global const uchar *res0,
                     __global const uchar *modp, __global const uchar *cribPos, __global const uchar *cribP, __global const uchar *a2s,
                     __global const float *quad, __global const int *prm, __global const float *fprm)
{
    int gid = get_global_id(0);
    int W = prm[0], NL = prm[1], ROWS = prm[2], DIR = prm[3], FORM = prm[4], MODEL = prm[5], P = prm[6], NC = prm[7];
    int stepStart = prm[8], chunk = prm[9], total = prm[10], init = prm[12], INV = prm[13];
    uint seed = (uint)prm[11];
    float LAMBDA = fprm[0], UNK = fprm[1], T0 = fprm[2], T1 = fprm[3];
    uchar ord[32]; uchar cand[32]; uint rng; float cur, best;
    if (init) {
        rng = ((uint)gid + 1u) * 2654435761u ^ seed; if (rng == 0) rng = 1u; xs(&rng); xs(&rng); xs(&rng);
        for (int i = 0; i < W; i++) ord[i] = (uchar)i;
        for (int i = W - 1; i > 0; i--) { int j = (int)(xs(&rng) % (uint)(i + 1)); uchar t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
        cur = eval(ord, ct, colOf, rowOf, res0, modp, cribPos, cribP, a2s, quad, W, NL, ROWS, DIR, FORM, MODEL, P, NC, LAMBDA, UNK, INV);
        best = cur;
        for (int i = 0; i < W; i++) bestOrdBuf[gid * 32 + i] = ord[i];
    } else {
        rng = rngBuf[gid]; cur = curBuf[gid]; best = bestBuf[gid];
        for (int i = 0; i < W; i++) ord[i] = ordBuf[gid * 32 + i];
    }
    for (int st = 0; st < chunk; st++) {
        float T = T0 + (T1 - T0) * ((float)(stepStart + st) / (float)total);
        uint r = xs(&rng);
        int a = (int)((r & 0xFFFFu) % (uint)W), b = (int)((r >> 16) % (uint)W);
        if (a == b) continue;
        for (int i = 0; i < W; i++) cand[i] = ord[i];
        if ((xs(&rng) & 3u) != 0u) { uchar t = cand[a]; cand[a] = cand[b]; cand[b] = t; }
        else {
            uchar v = cand[a];
            if (a < b) { for (int i = a; i < b; i++) cand[i] = cand[i + 1]; } else { for (int i = a; i > b; i--) cand[i] = cand[i - 1]; }
            cand[b] = v;
        }
        float sc = eval(cand, ct, colOf, rowOf, res0, modp, cribPos, cribP, a2s, quad, W, NL, ROWS, DIR, FORM, MODEL, P, NC, LAMBDA, UNK, INV);
        float d = sc - cur;
        int acc = d >= 0.0f;
        if (!acc) { float u = (float)(xs(&rng) >> 8) * (1.0f / 16777216.0f); acc = u < exp(d / T); }
        if (acc) {
            for (int i = 0; i < W; i++) ord[i] = cand[i];
            cur = sc;
            if (sc > best) { best = sc; for (int i = 0; i < W; i++) bestOrdBuf[gid * 32 + i] = cand[i]; }
        }
    }
    rngBuf[gid] = rng; curBuf[gid] = cur; bestBuf[gid] = best;
    for (int i = 0; i < W; i++) ordBuf[gid * 32 + i] = ord[i];
}";

    const int N = 97;
    const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
    static string CT = K4;
    static readonly string[] ALPH = { "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KRYPTOSABCDEFGHIJLMNQUVWXZ" };
    static readonly string[] AN = { "std", "KRYPTOS" };
    static readonly string[] FN = { "C-P", "C+P" };
    static readonly string[] MN = { "subst-puis-transpo", "transpo-puis-subst" };
    static int[][] IDX = new int[2][];
    static int NC = 24;
    static int[] pos = new int[24]; static char[] pl = new char[24];
    static float[] quad;
    static float LAMBDA = 12.0f, UNK = -4.8f, T0 = 6.0f, T1 = 0.3f;
    static double duty = 0.9;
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
    }

    static IntPtr ctx, queue, kernel;
    static IntPtr bOrd, bCur, bBest, bBestOrd, bRng, bCt, bCol, bRow, bRes0, bModp, bCribPos, bCribP, bA2s, bQuad, bPrm, bFprm;
    static int G;

    static void Check(int e, string what) { if (e != 0) throw new Exception("OpenCL " + what + " : erreur " + e); }
    static IntPtr NewBuf(long bytes) { int err; IntPtr b = clCreateBuffer(ctx, 1, (IntPtr)bytes, IntPtr.Zero, out err); Check(err, "clCreateBuffer"); return b; }
    static void Write(IntPtr buf, Array data, long bytes) {
        GCHandle h = GCHandle.Alloc(data, GCHandleType.Pinned);
        try { Check(clEnqueueWriteBuffer(queue, buf, 1, IntPtr.Zero, (IntPtr)bytes, h.AddrOfPinnedObject(), 0, IntPtr.Zero, IntPtr.Zero), "write"); } finally { h.Free(); }
    }
    static void Read(IntPtr buf, Array data, long bytes) {
        GCHandle h = GCHandle.Alloc(data, GCHandleType.Pinned);
        try { Check(clEnqueueReadBuffer(queue, buf, 1, IntPtr.Zero, (IntPtr)bytes, h.AddrOfPinnedObject(), 0, IntPtr.Zero, IntPtr.Zero), "read"); } finally { h.Free(); }
    }
    static void InitCL(int chains) {
        G = chains;
        IntPtr[] plats = new IntPtr[8]; uint np; Check(clGetPlatformIDs(8, plats, out np), "platforms");
        IntPtr gpu = IntPtr.Zero;
        for (int i = 0; i < np && gpu == IntPtr.Zero; i++) {
            IntPtr[] devs = new IntPtr[8]; uint nd;
            if (clGetDeviceIDs(plats[i], 4 /*GPU*/, 8, devs, out nd) == 0 && nd > 0) gpu = devs[0];
        }
        if (gpu == IntPtr.Zero) throw new Exception("aucun GPU OpenCL");
        byte[] nm = new byte[256]; IntPtr ret; clGetDeviceInfo(gpu, 0x102B, (IntPtr)256, nm, out ret);
        Console.WriteLine("GPU : " + Encoding.ASCII.GetString(nm, 0, Math.Max(0, (int)ret - 1)));
        int err;
        ctx = clCreateContext(IntPtr.Zero, 1, new IntPtr[] { gpu }, IntPtr.Zero, IntPtr.Zero, out err); Check(err, "context");
        queue = clCreateCommandQueue(ctx, gpu, 0, out err); Check(err, "queue");
        IntPtr prog = clCreateProgramWithSource(ctx, 1, new string[] { SRC }, null, out err); Check(err, "source");
        int e = clBuildProgram(prog, 1, new IntPtr[] { gpu }, "", IntPtr.Zero, IntPtr.Zero);
        if (e != 0) { byte[] log = new byte[16384]; clGetProgramBuildInfo(prog, gpu, 0x1183, (IntPtr)log.Length, log, out ret); throw new Exception("compilation du noyau : " + e + "\n" + Encoding.ASCII.GetString(log, 0, (int)ret)); }
        kernel = clCreateKernel(prog, "anneal", out err); Check(err, "kernel");
        bOrd = NewBuf((long)G * 32); bCur = NewBuf((long)G * 4); bBest = NewBuf((long)G * 4); bBestOrd = NewBuf((long)G * 32); bRng = NewBuf((long)G * 4);
        bCt = NewBuf(N); bCol = NewBuf(N); bRow = NewBuf(N); bRes0 = NewBuf(N); bModp = NewBuf(N); bCribPos = NewBuf(32); bCribP = NewBuf(32); bA2s = NewBuf(32);
        bQuad = NewBuf((long)quad.Length * 4); bPrm = NewBuf(16 * 4); bFprm = NewBuf(8 * 4);
        Write(bQuad, quad, (long)quad.Length * 4);
        IntPtr[] args = { bOrd, bCur, bBest, bBestOrd, bRng, bCt, bCol, bRow, bRes0, bModp, bCribPos, bCribP, bA2s, bQuad, bPrm, bFprm };
        for (int i = 0; i < args.Length; i++) Check(clSetKernelArg(kernel, (uint)i, (IntPtr)IntPtr.Size, ref args[i]), "arg" + i);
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
        float floor = (float)Math.Log10(0.01 / total);
        for (int i = 0; i < quad.Length; i++) quad[i] = floor;
        foreach (KeyValuePair<int, double> kv in L) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
    }
    static void Setup() {
        string[] words = { "EAST", "NORTHEAST", "BERLIN", "CLOCK" }; int[] starts = { 22, 26, 64, 70 };
        int n = 0;
        for (int q = 0; q < 4; q++) for (int i = 0; i < words[q].Length; i++) { pos[n] = starts[q] - 1 + i; pl[n] = words[q][i]; n++; }
        for (int a = 0; a < 2; a++) { IDX[a] = new int[26]; for (int i = 0; i < 26; i++) IDX[a][ALPH[a][i] - 'A'] = i; }
    }

    // ---- reference CPU (portage de k4.c / p1.cs) ----
    static void Columnar(int w, int[] ord, int dir, int[] T) {
        int o = 0, rows = (N + w - 1) / w;
        for (int k = 0; k < w; k++) {
            int c = ord[k];
            if (dir == 0) { for (int r = 0; r < rows; r++) { int i = r * w + c; if (i < N) T[i] = o++; } }
            else { for (int r = rows - 1; r >= 0; r--) { int i = r * w + c; if (i < N) T[i] = o++; } }
        }
    }
    static double EvalCpu(int w, int dir, int c4, int model, int p, int[] ord, out int mism, out string plain, out string keyStr, out double avgQuad) {
        int a = c4 / 2, f = c4 % 2;
        int[] T = new int[N]; Columnar(w, ord, dir, T); if (INVM != 0) { int[] U = new int[N]; for (int i = 0; i < N; i++) U[T[i]] = i; T = U; }
        int[] key = new int[16]; for (int r = 0; r < 16; r++) key[r] = -1;
        mism = 0;
        for (int n = 0; n < NC; n++) {
            int c = IDX[a][CT[T[pos[n]]] - 'A'], pp = IDX[a][pl[n] - 'A'];
            int ks = f == 0 ? (c - pp + 26) % 26 : (c + pp) % 26;
            int r = (model == 0 ? pos[n] : T[pos[n]]) % p;
            if (key[r] < 0) key[r] = ks; else if (key[r] != ks) mism++;
        }
        double sum = 0, qs = 0; int nq = 0;
        int[] std = new int[N]; StringBuilder sb = new StringBuilder();
        for (int i = 0; i < N; i++) {
            int k = key[(model == 0 ? i : T[i]) % p];
            if (k < 0) { std[i] = -1; sb.Append('?'); continue; }
            int c = IDX[a][CT[T[i]] - 'A'];
            int pt = f == 0 ? (c - k + 26) % 26 : (k - c + 26) % 26;
            std[i] = ALPH[a][pt] - 'A'; sb.Append(ALPH[a][pt]);
        }
        for (int i = 3; i < N; i++) {
            if (std[i] < 0 || std[i - 1] < 0 || std[i - 2] < 0 || std[i - 3] < 0) { sum += UNK; continue; }
            float v = quad[((std[i - 3] * 26 + std[i - 2]) * 26 + std[i - 1]) * 26 + std[i]];
            sum += v; qs += v; nq++;
        }
        avgQuad = nq == 0 ? -99 : qs / nq;
        plain = sb.ToString();
        StringBuilder kb = new StringBuilder(); for (int r = 0; r < p; r++) kb.Append(key[r] < 0 ? '?' : ALPH[a][key[r]]); keyStr = kb.ToString();
        return sum - LAMBDA * mism;
    }

    static int[] prm = new int[16]; static float[] fprm = new float[8];
    static void LoadConfig(int w, int dir, int c4, int model, int p) {
        int a = c4 / 2, rows = (N + w - 1) / w, nL = 0;
        for (int c = 0; c < w; c++) if ((N - 1 - c) / w + 1 == rows) nL++;
        byte[] ct = new byte[N], col = new byte[N], row = new byte[N], res0 = new byte[N], modp = new byte[N], cp = new byte[32], cP = new byte[32], a2s = new byte[32];
        for (int i = 0; i < N; i++) { ct[i] = (byte)IDX[a][CT[i] - 'A']; col[i] = (byte)(i % w); row[i] = (byte)(i / w); res0[i] = (byte)(i % p); modp[i] = (byte)(i % p); }
        for (int n = 0; n < NC; n++) { cp[n] = (byte)pos[n]; cP[n] = (byte)IDX[a][pl[n] - 'A']; }
        for (int i = 0; i < 26; i++) a2s[i] = (byte)(ALPH[a][i] - 'A');
        Write(bCt, ct, N); Write(bCol, col, N); Write(bRow, row, N); Write(bRes0, res0, N); Write(bModp, modp, N);
        Write(bCribPos, cp, 32); Write(bCribP, cP, 32); Write(bA2s, a2s, 32);
        prm[0] = w; prm[1] = nL; prm[2] = rows; prm[3] = dir; prm[4] = c4 % 2; prm[5] = model; prm[6] = p; prm[7] = NC; prm[13] = INVM;
        fprm[0] = LAMBDA; fprm[1] = UNK; fprm[2] = T0; fprm[3] = T1;
        Write(bFprm, fprm, 32);
    }
    static double gpuSeconds = 0; static int chunkAuto = 40;
    static void Call(int stepStart, int chunk, int total, int seed, bool init) {
        prm[8] = stepStart; prm[9] = chunk; prm[10] = total; prm[11] = seed; prm[12] = init ? 1 : 0;
        Write(bPrm, prm, 64);
        Stopwatch sw = Stopwatch.StartNew();
        Check(clEnqueueNDRangeKernel(queue, kernel, 1, null, new IntPtr[] { (IntPtr)G }, null, 0, IntPtr.Zero, IntPtr.Zero), "enqueue");
        Check(clFinish(queue), "finish");
        double t = sw.Elapsed.TotalSeconds; gpuSeconds += t;
        if (chunk > 0) {
            // viser des appels de 0,12 s environ pour laisser l'ecran reactif
            double per = t / chunk; int want = (int)(0.12 / Math.Max(per, 1e-6));
            chunkAuto = Math.Max(5, Math.Min(400, (chunkAuto * 3 + want) / 4));
        }
        if (duty < 0.999) Thread.Sleep((int)Math.Min(500, 1000 * t * (1 - duty) / duty));
    }
    sealed class Res { public double score, avgQuad; public int mism; public string plain, key, ord; public double gpuScore; }
    static Res RunConfig(int w, int dir, int c4, int model, int p, int steps, int seed) {
        LoadConfig(w, dir, c4, model, p);
        Call(0, 0, steps, seed, true);
        int done = 0;
        while (done < steps) { int ch = Math.Min(chunkAuto, steps - done); Call(done, ch, steps, seed, false); done += ch; }
        float[] best = new float[G]; byte[] bo = new byte[(long)G * 32];
        Read(bBest, best, (long)G * 4); Read(bBestOrd, bo, (long)G * 32);
        int bi = 0; for (int i = 1; i < G; i++) if (best[i] > best[bi]) bi = i;
        int[] ord = new int[w]; for (int i = 0; i < w; i++) ord[i] = bo[bi * 32 + i];
        Res r = new Res(); r.gpuScore = best[bi];
        r.score = EvalCpu(w, dir, c4, model, p, ord, out r.mism, out r.plain, out r.key, out r.avgQuad);
        StringBuilder sb = new StringBuilder(); for (int i = 0; i < w; i++) { if (i > 0) sb.Append(','); sb.Append(ord[i]); } r.ord = sb.ToString();
        return r;
    }

    static int Main(string[] args) {
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
        List<string> A = new List<string>(args);
        string quadFile = @"C:\Users\utilisateur\Desktop\k4-campagne\work\W2-P4\quadgrams.txt";
        while (A.Count > 0 && A[0].Contains("=")) {
            string[] kv = A[0].Split(new char[] { '=' }, 2);
            if (kv[0] == "ct") CT = kv[1];
            else if (kv[0] == "quad") quadFile = kv[1];
            else if (kv[0] == "duty") duty = double.Parse(kv[1], CultureInfo.InvariantCulture);
            else if (kv[0] == "lambda") LAMBDA = float.Parse(kv[1], CultureInfo.InvariantCulture);
            else if (kv[0] == "t0") T0 = float.Parse(kv[1], CultureInfo.InvariantCulture);
            else if (kv[0] == "t1") T1 = float.Parse(kv[1], CultureInfo.InvariantCulture);
            else if (kv[0] == "unk") UNK = float.Parse(kv[1], CultureInfo.InvariantCulture);
            else if (kv[0] == "inv") INVM = int.Parse(kv[1]);
            else if (kv[0] == "invs") INVMASK = int.Parse(kv[1]);
            else if (kv[0] == "p") PFIX = int.Parse(kv[1]);
            else if (kv[0] == "wstep") WSTEP = int.Parse(kv[1]);
            else if (kv[0] == "plains") { foreach (string l in File.ReadAllLines(kv[1])) { string t = l.Trim().ToUpper(); if (t.Length == N) PLAINS.Add(t); } }
            A.RemoveAt(0);
        }
        if (CT.Length != N || A.Count == 0) { Console.Error.WriteLine("usage: gpuanneal [ct=..] selftest | one ... | run ..."); return 1; }
        Setup(); LoadQuad(quadFile);
        string cmd = A[0];
        if (cmd == "selftest") {
            InitCL(4096);
            int bad = 0, tot = 0; double maxDiff = 0;
            int[][] cfgs = { new int[] { 17, 0, 0, 0, 16 }, new int[] { 20, 1, 3, 1, 11 }, new int[] { 24, 0, 2, 0, 13 }, new int[] { 30, 1, 1, 1, 7 }, new int[] { 13, 1, 2, 0, 14 } };
            for (int im = 0; im < 2; im++) foreach (int[] c in cfgs) { INVM = im;
                LoadConfig(c[0], c[1], c[2], c[3], c[4]);
                Call(0, 0, 100, 777, true);
                float[] cur = new float[G]; byte[] ob = new byte[(long)G * 32];
                Read(bCur, cur, (long)G * 4); Read(bOrd, ob, (long)G * 32);
                for (int g = 0; g < 500; g++) {
                    int[] ord = new int[c[0]]; bool perm = true; uint seen = 0;
                    for (int i = 0; i < c[0]; i++) { ord[i] = ob[g * 32 + i]; if (ord[i] >= c[0] || (seen >> ord[i] & 1) != 0) perm = false; else seen |= 1u << ord[i]; }
                    int mism; string plain, key; double aq;
                    double cpu = perm ? EvalCpu(c[0], c[1], c[2], c[3], c[4], ord, out mism, out plain, out key, out aq) : double.NaN;
                    double d = Math.Abs(cpu - cur[g]); tot++;
                    if (!perm || !(d < 0.05)) bad++; else if (d > maxDiff) maxDiff = d;
                }
            }
            Console.WriteLine("selftest : {0} notes comparees GPU/CPU, {1} ecarts, difference max {2:E2}", tot, bad, maxDiff);
            return bad == 0 ? 0 : 2;
        }
        if (cmd == "one") {
            int w = int.Parse(A[1]), dir = int.Parse(A[2]), c4 = int.Parse(A[3]), model = int.Parse(A[4]), p = int.Parse(A[5]);
            int chains = A.Count > 6 ? int.Parse(A[6]) : 32768, steps = A.Count > 7 ? int.Parse(A[7]) : 6000;
            InitCL(chains);
            Stopwatch sw = Stopwatch.StartNew();
            Res r = RunConfig(w, dir, c4, model, p, steps, 4242);
            Console.WriteLine(string.Format(CultureInfo.InvariantCulture, "{0:F1} s (GPU {1:F1} s, {2:E2} evaluations/s) note={3:F1} (GPU {4:F1}) cribs_incoherents={5} quad_moyen={6:F3} cle={7} ord={8}", sw.Elapsed.TotalSeconds, gpuSeconds, (double)chains * steps / gpuSeconds, r.score, r.gpuScore, r.mism, r.avgQuad, r.key, r.ord));
            Console.WriteLine("clair=" + r.plain);
            return 0;
        }
        if (cmd == "run") {
            int wmin = int.Parse(A[1]), wmax = int.Parse(A[2]); string outdir = A[3];
            int chains = A.Count > 4 ? int.Parse(A[4]) : 32768, steps = A.Count > 5 ? int.Parse(A[5]) : 6000;
            Directory.CreateDirectory(outdir);
            string resFile = Path.Combine(outdir, "gpu_results.txt");
            HashSet<string> done = new HashSet<string>();
            if (File.Exists(resFile)) foreach (string line in File.ReadLines(resFile)) { string[] f = line.Split('\t'); if (f.Length > 5) done.Add(f[0]); }
            InitCL(chains);
            Console.WriteLine("chiffre={0} chaines={1} pas={2} deja faites={3}", CT == K4 ? "K4" : CT, chains, steps, done.Count);
            Stopwatch sw = Stopwatch.StartNew(); int nd = 0;
            for (int w = wmin; w <= wmax; w += WSTEP) for (int im = 0; im < 2; im++) if ((INVMASK >> im & 1) != 0)
                for (int model = 0; model < 2; model++)
                    for (int dir = 0; dir < 2; dir++)
                        for (int c4 = 0; c4 < 4; c4++)
                            for (int p = 16; p >= 1; p--) {
                                string id = "w" + w + "_i" + im + "_d" + dir + "_c" + c4 + "_m" + model + "_p" + p; INVM = im;
                                if (done.Contains(id)) continue;
                                Res r = RunConfig(w, dir, c4, model, p, steps, 1000 + nd);
                                bool cand = r.mism == 0 && r.avgQuad > -5.2;
                                string line = string.Format(CultureInfo.InvariantCulture, "{0}\t{1:F1}\t{2}\t{3:F3}\t{4}\t{5}\t{6}\t{7}", id, r.score, r.mism, r.avgQuad, cand ? "CANDIDAT" : "-", r.key, r.ord, r.plain);
                                File.AppendAllText(resFile, line + "\n");
                                nd++;
                                if (cand) Console.WriteLine("CANDIDAT " + line);
                                if (nd % 20 == 0) Console.WriteLine(string.Format(CultureInfo.InvariantCulture, "  {0} configurations, {1:F0} s, derniere {2} note={3:F1} incoherents={4}", nd, sw.Elapsed.TotalSeconds, id, r.score, r.mism));
                            }
            Console.WriteLine("TOUT FINI");
            return 0;
        }
        if (cmd == "eval") {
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
            if (File.Exists(outFile)) foreach (string line in File.ReadLines(outFile)) { string[] f = line.Split('\t'); if (f.Length > 5) done.Add(f[0]); }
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
                string line2 = string.Format(CultureInfo.InvariantCulture, "{0}\t{1}\tx{2}\tw={3} inv={4} sens={5} c4={6} modele={7} p={8}\tvraie={9:F1} (incoh {10}, connus {11}, quad {12:F3})\ttrouvee={13:F1} (incoh {14}, justes {15}, quad {16:F3}, cle {18}/{19})\t{17:F0} s",
                    id, verdict, used, w, im, dir, c4, model, p, trueScore, m0, known0, aq0, r.score, r.mism, match, r.avgQuad, sw.Elapsed.TotalSeconds, kk, kn);
                File.AppendAllText(outFile, line2 + "\n"); Console.WriteLine(line2);
            }
            Console.WriteLine("ETALONNAGE FINI : {0}/{1} temoins retrouves dans cette passe", found, tot);
            return 0;
        }
        return 1;
    }
}
