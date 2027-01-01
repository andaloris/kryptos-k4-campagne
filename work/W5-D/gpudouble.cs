// W5-D : recuit simule sur GPU (OpenCL) pour "cle periodique x DOUBLE transposition par colonnes a ordres libres".
// Etat d'une chaine = deux ordres de colonnes (ord1 de largeur w1, ord2 de largeur w2).
// Convention : clair -> etage 1 -> etage 2 -> chiffre. Chaque etage a un sens de lecture (d=0/1) et un mode
// (i=0 direct = la transposition simple "T" de gpuanneal2, i=1 inverse). Dechiffrement : x[i] = ct[A2[A1[i]]].
// Modele 0 = substitution puis transpositions (cle indexee par la position du clair) ; modele 1 = transpositions puis
// substitution (cle indexee par la position du chiffre). Cle deduite des 24 lettres connues.
// note = somme des quadgrammes - LAMBDA x (cribs incoherents).
// Commandes :
//   selftest                                    GPU contre CPU (reference ecrite separement), >= 2000 notes
//   convention                                  temoins composes par deux appels independants a la transposition simple
//   one w1 w2 d1 d2 i1 i2 c4 modele p [chaines] [pas]
//   eval w1 w2 d1 d2 i1 i2 c4 modele p ord1 ord2
//   calib wmin wmax ntemoins fichier [chaines] [pas] [multMax]
//   summary fichier                             taux par couple et par mode
//   run a|b wmin wmax dossier [chaines] [pas]   passe K4 avec reprise (option limit=N pour mesurer)
//   count a|b wmin wmax
// Options en tete : ct=XXXX quad=chemin duty=0.9 lambda= t0= t1= unk= plains=fichier limit=N
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

