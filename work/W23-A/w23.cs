// work/W23-A/w23.cs : sous-agent W23-A. Masque libre PUIS autocle sur le texte masque, PLUS un troisieme etage ; test COMPLET par chaines.
// Role    : test exact (existence d'un masque injectif) de y = mu(A(P)), A(C_i) = y_i + s y_(i-L) + flux, chaine a travers les positions inconnues.
// Usage   : w23.exe reg <prefixe>                              regression R0 (aucun flux), 21 textes
//           w23.exe lot A|B|C|D [options]                      options : texts=<fichier> out=<prefixe> place=a,b,c from=<i> to=<i> lmin=<L> lmax=<L> thr=<n> k4v=<seuil liste>
//                                                              C : sub=V|PG ; B : RK ; D : GR ; watch=<cellule vigie, voir code>
//           w23.exe tem <fichier temoins> <prefixe>            rejoue les temoins plantes (un texte chacun) avec vigie sur la vraie cellule
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt (K4 puis M01-M20), work/W6-R/textes.txt (fenetres), work/W2-P4/quadgrams.txt.
// Sorties : <prefixe>_tsv.txt (lot, place, texte, v, cellules coherentes), <prefixe>_k4.tsv (cellules K4 coherentes a v >= seuil), <prefixe>_resume.txt.
// Compilation : csc /o+ /out:w23.exe w23.cs
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Text;
using System.Threading;

public static class W23 {
    const int N = 97;
    static readonly string[] AL = { "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KRYPTOSABCDEFGHIJLMNQUVWXZ" };
    static string ROOT = "C:/Users/utilisateur/Desktop/k4-campagne/work/";
    static int[] KN = new int[N];            // lettre claire connue (0..25) ou -1
    static int[] KPOS = new int[24];
    static int[][] RANKL = new int[2][];     // RANKL[tab][lettre] = rang
    static int[] CIDX = new int[26];         // lettre -> 0..12 (13 lettres claires distinctes)
    static int NLET = 0;
    static string[] TID; static byte[][] TXT; static int NT;
    static int[][][] RC;                      // RC[t][tab][i] = A(C_i)
    static int[][] AQ = new int[2][];        // AQ[tab][i] = A(P_i) aux positions connues
    static byte[][] RKW; static byte[][] GRF; // fenetres (lettres 0..25), flux Gromark (chiffres)
    static float[] QG; static float QFLOOR;
    static int M26(int x) { x %= 26; return x < 0 ? x + 26 : x; }
    static string Arg(string[] A, string k, string d) { foreach (string s in A) if (s.StartsWith(k + "=")) return s.Substring(k.Length + 1); return d; }

