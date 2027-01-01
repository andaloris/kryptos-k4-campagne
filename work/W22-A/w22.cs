// w22.cs -- W22-A : COPIE de work/W18-A/w18.cs (modes lot/wit/cells conserves tels quels) + extension w22ap.cs (partial class W) :
//   masque libre + autocle par le clair AP(L,s) + un troisieme etage (modes ap, x1, pk, wit22, tab22). Modifs de la copie : Agg (hAll, lagK4, ALERTV),
//   W partial, Main (dispatch). Le reste est identique a w18.cs.
// Role   : solveur exact (test de coherence) + rencontre au milieu pour (P)/(C) et jointure de partitions pour (M).
// Compil : csc -nologo -optimize+ -platform:x64 -out:w22.exe w22.cs w22ap.cs      (C# 5)
// Usage  : w18.exe lot  place=P|C|M fx=AC|RK|GR|PG [fy=AC|RK|GR|PG] name=<nom> [rem=-1..23] [sub=<fichier>] [rk2070=1]
//                       [texts=<fichier>] [dump=<fichier>] [out=res] [threads=3] [naive=1]
//          w18.exe wit  file=<temoins.tsv> [out=res]     (rejoue les temoins plantes par enc18.js)
//          w18.exe cells                                  (decompte structurel : cellules, v ; aucun test de coherence)
// Entrees: ../W6-F/jeux.json (K4 + 24 lettres connues), ../W13-K/textes_nul.txt (K4 puis M01-M20), ../W6-R/textes.txt (fenetres),
//          ../W2-P4/quadgrams.txt.   Sorties : <out>/<name>_resume.txt, <out>/<name>_k4.tsv, avancement_<name>.txt, [dump].
// Cellule : (x, y, s1, s2, tableau) ; (P) mu(P)=A(C)+s1x+s2y ; (C) C=mu(A(P)+s1x+s2y) ; (M) mu(A(P)+s1x)=A(C)+s2y.
using System; using System.Collections.Generic; using System.IO; using System.Text; using System.Threading; using System.Threading.Tasks;
using System.Globalization; using System.Diagnostics; using System.Text.RegularExpressions;

class Scr { public int[] a = new int[26]; public int[] b = new int[26]; public int[] f = new int[26]; public int[] d = new int[24]; public int[] e = new int[24]; }

class Agg {
    public long nbad2, k4cons, k4consT, k4v6T, alerts; public static int ALERTV = 8; public static bool LAGSTAT = false;
    public long[][] hAll = MkH(); public long[] lagK4 = new long[64]; public int[] lagMaxV = new int[64];
    public long[] hK4all = new long[26], hK4T = new long[26], hShufLOO = new long[26], hShufAll = new long[26];
    public long[] cons = new long[21], consLOO = new long[21], bad2LOO = new long[21]; public long[][] hLt = MkH();
    static long[][] MkH() { long[][] h = new long[21][]; for (int i = 0; i < 21; i++) h[i] = new long[26]; return h; }
    public List<ulong> k4T = new List<ulong>(); public List<int> k4Tv = new List<int>(); public List<ulong> k4all = new List<ulong>(); public List<int> k4allV = new List<int>(); public List<ulong> alertIds = new List<ulong>();
    public StringBuilder dump = null;
    public static int CAP = 1500000, CAPALL = 4000000;
    static int Pop(uint x) { int c = 0; while (x != 0) { x &= x - 1; c++; } return c; }
    public void Add(uint mask, int[] vt, ulong id, int nt) {
        uint sh = mask >> 1; int ps = Pop(sh); if (ps >= 2) { nbad2++; for (int t = 1; t < nt; t++) if (Pop(sh & ~(1u << (t - 1))) >= 2) bad2LOO[t]++; }
        if ((mask & 1) != 0) { int v0 = vt[0]; k4cons++; hK4all[v0]++; if (k4all.Count < CAPALL) { k4all.Add(id); k4allV.Add(v0); }
            if (ps <= 1) { k4consT++; hK4T[v0]++; if (v0 >= 6) k4v6T++; if (k4T.Count < CAP) { k4T.Add(id); k4Tv.Add(v0); } }
            if (ps == 0 && v0 >= ALERTV) { alerts++; if (alertIds.Count < 50) alertIds.Add(id); } }
        for (int t = 0; t < nt; t++) if ((mask >> t & 1) != 0) { cons[t]++; hShufAll[vt[t]] += (t > 0 ? 1 : 0);
            if (t == 0) { if (ps <= 1) { consLOO[0]++; hLt[0][vt[0]]++; } } else if (Pop(sh & ~(1u << (t - 1))) <= 1) { consLOO[t]++; hShufLOO[vt[t]]++; hLt[t][vt[t]]++; } }
        for (int t = 0; t < nt; t++) if ((mask >> t & 1) != 0) hAll[t][vt[t]]++;
        if (LAGSTAT && (mask & 1) != 0) { int xi = (int)(id >> 24); if (xi < 64) { lagK4[xi]++; if (vt[0] > lagMaxV[xi]) lagMaxV[xi] = vt[0]; } }
        if (dump != null) for (int t = 0; t < nt; t++) if ((mask >> t & 1) != 0) dump.Append(t).Append('\t').Append(W.IdStr(id)).Append('\n');
    }
    public void Merge(Agg o) { nbad2 += o.nbad2; k4cons += o.k4cons; k4consT += o.k4consT; k4v6T += o.k4v6T; alerts += o.alerts;
        for (int i = 0; i < 26; i++) { hK4all[i] += o.hK4all[i]; hK4T[i] += o.hK4T[i]; hShufLOO[i] += o.hShufLOO[i]; hShufAll[i] += o.hShufAll[i]; }
        for (int i = 0; i < 21; i++) { cons[i] += o.cons[i]; consLOO[i] += o.consLOO[i]; bad2LOO[i] += o.bad2LOO[i]; for (int j = 0; j < 26; j++) hLt[i][j] += o.hLt[i][j]; }
        for (int i = 0; i < 21; i++) for (int j = 0; j < 26; j++) hAll[i][j] += o.hAll[i][j];
        for (int i = 0; i < 64; i++) { lagK4[i] += o.lagK4[i]; if (o.lagMaxV[i] > lagMaxV[i]) lagMaxV[i] = o.lagMaxV[i]; }
        for (int i = 0; i < o.k4T.Count && k4T.Count < CAP; i++) { k4T.Add(o.k4T[i]); k4Tv.Add(o.k4Tv[i]); }
        for (int i = 0; i < o.k4all.Count && k4all.Count < CAPALL; i++) { k4all.Add(o.k4all[i]); k4allV.Add(o.k4allV[i]); }
        for (int i = 0; i < o.alertIds.Count && alertIds.Count < 50; i++) alertIds.Add(o.alertIds[i]);
        if (dump != null && o.dump != null) dump.Append(o.dump); }
}