static class GD {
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

inline __attribute__((always_inline)) void bt(const uchar *ord, int W, int NL, int ROWS, int DIR, int INV, uchar *A)
{
    uchar start[32];
    int s = 0;
    for (int k = 0; k < W; k++) { int c = ord[k]; start[c] = (uchar)s; s += (c < NL) ? ROWS : ROWS - 1; }
    int c = 0, r = 0;
    for (int i = 0; i < 97; i++) {
        int len = (c < NL) ? ROWS : ROWS - 1;
        int t = start[c] + (DIR ? len - 1 - r : r);
        if (INV) A[t] = (uchar)i; else A[i] = (uchar)t;
        c++; if (c == W) { c = 0; r++; }
    }
}

inline __attribute__((always_inline)) float eval(const uchar *o1, const uchar *o2, __global const uchar *ct, __global const uchar *cribPos, __global const uchar *cribP,
           __global const uchar *a2s, __global const float *quad, __global const uchar *modp, __global const int *prm,
           float LAMBDA, float UNK)
{
    int W1 = prm[0], NL1 = prm[1], R1 = prm[2], D1 = prm[3], I1 = prm[4];
    int W2 = prm[5], NL2 = prm[6], R2 = prm[7], D2 = prm[8], I2 = prm[9];
    int FORM = prm[10], MODEL = prm[11], NC = prm[13];
    uchar A1[97]; uchar A2[97];
    bt(o1, W1, NL1, R1, D1, I1, A1);
    bt(o2, W2, NL2, R2, D2, I2, A2);
    char key[16];
    for (int r = 0; r < 16; r++) key[r] = -1;
    int mism = 0;
    for (int n = 0; n < NC; n++) {
        int i = cribPos[n];
        int m = A2[A1[i]];
        int xv = ct[m];
        int ks = FORM ? xv + (int)cribP[n] : xv - (int)cribP[n] + 26;
        if (ks >= 26) ks -= 26;
        int r = MODEL ? modp[m] : modp[i];
        if (key[r] < 0) key[r] = (char)ks; else if (key[r] != ks) mism++;
    }
    float sum = 0.0f;
    int q = 0, valid = 0;
    for (int i = 0; i < 97; i++) {
        int m = A2[A1[i]];
        int k = key[MODEL ? modp[m] : modp[i]];
        if (k < 0) { valid = 0; if (i >= 3) sum += UNK; continue; }
        int xv = ct[m];
        int pt = FORM ? k - xv : xv - k;
        if (pt < 0) pt += 26;
        q = (q % 17576) * 26 + a2s[pt];
        valid++;
        if (i >= 3) sum += (valid >= 4) ? quad[q] : UNK;
    }
    return sum - LAMBDA * (float)mism;
}

__kernel void anneal(__global uchar *ordBuf, __global float *curBuf, __global float *bestBuf, __global uchar *bestOrdBuf, __global uint *rngBuf,
                     __global const uchar *ct, __global const uchar *cribPos, __global const uchar *cribP, __global const uchar *a2s,
                     __global const float *quad, __global const uchar *modp, __global const int *prm, __global const float *fprm)
{
    int gid = get_global_id(0);
    int W1 = prm[0], W2 = prm[5];
    int stepStart = prm[14], chunk = prm[15], total = prm[16], init = prm[18];
    uint seed = (uint)prm[17];
    float LAMBDA = fprm[0], UNK = fprm[1], T0 = fprm[2], T1 = fprm[3];
    uchar ord[64]; uchar cand[32]; uint rng; float cur, best;
    if (init == 1) {
        rng = ((uint)gid + 1u) * 2654435761u ^ seed; if (rng == 0) rng = 1u; xs(&rng); xs(&rng); xs(&rng);
        for (int i = 0; i < W1; i++) ord[i] = (uchar)i;
        for (int i = W1 - 1; i > 0; i--) { int j = (int)(xs(&rng) % (uint)(i + 1)); uchar t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
        for (int i = 0; i < W2; i++) ord[32 + i] = (uchar)i;
        for (int i = W2 - 1; i > 0; i--) { int j = (int)(xs(&rng) % (uint)(i + 1)); uchar t = ord[32 + i]; ord[32 + i] = ord[32 + j]; ord[32 + j] = t; }
        cur = eval(ord, ord + 32, ct, cribPos, cribP, a2s, quad, modp, prm, LAMBDA, UNK);
        best = cur;
        for (int i = 0; i < 64; i++) bestOrdBuf[gid * 64 + i] = ord[i];
    } else if (init == 2) {
        rng = ((uint)gid + 1u) * 2654435761u ^ seed; if (rng == 0) rng = 1u;
        for (int i = 0; i < 64; i++) ord[i] = ordBuf[gid * 64 + i];
        cur = eval(ord, ord + 32, ct, cribPos, cribP, a2s, quad, modp, prm, LAMBDA, UNK);
        best = cur;
        for (int i = 0; i < 64; i++) bestOrdBuf[gid * 64 + i] = ord[i];
    } else {
        rng = rngBuf[gid]; cur = curBuf[gid]; best = bestBuf[gid];
        for (int i = 0; i < 64; i++) ord[i] = ordBuf[gid * 64 + i];
    }
    for (int st = 0; st < chunk; st++) {
        float T = T0 + (T1 - T0) * ((float)(stepStart + st) / (float)total);
        uint r = xs(&rng);
        int stage = ((r >> 8) % (uint)(W1 + W2)) < (uint)W1 ? 0 : 1;
        int W = stage ? W2 : W1;
        int off = stage ? 32 : 0;
        uint r2 = xs(&rng);
        int a = (int)((r2 & 0xFFFFu) % (uint)W), b = (int)((r2 >> 16) % (uint)W);
        if (a == b) continue;
        for (int i = 0; i < W; i++) cand[i] = ord[off + i];
        if ((r & 3u) != 0u) { uchar t = cand[a]; cand[a] = cand[b]; cand[b] = t; }
        else {
            uchar v = cand[a];
            if (a < b) { for (int i = a; i < b; i++) cand[i] = cand[i + 1]; } else { for (int i = a; i > b; i--) cand[i] = cand[i - 1]; }
            cand[b] = v;
        }
        float sc = stage ? eval(ord, cand, ct, cribPos, cribP, a2s, quad, modp, prm, LAMBDA, UNK) : eval(cand, ord + 32, ct, cribPos, cribP, a2s, quad, modp, prm, LAMBDA, UNK);        float d = sc - cur;
        int acc = d >= 0.0f;
        if (!acc) { float u = (float)(xs(&rng) >> 8) * (1.0f / 16777216.0f); acc = u < exp(d / T); }
        if (acc) {
            for (int i = 0; i < W; i++) ord[off + i] = cand[i];
            cur = sc;
            if (sc > best) { best = sc; for (int i = 0; i < 64; i++) bestOrdBuf[gid * 64 + i] = ord[i]; }
        }
    }
    rngBuf[gid] = rng; curBuf[gid] = cur; bestBuf[gid] = best;
    for (int i = 0; i < 64; i++) ordBuf[gid * 64 + i] = ord[i];
}";

    const int N = 97;
    const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
    static string CT = K4;
    static readonly string[] ALPH = { "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KRYPTOSABCDEFGHIJLMNQUVWXZ" };
    static int[][] IDX = new int[2][];
    static int NC = 24;
    static int[] pos = new int[24]; static char[] pl = new char[24];
    static float[] quad;
    static float LAMBDA = 12.0f, UNK = -4.8f, T0 = 6.0f, T1 = 0.3f;
    static double duty = 0.9, TGT = 0.12; static int FIXCH = 600;
    static int LIMIT = 0;
    static List<string> PLAINS = new List<string>();
    const string CTRL = "INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE";

    sealed class MyRand {
        ulong s;
        public MyRand(ulong seed) { s = seed * 0x9E3779B97F4A7C15UL + 0x1234567UL; Next(2); Next(2); Next(2); }
        public int Next(int n) { s += 0x9E3779B97F4A7C15UL; ulong z = s; z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9UL; z = (z ^ (z >> 27)) * 0x94D049BB133111EBUL; z = z ^ (z >> 31); return (int)(z % (ulong)n); }
    }
    sealed class Cfg {
        public int w1, w2, d1, d2, i1, i2, c4, model, p;
        public string Id() { return "t" + w1 + "_" + w2 + "_d" + d1 + d2 + "_i" + i1 + i2 + "_c" + c4 + "_m" + model + "_p" + p; }
        public string Desc() { return "w1=" + w1 + " w2=" + w2 + " d1=" + d1 + " d2=" + d2 + " i1=" + i1 + " i2=" + i2 + " c4=" + c4 + " modele=" + model + " p=" + p; }
    }

    // ---------- reference CPU, independante du noyau : on CHIFFRE des indices (clair -> etage 1 -> etage 2) ----------
    static int[] ColEnc(int[] s, int w, int[] ord, int dir) {      // transposition simple : ecrit en lignes, lit par colonnes
        int rows = (N + w - 1) / w; int[] o = new int[N]; int n = 0;
        for (int k = 0; k < w; k++) {
            int c = ord[k];
            if (dir == 0) { for (int r = 0; r < rows; r++) { int i = r * w + c; if (i < N) o[n++] = s[i]; } }
            else { for (int r = rows - 1; r >= 0; r--) { int i = r * w + c; if (i < N) o[n++] = s[i]; } }
        }
        return o;
    }
    static int[] ColInvEnc(int[] s, int w, int[] ord, int dir) {   // l'inverse : ecrit par colonnes, lit en lignes
        int rows = (N + w - 1) / w; int[] o = new int[N]; int n = 0;
        for (int k = 0; k < w; k++) {
            int c = ord[k];
            if (dir == 0) { for (int r = 0; r < rows; r++) { int i = r * w + c; if (i < N) o[i] = s[n++]; } }
            else { for (int r = rows - 1; r >= 0; r--) { int i = r * w + c; if (i < N) o[i] = s[n++]; } }
        }
        return o;
    }
    static int[] Stage(int[] s, int w, int[] ord, int dir, int inv) { return inv == 0 ? ColEnc(s, w, ord, dir) : ColInvEnc(s, w, ord, dir); }
    // M[i] = position du chiffre ou atterrit la lettre i du clair
    static int[] ComposedMap(Cfg c, int[] o1, int[] o2) {
        int[] id = new int[N]; for (int i = 0; i < N; i++) id[i] = i;
        int[] e = Stage(Stage(id, c.w1, o1, c.d1, c.i1), c.w2, o2, c.d2, c.i2);
        int[] M = new int[N]; for (int j = 0; j < N; j++) M[e[j]] = j;
        return M;
    }
    static double EvalCpu(Cfg c, int[] o1, int[] o2, out int mism, out string plain, out string keyStr, out double avgQuad) {
        int a = c.c4 / 2, f = c.c4 % 2, p = c.p;
        int[] M = ComposedMap(c, o1, o2);
        int[] key = new int[16]; for (int r = 0; r < 16; r++) key[r] = -1;
        mism = 0;
        for (int n = 0; n < NC; n++) {
            int cc = IDX[a][CT[M[pos[n]]] - 'A'], pp = IDX[a][pl[n] - 'A'];
            int ks = f == 0 ? (cc - pp + 26) % 26 : (cc + pp) % 26;
            int r = (c.model == 0 ? pos[n] : M[pos[n]]) % p;
            if (key[r] < 0) key[r] = ks; else if (key[r] != ks) mism++;
        }
        double sum = 0, qs = 0; int nq = 0;
        int[] std = new int[N]; StringBuilder sb = new StringBuilder();
        for (int i = 0; i < N; i++) {
            int k = key[(c.model == 0 ? i : M[i]) % p];
            if (k < 0) { std[i] = -1; sb.Append('?'); continue; }
            int cc = IDX[a][CT[M[i]] - 'A'];
            int pt = f == 0 ? (cc - k + 26) % 26 : (k - cc + 26) % 26;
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
    // Temoin : composition de DEUX appels independants a la transposition simple
    static string Plant(string plain, Cfg c, int[] o1, int[] o2, int[] key) {
        int a = c.c4 / 2, f = c.c4 % 2, p = c.p;
        int[] v = new int[N];
        if (c.model == 0) {
            for (int i = 0; i < N; i++) { int pp = IDX[a][plain[i] - 'A']; int k = key[i % p]; v[i] = ALPH[a][f == 0 ? (pp + k) % 26 : (k - pp + 26) % 26] - 'A'; }
            v = Stage(v, c.w1, o1, c.d1, c.i1);
            v = Stage(v, c.w2, o2, c.d2, c.i2);
        } else {
            for (int i = 0; i < N; i++) v[i] = plain[i] - 'A';
            v = Stage(v, c.w1, o1, c.d1, c.i1);
            v = Stage(v, c.w2, o2, c.d2, c.i2);
            for (int j = 0; j < N; j++) { int pp = IDX[a][v[j]]; int k = key[j % p]; v[j] = ALPH[a][f == 0 ? (pp + k) % 26 : (k - pp + 26) % 26] - 'A'; }
        }
        char[] o = new char[N]; for (int i = 0; i < N; i++) o[i] = (char)('A' + v[i]);
        return new string(o);
    }

    // ---------- OpenCL ----------
    static IntPtr ctx, queue, kernel;
    static IntPtr bOrd, bCur, bBest, bBestOrd, bRng, bCt, bCribPos, bCribP, bA2s, bQuad, bModp, bPrm, bFprm;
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
            if (clGetDeviceIDs(plats[i], 4, 8, devs, out nd) == 0 && nd > 0) gpu = devs[0];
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
        bOrd = NewBuf((long)G * 64); bCur = NewBuf((long)G * 4); bBest = NewBuf((long)G * 4); bBestOrd = NewBuf((long)G * 64); bRng = NewBuf((long)G * 4);
        bCt = NewBuf(N); bCribPos = NewBuf(32); bCribP = NewBuf(32); bA2s = NewBuf(32); bModp = NewBuf(N);
        bQuad = NewBuf((long)quad.Length * 4); bPrm = NewBuf(32 * 4); bFprm = NewBuf(8 * 4);
        Write(bQuad, quad, (long)quad.Length * 4);
        IntPtr[] args = { bOrd, bCur, bBest, bBestOrd, bRng, bCt, bCribPos, bCribP, bA2s, bQuad, bModp, bPrm, bFprm };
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
    static int[] prm = new int[32]; static float[] fprm = new float[8];
    static int NLof(int w) { int rows = (N + w - 1) / w, nL = 0; for (int c = 0; c < w; c++) if ((N - 1 - c) / w + 1 == rows) nL++; return nL; }
    static void LoadConfig(Cfg c) {
        int a = c.c4 / 2;
        byte[] ct = new byte[N], modp = new byte[N], cp = new byte[32], cP = new byte[32], a2s = new byte[32];
        for (int i = 0; i < N; i++) { ct[i] = (byte)IDX[a][CT[i] - 'A']; modp[i] = (byte)(i % c.p); }
        for (int n = 0; n < NC; n++) { cp[n] = (byte)pos[n]; cP[n] = (byte)IDX[a][pl[n] - 'A']; }
        for (int i = 0; i < 26; i++) a2s[i] = (byte)(ALPH[a][i] - 'A');
        Write(bCt, ct, N); Write(bModp, modp, N); Write(bCribPos, cp, 32); Write(bCribP, cP, 32); Write(bA2s, a2s, 32);
        prm[0] = c.w1; prm[1] = NLof(c.w1); prm[2] = (N + c.w1 - 1) / c.w1; prm[3] = c.d1; prm[4] = c.i1;
        prm[5] = c.w2; prm[6] = NLof(c.w2); prm[7] = (N + c.w2 - 1) / c.w2; prm[8] = c.d2; prm[9] = c.i2;
        prm[10] = c.c4 % 2; prm[11] = c.model; prm[12] = c.p; prm[13] = NC;
        fprm[0] = LAMBDA; fprm[1] = UNK; fprm[2] = T0; fprm[3] = T1;
        Write(bFprm, fprm, 32);
    }
    static double gpuSeconds = 0; static int chunkAuto = 600;
    static void Call(int stepStart, int chunk, int total, int seed, int init) {
        prm[14] = stepStart; prm[15] = chunk; prm[16] = total; prm[17] = seed; prm[18] = init;
        Write(bPrm, prm, 32 * 4);
        Stopwatch sw = Stopwatch.StartNew();
        Check(clEnqueueNDRangeKernel(queue, kernel, 1, null, new IntPtr[] { (IntPtr)G }, null, 0, IntPtr.Zero, IntPtr.Zero), "enqueue");
        Check(clFinish(queue), "finish");
        double t = sw.Elapsed.TotalSeconds; gpuSeconds += t;
        if (chunk > 0 && FIXCH == 0) {
            double per = t / chunk; int want = (int)(TGT / Math.Max(per, 1e-6));
            chunkAuto = Math.Max(3, Math.Min(400, (chunkAuto * 3 + want) / 4));
        }
        if (duty < 0.999) Thread.Sleep((int)Math.Min(500, 1000 * t * (1 - duty) / duty));
    }
    sealed class Res { public double score, avgQuad; public int mism; public string plain, key, ord1, ord2; public double gpuScore; }
    static string Join(int[] o) { StringBuilder sb = new StringBuilder(); for (int i = 0; i < o.Length; i++) { if (i > 0) sb.Append(','); sb.Append(o[i]); } return sb.ToString(); }
    static Res RunConfig(Cfg c, int steps, int seed) {
        LoadConfig(c);
        Call(0, 0, steps, seed, 1);
        int done = 0;
        while (done < steps) { int ch = Math.Min(chunkAuto, steps - done); Call(done, ch, steps, seed, 0); done += ch; }
        float[] best = new float[G]; byte[] bo = new byte[(long)G * 64];
        Read(bBest, best, (long)G * 4); Read(bBestOrd, bo, (long)G * 64);
        int bi = 0; for (int i = 1; i < G; i++) if (best[i] > best[bi]) bi = i;
        int[] o1 = new int[c.w1], o2 = new int[c.w2];
        for (int i = 0; i < c.w1; i++) o1[i] = bo[bi * 64 + i];
        for (int i = 0; i < c.w2; i++) o2[i] = bo[bi * 64 + 32 + i];
        Res r = new Res(); r.gpuScore = best[bi];
        r.score = EvalCpu(c, o1, o2, out r.mism, out r.plain, out r.key, out r.avgQuad);
        r.ord1 = Join(o1); r.ord2 = Join(o2);
        return r;
    }
    static int[] RandPerm(MyRand rnd, int w) { int[] o = new int[w]; for (int i = 0; i < w; i++) o[i] = i; for (int i = w - 1; i > 0; i--) { int j = rnd.Next(i + 1); int t = o[i]; o[i] = o[j]; o[j] = t; } return o; }
    static bool IsPerm(int[] o, int w) { uint seen = 0; for (int i = 0; i < w; i++) { if (o[i] < 0 || o[i] >= w || (seen >> o[i] & 1) != 0) return false; seen |= 1u << o[i]; } return true; }

    static List<Cfg> Enumerate(string tr, int wmin, int wmax) {
        List<Cfg> L = new List<Cfg>();
        for (int w1 = wmin; w1 <= wmax; w1++) for (int w2 = wmin; w2 <= wmax; w2++)
            for (int cb = 0; cb < 16; cb++) {
                int d1 = cb & 1, d2 = (cb >> 1) & 1, i1 = (cb >> 2) & 1, i2 = (cb >> 3) & 1;
                if (tr == "a" && cb != 0) continue;
                for (int c4 = 0; c4 < 4; c4++) for (int model = 0; model < 2; model++) for (int p = 16; p >= 1; p--) {
                    Cfg c = new Cfg(); c.w1 = w1; c.w2 = w2; c.d1 = d1; c.d2 = d2; c.i1 = i1; c.i2 = i2; c.c4 = c4; c.model = model; c.p = p; L.Add(c);
                }
            }
        return L;
    }
    static Cfg ParseCfg(List<string> A, int o) {
        Cfg c = new Cfg();
        c.w1 = int.Parse(A[o]); c.w2 = int.Parse(A[o + 1]); c.d1 = int.Parse(A[o + 2]); c.d2 = int.Parse(A[o + 3]);
        c.i1 = int.Parse(A[o + 4]); c.i2 = int.Parse(A[o + 5]); c.c4 = int.Parse(A[o + 6]); c.model = int.Parse(A[o + 7]); c.p = int.Parse(A[o + 8]);
        return c;
    }
    static int[] ParseOrd(string s) { string[] f = s.Split(','); int[] o = new int[f.Length]; for (int i = 0; i < f.Length; i++) o[i] = int.Parse(f[i]); return o; }

    static int Main(string[] args) {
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
            else if (kv[0] == "tgt") TGT = double.Parse(kv[1], CultureInfo.InvariantCulture);
            else if (kv[0] == "chunk") { FIXCH = int.Parse(kv[1]); chunkAuto = FIXCH; }
            else if (kv[0] == "limit") LIMIT = int.Parse(kv[1]);
            else if (kv[0] == "plains") { foreach (string l in File.ReadAllLines(kv[1])) { string t = l.Trim().ToUpper(); if (t.Length == N) PLAINS.Add(t); } }
            A.RemoveAt(0);
        }
        if (CT.Length != N || A.Count == 0) { Console.Error.WriteLine("usage: gpudouble selftest|convention|one|eval|calib|summary|run|count ..."); return 1; }
        Setup();
        string cmd = A[0];
        if (cmd == "summary") { Summary(A[1]); return 0; }
        if (cmd == "count") {
            List<Cfg> L = Enumerate(A[1], int.Parse(A[2]), int.Parse(A[3]));
            Console.WriteLine("tranche " + A[1] + " largeurs " + A[2] + "-" + A[3] + " : " + L.Count + " configurations");
            return 0;
        }
        LoadQuad(quadFile);

        if (cmd == "convention") {
            // 1) CPU : temoin compose de deux transpositions simples independantes, dechiffre avec les deux ordres plantes
            // 2) GPU : la note du meme etat (ordres injectes, init=2) egale la note CPU ; le vrai etat bat des etats aleatoires
            InitCL(1024);
            MyRand rnd = new MyRand(2024); int ok = 0, tot = 0, gpuOk = 0, beats = 0;
            int[] widths = { 3, 5, 8, 9, 11, 12, 13, 14 };
            for (int rep = 0; rep < 8; rep++) for (int cb = 0; cb < 16; cb++) for (int model = 0; model < 2; model++) {
                Cfg c = new Cfg(); c.w1 = widths[rnd.Next(widths.Length)]; c.w2 = widths[rnd.Next(widths.Length)];
                c.d1 = cb & 1; c.d2 = (cb >> 1) & 1; c.i1 = (cb >> 2) & 1; c.i2 = (cb >> 3) & 1;
                c.c4 = rnd.Next(4); c.model = model; c.p = 1 + rnd.Next(3);
                int[] o1 = RandPerm(rnd, c.w1), o2 = RandPerm(rnd, c.w2);
                int[] key = new int[c.p]; for (int i = 0; i < c.p; i++) key[i] = rnd.Next(26);
                string plain = PLAINS.Count > 0 ? PLAINS[rep % PLAINS.Count] : CTRL;
                string saved = CT; CT = Plant(plain, c, o1, o2, key);
                int mm; string pp, kk; double aq; double sc = EvalCpu(c, o1, o2, out mm, out pp, out kk, out aq);
                bool cpuOk = mm == 0; int unk = 0;
                for (int i = 0; i < N; i++) { if (pp[i] == '?') unk++; else if (pp[i] != plain[i]) cpuOk = false; }
                tot++; if (cpuOk) ok++;
                LoadConfig(c);
                byte[] ob = new byte[(long)G * 64];
                for (int g = 0; g < G; g++) { int[] a1 = g == 0 ? o1 : RandPerm(rnd, c.w1), a2 = g == 0 ? o2 : RandPerm(rnd, c.w2); for (int i = 0; i < c.w1; i++) ob[g * 64 + i] = (byte)a1[i]; for (int i = 0; i < c.w2; i++) ob[g * 64 + 32 + i] = (byte)a2[i]; }
                Write(bOrd, ob, (long)G * 64); Call(0, 0, 100, 5, 2);
                float[] cur = new float[G]; Read(bCur, cur, (long)G * 4);
                if (Math.Abs(cur[0] - sc) < 0.05) gpuOk++;
                bool b = true; for (int g = 1; g < G; g++) if (cur[g] >= cur[0]) { b = false; break; }
                if (b) beats++;
                if (!cpuOk || Math.Abs(cur[0] - sc) >= 0.05) Console.WriteLine("ECHEC " + c.Desc() + " mism=" + mm + " inconnues=" + unk + " cpu=" + sc + " gpu=" + cur[0]);
                CT = saved;
            }
            Console.WriteLine("convention : " + tot + " temoins composes par deux appels independants ; CPU dechiffre exactement (0 incoherent, tous les clairs connus justes) : " + ok + "/" + tot + " ; note GPU = note CPU sur l'etat plante : " + gpuOk + "/" + tot + " ; l'etat plante bat 1023 etats aleatoires : " + beats + "/" + tot);
            return (ok == tot && gpuOk == tot) ? 0 : 2;
        }
        if (cmd == "selftest") {
            InitCL(4096);
            int bad = 0, tot = 0; double maxDiff = 0; MyRand rnd = new MyRand(77);
            int[][] cfgs = {
                new int[] { 12, 13, 0, 0, 0, 0, 0, 0, 16 }, new int[] { 9, 14, 1, 0, 1, 0, 3, 1, 11 }, new int[] { 14, 9, 0, 1, 0, 1, 2, 0, 13 },
                new int[] { 11, 11, 1, 1, 1, 1, 1, 1, 7 }, new int[] { 13, 10, 1, 0, 0, 1, 2, 1, 14 }, new int[] { 2, 8, 0, 1, 1, 1, 0, 0, 5 },
                new int[] { 8, 2, 1, 1, 0, 0, 3, 1, 1 }, new int[] { 7, 7, 0, 0, 1, 0, 1, 0, 16 }, new int[] { 14, 14, 1, 1, 1, 1, 2, 1, 9 }, new int[] { 10, 12, 0, 1, 1, 0, 3, 0, 12 } };
            for (int phase = 0; phase < 2; phase++) foreach (int[] k in cfgs) {
                List<string> sa = new List<string>(); foreach (int v in k) sa.Add(v.ToString());
                Cfg c = ParseCfg(sa, 0);
                LoadConfig(c);
                Call(0, 0, 100, 777 + phase, 1);
                if (phase == 1) Call(0, 40, 100, 777, 0);   // apres 40 pas de recuit : verifie aussi les mouvements
                float[] cur = new float[G]; byte[] ob = new byte[(long)G * 64];
                Read(bCur, cur, (long)G * 4); Read(bOrd, ob, (long)G * 64);
                for (int g = 0; g < 250; g++) {
                    int[] o1 = new int[c.w1], o2 = new int[c.w2];
                    for (int i = 0; i < c.w1; i++) o1[i] = ob[g * 64 + i];
                    for (int i = 0; i < c.w2; i++) o2[i] = ob[g * 64 + 32 + i];
                    bool perm = IsPerm(o1, c.w1) && IsPerm(o2, c.w2);
                    int mism; string plain, key; double aq;
                    double cpu = perm ? EvalCpu(c, o1, o2, out mism, out plain, out key, out aq) : double.NaN;
                    double d = Math.Abs(cpu - cur[g]); tot++;
                    if (!perm || !(d < 0.05)) bad++; else if (d > maxDiff) maxDiff = d;
                }
            }
            Console.WriteLine("selftest : {0} notes comparees GPU/CPU (apres init et apres 40 pas), {1} ecarts, difference max {2:E2}", tot, bad, maxDiff);
            return bad == 0 ? 0 : 2;
        }
        if (cmd == "one") {
            Cfg c = ParseCfg(A, 1);
            int chains = A.Count > 10 ? int.Parse(A[10]) : 32768, steps = A.Count > 11 ? int.Parse(A[11]) : 24000;
            InitCL(chains);
            Stopwatch sw = Stopwatch.StartNew();
            Res r = RunConfig(c, steps, 4242);
            Console.WriteLine(string.Format(CultureInfo.InvariantCulture, "{0:F1} s (GPU {1:F1} s, {2:E2} evaluations/s) note={3:F1} (GPU {4:F1}) cribs_incoherents={5} quad_moyen={6:F3} cle={7} ord1={8} ord2={9}", sw.Elapsed.TotalSeconds, gpuSeconds, (double)chains * steps / gpuSeconds, r.score, r.gpuScore, r.mism, r.avgQuad, r.key, r.ord1, r.ord2));
            Console.WriteLine("clair=" + r.plain);
            return 0;
        }
        if (cmd == "bench") {
            Cfg c = ParseCfg(A, 1); InitCL(32768); LoadConfig(c); Call(0, 0, 100000, 1, 1);
            double mn = 1e9; int ch = int.Parse(A[10]);
            for (int rep = 0; rep < 6; rep++) { double g0 = gpuSeconds; Call(int.Parse(A[11]) + rep * ch, ch, int.Parse(A[12]), 1, 0); double t = gpuSeconds - g0; if (t < mn) mn = t; }
            Console.WriteLine(string.Format(CultureInfo.InvariantCulture, "bench : {0} pas x {1} chaines, meilleur temps {2:F3} s -> {3:E2} evaluations/s", ch, G, mn, (double)ch * G / mn));
            return 0;
        }
        if (cmd == "eval") {
            Cfg c = ParseCfg(A, 1); int[] o1 = ParseOrd(A[10]), o2 = ParseOrd(A[11]);
            int mm; string pp, kk; double aq; double sc = EvalCpu(c, o1, o2, out mm, out pp, out kk, out aq);
            Console.WriteLine(string.Format(CultureInfo.InvariantCulture, "note={0:F1} cribs_incoherents={1} quad_moyen={2:F3} cle={3}", sc, mm, aq, kk)); Console.WriteLine("clair=" + pp);
            return 0;
        }
        if (cmd == "run") {
            string tr = A[1]; int wmin = int.Parse(A[2]), wmax = int.Parse(A[3]); string outdir = A[4];
            int chains = A.Count > 5 ? int.Parse(A[5]) : 32768, steps = A.Count > 6 ? int.Parse(A[6]) : 24000;
            Directory.CreateDirectory(outdir);
            string resFile = Path.Combine(outdir, "double_results_" + tr + ".txt");
            HashSet<string> done = new HashSet<string>();
            if (File.Exists(resFile)) foreach (string line in File.ReadLines(resFile)) { string[] f = line.Split('\t'); if (f.Length > 5) done.Add(f[0]); }
            List<Cfg> L = Enumerate(tr, wmin, wmax);
            InitCL(chains);
            Console.WriteLine("chiffre={0} tranche={1} largeurs={2}-{3} configurations={4} chaines={5} pas={6} deja faites={7} limit={8}", CT == K4 ? "K4" : CT, tr, wmin, wmax, L.Count, chains, steps, done.Count, LIMIT);
            Stopwatch sw = Stopwatch.StartNew(); int nd = 0;
            foreach (Cfg c in L) {
                string id = c.Id();
                if (done.Contains(id)) continue;
                if (LIMIT > 0 && nd >= LIMIT) break;
                Res r = RunConfig(c, steps, 1000 + nd);
                bool cand = r.mism == 0 && r.avgQuad > -5.2;
                string line = string.Format(CultureInfo.InvariantCulture, "{0}\t{1:F1}\t{2}\t{3:F3}\t{4}\t{5}\t{6}|{7}\t{8}", id, r.score, r.mism, r.avgQuad, cand ? "CANDIDAT" : "-", r.key, r.ord1, r.ord2, r.plain);
                File.AppendAllText(resFile, line + "\n");
                nd++;
                if (cand) Console.WriteLine("CANDIDAT " + line);
                if (nd % 10 == 0) Console.WriteLine(string.Format(CultureInfo.InvariantCulture, "  {0} configurations, {1:F0} s ({2:F2} s/config), derniere {3} note={4:F1} incoherents={5}", nd, sw.Elapsed.TotalSeconds, sw.Elapsed.TotalSeconds / nd, id, r.score, r.mism));
            }
            Console.WriteLine(string.Format(CultureInfo.InvariantCulture, "FINI : {0} configurations en {1:F0} s ({2:F2} s/config)", nd, sw.Elapsed.TotalSeconds, nd == 0 ? 0 : sw.Elapsed.TotalSeconds / nd));
            return 0;
        }
        if (cmd == "calib") {
            int wmin = int.Parse(A[1]), wmax = int.Parse(A[2]), nwit = int.Parse(A[3]); string outFile = A[4];
            int chains = A.Count > 5 ? int.Parse(A[5]) : 32768, steps0 = A.Count > 6 ? int.Parse(A[6]) : 24000, maxMult = A.Count > 7 ? int.Parse(A[7]) : 4;
            if (PLAINS.Count == 0) PLAINS.Add(CTRL);
            foreach (string pt in PLAINS) for (int n = 0; n < NC; n++) if (pt[pos[n]] != pl[n]) { Console.Error.WriteLine("clair temoin sans les lettres connues en place"); return 3; }
            HashSet<string> done = new HashSet<string>();
            if (File.Exists(outFile)) foreach (string line in File.ReadLines(outFile)) { string[] f = line.Split('\t'); if (f.Length > 5) done.Add(f[0]); }
            InitCL(chains);
            Console.WriteLine(string.Format(CultureInfo.InvariantCulture, "etalonnage double : largeurs {0}-{1}, {2} temoins par couple, chaines={3}, pas={4} x1..x{5}, lambda={6}, unk={7}, clairs={8}, deja faits={9}", wmin, wmax, nwit, chains, steps0, maxMult, LAMBDA, UNK, PLAINS.Count, done.Count));
            int found = 0, tot = 0;
            for (int w1 = wmin; w1 <= wmax; w1++) for (int w2 = wmin; w2 <= wmax; w2++) for (int k = 0; k < nwit; k++) {
                string id = "w" + w1 + "x" + w2 + "_k" + k;
                if (done.Contains(id)) continue;
                MyRand rnd = new MyRand((ulong)(w1 * 1000003L + w2 * 10007L + k * 101L + 7));
                Cfg c = new Cfg(); c.w1 = w1; c.w2 = w2; c.d1 = rnd.Next(2); c.d2 = rnd.Next(2); c.i1 = rnd.Next(2); c.i2 = rnd.Next(2);
                c.c4 = rnd.Next(4); c.model = rnd.Next(2); c.p = 1 + rnd.Next(16);
                int[] o1 = RandPerm(rnd, w1), o2 = RandPerm(rnd, w2);
                int[] key = new int[c.p]; for (int i = 0; i < c.p; i++) key[i] = rnd.Next(26);
                string plain = PLAINS[k % PLAINS.Count];
                string saved = CT; CT = Plant(plain, c, o1, o2, key);
                int m0; string pl0, ks0; double aq0;
                double trueScore = EvalCpu(c, o1, o2, out m0, out pl0, out ks0, out aq0);
                int known0 = 0; for (int i = 0; i < N; i++) if (pl0[i] == plain[i]) known0++;
                Res r = null; int used = 0, match = 0, kk = 0, kn = 0; string verdict = "ECHEC"; Stopwatch sw = Stopwatch.StartNew();
                for (int mult = 1; mult <= maxMult; mult *= 4) {
                    used = mult;
                    r = RunConfig(c, steps0 * mult, 5000 + 97 * k + mult);
                    match = 0; for (int i = 0; i < N; i++) if (r.plain[i] == plain[i]) match++;
                    kk = 0; kn = 0; for (int i = 0; i < c.p; i++) if (ks0[i] != '?') { kn++; if (r.key[i] == ks0[i]) kk++; }
                    if (r.mism == 0 && r.avgQuad > -5.2 && kk * 10 >= kn * 8) { verdict = match * 10 >= known0 * 9 ? "TROUVE_EXACT" : "TROUVE_CLE"; break; }
                }
                if (verdict == "ECHEC") verdict = r.score > trueScore + 0.5 ? "ECHEC_NOTE" : "ECHEC_RECHERCHE";
                tot++; if (verdict.StartsWith("TROUVE")) found++;
                string line2 = string.Format(CultureInfo.InvariantCulture, "{0}\t{1}\tx{2}\t{3}\tvraie={4:F1} (incoh {5}, connus {6}, quad {7:F3})\ttrouvee={8:F1} (incoh {9}, justes {10}, quad {11:F3}, cle {13}/{14})\t{12:F0} s",
                    id, verdict, used, c.Desc(), trueScore, m0, known0, aq0, r.score, r.mism, match, r.avgQuad, sw.Elapsed.TotalSeconds, kk, kn);
                File.AppendAllText(outFile, line2 + "\n"); Console.WriteLine(line2);
                CT = saved;
            }
            Console.WriteLine("ETALONNAGE FINI : {0}/{1} temoins retrouves dans cette passe", found, tot);
            return 0;
        }
        return 1;
    }

    static string Field(string s, string name) {
        int i = s.IndexOf(" " + name + "="); if (i < 0) i = s.IndexOf(name + "="); if (i < 0) return "";
        i = s.IndexOf('=', i) + 1; int j = i; while (j < s.Length && s[j] != ' ' && s[j] != '\t') j++;
        return s.Substring(i, j - i);
    }
    static void Summary(string file) {
        Dictionary<string, int[]> byPair = new Dictionary<string, int[]>(), byMode = new Dictionary<string, int[]>(), byW = new Dictionary<string, int[]>();
        int tot = 0, ok = 0, ok1 = 0;
        foreach (string line in File.ReadLines(file)) {
            string[] f = line.Split('\t'); if (f.Length < 6) continue;
            bool found = f[1].StartsWith("TROUVE"); bool first = found && f[2] == "x1";
            string cfg = f[3];
            string pair = Field(cfg, "w1") + "x" + Field(cfg, "w2");
            string mode = "i" + Field(cfg, "i1") + Field(cfg, "i2");
            string[] keys = { pair, mode, "w" + Field(cfg, "w1") + "(1er etage)", "w" + Field(cfg, "w2") + "(2e etage)" };
            Dictionary<string, int[]>[] ds = { byPair, byMode, byW, byW };
            for (int q = 0; q < 4; q++) { int[] v; if (!ds[q].TryGetValue(keys[q], out v)) { v = new int[3]; ds[q][keys[q]] = v; } v[0]++; if (found) v[1]++; if (first) v[2]++; }
            tot++; if (found) ok++; if (first) ok1++;
        }
        Console.WriteLine("total : " + ok + "/" + tot + " retrouves (dont " + ok1 + " au budget de base)");
        List<string> kk = new List<string>(byPair.Keys); kk.Sort();
        Console.WriteLine("-- par couple w1xw2 : retrouves/temoins (au budget de base)");
        foreach (string k in kk) Console.WriteLine("  " + k + " : " + byPair[k][1] + "/" + byPair[k][0] + " (" + byPair[k][2] + ")");
        kk = new List<string>(byMode.Keys); kk.Sort();
        Console.WriteLine("-- par mode (i1 i2 : 0 = direct, 1 = inverse)");
        foreach (string k in kk) Console.WriteLine("  " + k + " : " + byMode[k][1] + "/" + byMode[k][0] + " (" + byMode[k][2] + ")");
    }
}