    // ---------- chargement ----------
    static void LoadKnown(int rem) {
        for (int i = 0; i < N; i++) KN[i] = -1;
        string js = File.ReadAllText(ROOT + "W6-F/jeux.json");
        System.Text.RegularExpressions.MatchCollection mc = System.Text.RegularExpressions.Regex.Matches(js, "\"pos\":\\s*(\\d+),\\s*\"p\":\\s*\"([A-Z])\"");
        if (mc.Count != 24) throw new Exception("jeux.json");
        for (int k = 0; k < 24; k++) { int p = int.Parse(mc[k].Groups[1].Value); KPOS[k] = p; KN[p] = mc[k].Groups[2].Value[0] - 'A'; }
        if (rem >= 0) KN[KPOS[rem]] = -1;
        for (int a = 0; a < 2; a++) { RANKL[a] = new int[26]; for (int x = 0; x < 26; x++) RANKL[a][x] = AL[a].IndexOf((char)('A' + x)); AQ[a] = new int[N]; for (int i = 0; i < N; i++) AQ[a][i] = KN[i] >= 0 ? RANKL[a][KN[i]] : -1; }
        for (int x = 0; x < 26; x++) CIDX[x] = -1; NLET = 0;
        for (int k = 0; k < 24; k++) { int x = KN[KPOS[k]]; if (x >= 0 && CIDX[x] < 0) CIDX[x] = NLET++; }
    }
    static void LoadTexts(string[] ids, string[] tx) {
        NT = tx.Length; TID = ids; TXT = new byte[NT][]; RC = new int[NT][][];
        for (int t = 0; t < NT; t++) { if (tx[t].Length != N) throw new Exception("longueur " + ids[t]); TXT[t] = new byte[N]; RC[t] = new int[2][];
            for (int i = 0; i < N; i++) TXT[t][i] = (byte)(tx[t][i] - 'A');
            for (int a = 0; a < 2; a++) { RC[t][a] = new int[N]; for (int i = 0; i < N; i++) RC[t][a][i] = RANKL[a][TXT[t][i]]; } }
    }
    static void LoadTextFile(string path) {
        List<string> ids = new List<string>(), tx = new List<string>();
        foreach (string ln in File.ReadAllLines(path)) { if (ln.Trim() == "") continue; string[] f = ln.Split('\t'); ids.Add(f[0]); tx.Add(f[1].Trim()); }
        LoadTexts(ids.ToArray(), tx.ToArray());
    }
    static void LoadRK() {
        List<byte[]> wl = new List<byte[]>(); HashSet<string> seen = new HashSet<string>();
        foreach (string ln in File.ReadAllLines(ROOT + "W6-R/textes.txt")) { if (ln.Trim() == "") continue; string[] f = ln.Split('\t');
            StringBuilder sb = new StringBuilder(); foreach (char c in f[1].ToUpperInvariant()) if (c >= 'A' && c <= 'Z') sb.Append(c); string tx = sb.ToString();
            for (int o = 0; o + N <= tx.Length; o++) { string sub = tx.Substring(o, N); if (seen.Add(sub)) { byte[] b = new byte[N]; for (int i = 0; i < N; i++) b[i] = (byte)(sub[i] - 'A'); wl.Add(b); } } }
        RKW = wl.ToArray();
    }
    static void LoadGR() {
        List<byte[]> gl = new List<byte[]>(); HashSet<string> gs = new HashSet<string>();
        for (int L = 2; L <= 5; L++) { int lim = 1; for (int j = 0; j < L; j++) lim *= 10;
            for (int a0 = 0; a0 < lim; a0++) for (int rule = 1; rule <= 2; rule++) { byte[] k = new byte[N]; int x = a0; for (int j = L - 1; j >= 0; j--) { k[j] = (byte)(x % 10); x /= 10; }
                for (int n = L; n < N; n++) k[n] = (byte)((rule == 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10);
                char[] cs = new char[N]; for (int i = 0; i < N; i++) cs[i] = (char)('0' + k[i]); if (gs.Add(new string(cs))) gl.Add(k); } }
        GRF = gl.ToArray();
    }
    static void LoadQuad() {
        string[] ln = File.ReadAllLines(ROOT + "W2-P4/quadgrams.txt"); double tot = 0; List<string> ks = new List<string>(); List<double> cs = new List<double>();
        foreach (string l in ln) { string[] f = l.Split(new char[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries); if (f.Length < 2 || f[0].Length != 4) continue; double c = double.Parse(f[1], CultureInfo.InvariantCulture); ks.Add(f[0]); cs.Add(c); tot += c; }
        QFLOOR = (float)Math.Log10(0.01 / tot); QG = new float[26 * 26 * 26 * 26]; for (int i = 0; i < QG.Length; i++) QG[i] = QFLOOR;
        for (int i = 0; i < ks.Count; i++) { string s = ks[i]; QG[(((s[0] - 'A') * 26 + (s[1] - 'A')) * 26 + (s[2] - 'A')) * 26 + (s[3] - 'A')] = (float)Math.Log10(cs[i] / tot); }
    }

    // ---------- structure des chaines ----------
    public sealed class Str { public int ne; public int[] pa, pb, k, sg, st, pos, cf; }
    // Construit les aretes pour (L, s, L2) ; equation de i valide ssi i >= L et i >= L2 ; coupure sinon.
    static Str Build(int L, int s, int L2) {
        List<int> pa = new List<int>(), pb = new List<int>(), kk = new List<int>(), sgl = new List<int>(), st = new List<int>(), pos = new List<int>(), cf = new List<int>();
        List<int> tmp = new List<int>();
        for (int r = 0; r < L; r++) {
            int a = -1; tmp.Clear();
            for (int i = r; i < N; i += L) {
                bool valid = i >= L && i >= L2;
                if (!valid) { tmp.Clear(); a = KN[i] >= 0 ? i : -1; continue; }
                if (a >= 0) tmp.Add(i);
                if (KN[i] >= 0) {
                    if (a >= 0) { int k = tmp.Count; pa.Add(a); pb.Add(i); kk.Add(k); st.Add(pos.Count);
                        int sgv = 1; for (int q = 0; q < k; q++) sgv *= -s; sgl.Add(sgv);
                        for (int q = 1; q <= k; q++) { int c = 1; for (int z = 0; z < k - q; z++) c *= -s; pos.Add(tmp[q - 1]); cf.Add(c); } }
                    a = i; tmp.Clear(); } } }
        st.Add(pos.Count);
        Str S = new Str(); S.ne = pa.Count; S.pa = pa.ToArray(); S.pb = pb.ToArray(); S.k = kk.ToArray(); S.sg = sgl.ToArray(); S.st = st.ToArray(); S.pos = pos.ToArray(); S.cf = cf.ToArray();
        return S;
    }
    // K[m] = somme cf * R[pos] mod 26
    static void ComputeK(Str S, int[] R, int[] K) {
        for (int m = 0; m < S.ne; m++) { int x = 0; for (int j = S.st[m]; j < S.st[m + 1]; j++) x += S.cf[j] * R[S.pos[j]]; K[m] = M26(x); }
    }

    // ---------- solveur par chaines ----------
    public sealed class Sol {
        const uint FULL = (1u << 26) - 1;
        int[] root = new int[26], sig = new int[26], cc = new int[26]; uint[] mask = new uint[26]; bool[] touched = new bool[26];
        int[] nodes = new int[26]; int nn;
        public int[] val = new int[26]; public bool unique; public int nodesTouched, comps;
        int[] roots = new int[26], mem = new int[26]; uint[][] sets = new uint[26][]; int[][] setY = new int[26][]; int[] nsets = new int[26]; int[] chosen = new int[26];
        public Sol() { for (int i = 0; i < 26; i++) { sets[i] = new uint[26]; setY[i] = new int[26]; } }
        public int Solve(int ne, int[] eu, int[] ev, int[] eK, int[] esg, bool want) {
            nn = 0; int r = Inner(ne, eu, ev, eK, esg, want);
            for (int i = 0; i < nn; i++) touched[nodes[i]] = false;
            return r;
        }
        int Inner(int ne, int[] eu, int[] ev, int[] eK, int[] esg, bool want) {
            for (int m = 0; m < ne; m++) {
                int u = eu[m], v = ev[m];
                if (!touched[u]) { touched[u] = true; root[u] = u; sig[u] = 1; cc[u] = 0; mask[u] = FULL; nodes[nn++] = u; }
                if (!touched[v]) { touched[v] = true; root[v] = v; sig[v] = 1; cc[v] = 0; mask[v] = FULL; nodes[nn++] = v; }
                int ru = root[u], rv = root[v], su = sig[u], sv = sig[v], cu = cc[u], cv = cc[v], sg = esg[m];
                int beta = (eK[m] + sg * cv - cu) % 26; if (beta < 0) beta += 26;
                if (ru == rv) {
                    int alpha = su - sg * sv;
                    if (alpha == 0) { if (beta != 0) return -1; }
                    else { if ((beta & 1) != 0) return -1; int h = beta >> 1; int y13 = alpha > 0 ? h : (13 - h) % 13; uint b = (1u << y13) | (1u << (y13 + 13)); mask[ru] &= b; if (mask[ru] == 0) return -1; }
                } else {
                    int cp = (su * beta) % 26; if (cp < 0) cp += 26; int sp = su * sg * sv;
                    uint mr = mask[ru];
                    if (mr != FULL) { uint nm = 0; for (int y = 0; y < 26; y++) if (((mr >> y) & 1u) != 0) nm |= 1u << M26(sp * (y - cp)); mask[rv] &= nm; if (mask[rv] == 0) return -1; }
                    for (int i = 0; i < nn; i++) { int x = nodes[i]; if (root[x] == ru) { cc[x] = M26(cc[x] + sig[x] * cp); sig[x] = sig[x] * sp; root[x] = rv; } }
                }
            }
            int nc = 0; for (int i = 0; i < nn; i++) { int x = nodes[i]; if (root[x] == x) roots[nc++] = x; }
            int vres = ne - (nn - nc); nodesTouched = nn; comps = nc;
            bool allOne = true;
            for (int c = 0; c < nc; c++) {
                int rt = roots[c]; int nm = 0; for (int i = 0; i < nn; i++) { int x = nodes[i]; if (root[x] == rt) mem[nm++] = x; }
                int ns = 0;
                for (int y = 0; y < 26; y++) { if (((mask[rt] >> y) & 1u) == 0) continue; uint bits = 0; bool ok = true;
                    for (int j = 0; j < nm; j++) { int x = mem[j]; int vv = M26(cc[x] + sig[x] * y); uint b = 1u << vv; if ((bits & b) != 0) { ok = false; break; } bits |= b; }
                    if (ok) { sets[c][ns] = bits; setY[c][ns] = y; ns++; } }
                if (ns == 0) return -1; nsets[c] = ns; if (ns > 1) allOne = false;
            }
            if (!Pick(0, nc, 0u)) return -1;
            unique = allOne;
            if (want) { for (int c = 0; c < nc; c++) { int rt = roots[c]; int y = setY[c][chosen[c]]; for (int i = 0; i < nn; i++) { int x = nodes[i]; if (root[x] == rt) val[x] = M26(cc[x] + sig[x] * y); } }
                for (int x = 0; x < 26; x++) if (!touched[x]) val[x] = -1; }
            return vres;
        }
        bool Pick(int c, int nc, uint used) {
            if (c == nc) return true;
            for (int j = 0; j < nsets[c]; j++) { if ((sets[c][j] & used) != 0) continue; chosen[c] = j; if (Pick(c + 1, nc, used | sets[c][j])) return true; }
            return false;
        }
    }

    // ---------- accumulateur ----------
    public sealed class Acc {
        public long[][] hist; public long[] k4test = new long[64], k4alone = new long[64]; public long cells;
        public List<string> k4list = new List<string>(); public long k4listN; public int k4v = 3;
        public Acc(int nt) { hist = new long[nt][]; for (int t = 0; t < nt; t++) hist[t] = new long[64]; }
        public void Merge(Acc o) { for (int t = 0; t < hist.Length; t++) for (int v = 0; v < 64; v++) hist[t][v] += o.hist[t][v]; for (int v = 0; v < 64; v++) { k4test[v] += o.k4test[v]; k4alone[v] += o.k4alone[v]; }
            cells += o.cells; k4listN += o.k4listN; foreach (string s in o.k4list) if (k4list.Count < 200000) k4list.Add(s); }
        public bool isC = false;
        public void Rec(int[] vr, int c0, int c1, int c2, int c3, int c4, int c5) {
            cells++; int nsh = 0; for (int t = 1; t < vr.Length; t++) if (vr[t] >= 0) nsh++;
            for (int t = 0; t < vr.Length; t++) if (vr[t] >= 0) hist[t][vr[t]]++;
            if (vr[0] >= 0) { int v = vr[0]; if (nsh <= 1) k4test[v]++; if (nsh == 0) k4alone[v]++;
                if (v >= k4v) { k4listN++; if (k4list.Count < 200000) k4list.Add(c0 + "\t" + c1 + "\t" + c2 + "\t" + c3 + "\t" + c4 + "\t" + (isC ? "v2=" + c5 : "abc".Substring(c5, 1)) + "\t" + v + "\t" + nsh); } }
        }
    }

    // ---------- vigie ----------
    static string WATCH = null; static int[] WIDX = null; // cellule vigie (flux, tab, L, s, e, place)
    static int watchV = -99;
    static bool IsWatch(int f, int tab, int L, int s, int e, int pl) { return WIDX != null && WIDX[0] == f && WIDX[1] == tab && WIDX[2] == L && WIDX[3] == s && WIDX[4] == e && WIDX[5] == pl; }

    // ---------- R0 et lot A (sans flux ou AC) ----------
    static void RunReg(string pre) {
        StringBuilder cel = new StringBuilder("texte\ttableau\tL\ts\tv\n"), tsv = new StringBuilder("texte\tverifications\tcellules_coherentes\n"), log = new StringBuilder();
        Sol sol = new Sol(); int[] eu = new int[100], ev = new int[100], eK = new int[100], esg = new int[100];
        Str[,] ST = new Str[97, 2]; for (int L = 1; L <= 96; L++) for (int si = 0; si < 2; si++) ST[L, si] = Build(L, si == 0 ? 1 : -1, 0);
        for (int t = 0; t < NT; t++) { long[] h = new long[64]; int n = 0;
            for (int tab = 0; tab < 2; tab++) for (int L = 1; L <= 96; L++) for (int si = 0; si < 2; si++) { Str S = ST[L, si]; int s = si == 0 ? 1 : -1;
                int[] K = new int[S.ne]; ComputeK(S, RC[t][tab], K);
                for (int m = 0; m < S.ne; m++) { eu[m] = KN[S.pb[m]]; ev[m] = KN[S.pa[m]]; eK[m] = K[m]; esg[m] = S.sg[m]; }
                int v = sol.Solve(S.ne, eu, ev, eK, esg, false); if (v < 0) continue; n++; h[v]++; cel.Append(TID[t] + "\t" + tab + "\t" + L + "\t" + s + "\t" + v + "\n"); }
            for (int v = 0; v < 64; v++) if (h[v] > 0) tsv.Append(TID[t] + "\t" + v + "\t" + h[v] + "\n");
            log.Append(TID[t] + " : coherentes " + n + "\n"); }
        File.WriteAllText(pre + "_cnt.tsv", tsv.ToString()); File.WriteAllText(pre + "_cellules.tsv", cel.ToString()); File.WriteAllText(pre + "_resume.txt", log.ToString());
        Console.Write(log.ToString());
    }

    static void RunR(Acc acc) {
        Sol sol = new Sol(); int[] eu = new int[100], ev = new int[100], eK = new int[100], esg = new int[100]; int[] vr = new int[NT];
        for (int tab = 0; tab < 2; tab++) for (int L = 1; L <= 96; L++) for (int si = 0; si < 2; si++) { int s = si == 0 ? 1 : -1; Str S = Build(L, s, 0); int[] K = new int[Math.Max(1, S.ne)];
            for (int t = 0; t < NT; t++) { if (S.ne == 0) { vr[t] = 0; continue; } ComputeK(S, RC[t][tab], K); for (int m = 0; m < S.ne; m++) { eu[m] = KN[S.pb[m]]; ev[m] = KN[S.pa[m]]; eK[m] = K[m]; esg[m] = S.sg[m]; } vr[t] = sol.Solve(S.ne, eu, ev, eK, esg, false); }
            acc.Rec(vr, 0, tab, L, s, 0, 0); } }
    static void RunA(Acc acc, int tabLo, int tabHi) {
        Sol sol = new Sol(); int[] eu = new int[100], ev = new int[100], eK = new int[100], esg = new int[100]; int[] vr = new int[NT]; int[] R = new int[N];
        for (int tab = tabLo; tab < tabHi; tab++) for (int L2 = 1; L2 <= 96; L2++) for (int e = 1; e >= -1; e -= 2) {
            for (int L = 1; L <= 96; L++) for (int si = 0; si < 2; si++) {
                int s = si == 0 ? 1 : -1; Str S = Build(L, s, L2); int[] K = new int[Math.Max(1, S.ne)];
                for (int t = 0; t < NT; t++) {
                    if (S.ne == 0) { vr[t] = 0; continue; }
                    int[] rc = RC[t][tab]; for (int j = 0; j < N; j++) R[j] = j >= L2 ? M26(rc[j] - e * rc[j - L2]) : 0;
                    ComputeK(S, R, K);
                    for (int m = 0; m < S.ne; m++) { eu[m] = KN[S.pb[m]]; ev[m] = KN[S.pa[m]]; eK[m] = K[m]; esg[m] = S.sg[m]; }
                    vr[t] = sol.Solve(S.ne, eu, ev, eK, esg, false); }
                acc.Rec(vr, L2, tab, L, s, e, 0);
                if (WIDX != null && WIDX[0] == L2 && WIDX[1] == tab && WIDX[2] == L && WIDX[3] == s && WIDX[4] == e) watchV = vr[0];
            } }
    }

    // ---------- lots B et D (flux RK / GR) ----------
    static int[] LS; static Str[,] SB;
    // structure de travail par fil
    sealed class Work {
        public Sol sol = new Sol(); public int[] eu = new int[100], ev = new int[100], eK = new int[100], esg = new int[100], adj = new int[100]; public int[] vr; public int[][] t2 = new int[2][];
        public int[][][][] Kt; public Acc[] acc;
    }
    static int[][][][] K0A; // [t][tab][L*2+si] -> int[]
    static void BuildK0(int lmin, int lmax) {
        SB = new Str[97, 2]; List<int> l = new List<int>();
        for (int L = lmin; L <= lmax; L++) { bool any = false; for (int si = 0; si < 2; si++) { SB[L, si] = Build(L, si == 0 ? 1 : -1, 0); if (SB[L, si].ne > 0) any = true; } if (any) l.Add(L); }
        LS = l.ToArray();
        K0A = new int[NT][][][]; for (int t = 0; t < NT; t++) { K0A[t] = new int[2][][]; for (int tab = 0; tab < 2; tab++) { K0A[t][tab] = new int[194][]; foreach (int L in LS) for (int si = 0; si < 2; si++) { Str S = SB[L, si]; int[] K = new int[Math.Max(1, S.ne)]; ComputeK(S, RC[t][tab], K); K0A[t][tab][L * 2 + si] = K; } } }
    }
    // flux de type fam (1 RK, 2 GR) de numero f : tableau t[tab][i]
    static void FluxVals(int fam, int f, int[][] tt) {
        for (int tab = 0; tab < 2; tab++) { if (tt[tab] == null) tt[tab] = new int[N];
            if (fam == 1) { byte[] w = RKW[f]; for (int i = 0; i < N; i++) tt[tab][i] = RANKL[tab][w[i]]; } else { byte[] g = GRF[f]; for (int i = 0; i < N; i++) tt[tab][i] = g[i]; } }
    }
    static int nextFlux, fluxHi; static object lockObj = new object(); static long doneFlux; static string progFile;
    static void FluxWorker(object o) {
        object[] ob = (object[])o; int fam = (int)ob[0]; int[] places = (int[])ob[1]; Acc[] acc = (Acc[])ob[2]; Work W = new Work(); W.vr = new int[NT]; int[][] tt = new int[2][];
        int[][][][] Kt = new int[2][][][]; for (int tab = 0; tab < 2; tab++) { Kt[tab] = new int[194][][]; }
        int[] Kb = new int[100];
        while (true) {
            int f0, f1; lock (lockObj) { f0 = nextFlux; if (f0 >= fluxHi) break; f1 = Math.Min(fluxHi, f0 + 32); nextFlux = f1; }
            for (int f = f0; f < f1; f++) {
                FluxVals(fam, f, tt);
                for (int pi = 0; pi < places.Length; pi++) { int pl = places[pi];
                    for (int e = 1; e >= -1; e -= 2) for (int tab = 0; tab < 2; tab++) { int[] tv = tt[tab]; int[] Aq = AQ[tab];
                        foreach (int L in LS) for (int si = 0; si < 2; si++) { Str S = SB[L, si]; int s = si == 0 ? 1 : -1; int ne = S.ne; if (ne == 0) continue;
                            int[] eu = W.eu, ev = W.ev, esg = W.esg, adj = W.adj, eK = W.eK;
                            if (pl == 0) { ComputeK(S, tv, Kb); for (int m = 0; m < ne; m++) { eu[m] = KN[S.pb[m]]; ev[m] = KN[S.pa[m]]; esg[m] = S.sg[m]; adj[m] = M26(-e * Kb[m]); } }
                            else if (pl == 1) { for (int m = 0; m < ne; m++) { eu[m] = KN[S.pb[m]]; ev[m] = KN[S.pa[m]]; esg[m] = S.sg[m]; adj[m] = M26(S.sg[m] * e * tv[S.pa[m]] - e * tv[S.pb[m]]); } }
                            else { for (int m = 0; m < ne; m++) { eu[m] = M26(Aq[S.pb[m]] + e * tv[S.pb[m]]); ev[m] = M26(Aq[S.pa[m]] + e * tv[S.pa[m]]); esg[m] = S.sg[m]; adj[m] = 0; } }
                            for (int t = 0; t < NT; t++) { int[] K0v = K0A[t][tab][L * 2 + si]; for (int m = 0; m < ne; m++) eK[m] = (K0v[m] + adj[m]) % 26; W.vr[t] = W.sol.Solve(ne, eu, ev, eK, esg, false); }
                            acc[pi].Rec(W.vr, f, tab, L, s, e, pl);
                            if (IsWatch(f, tab, L, s, e, pl)) watchV = W.vr[0];
                        } } }
            }
            lock (lockObj) { doneFlux += f1 - f0; if (progFile != null && (doneFlux / 32) % 50 == 0) File.WriteAllText(progFile, doneFlux + " / " + fluxHi + " " + DateTime.Now.ToString("HH:mm:ss") + "\n"); }
        }
    }

    // ---------- lot C : cle periodique libre (V) et progressive (PG) ----------
    static readonly int[] INV13 = { 0, 1, 7, 9, 10, 8, 11, 2, 5, 3, 4, 6, 12 };
    // Gauss modulo md (2 ou 13). rows[r][0..nc-1] coefficients, rows[r][nc] second membre. Rend false si incoherent. rang et lignes reduites en sortie.
    static bool Gauss(int[][] rows, int nr, int nc, int md, out int rank) {
        rank = 0; int[] piv = new int[nr];
        for (int c = 0; c < nc && rank < nr; c++) {
            int pr = -1; for (int r = rank; r < nr; r++) if (rows[r][c] % md != 0) { pr = r; break; }
            if (pr < 0) continue; int[] tmp = rows[pr]; rows[pr] = rows[rank]; rows[rank] = tmp;
            int inv = md == 2 ? 1 : INV13[rows[rank][c]]; for (int j = 0; j <= nc; j++) rows[rank][j] = (rows[rank][j] * inv) % md;
            for (int r = 0; r < nr; r++) if (r != rank && rows[r][c] != 0) { int f = rows[r][c]; for (int j = 0; j <= nc; j++) { int x = (rows[r][j] - f * rows[rank][j]) % md; if (x < 0) x += md; rows[r][j] = x; } }
            piv[rank] = c; rank++; }
        for (int r = rank; r < nr; r++) if (rows[r][nc] != 0) return false;
        pivCols = piv; return true;
    }
    [ThreadStatic] static int[] pivCols;
    // forcee egale (a,b) dans le corps md ? rows reduites (RREF), rank lignes, pivots pivCols
    static bool ForcedEq(int[][] rows, int rank, int nc, int md, int a, int b) {
        int[] w = new int[nc]; w[a] = 1; w[b] = (md - 1) % md; if (a == b) return true; if (md == 2) { w[a] = 1; w[b] = 1; }
        int val = 0;
        for (int r = 0; r < rank; r++) { int c = pivCols[r]; if (w[c] != 0) { int f = w[c]; for (int j = 0; j < nc; j++) { int x = (w[j] - f * rows[r][j]) % md; if (x < 0) x += md; w[j] = x; } val = (val + f * rows[r][nc]) % md; } }
        for (int j = 0; j < nc; j++) if (w[j] != 0) return false;
        return val == 0;
    }
    // test lineaire d'une cellule V/PG. rend v13 (>= 0) ou -1 ; v2 en sortie.
    static int LinCheck(Str S, int[] K, int p, out int v2) {
        v2 = 0; int ne = S.ne; if (ne == 0) return 0; int nc = NLET + p;
        int[][] bas0 = new int[ne][];
        for (int m = 0; m < ne; m++) { bas0[m] = new int[nc + 1]; int[] r = bas0[m];
            r[CIDX[KN[S.pb[m]]]] += 1; r[CIDX[KN[S.pa[m]]]] -= S.sg[m];
            for (int j = S.st[m]; j < S.st[m + 1]; j++) r[NLET + (S.pos[j] % p)] += S.cf[j];
            r[nc] = K[m]; }
        int[] ranks = new int[2]; int[] mds = { 2, 13 };
        for (int z = 0; z < 2; z++) { int md = mds[z]; int[][] rows = new int[ne][];
            for (int m = 0; m < ne; m++) { rows[m] = new int[nc + 1]; for (int j = 0; j <= nc; j++) { int x = bas0[m][j] % md; if (x < 0) x += md; rows[m][j] = x; } }
            int rank; if (!Gauss(rows, ne, nc, md, out rank)) return -1; ranks[z] = rank;
            ValRows[z] = rows; ValPiv[z] = (int[])pivCols.Clone(); ValRank[z] = rank; }
        // paires de lettres forcees egales dans les deux corps
        for (int a = 0; a < NLET; a++) for (int b = a + 1; b < NLET; b++) {
            pivCols = ValPiv[0]; bool f2 = ForcedEq(ValRows[0], ValRank[0], nc, 2, a, b); if (!f2) continue;
            pivCols = ValPiv[1]; bool f13 = ForcedEq(ValRows[1], ValRank[1], nc, 13, a, b); if (f13) return -1; }
        v2 = ne - ranks[0]; return ne - ranks[1];
    }
    [ThreadStatic] static int[][][] ValRows; [ThreadStatic] static int[][] ValPiv; [ThreadStatic] static int[] ValRank;
    static void RunC(string sub, Acc acc) {
        ValRows = new int[2][][]; ValPiv = new int[2][]; ValRank = new int[2];
        int[] R = new int[N]; int[] vr = new int[NT]; int[] v2s = new int[NT];
        int dmax = sub == "PG" ? 25 : 0; Str[,] ST = new Str[97, 2];
        for (int L = 1; L <= 52; L++) for (int si = 0; si < 2; si++) ST[L, si] = Build(L, si == 0 ? 1 : -1, 0);
        for (int p = 1; p <= 8; p++) for (int d = (sub == "PG" ? 1 : 0); d <= dmax; d++) for (int tab = 0; tab < 2; tab++) for (int L = 1; L <= 52; L++) for (int si = 0; si < 2; si++) {
            Str S = ST[L, si]; if (S.ne == 0) continue; int s = si == 0 ? 1 : -1; int[] K = new int[S.ne]; int v2d = 0;
            for (int t = 0; t < NT; t++) { int[] rc = RC[t][tab]; for (int j = 0; j < N; j++) R[j] = M26(rc[j] - d * (j / p)); ComputeK(S, R, K); vr[t] = LinCheck(S, K, p, out v2d); v2s[t] = v2d; }
            acc.isC = true; acc.Rec(vr, p, d, tab, L, s, v2s[0]);
            if (WIDX != null && WIDX[0] == p && WIDX[1] == d && WIDX[2] == tab && WIDX[3] == L && WIDX[4] == s) { watchV = vr[0]; watchV2 = v2s[0]; }
        }
    }
    static int watchV2 = -99;

    // ---------- sorties de lot ----------
    static void WriteLot(string pre, string lot, string[] placeNames, Acc[] acc, string extra, double secs) {
        StringBuilder tsv = new StringBuilder("lot\tplace\ttexte\tverifications\tcellules_coherentes\n"), k4 = new StringBuilder("flux_ou_p\ttab_ou_d\t...\tv\tmelanges_coherents\n"), res = new StringBuilder();
        res.Append("lot " + lot + " " + extra + " ; duree " + secs.ToString("F1", CultureInfo.InvariantCulture) + " s ; " + DateTime.Now.ToString("HH:mm:ss") + "\n");
        for (int pi = 0; pi < acc.Length; pi++) { Acc a = acc[pi];
            for (int t = 0; t < NT; t++) for (int v = 0; v < 64; v++) if (a.hist[t][v] > 0) tsv.Append(lot + "\t" + placeNames[pi] + "\t" + TID[t] + "\t" + v + "\t" + a.hist[t][v] + "\n");
            res.Append("place " + placeNames[pi] + " : cellules testees " + a.cells + "\n");
            long[] tot = new long[NT]; for (int t = 0; t < NT; t++) for (int v = 0; v < 64; v++) tot[t] += a.hist[t][v];
            long mx = 0; int mxt = -1; long mn = long.MaxValue; for (int t = 1; t < NT; t++) { if (tot[t] > mx) { mx = tot[t]; mxt = t; } if (tot[t] < mn) mn = tot[t]; }
            if (NT > 1) res.Append("  cellules coherentes : K4 " + tot[0] + " ; melanges min " + mn + " max " + mx + " (" + TID[mxt] + ")" + (tot[0] > mx ? "  [SIGNALE : K4 depasse tous les melanges]" : "") + "\n"); else res.Append("  cellules coherentes : " + tot[0] + "\n");
            res.Append("  v : K4 coherent (toutes) / K4 coherent en cellule testable (<= 1 melange) / K4 seul (0 melange) / melanges max\n");
            for (int v = 0; v < 64; v++) { long mm = 0; for (int t = 1; t < NT; t++) mm = Math.Max(mm, a.hist[t][v]); if (a.hist[0][v] > 0 || mm > 0) res.Append("   v=" + v + " : " + a.hist[0][v] + " / " + a.k4test[v] + " / " + a.k4alone[v] + " / " + mm + "\n"); }
            res.Append("  liste K4 (v >= " + a.k4v + ") : " + a.k4listN + " cellules\n");
            foreach (string s in a.k4list) k4.Append(placeNames[pi] + "\t" + s + "\n"); }
        if (WIDX != null) res.Append("vigie : v=" + watchV + "\n"); File.WriteAllText(pre + "_tsv.txt", tsv.ToString()); File.WriteAllText(pre + "_k4.tsv", k4.ToString()); File.WriteAllText(pre + "_resume.txt", res.ToString());
        Console.Write(res.ToString());
    }

    // ---------- lecture d'une cellule a chaines (temoins, cellules K4 a v >= 6) ----------
    static string ReadCell(int t, int tab, int L, int s, int e, int pl, int[] tt, int L2, bool useAC, out bool uniq, out double score, out int nwin) {
        uniq = false; score = -99; nwin = 0;
        Str S = Build(L, s, useAC ? L2 : 0); int ne = S.ne; if (ne == 0) return null;
        int[] rc = RC[t][tab]; int[] eu = new int[ne], ev = new int[ne], eK = new int[ne], esg = new int[ne]; int[] R = new int[N];
        int[] Aq = AQ[tab];
        for (int j = 0; j < N; j++) { if (pl == 0) R[j] = useAC ? (j >= L2 ? M26(rc[j] - e * rc[j - L2]) : 0) : M26(rc[j] - e * tt[j]); else R[j] = rc[j]; }
        int[] K = new int[ne]; ComputeK(S, R, K);
        for (int m = 0; m < ne; m++) { esg[m] = S.sg[m];
            if (pl == 2) { eu[m] = M26(Aq[S.pb[m]] + e * tt[S.pb[m]]); ev[m] = M26(Aq[S.pa[m]] + e * tt[S.pa[m]]); eK[m] = K[m]; }
            else { eu[m] = KN[S.pb[m]]; ev[m] = KN[S.pa[m]]; eK[m] = pl == 0 ? K[m] : M26(K[m] + S.sg[m] * e * tt[S.pa[m]] - e * tt[S.pb[m]]); } }
        Sol sol = new Sol(); int v = sol.Solve(ne, eu, ev, eK, esg, true); if (v < 0) return null; uniq = sol.unique;
        int[] y = new int[N]; bool[] kn = new bool[N]; for (int i = 0; i < N; i++) y[i] = -1;
        for (int k = 0; k < 24; k++) { int i = KPOS[k]; int node = pl == 2 ? M26(Aq[i] + e * tt[i]) : KN[i]; int nv = sol.val[node]; if (nv < 0) continue;
            y[i] = pl == 1 ? M26(nv + e * tt[i]) : nv; kn[i] = true; }
        bool chg = true; int guard = 0;
        while (chg && guard++ < 200) { chg = false;
            for (int i = L; i < N; i++) { if (useAC && i < L2) continue; int Ri = R[i]; int j = i - L;
                if (kn[j] && !kn[i]) { y[i] = M26(Ri - s * y[j]); kn[i] = true; chg = true; }
                else if (kn[i] && !kn[j]) { y[j] = M26(s * (Ri - y[i])); kn[j] = true; chg = true; } } }
        char[] P = new char[N];
        for (int i = 0; i < N; i++) { P[i] = '?'; if (!kn[i]) continue;
            if (pl == 2) { int nodeFound = -1; for (int x = 0; x < 26; x++) if (sol.val[x] == y[i]) { nodeFound = x; break; }
                if (nodeFound >= 0) { int a = M26(nodeFound - e * tt[i]); P[i] = AL[tab][a]; } }
            else { int yy = pl == 1 ? M26(y[i] - e * tt[i]) : y[i]; for (int x = 0; x < 26; x++) if (sol.val[x] == yy && x >= 0) { P[i] = (char)('A' + x); break; } } }
        // note des fenetres de 4 lettres entierement lues, au moins une lettre non connue
        double sm = 0; int nw = 0; for (int p0 = 0; p0 + 4 <= N; p0++) { bool ok = true, unk = false; int idx = 0; for (int j = 0; j < 4; j++) { char c = P[p0 + j]; if (c == '?') { ok = false; break; } if (KN[p0 + j] < 0) unk = true; idx = idx * 26 + (c - 'A'); } if (ok && unk) { sm += QG[idx]; nw++; } }
        nwin = nw; score = nw > 0 ? sm / nw : -99; return new string(P);
    }

    // ---------- fil principal ----------
    static int Main(string[] A) {
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
        string mode = A[0]; LoadKnown(int.Parse(Arg(A, "rem", "-1")));
        if (mode == "reg") { LoadTextFile(ROOT + "W13-K/textes_nul.txt"); RunReg(A[1]); return 0; }
        if (mode == "lot") return Lot(A);
        if (mode == "tem") return Tem(A);
        if (mode == "cas") return Cas(A);
        Console.WriteLine("mode ?"); return 2;
    }
    static int Lot(string[] A) {
        string lot = A[1]; string texts = Arg(A, "texts", ROOT + "W13-K/textes_nul.txt"); string pre = Arg(A, "out", ROOT + "W23-A/res/" + lot);
        LoadTextFile(texts); int thr = int.Parse(Arg(A, "thr", "3")); int lmin = int.Parse(Arg(A, "lmin", "1")), lmax = int.Parse(Arg(A, "lmax", lot == "D" ? "12" : "52"));
        int k4v = int.Parse(Arg(A, "k4v", "3")); string pl = Arg(A, "place", "a,b,c"); List<int> places = new List<int>(); foreach (string x in pl.Split(',')) places.Add("abc".IndexOf(x[0]));
        string wa = Arg(A, "watch", null); if (wa != null) { string[] f = wa.Split(','); WIDX = new int[f.Length]; for (int i = 0; i < f.Length; i++) WIDX[i] = int.Parse(f[i]); }
        Stopwatch sw = Stopwatch.StartNew(); progFile = pre + "_avancement.txt";
        if (lot == "R") { Acc acc = new Acc(NT); acc.k4v = k4v; RunR(acc); WriteLot(pre, "R", new string[] { "a" }, new Acc[] { acc }, "sans flux", sw.Elapsed.TotalSeconds); return 0; }
        if (lot == "A") { Acc acc = new Acc(NT); acc.k4v = k4v; RunA(acc, 0, 2); WriteLot(pre, "A", new string[] { "a" }, new Acc[] { acc }, "AC L2 1-96", sw.Elapsed.TotalSeconds); return 0; }
        if (lot == "C") { string sub = Arg(A, "sub", "V"); Acc acc = new Acc(NT); acc.k4v = k4v; RunC(sub, acc); WriteLot(pre, "C" + sub, new string[] { "a" }, new Acc[] { acc }, "p 1-8", sw.Elapsed.TotalSeconds); return 0; }
        int fam = lot == "B" ? 1 : 2; if (fam == 1) { LoadRK(); } else { LoadGR(); }
        int nf = fam == 1 ? RKW.Length : GRF.Length; Console.WriteLine((fam == 1 ? "fenetres " : "flux Gromark ") + nf);
        int from = int.Parse(Arg(A, "from", "0")), to = int.Parse(Arg(A, "to", nf.ToString())); if (to > nf) to = nf;
        BuildK0(lmin, lmax); nextFlux = from; fluxHi = to; doneFlux = 0;
        int[] pa = places.ToArray(); Acc[][] accs = new Acc[thr][]; Thread[] th = new Thread[thr];
        for (int i = 0; i < thr; i++) { accs[i] = new Acc[pa.Length]; for (int j = 0; j < pa.Length; j++) { accs[i][j] = new Acc(NT); accs[i][j].k4v = k4v; } int ii = i; th[i] = new Thread(FluxWorker); th[i].Priority = ThreadPriority.BelowNormal; th[i].Start(new object[] { fam, pa, accs[ii] }); }
        for (int i = 0; i < thr; i++) th[i].Join();
        Acc[] tot = new Acc[pa.Length]; string[] pn = new string[pa.Length]; for (int j = 0; j < pa.Length; j++) { tot[j] = new Acc(NT); tot[j].k4v = k4v; for (int i = 0; i < thr; i++) tot[j].Merge(accs[i][j]); pn[j] = "abc".Substring(pa[j], 1); }
        WriteLot(pre, lot, pn, tot, "flux " + from + "-" + to + " L " + lmin + "-" + lmax + " (decalages avec arete : " + LS.Length + ")", sw.Elapsed.TotalSeconds); return 0;
    }


    // ---------- cas du programme naif : w23.exe cas <fichier de naif23> <sortie> ----------
    static int Cas(string[] A) {
        StringBuilder sb = new StringBuilder(); int n = 0, agree = 0;
        foreach (string ln in File.ReadAllLines(A[1])) { if (ln.Trim() == "") continue; string[] f = ln.Split('\t'); n++;
            string id = f[0], kind = f[1], pls = f[2]; int tab = int.Parse(f[3]), L = int.Parse(f[4]), s = int.Parse(f[5]), e = int.Parse(f[6]), p = int.Parse(f[7]), d = int.Parse(f[8]), L2 = int.Parse(f[9]); string fl = f[10], ct = f[11], naive = f[12];
            LoadTexts(new string[] { id }, new string[] { ct }); watchV = -99; watchV2 = -99; WIDX = null; string mine;
            if (kind == "A") { WIDX = new int[] { L2, tab, L, s, e }; Acc acc = new Acc(1); acc.k4v = 99; RunA(acc, tab, tab + 1); mine = watchV >= 0 ? "0" : "-1"; }
            else if (kind == "C") { WIDX = new int[] { p, d, tab, L, s }; Acc acc = new Acc(1); acc.k4v = 99; RunC(d > 0 ? "PG" : "V", acc); mine = watchV >= 0 ? watchV + "," + watchV2 : "-1"; }
            else { string[] fv = fl.Split(','); int pl = "abc".IndexOf(pls[0]); int fam = kind == "B" ? 1 : 2; byte[] w = new byte[N];
                for (int i = 0; i < N; i++) w[i] = kind == "B" ? (byte)AL[tab][int.Parse(fv[i])] .ToString()[0] : (byte)int.Parse(fv[i]);
                if (kind == "B") { for (int i = 0; i < N; i++) w[i] = (byte)(AL[tab][int.Parse(fv[i])] - 'A'); RKW = new byte[][] { w }; } else GRF = new byte[][] { w };
                WIDX = new int[] { 0, tab, L, s, e, pl }; BuildK0(L, L); nextFlux = 0; fluxHi = 1; doneFlux = 0; progFile = null; Acc[] accs = new Acc[] { new Acc(1) }; accs[0].k4v = 99;
                FluxWorker(new object[] { fam, new int[] { pl }, accs }); mine = watchV >= 0 ? "0" : "-1"; if (SB[L, 0].ne == 0 && SB[L, 1].ne == 0) mine = "0"; }
            bool ok = naive == "CAP" || naive == mine; if (naive != "CAP" && ok) agree++;
            sb.Append(id + "\t" + kind + "\t" + naive + "\t" + mine + "\t" + (naive == "CAP" ? "CAP" : ok ? "OK" : "DIFF") + "\n"); }
        File.WriteAllText(A[2], sb.ToString()); Console.WriteLine("cas " + n + " ; accords " + agree); return 0;
    }

    // ---------- temoins ----------
    // fichier : id TAB lot TAB place(a/b/c/-) TAB tab TAB L TAB s TAB e TAB p TAB d TAB L2 TAB flux(chaine de 97 lettres A-Z pour RK, chiffres pour GR, - sinon) TAB vexp TAB chiffre TAB clair
    static int Tem(string[] A) {
        string file = A[1], pre = A[2]; LoadQuad(); StringBuilder rep = new StringBuilder(); int nok = 0, nt = 0;
        foreach (string ln in File.ReadAllLines(file)) { if (ln.Trim() == "" || ln.StartsWith("#")) continue; string[] f = ln.Split('\t'); nt++;
            string id = f[0], lot = f[1], pls = f[2]; int tab = int.Parse(f[3]), L = int.Parse(f[4]), s = int.Parse(f[5]), e = int.Parse(f[6]), p = int.Parse(f[7]), d = int.Parse(f[8]), L2 = int.Parse(f[9]); string fl = f[10]; int vexp = int.Parse(f[11]); string ct = f[12], pt = f[13];
            LoadTexts(new string[] { id }, new string[] { ct }); watchV = -99; watchV2 = -99; WIDX = null; Stopwatch sw = Stopwatch.StartNew(); string note = "";
            string o = ROOT + "W23-A/res/tem_" + id;
            if (lot == "A") { WIDX = new int[] { L2, tab, L, s, e }; Acc acc = new Acc(1); acc.k4v = 99; RunA(acc, tab, tab + 1); }
            else if (lot == "C" || lot == "CPG") { WIDX = new int[] { p, d, tab, L, s }; Acc acc = new Acc(1); acc.k4v = 99; RunC(lot == "CPG" ? "PG" : "V", acc); }
            else { int fam = lot == "B" ? 1 : 2; if (fam == 1) LoadRK(); else LoadGR(); int idx = -1;
                for (int q = 0; q < (fam == 1 ? RKW.Length : GRF.Length) && idx < 0; q++) { bool same = true; for (int i = 0; i < N && same; i++) { int c = fam == 1 ? RKW[q][i] + 'A' : GRF[q][i] + '0'; if (c != fl[i]) same = false; } if (same) idx = q; }
                if (idx < 0) { rep.Append(id + "\tFLUX INTROUVABLE\n"); continue; }
                note = " flux#" + idx; int pl = "abc".IndexOf(pls[0]); WIDX = new int[] { idx, tab, L, s, e, pl };
                nextFlux = idx; fluxHi = idx + 1; doneFlux = 0; progFile = null; Acc[] accs = new Acc[] { new Acc(1) }; accs[0].k4v = 99;
                // lot reel : tous les decalages du lot autour de L (1-12 ou 1-52) pour un temoin ; on fait L seul pour la vigie et le lot complet sur un decalage voisin en plus
                BuildK0(1, 52); Acc[][] aa = new Acc[3][]; Thread[] th3 = new Thread[3]; for (int q = 0; q < 3; q++) { aa[q] = new Acc[] { new Acc(1) }; aa[q][0].k4v = 99; th3[q] = new Thread(FluxWorker); th3[q].Priority = ThreadPriority.BelowNormal; th3[q].Start(new object[] { fam, new int[] { pl }, aa[q] }); } for (int q = 0; q < 3; q++) th3[q].Join(); }
            bool ok = watchV == vexp; if (ok) nok++;
            // lecture
            string rd = ""; if (lot == "A" || lot == "B" || lot == "D") { int[] tt = new int[N]; int pl = lot == "A" ? 0 : "abc".IndexOf(pls[0]); bool uq; double sc; int nw; bool ac = lot == "A";
                if (lot == "B" || lot == "D") { int[][] t2 = new int[2][]; FluxVals(lot == "B" ? 1 : 2, int.Parse(note.Substring(6)), t2); tt = t2[tab]; }
                string P = ReadCell(0, tab, L, s, e, pl, tt, L2, ac, out uq, out sc, out nw);
                if (P != null) { int wrong = 0, read = 0; for (int i = 0; i < N; i++) if (P[i] != '?') { read++; if (P[i] != pt[i]) wrong++; } rd = " ; P=" + P + " ; lecture " + read + " lettres dont " + wrong + " fausses, unique=" + uq + ", note " + sc.ToString("F2", CultureInfo.InvariantCulture) + " (" + nw + " fenetres)"; } }
            rep.Append(id + "\t" + lot + "\tvexp=" + vexp + "\tvu=" + watchV + (lot == "C" || lot == "CPG" ? " v2=" + watchV2 : "") + "\t" + (ok ? "RETROUVE" : "ECHEC") + note + "\t" + sw.Elapsed.TotalSeconds.ToString("F1", CultureInfo.InvariantCulture) + " s" + rd + "\n");
            Console.Write(rep.ToString().Substring(rep.ToString().LastIndexOf('\n', rep.Length - 2) + 1)); }
        rep.Append("temoins " + nt + " ; retrouves " + nok + "\n"); File.WriteAllText(pre + "_tem.txt", rep.ToString()); Console.WriteLine("temoins " + nt + " ; retrouves " + nok); return 0;
    }
}