static partial class W {
    public const int N = 97, NK = 24;
    static string[] AL = { "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KRYPTOSABCDEFGHIJLMNQUVWXZ" };
    static string[] FN = { "AC", "RK", "GR", "PG" };
    public static string ROOT = "..";
    static int[] POS = new int[NK], PLk = new int[NK]; static string K4s;
    static int NT; static string[] TID; static byte[][] TXL; static byte[][][] RA; static int[][][] CV; static int[][] CLk; static int[][] PV;
    static int[] act; static int nact; static bool[] isKnownPos = new bool[N];
    static int[][] ksL = new int[98][]; static int[] nksL = new int[98];
    // catalogues
    static int[] NF = new int[4]; static byte[][][][] V24 = new byte[4][][][]; // V24[fam][a][idx][24]
    static byte[][][] RKfull; static byte[][] GRfull, PGfull; static string[] RKs, GRs; static int[][] PGqd;
    static int[][] sel = new int[4][];
    static float[] qg; static float qfloor;
    static bool DUMP = false;
    public static string IdStr(ulong id) { int a = (int)(id & 1), n2 = (int)((id >> 1) & 1), n1 = (int)((id >> 2) & 1); ulong r = id >> 3; int y = (int)(r & 0x1FFFFF), x = (int)(r >> 21);
        return x + "\t" + y + "\t" + (n1 != 0 ? -1 : 1) + "\t" + (n2 != 0 ? -1 : 1) + "\t" + a; }
    static ulong Pack(int x, int y, int s1, int s2, int a) { return ((((ulong)x << 21) | (ulong)y) << 3) | (s1 < 0 ? 4UL : 0UL) | (s2 < 0 ? 2UL : 0UL) | (ulong)a; }
    static int M26(int x) { x %= 26; return x < 0 ? x + 26 : x; }
    static string Arg(string[] A, string k, string d) { foreach (string s in A) if (s.StartsWith(k + "=")) return s.Substring(k.Length + 1); return d; }
    static int FamOf(string s) { if (s == null || s == "" || s == "none") return -1; for (int i = 0; i < 4; i++) if (FN[i] == s) return i; throw new Exception("famille " + s); }

    // ---------- chargement ----------
    static void LoadKnown() {
        string js = File.ReadAllText(Path.Combine(ROOT, "W6-F/jeux.json")); MatchCollection mc = Regex.Matches(js, "\"pos\":\\s*(\\d+),\\s*\"p\":\\s*\"([A-Z])\"");
        if (mc.Count != 24) throw new Exception("jeux"); for (int k = 0; k < 24; k++) { POS[k] = int.Parse(mc[k].Groups[1].Value); PLk[k] = mc[k].Groups[2].Value[0] - 'A'; isKnownPos[POS[k]] = true; }
        K4s = Regex.Match(js, "\"K4\":\\s*\"([A-Z]+)\"").Groups[1].Value;
    }
    public static void LoadTexts(string[] ids, string[] txs) {
        NT = txs.Length; TID = ids; TXL = new byte[NT][]; RA = new byte[NT][][]; CV = new int[NT][][]; CLk = new int[NT][];
        for (int t = 0; t < NT; t++) { string s = txs[t]; if (s.Length != N) throw new Exception("longueur texte " + ids[t]); TXL[t] = new byte[N]; RA[t] = new byte[2][]; CV[t] = new int[2][]; CLk[t] = new int[NK];
            for (int i = 0; i < N; i++) TXL[t][i] = (byte)(s[i] - 'A');
            for (int a = 0; a < 2; a++) { RA[t][a] = new byte[N]; CV[t][a] = new int[NK]; for (int i = 0; i < N; i++) RA[t][a][i] = (byte)AL[a].IndexOf(s[i]); for (int k = 0; k < NK; k++) CV[t][a][k] = RA[t][a][POS[k]]; }
            for (int k = 0; k < NK; k++) CLk[t][k] = TXL[t][POS[k]]; }
        PV = new int[2][]; for (int a = 0; a < 2; a++) { PV[a] = new int[NK]; for (int k = 0; k < NK; k++) PV[a][k] = AL[a].IndexOf((char)('A' + PLk[k])); }
    }
    static void LoadTextFile(string path) { List<string> ids = new List<string>(), tx = new List<string>();
        foreach (string ln in File.ReadAllLines(path)) { if (ln.Trim() == "") continue; string[] f = ln.Split('\t'); ids.Add(f[0]); tx.Add(f[1].Trim()); }
        LoadTexts(ids.ToArray(), tx.ToArray()); if (TXL[0].Length != N) throw new Exception("texts"); }
    static void SetActive(int rem, int keep) { List<int> l = new List<int>(); for (int k = 0; k < keep; k++) if (k != rem) l.Add(k); act = l.ToArray(); nact = act.Length;
        for (int L = 0; L <= 97; L++) { List<int> u = new List<int>(); foreach (int k in act) if (POS[k] >= L) u.Add(k); ksL[L] = u.ToArray(); nksL[L] = u.Count; } }
    static void BuildCatalog(bool rk2070) {
        // RK : fenetres distinctes de 97 lettres
        List<string> wl = new List<string>(); HashSet<string> seen = new HashSet<string>(); Regex ok = new Regex("^(pt:K1|pt:K2eng|pt:K2cor|pt:K3|ct:K1|ct:K2|ct:K3)(\\|rev)?$");
        foreach (string ln in File.ReadAllLines(Path.Combine(ROOT, "W6-R/textes.txt"))) { if (ln.Trim() == "") continue; string[] f = ln.Split('\t'); if (rk2070 && !ok.IsMatch(f[0])) continue;
            StringBuilder sb = new StringBuilder(); foreach (char c in f[1].ToUpperInvariant()) if (c >= 'A' && c <= 'Z') sb.Append(c); string tx = sb.ToString();
            for (int o = 0; o + N <= tx.Length; o++) { string sub = tx.Substring(o, N); if (seen.Add(sub)) wl.Add(sub); } }
        RKs = wl.ToArray(); NF[1] = RKs.Length; RKfull = new byte[2][][]; V24[1] = new byte[2][][];
        for (int a = 0; a < 2; a++) { RKfull[a] = new byte[NF[1]][]; V24[1][a] = new byte[NF[1]][]; for (int w = 0; w < NF[1]; w++) { byte[] fv = new byte[N]; for (int i = 0; i < N; i++) fv[i] = (byte)AL[a].IndexOf(RKs[w][i]); RKfull[a][w] = fv; byte[] v = new byte[NK]; for (int k = 0; k < NK; k++) v[k] = fv[POS[k]]; V24[1][a][w] = v; } }
        // GR
        List<string> gl = new List<string>(); List<byte[]> gf = new List<byte[]>(); HashSet<string> gs = new HashSet<string>();
        for (int L = 2; L <= 5; L++) { int lim = 1; for (int j = 0; j < L; j++) lim *= 10; for (int a0 = 0; a0 < lim; a0++) for (int rule = 1; rule <= 2; rule++) { byte[] k = new byte[N]; int x = a0; for (int j = L - 1; j >= 0; j--) { k[j] = (byte)(x % 10); x /= 10; }
                    for (int n = L; n < N; n++) k[n] = (byte)((rule == 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10);
                    char[] cs = new char[N]; for (int i = 0; i < N; i++) cs[i] = (char)('0' + k[i]); string s = new string(cs); if (gs.Add(s)) { gl.Add(s); gf.Add(k); } } }
        GRs = gl.ToArray(); GRfull = gf.ToArray(); NF[2] = GRs.Length; V24[2] = new byte[2][][]; byte[][] g24 = new byte[NF[2]][]; for (int g = 0; g < NF[2]; g++) { g24[g] = new byte[NK]; for (int k = 0; k < NK; k++) g24[g][k] = GRfull[g][POS[k]]; } V24[2][0] = g24; V24[2][1] = g24;
        // PG
        List<byte[]> pf = new List<byte[]>(); List<int[]> pq = new List<int[]>(); HashSet<string> ps = new HashSet<string>();
        for (int q = 2; q <= 26; q++) for (int d = 1; d <= 25; d++) { byte[] v = new byte[N]; for (int i = 0; i < N; i++) v[i] = (byte)((d * (i / q)) % 26); StringBuilder sb = new StringBuilder(); for (int k = 0; k < NK; k++) sb.Append((char)('A' + v[POS[k]])); if (ps.Add(sb.ToString())) { pf.Add(v); pq.Add(new int[] { q, d }); } }
        PGfull = pf.ToArray(); PGqd = pq.ToArray(); NF[3] = PGfull.Length; V24[3] = new byte[2][][]; byte[][] p24 = new byte[NF[3]][]; for (int h = 0; h < NF[3]; h++) { p24[h] = new byte[NK]; for (int k = 0; k < NK; k++) p24[h][k] = PGfull[h][POS[k]]; } V24[3][0] = p24; V24[3][1] = p24;
        NF[0] = 96;
        for (int f = 0; f < 4; f++) { sel[f] = new int[NF[f]]; for (int i = 0; i < NF[f]; i++) sel[f][i] = f == 0 ? i + 1 : i; }
    }
    static void LoadSub(string path) { foreach (string ln in File.ReadAllLines(path)) { string[] f = ln.Split(new char[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries); if (f.Length < 1) continue; int fam = FamOf(f[0]); int[] a = new int[f.Length - 1]; for (int i = 1; i < f.Length; i++) a[i - 1] = int.Parse(f[i]); sel[fam] = a; } }
    static void LoadQuad() { string[] ln = File.ReadAllLines(Path.Combine(ROOT, "W2-P4/quadgrams.txt")); double tot = 0; List<string> ks = new List<string>(); List<double> cs = new List<double>();
        foreach (string l in ln) { string[] f = l.Split(new char[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries); if (f.Length < 2 || f[0].Length != 4) continue; double c = double.Parse(f[1], CultureInfo.InvariantCulture); ks.Add(f[0]); cs.Add(c); tot += c; }
        qfloor = (float)Math.Log10(0.01 / tot); qg = new float[26 * 26 * 26 * 26]; for (int i = 0; i < qg.Length; i++) qg[i] = qfloor;
        for (int i = 0; i < ks.Count; i++) { string s = ks[i]; qg[(((s[0] - 'A') * 26 + (s[1] - 'A')) * 26 + (s[2] - 'A')) * 26 + (s[3] - 'A')] = (float)Math.Log10(cs[i] / tot); } }

    // ---------- tests exacts ----------
    // (P)/(C) : groupes gl[k] -> valeur val[k]+s1 x + s2 y ; meme groupe <=> meme valeur
    static int Chk(int[] gl, int[] val, int[] ks, int nk, byte[] xv, int s1, byte[] yv, int s2, Scr S) {
        int[] img = S.a; for (int i = 0; i < 26; i++) img[i] = -1; int used = 0, dist = 0;
        for (int q = 0; q < nk; q++) { int k = ks[q]; int d = val[k]; if (xv != null) d += s1 * xv[k]; if (yv != null) d += s2 * yv[k]; d %= 26; if (d < 0) d += 26;
            int l = gl[k], cur = img[l]; if (cur < 0) { int b = 1 << d; if ((used & b) != 0) return -1; used |= b; img[l] = d; dist++; } else if (cur != d) return -1; }
        return nk - dist; }
    static int ChkM(int[] pv, int[] cv, int[] ks, int nk, byte[] xv, int s1, byte[] yv, int s2, Scr S) {
        int[] mf = S.a, mg = S.b; for (int i = 0; i < 26; i++) { mf[i] = -1; mg[i] = -1; } int dist = 0;
        for (int q = 0; q < nk; q++) { int k = ks[q]; int f = pv[k] + s1 * xv[k], g = cv[k] + s2 * yv[k]; f %= 26; if (f < 0) f += 26; g %= 26; if (g < 0) g += 26;
            int cur = mf[f]; if (cur < 0) { if (mg[g] >= 0) return -1; mf[f] = g; mg[g] = f; dist++; } else if (cur != g) return -1; }
        return nk - dist; }
    static int Eval(int place, int t, int a, int[] ks, int nk, byte[] v1, int s1, byte[] v2, int s2, Scr S) {
        if (place == 0) return Chk(PLk, CV[t][a], ks, nk, v1, s1, v2, s2, S);
        if (place == 1) return Chk(CLk[t], PV[a], ks, nk, v1, s1, v2, s2, S);
        return ChkM(PV[a], CV[t][a], ks, nk, v1, s1, v2, s2, S); }

    // ---------- moteur direct (cas AC, flux seuls) ----------
    static long totalDone; static string progFile; static object plock = new object(); static int itemsDone, itemsTotal; static string progLabel;
    static void Progress() { lock (plock) { itemsDone++; if (progFile != null && (itemsDone % 4 == 0 || itemsDone == itemsTotal)) { string lab = progLabel; if (lab.Length > 30) lab = lab.Substring(0, 30); File.WriteAllText(progFile, itemsDone + " " + itemsTotal + " " + lab + "\n"); } } }
    static Agg RunDirect(int place, int fx, int fy, int threads) {
        int acSlot = fx == 0 ? 1 : (fy == 0 ? 2 : 0); int[] l1 = sel[fx]; int[] l2 = fy >= 0 ? sel[fy] : new int[] { 0 };
        List<int[]> items = new List<int[]>(); // (a, L-or-chunkstart, chunkend)
        if (acSlot != 0) { int[] lacs = acSlot == 1 ? l1 : l2; for (int a = 0; a < 2; a++) foreach (int L in lacs) items.Add(new int[] { a, L, 0 }); }
        else { int n = l1.Length; int ch = Math.Max(1, Math.Min(2000, n / 24 + 1)); for (int a = 0; a < 2; a++) for (int s = 0; s < n; s += ch) items.Add(new int[] { a, s, Math.Min(n, s + ch) }); }
        itemsDone = 0; itemsTotal = items.Count; Agg tot = new Agg(); tot.dump = DUMP ? new StringBuilder() : null; object mlock = new object();
        ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
        Parallel.ForEach(items, po, delegate(int[] it) {
            Agg ag = new Agg(); ag.dump = DUMP ? new StringBuilder() : null; Scr S = new Scr(); int a = it[0]; int[] vt = new int[21]; int nt = NT;
            int L = acSlot != 0 ? it[1] : 0; int[] ks = acSlot != 0 ? ksL[L] : act; int nk = acSlot != 0 ? nksL[L] : nact;
            byte[][] acv = null; if (acSlot != 0) { acv = new byte[nt][]; for (int t = 0; t < nt; t++) { acv[t] = new byte[NK]; for (int k = 0; k < NK; k++) acv[t][k] = POS[k] >= L ? RA[t][a][POS[k] - L] : (byte)0; } }
            int i1a = 0, i1b = 0; if (acSlot != 1) { i1a = acSlot == 0 ? it[1] : 0; i1b = acSlot == 0 ? it[2] : l1.Length; }
            int[] sg = new int[] { 1, -1 };
            foreach (int s1 in sg) foreach (int s2 in (fy >= 0 ? sg : new int[] { 0 })) {
                if (acSlot == 1) { // slot1 = AC (L), slot2 = flux ou rien
                    for (int j = 0; j < l2.Length; j++) { byte[] sv2 = fy >= 0 ? V24[fy][a][l2[j]] : null; uint mask = 0;
                        for (int t = 0; t < nt; t++) { int v = Eval(place, t, a, ks, nk, acv[t], s1, sv2, s2, S); if (v >= 0) { mask |= 1u << t; vt[t] = v; } }
                        if (mask != 0) ag.Add(mask, vt, Pack(L, fy >= 0 ? l2[j] : 0, s1, s2, a), nt); } }
                else if (acSlot == 2) { // slot1 = flux (premier etage), slot2 = AC (L)
                    for (int j = 0; j < l1.Length; j++) { byte[] sv1 = V24[fx][a][l1[j]]; uint mask = 0;
                        for (int t = 0; t < nt; t++) { int v = Eval(place, t, a, ks, nk, sv1, s1, acv[t], s2, S); if (v >= 0) { mask |= 1u << t; vt[t] = v; } }
                        if (mask != 0) ag.Add(mask, vt, Pack(l1[j], L, s1, s2, a), nt); } }
                else { for (int j = i1a; j < i1b; j++) { byte[] sv1 = V24[fx][a][l1[j]]; for (int m = 0; m < l2.Length; m++) { if (fy == fx && (place == 2 ? l2[m] == l1[j] : l2[m] <= l1[j])) continue;
                            byte[] sv2 = fy >= 0 ? V24[fy][a][l2[m]] : null; uint mask = 0;
                            for (int t = 0; t < nt; t++) { int v = Eval(place, t, a, act, nact, sv1, s1, sv2, s2, S); if (v >= 0) { mask |= 1u << t; vt[t] = v; } }
                            if (mask != 0) ag.Add(mask, vt, Pack(l1[j], fy >= 0 ? l2[m] : 0, s1, s2, a), nt); } } } }
            lock (mlock) tot.Merge(ag); Progress(); });
        return tot; }

    // ---------- rencontre au milieu (P)/(C), familles sans AC ----------
    static ulong HashDigits(int[] d, int e) { ulong h = 1469598103934665603UL; for (int q = 0; q < e; q++) { h ^= (ulong)(d[q] + 1); h *= 1099511628211UL; } h ^= h >> 31; return h; }
    static int LowerBound(ulong[] a, ulong key) { int lo = 0, hi = a.Length; while (lo < hi) { int m = (lo + hi) >> 1; if (a[m] < key) lo = m + 1; else hi = m; } return lo; }
    static ulong[] RunMitm(int place, int fx, int fy, int threads, out int[] vText, out bool lowEdges) {
        int[] l1 = sel[fx], l2 = sel[fy]; List<int[]> tasks = new List<int[]>(); for (int t = 0; t < NT; t++) for (int a = 0; a < 2; a++) tasks.Add(new int[] { t, a });
        itemsDone = 0; itemsTotal = tasks.Count; List<ulong> all = new List<ulong>(); object mlock = new object(); int[] vT = new int[NT]; bool low = false;
        ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
        Parallel.ForEach(tasks, po, delegate(int[] tk) {
            int t = tk[0], a = tk[1]; Scr S = new Scr(); int[] gl = place == 0 ? PLk : CLk[t]; int[] val = place == 0 ? CV[t][a] : PV[a];
            int[] first = new int[26]; for (int i = 0; i < 26; i++) first[i] = -1; int[] ei = new int[NK], ej = new int[NK]; int e = 0;
            foreach (int k in act) { int l = gl[k]; if (first[l] < 0) first[l] = k; else { ei[e] = first[l]; ej[e] = k; e++; } }
            lock (mlock) vT[t] = e; if (e < 4) { lock (mlock) low = true; Progress(); return; }
            int[] b = new int[e]; for (int q = 0; q < e; q++) b[q] = M26(val[ei[q]] - val[ej[q]]);
            ulong[] keys = new ulong[l2.Length]; int[] ids = new int[l2.Length]; int[] dd = new int[e];
            for (int j = 0; j < l2.Length; j++) { byte[] v = V24[fy][a][l2[j]]; for (int q = 0; q < e; q++) dd[q] = M26(v[ei[q]] - v[ej[q]]); keys[j] = HashDigits(dd, e); ids[j] = l2[j]; }
            Array.Sort(keys, ids); List<ulong> loc = new List<ulong>(); int[] sg = new int[] { 1, -1 }; int[] dx = new int[e];
            foreach (int x in l1) { byte[] vx = V24[fx][a][x]; for (int q = 0; q < e; q++) dx[q] = M26(vx[ei[q]] - vx[ej[q]]);
                foreach (int s1 in sg) foreach (int s2 in sg) { for (int q = 0; q < e; q++) dd[q] = M26(s2 * (-b[q] - s1 * dx[q])); ulong key = HashDigits(dd, e);
                    for (int p = LowerBound(keys, key); p < keys.Length && keys[p] == key; p++) { int y = ids[p]; if (fx == fy && y <= x) continue;
                        int v = Chk(gl, val, act, nact, vx, s1, V24[fy][a][y], s2, S); if (v >= 0) loc.Add((Pack(x, y, s1, s2, a) << 10) | ((ulong)v << 5) | (ulong)t); } } }
            lock (mlock) all.AddRange(loc); Progress(); });
        vText = vT; lowEdges = low; return all.ToArray(); }

    // ---------- jointure de partitions (M), familles sans AC ----------
    static ulong PartKey(int[] vals, int nk, int[] first) { ulong h = 1469598103934665603UL; for (int q = 0; q < nk; q++) { int v = vals[q]; if (first[v] < 0) first[v] = q; h ^= (ulong)(first[v] + 1); h *= 1099511628211UL; } for (int q = 0; q < nk; q++) first[vals[q]] = -1; h ^= h >> 31; return h; }
    static ulong[] RunJoinM(int fx, int fy, int threads) {
        int[] l1 = sel[fx], l2 = sel[fy]; ulong[][][] tk = new ulong[2][][]; int[][][] ti = new int[2][][]; int[] sg = new int[] { 1, -1 };
        for (int a = 0; a < 2; a++) { tk[a] = new ulong[2][]; ti[a] = new int[2][]; for (int si = 0; si < 2; si++) { int s1 = sg[si]; ulong[] keys = new ulong[l1.Length]; int[] ids = new int[l1.Length];
                int[] first = new int[26]; for (int i = 0; i < 26; i++) first[i] = -1; int[] fv = new int[NK];
                for (int j = 0; j < l1.Length; j++) { byte[] v = V24[fx][a][l1[j]]; for (int q = 0; q < nact; q++) { int k = act[q]; fv[q] = M26(PV[a][k] + s1 * v[k]); } keys[j] = PartKey(fv, nact, first); ids[j] = l1[j]; }
                Array.Sort(keys, ids); tk[a][si] = keys; ti[a][si] = ids; } }
        List<int[]> tasks = new List<int[]>(); for (int t = 0; t < NT; t++) for (int a = 0; a < 2; a++) tasks.Add(new int[] { t, a }); itemsDone = 0; itemsTotal = tasks.Count; List<ulong> all = new List<ulong>(); object mlock = new object();
        ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
        Parallel.ForEach(tasks, po, delegate(int[] tkk) { int t = tkk[0], a = tkk[1]; Scr S = new Scr(); int[] first = new int[26]; for (int i = 0; i < 26; i++) first[i] = -1; int[] gv = new int[NK]; List<ulong> loc = new List<ulong>();
            foreach (int y in l2) { byte[] vy = V24[fy][a][y]; foreach (int s2 in sg) { for (int q = 0; q < nact; q++) { int k = act[q]; gv[q] = M26(CV[t][a][k] + s2 * vy[k]); } ulong key = PartKey(gv, nact, first);
                    for (int si = 0; si < 2; si++) { ulong[] keys = tk[a][si]; int s1 = sg[si]; for (int p = LowerBound(keys, key); p < keys.Length && keys[p] == key; p++) { int x = ti[a][si][p]; if (fx == fy && x == y) continue;
                            int v = ChkM(PV[a], CV[t][a], act, nact, V24[fx][a][x], s1, vy, s2, S); if (v >= 0) loc.Add((Pack(x, y, s1, s2, a) << 10) | ((ulong)v << 5) | (ulong)t); } } } }
            lock (mlock) all.AddRange(loc); Progress(); });
        return all.ToArray(); }

    static Agg Aggregate(ulong[] ent, int[] vFixed) {
        Array.Sort(ent); Agg ag = new Agg(); ag.dump = DUMP ? new StringBuilder() : null; int[] vt = new int[21]; int i = 0;
        while (i < ent.Length) { ulong id = ent[i] >> 10; uint mask = 0; int j = i; while (j < ent.Length && (ent[j] >> 10) == id) { int t = (int)(ent[j] & 31); int v = (int)((ent[j] >> 5) & 31); mask |= 1u << t; vt[t] = v; j++; }
            ag.Add(mask, vt, id, NT); i = j; }
        return ag; }

    // ---------- lecture directe ----------
    static byte[] FlowFull(int fam, int idx, int a, int t) { if (fam < 0) return null; byte[] v = new byte[N];
        if (fam == 0) { for (int i = 0; i < N; i++) v[i] = i >= idx ? RA[t][a][i - idx] : (byte)255; return v; }
        if (fam == 1) return RKfull[a][idx]; if (fam == 2) return GRfull[idx]; return PGfull[idx]; }
    // retourne le clair relu (. = inconnu) pour la cellule (id) sur le texte t ; null si incoherent
    public static char[] ReadCell(int place, int fx, int fy, ulong id, int t) {
        int a = (int)(id & 1), s2 = ((id >> 1) & 1) != 0 ? -1 : 1, s1 = ((id >> 2) & 1) != 0 ? -1 : 1; ulong r = id >> 3; int y = (int)(r & 0x1FFFFF), x = (int)(r >> 21);
        byte[] X = FlowFull(fx, x, a, t), Y = fy >= 0 ? FlowFull(fy, y, a, t) : null; int Lac = fx == 0 ? x : (fy == 0 ? y : 0);
        int[] ks = Lac > 0 ? ksL[Lac] : act; int nk = ks.Length; int[] m1 = new int[26], m2 = new int[26]; for (int i = 0; i < 26; i++) { m1[i] = -1; m2[i] = -1; }
        for (int q = 0; q < nk; q++) { int k = ks[q]; int xv = X != null ? X[POS[k]] : 0, yv = Y != null ? Y[POS[k]] : 0;
            if (place == 0) { int d = M26(CV[t][a][k] + s1 * xv + s2 * yv); m1[PLk[k]] = d; m2[d] = PLk[k]; }
            else if (place == 1) { int e = M26(PV[a][k] + s1 * xv + s2 * yv); m1[CLk[t][k]] = e; }
            else { int f = M26(PV[a][k] + s1 * xv), g = M26(CV[t][a][k] + s2 * yv); m1[f] = g; m2[g] = f; } }
        char[] rd = new char[N]; for (int i = 0; i < N; i++) { rd[i] = '.'; int xv = X != null ? X[i] : 0, yv = Y != null ? Y[i] : 0; if (xv == 255 || yv == 255) continue;
            if (place == 0) { int d = M26(RA[t][a][i] + s1 * xv + s2 * yv); int l = m2[d]; if (l >= 0) rd[i] = (char)('A' + l); }
            else if (place == 1) { int e = m1[TXL[t][i]]; if (e >= 0) rd[i] = AL[a][M26(e - s1 * xv - s2 * yv)]; }
            else { int g = M26(RA[t][a][i] + s2 * yv); int f = m2[g]; if (f >= 0) rd[i] = AL[a][M26(f - s1 * xv)]; } }
        return rd; }
    static int ScoreWindows(char[] rd, out double mean) { int n = 0; double s = 0; for (int p = 0; p + 4 <= N; p++) { bool ok = true, unk = false; int idx = 0; for (int j = 0; j < 4; j++) { char c = rd[p + j]; if (c == '.') { ok = false; break; } if (!isKnownPos[p + j]) unk = true; idx = idx * 26 + (c - 'A'); }
            if (ok && unk) { n++; s += qg[idx]; } } mean = n > 0 ? s / n : -99; return n; }

    // ---------- lot ----------
    static long CountCells(int place, int fx, int fy) { long n1 = sel[fx].Length, n2 = fy >= 0 ? sel[fy].Length : 0;
        if (fy < 0) return n1 * 4; if (fx != fy) return n1 * n2 * 8; return place == 2 ? n1 * (n1 - 1) * 8 : n1 * (n1 - 1) / 2 * 8; }
    static string Hist(long[] h) { StringBuilder sb = new StringBuilder(); for (int i = 0; i < h.Length; i++) if (h[i] != 0) sb.Append(i).Append(':').Append(h[i]).Append(' '); return sb.ToString().Trim(); }
    public class LotResult { public Agg ag; public long cells; public double sec; public int[] vFix; public bool low; public long nEntries; public double bestK4 = -99; public int bestK4n; public double bestSh = -99; public string note = ""; }
    static LotResult RunLot(int place, int fx, int fy, string name, int threads, bool naive) {
        Stopwatch sw = Stopwatch.StartNew(); LotResult R = new LotResult(); R.cells = CountCells(place, fx, fy); progLabel = name; Agg ag; int[] vFix = null; bool low = false; long ne = 0;
        bool needDirect = fx == 0 || fy == 0 || fy < 0;
        if (place == 1 && (fx == 0 || fy == 0)) throw new Exception("AC en (C) interdit");
        if (needDirect) ag = RunDirect(place, fx, fy, threads);
        else { ulong[] ent = place == 2 ? RunJoinM(fx, fy, threads) : RunMitm(place, fx, fy, threads, out vFix, out low); ne = ent.Length; ag = Aggregate(ent, vFix); }
        R.ag = ag; R.vFix = vFix; R.low = low; R.nEntries = ne; R.sec = sw.Elapsed.TotalSeconds; return R; }
    static void Reading(LotResult R, int place, int fx, int fy) {
        Agg ag = R.ag; double best = -99; int bn = 0; int nread = 0;
        for (int i = 0; i < ag.k4T.Count; i++) { char[] rd = ReadCell(place, fx, fy, ag.k4T[i], 0); double m; int n = ScoreWindows(rd, out m); if (n >= 30) { nread++; if (m > best) { best = m; bn = n; } } }
        R.bestK4 = best; R.bestK4n = bn; R.note = "cellules K4 testables lues (>=30 fenetres) : " + nread + " sur " + ag.k4T.Count + (ag.k4consT > ag.k4T.Count ? " (liste tronquee)" : ""); }
    static string Rank(long k4, long[] shuf) { int r = 1; for (int t = 1; t < 21; t++) if (shuf[t] > k4) r++; return r + "/21"; }
    static void WriteSummary(string path, string name, int place, int fx, int fy, LotResult R, int rem) {
        Agg ag = R.ag; long testable = R.cells - ag.nbad2; StringBuilder sb = new StringBuilder(); double ms = 0; long mn = long.MaxValue, mx = 0, mnL = long.MaxValue, mxL = 0; double msL = 0; for (int t = 1; t < NT; t++) { ms += ag.cons[t]; mn = Math.Min(mn, ag.cons[t]); mx = Math.Max(mx, ag.cons[t]); msL += ag.consLOO[t]; mnL = Math.Min(mnL, ag.consLOO[t]); mxL = Math.Max(mxL, ag.consLOO[t]); }
        ms /= Math.Max(1, NT - 1); msL /= Math.Max(1, NT - 1);
        string pl = place == 0 ? "(P)" : place == 1 ? "(C)" : "(M)"; sb.Append("lot ").Append(name).Append(" ").Append(pl).Append(" ").Append(FN[fx]).Append(fy >= 0 ? "," + FN[fy] : "").Append(" jeu ").Append(rem < 0 ? "base" : "sans couple " + rem).Append("\n");
        sb.Append("flux : ").Append(sel[fx].Length).Append(fy >= 0 ? " x " + sel[fy].Length : "").Append(" ; cellules ").Append(R.cells).Append(" ; testables ").Append(testable).Append(" ; mortes ").Append(testable - ag.k4consT).Append(" ; duree ").Append(R.sec.ToString("F1", CultureInfo.InvariantCulture)).Append(" s\n");
        sb.Append("K4 coherent ").Append(ag.k4cons).Append(" (dont testables ").Append(ag.k4consT).Append(", v>=6 testables ").Append(ag.k4v6T).Append(") ; melanges coherents min-moy-max ").Append(mn).Append("-").Append(ms.ToString("F1", CultureInfo.InvariantCulture)).Append("-").Append(mx).Append(" ; rang K4 ").Append(Rank(ag.cons[0], ag.cons)).Append("\n");
        sb.Append("rang equitable leave-one-out : K4 ").Append(ag.consLOO[0]).Append(", melanges ").Append(mnL).Append("-").Append(msL.ToString("F1", CultureInfo.InvariantCulture)).Append("-").Append(mxL).Append(" ; rang ").Append(Rank(ag.consLOO[0], ag.consLOO)).Append("\n");
        sb.Append("histogramme v (K4 coherent TESTABLE) : ").Append(Hist(ag.hK4T)).Append("\nhistogramme v (K4 coherent, toutes) : ").Append(Hist(ag.hK4all)).Append("\nhistogramme v (melanges coherents testables LOO, somme) : ").Append(Hist(ag.hShufLOO)).Append("\n");
        sb.Append("ALERTES (K4 coherent, v>=8, aucun melange) : ").Append(ag.alerts); foreach (ulong id in ag.alertIds) sb.Append(" [" + IdStr(id).Replace('\t', ',') + "]"); sb.Append("\n");
        sb.Append("lecture directe : ").Append(R.note).Append(" ; meilleur score K4 ").Append(R.bestK4 > -90 ? R.bestK4.ToString("F2", CultureInfo.InvariantCulture) + " (" + R.bestK4n + " fenetres)" : "aucun").Append("\n");
        if (R.vFix != null) { sb.Append("v par texte (arêtes d'egalite) : "); for (int t = 0; t < NT; t++) sb.Append(R.vFix[t]).Append(t < NT - 1 ? " " : ""); sb.Append("\n"); if (R.low) sb.Append("ATTENTION : au moins un texte a moins de 4 aretes : non traite\n"); }
        sb.Append("par texte (K4 puis M01-M20), cellules coherentes LOO-testables a v>=3 : "); for (int t = 0; t < NT; t++) { long c3 = 0; for (int j = 3; j < 26; j++) c3 += ag.hLt[t][j]; sb.Append(c3).Append(t < NT - 1 ? " " : ""); } sb.Append("\n");
        sb.Append("par texte, a v>=4 : "); for (int t = 0; t < NT; t++) { long c3 = 0; for (int j = 4; j < 26; j++) c3 += ag.hLt[t][j]; sb.Append(c3).Append(t < NT - 1 ? " " : ""); } sb.Append("\n");
        sb.Append("coherentes par texte : "); for (int t = 0; t < NT; t++) sb.Append(ag.cons[t]).Append(t < NT - 1 ? " " : ""); sb.Append("\n");
        File.WriteAllText(path, sb.ToString()); Console.Write(sb.ToString()); }
    static void WriteK4(string path, int place, int fx, int fy, Agg ag) { StringBuilder sb = new StringBuilder(); sb.Append("x\ty\ts1\ts2\ttab\tv\n"); for (int i = 0; i < ag.k4T.Count; i++) sb.Append(IdStr(ag.k4T[i])).Append('\t').Append(ag.k4Tv[i]).Append('\n'); File.WriteAllText(path, sb.ToString()); }

    static void Setup(string[] A, bool sub) {
        string rr = Arg(A, "root", null); if (rr != null) ROOT = rr; LoadKnown(); LoadQuad(); string tp = Arg(A, "texts", Path.Combine(ROOT, "W13-K/textes_nul.txt")); LoadTextFile(tp);
        BuildCatalog(Arg(A, "rk2070", "0") == "1"); SetActive(int.Parse(Arg(A, "rem", "-1")), int.Parse(Arg(A, "keep", "24"))); string sf = Arg(A, "sub", null); if (sf != null) LoadSub(sf); }

    static int Main(string[] A) {
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
        string mode = A.Length > 0 ? A[0] : "";
        if (mode == "cells") { Setup(A, false); Console.WriteLine("RK " + NF[1] + " GR " + NF[2] + " PG " + NF[3] + " AC 96"); return 0; }
        if (mode == "lot") { Setup(A, true); string pls = Arg(A, "place", "P"); int place = pls == "P" ? 0 : pls == "C" ? 1 : 2; int fx = FamOf(Arg(A, "fx", null)), fy = FamOf(Arg(A, "fy", null)); string name = Arg(A, "name", "lot"); string od = Arg(A, "out", "res"); int th = int.Parse(Arg(A, "threads", "3"));
            Directory.CreateDirectory(od); progFile = "avancement_" + name + ".txt"; string dm = Arg(A, "dump", null); DUMP = dm != null; int rem = int.Parse(Arg(A, "rem", "-1"));
            LotResult R = RunLot(place, fx, fy, name, th, false); Reading(R, place, fx, fy); WriteSummary(Path.Combine(od, name + "_resume.txt"), name, place, fx, fy, R, rem); WriteK4(Path.Combine(od, name + "_k4.tsv"), place, fx, fy, R.ag);
            if (DUMP) File.WriteAllText(dm, R.ag.dump.ToString()); return 0; }
        if (mode == "wit") { return Witnesses.Run(A); }
        if (mode == "ap" || mode == "x1" || mode == "pk" || mode == "wit22" || mode == "tab22") { return MainAP(mode, A); }
        Console.WriteLine("mode ?"); return 1; }

    // acces pour les temoins
    public static int WSetup(string[] A) { Setup(A, true); return 0; }
    public static LotResult WRun(int place, int fx, int fy, string name, int threads) { progFile = null; return RunLot(place, fx, fy, name, threads, false); }
    public static void WLoadTexts(string[] ids, string[] txs) { LoadTexts(ids, txs); }
    public static int[] Sel(int f) { return sel[f]; } public static void SetSel(int f, int[] s) { sel[f] = s; }
    public static int NFam(int f) { return NF[f]; } public static string RKstr(int i) { return RKs[i]; } public static string GRstr(int i) { return GRs[i]; } public static int[] PGq(int i) { return PGqd[i]; }
    public static int FindFlow(int fam, string desc) { if (fam == 0) return int.Parse(desc); if (fam == 1) return Array.IndexOf(RKs, desc); if (fam == 2) return Array.IndexOf(GRs, desc);
        string[] f = desc.Split(','); int q = int.Parse(f[0]), d = int.Parse(f[1]); for (int h = 0; h < NF[3]; h++) if (PGqd[h][0] == q && PGqd[h][1] == d) return h; return -1; }
    public static int FindPGByVec(string v24) { for (int h = 0; h < NF[3]; h++) { bool ok = true; for (int k = 0; k < NK; k++) if (PGfull[h][POS[k]] != v24[k] - 'A') { ok = false; break; } if (ok) return h; } return -1; }
    public static int Pos(int k) { return POS[k]; }
    public static void WReadStats(int place, int fx, int fy, ulong id, out string plain) { char[] rd = ReadCell(place, fx, fy, id, 0); plain = new string(rd); }
    public static ulong PackId(int x, int y, int s1, int s2, int a) { return Pack(x, y, s1, s2, a); }
    public static int WNT() { return NT; }
    public static int ShufflesIn(int place, int fx, int fy, ulong id) {
        int a = (int)(id & 1), s2 = ((id >> 1) & 1) != 0 ? -1 : 1, s1 = ((id >> 2) & 1) != 0 ? -1 : 1; ulong r = id >> 3; int y = (int)(r & 0x1FFFFF), x = (int)(r >> 21);
        int Lac = fx == 0 ? x : (fy == 0 ? y : 0); int[] ks = Lac > 0 ? ksL[Lac] : act; int nk = ks.Length; Scr S = new Scr(); int n = 0;
        for (int t = 1; t < NT; t++) { byte[] v1 = null, v2 = null;
            if (fx == 0) { v1 = new byte[NK]; for (int k = 0; k < NK; k++) v1[k] = POS[k] >= x ? RA[t][a][POS[k] - x] : (byte)0; } else v1 = V24[fx][a][x];
            if (fy == 0) { v2 = new byte[NK]; for (int k = 0; k < NK; k++) v2[k] = POS[k] >= y ? RA[t][a][POS[k] - y] : (byte)0; } else if (fy >= 0) v2 = V24[fy][a][y];
            if (Eval(place, t, a, ks, nk, v1, s1, v2, s2, S) >= 0) n++; }
        return n; }

}

static class Witnesses {
    public static int Run(string[] A) {
        W.WSetup(A); string file = null; foreach (string s in A) if (s.StartsWith("file=")) file = s.Substring(5); string od = "res"; foreach (string s in A) if (s.StartsWith("out=")) od = s.Substring(4);
        string[] sh = File.ReadAllLines(Path.Combine(W.ROOT, "W13-K/textes_nul.txt")); List<string> sid = new List<string>(), stx = new List<string>(); foreach (string ln in sh) { if (ln.Trim() == "") continue; string[] f = ln.Split('\t'); sid.Add(f[0]); stx.Add(f[1].Trim()); }
        StringBuilder rep = new StringBuilder(); int found = 0, tot = 0, testable = 0, testFound = 0; Random rnd = new Random(18);
        foreach (string ln in File.ReadAllLines(file)) { if (ln.Trim() == "" || ln.StartsWith("#")) continue; string[] f = ln.Split('\t'); // id place fx fy tab s1 s2 xdesc ydesc ct pt
            string id = f[0]; int place = f[1] == "P" ? 0 : f[1] == "C" ? 1 : 2; int fx = Fam(f[2]), fy = Fam(f[3]); int tab = int.Parse(f[4]), s1 = int.Parse(f[5]), s2 = int.Parse(f[6]); string xd = f[7], yd = f[8], ct = f[9], pt = f[10];
            string[] ids = (string[])sid.ToArray().Clone(); string[] txs = (string[])stx.ToArray().Clone(); ids[0] = id; txs[0] = ct; W.WLoadTexts(ids, txs);
            int ix = W.FindFlow(fx, xd), iy = fy >= 0 ? W.FindFlow(fy, yd) : 0; if (ix < 0 || iy < 0) { rep.Append(id + "\tFLUX INTROUVABLE dans le catalogue\n"); tot++; continue; }
            int[] fams = new int[] { fx, fy }; int[] idx = new int[] { ix, iy };
            for (int s = 0; s < 2; s++) { int fam = fams[s]; if (fam < 0) continue; List<int> L = new List<int>(); int n = W.NFam(fam); if (fam == 0) { for (int l = 1; l <= 96; l++) L.Add(l); }
                else { HashSet<int> hs = new HashSet<int>(); hs.Add(idx[s]); if (fx == fy) { hs.Add(idx[0]); hs.Add(idx[1]); } int want = Math.Min(n, 300); int g = 0; while (hs.Count < want && g++ < 100000) hs.Add(rnd.Next(n)); L.AddRange(hs); L.Sort(); } W.SetSel(fam, L.ToArray()); }
            if (fx == fy && fx >= 0 && ix == iy) { rep.Append(id + "\tmeme flux deux fois\n"); tot++; continue; }
            int px = ix, py = iy, p1 = s1, p2 = s2; if (fx == fy && fx >= 0 && place != 2 && px > py) { int tmp = px; px = py; py = tmp; tmp = p1; p1 = p2; p2 = tmp; }
            ulong cid = W.PackId(px, py, p1, fy >= 0 ? p2 : 0, tab);
            W.LotResult R = W.WRun(place, fx, fy, id, 1); tot++; bool fnd = R.ag.k4all.Contains(cid);
            // nombre de melanges coherents dans la cellule plantee : reevaluation par lecture des masques n'est pas disponible ; on rejoue avec un lot a un seul flux par texte
            int shc = CountShufflesInCell(place, fx, fy, cid, ix, iy);
            bool tst = shc <= 1; string plain; W.WReadStats(place, fx, fy, cid, out plain); int nread = 0, bad = 0; for (int i = 0; i < 97; i++) if (plain[i] != '.') { nread++; if (plain[i] != pt[i]) bad++; }
            bool ok = fnd && bad == 0 && nread > 24; if (ok) { found++; if (tst) testFound++; } if (tst) testable++;
            rep.Append(id + "\t" + f[1] + " " + f[2] + (fy >= 0 ? "," + f[3] : "") + "\tcellule trouvee " + fnd + "\tmelanges coherents dans la cellule " + shc + "\ttestable " + tst + "\tlettres relues " + nread + " fausses " + bad + "\tv(K4-texte) " + (R.ag.k4all.Count > 0 ? "ok" : "-") + "\tretrouve " + ok + "\n"); }
        rep.Append("TOTAL temoins " + tot + " retrouves " + found + " ; testables " + testable + " dont retrouves " + testFound + "\n"); Directory.CreateDirectory(od); File.WriteAllText(Path.Combine(od, "temoins_resume.txt"), rep.ToString()); Console.Write(rep.ToString()); return 0; }
    static int Fam(string s) { if (s == "-" || s == "") return -1; return s == "AC" ? 0 : s == "RK" ? 1 : s == "GR" ? 2 : 3; }
    static int CountShufflesInCell(int place, int fx, int fy, ulong cid, int ix, int iy) {
        // retrouve la coherence des 20 melanges dans la cellule en les relancant un par un sur le meme sous-ensemble (lot a 20 textes, comptage par lecture du dump)
        return W.ShufflesIn(place, fx, fy, cid); }
}
