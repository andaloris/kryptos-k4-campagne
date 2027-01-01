// w24.cs -- W24-C : copie etendue de work/W18-A/w18.cs (E62) : masque monoalphabetique LIBRE + DEUX flux (AC, RK, GR, PG), places (P), (C), (M),
//                    avec l'hypothese D1 "UNE lettre perdue (delta=+1) ou en trop (delta=-1) entre les deux mots connus" (definition de W22-B/plan.md).
// Role   : solveur exact (test de coherence) ; rencontre au milieu pour (P)/(C) et jointure de partitions pour (M) (lots sans AC) ; enumeration directe (lots avec AC).
// Compil : csc -nologo -optimize+ -platform:x64 -out:w24.exe w24.cs      (C# 5)
// Usage  : w24.exe lot  delta=0|1|-1 place=P|C|M fx=AC|RK|GR|PG [fy=AC|RK|GR|PG] name=<nom> [sub=<fichier>] [rk2070=1] [texts=<fichier>] [out=res] [threads=3] [nt=<n textes>]
//          w24.exe wit  file=<temoins.tsv> [out=res]     (rejoue les temoins plantes par enc24.js ; delta et g lus dans le fichier)
//          w24.exe table delta=0|1|-1                    (tableau SANS texte : systemes, configurations ; aucune lecture de K4)
// Entrees: ../W6-F/jeux.json (K4 + 24 lettres connues), ../W13-K/textes_nul.txt (K4 puis M01-M20), ../W6-R/textes.txt (fenetres), ../W2-P4/quadgrams.txt.
// Sorties: <out>/<name>_resume.txt, <out>/<name>_k4.tsv (cellules K4 testables), <out>/<name>_tsv.tsv (texte, verifications, cellules coherentes), <out>/<name>_k4v4.tsv (K4 coherent a v>=4),
//          avancement_<name>.txt.
// Indice vrai x : x = pos (pos <= 33), x = pos + delta (pos >= 63). Flux de position lus a x. AC(L) lit le VRAI chiffre ; g enumere (configurations dedoublonnees sur les indices graves lus).
// Identifiant de cellule : Pack(x, y, s1, s2, tableau) ; pour un flux AC l'entree vaut L*64 + g (g = plus petit g de la classe ; 0 au delta 0).
using System; using System.Collections.Generic; using System.IO; using System.Text; using System.Threading; using System.Threading.Tasks;
using System.Globalization; using System.Diagnostics; using System.Text.RegularExpressions;

class Scr { public int[] a = new int[26]; public int[] b = new int[26]; public int[] f = new int[26]; public int[] d = new int[24]; public int[] e = new int[24]; }

class Agg {
    public long nbad2, k4cons, k4consT, k4v6T, alerts;
    public long[] hK4all = new long[26], hK4T = new long[26], hShufLOO = new long[26], hShufAll = new long[26];
    public long[] cons = new long[21], consLOO = new long[21], bad2LOO = new long[21]; public long[][] hLt = MkH(); public long[][] hAll = MkH26();
    static long[][] MkH() { long[][] h = new long[21][]; for (int i = 0; i < 21; i++) h[i] = new long[26]; return h; }
    static long[][] MkH26() { long[][] h = new long[21][]; for (int i = 0; i < 21; i++) h[i] = new long[26]; return h; }
    public List<ulong> k4T = new List<ulong>(); public List<int> k4Tv = new List<int>(); public List<ulong> k4all = new List<ulong>(); public List<byte> k4allV = new List<byte>(); public List<ulong> alertIds = new List<ulong>();
    public List<ulong> k4v4 = new List<ulong>(); public List<int> k4v4v = new List<int>();
    public StringBuilder dump = null;
    public static int CAP = 1500000, CAPALL = 4000000, CAP4 = 400000;
    static int Pop(uint x) { int c = 0; while (x != 0) { x &= x - 1; c++; } return c; }
    public void Add(uint mask, int[] vt, ulong id, int nt) {
        uint sh = mask >> 1; int ps = Pop(sh); if (ps >= 2) { nbad2++; for (int t = 1; t < nt; t++) if (Pop(sh & ~(1u << (t - 1))) >= 2) bad2LOO[t]++; }
        if ((mask & 1) != 0) { int v0 = vt[0]; k4cons++; hK4all[v0]++; if (k4all.Count < CAPALL) { k4all.Add(id); k4allV.Add((byte)v0); }
            if (v0 >= 4 && k4v4.Count < CAP4) { k4v4.Add(id); k4v4v.Add(v0); }
            if (ps <= 1) { k4consT++; hK4T[v0]++; if (v0 >= 6) k4v6T++; if (k4T.Count < CAP) { k4T.Add(id); k4Tv.Add(v0); } }
            if (ps == 0 && v0 >= 8) { alerts++; if (alertIds.Count < 50) alertIds.Add(id); } }
        for (int t = 0; t < nt; t++) if ((mask >> t & 1) != 0) { cons[t]++; hAll[t][vt[t]]++; hShufAll[vt[t]] += (t > 0 ? 1 : 0);
            if (t == 0) { if (ps <= 1) { consLOO[0]++; hLt[0][vt[0]]++; } } else if (Pop(sh & ~(1u << (t - 1))) <= 1) { consLOO[t]++; hShufLOO[vt[t]]++; hLt[t][vt[t]]++; } }
        if (dump != null) for (int t = 0; t < nt; t++) if ((mask >> t & 1) != 0) dump.Append(t).Append('\t').Append(W.IdStr(id)).Append('\n');
    }
    public void Merge(Agg o) { nbad2 += o.nbad2; k4cons += o.k4cons; k4consT += o.k4consT; k4v6T += o.k4v6T; alerts += o.alerts;
        for (int i = 0; i < 26; i++) { hK4all[i] += o.hK4all[i]; hK4T[i] += o.hK4T[i]; hShufLOO[i] += o.hShufLOO[i]; hShufAll[i] += o.hShufAll[i]; }
        for (int i = 0; i < 21; i++) { cons[i] += o.cons[i]; consLOO[i] += o.consLOO[i]; bad2LOO[i] += o.bad2LOO[i]; for (int j = 0; j < 26; j++) { hLt[i][j] += o.hLt[i][j]; hAll[i][j] += o.hAll[i][j]; } }
        for (int i = 0; i < o.k4T.Count && k4T.Count < CAP; i++) { k4T.Add(o.k4T[i]); k4Tv.Add(o.k4Tv[i]); }
        for (int i = 0; i < o.k4all.Count && k4all.Count < CAPALL; i++) { k4all.Add(o.k4all[i]); k4allV.Add(o.k4allV[i]); }
        for (int i = 0; i < o.k4v4.Count && k4v4.Count < CAP4; i++) { k4v4.Add(o.k4v4[i]); k4v4v.Add(o.k4v4v[i]); }
        for (int i = 0; i < o.alertIds.Count && alertIds.Count < 50; i++) alertIds.Add(o.alertIds[i]);
        if (dump != null && o.dump != null) dump.Append(o.dump); }
}

static class W {
    public const int N = 97, NK = 24;
    static string[] AL = { "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KRYPTOSABCDEFGHIJLMNQUVWXZ" };
    static string[] FN = { "AC", "RK", "GR", "PG" };
    public static string ROOT = "..";
    static int[] POS = new int[NK], PLk = new int[NK]; static string K4s;
    static int NT; static string[] TID; static byte[][] TXL; static byte[][][] RA; static int[][][] CV; static int[][] CLk; static int[][] PV;
    static int[] act; static int nact; static bool[] isKnownPos = new bool[N];
    public static int DELTA = 0; static int[] XI = new int[NK];
    // catalogues
    static int[] NF = new int[4]; static byte[][][][] V24 = new byte[4][][][]; // V24[fam][a][idx][24] : valeurs aux indices VRAIS des 24 positions
    static byte[][][] RKfull; static byte[][] GRfull; static string[] RKs, GRs;
    static byte[][] PGcand; static int[][] PGcandqd; static byte[][] PGfull; static int[][] PGqd;
    static int[][] acRep = new int[98][]; // acRep[L] = g representatifs des configurations distinctes
    static int[][] sel = new int[4][];
    static float[] qg; static float qfloor;
    static bool DUMP = false;
    public static string IdStr(ulong id) { int a = (int)(id & 1), n2 = (int)((id >> 1) & 1), n1 = (int)((id >> 2) & 1); ulong r = id >> 3; int y = (int)(r & 0x1FFFFF), x = (int)(r >> 21);
        return x + "\t" + y + "\t" + (n1 != 0 ? -1 : 1) + "\t" + (n2 != 0 ? -1 : 1) + "\t" + a; }
    // identifiant lisible : AC -> L:g
    static string IdStr2(ulong id, int fx, int fy) { int a = (int)(id & 1), n2 = (int)((id >> 1) & 1), n1 = (int)((id >> 2) & 1); ulong r = id >> 3; int y = (int)(r & 0x1FFFFF), x = (int)(r >> 21);
        string xs = fx == 0 ? ((x >> 6) + ":" + (x & 63)) : x.ToString(); string ys = fy == 0 ? ((y >> 6) + ":" + (y & 63)) : y.ToString();
        return xs + "\t" + ys + "\t" + (n1 != 0 ? -1 : 1) + "\t" + (n2 != 0 ? -1 : 1) + "\t" + a; }
    static ulong Pack(int x, int y, int s1, int s2, int a) { return ((((ulong)x << 21) | (ulong)y) << 3) | (s1 < 0 ? 4UL : 0UL) | (s2 < 0 ? 2UL : 0UL) | (ulong)a; }
    static int M26(int x) { x %= 26; return x < 0 ? x + 26 : x; }
    static string Arg(string[] A, string k, string d) { foreach (string s in A) if (s.StartsWith(k + "=")) return s.Substring(k.Length + 1); return d; }
    static int FamOf(string s) { if (s == null || s == "" || s == "none") return -1; for (int i = 0; i < 4; i++) if (FN[i] == s) return i; throw new Exception("famille " + s); }

    // ---------- delta, indices vrais, configurations AC ----------
    static void SetDelta(int d) { DELTA = d; for (int k = 0; k < NK; k++) XI[k] = POS[k] <= 33 ? POS[k] : POS[k] + DELTA; }
    static int[] GSet() { if (DELTA == 0) return new int[] { 0 }; int hi = DELTA == 1 ? 63 : 62; List<int> l = new List<int>(); for (int g = 34; g <= hi; g++) l.Add(g); return l.ToArray(); }
    // indice grave lu par AC(L) a l'indice vrai x pour la lettre manquante / en trop g ; -1 = equation retiree
    static int AcSrc(int x, int L, int g) { int z = x - L; if (z < 0) return -1; if (DELTA == 0) return z < N ? z : -1; int s;
        if (DELTA == 1) { if (z < g) s = z; else if (z == g) return -1; else s = z - 1; } else { if (z < g) s = z; else s = z + 1; }
        return (s >= 0 && s < N) ? s : -1; }
    static int[] AcVec(int L, int g) { int[] v = new int[NK]; for (int k = 0; k < NK; k++) v[k] = AcSrc(XI[k], L, g); return v; }
    static string VecKey(int[] v) { StringBuilder sb = new StringBuilder(); for (int i = 0; i < v.Length; i++) sb.Append(v[i]).Append(','); return sb.ToString(); }
    static void BuildAc() { int[] G = GSet(); for (int L = 1; L <= 96; L++) { HashSet<string> seen = new HashSet<string>(); List<int> reps = new List<int>(); foreach (int g in G) { if (seen.Add(VecKey(AcVec(L, g)))) reps.Add(g); } acRep[L] = reps.ToArray(); } }
    static int[] JointReps(int L1, int L2) { HashSet<string> seen = new HashSet<string>(); List<int> reps = new List<int>(); foreach (int g in GSet()) { if (seen.Add(VecKey(AcVec(L1, g)) + "|" + VecKey(AcVec(L2, g)))) reps.Add(g); } return reps.ToArray(); }
    public static int RepOf(int L, int g) { string k = VecKey(AcVec(L, g)); foreach (int r in acRep[L]) if (VecKey(AcVec(L, r)) == k) return r; return -1; }
    public static int JointRepOf(int L1, int L2, int g) { string k = VecKey(AcVec(L1, g)) + "|" + VecKey(AcVec(L2, g)); foreach (int r in JointReps(L1, L2)) if (VecKey(AcVec(L1, r)) + "|" + VecKey(AcVec(L2, r)) == k) return r; return -1; }
    // indice vrai d'une position gravee i pour la lecture directe ; -1 = non lue
    static int TrueIdx(int i) { if (DELTA == 0) return i; if (i <= 33) return i; if (i >= 63) return i + DELTA; return -1; }
    // valeur du flux (famille fam, indice idx, g) a la position gravee i, texte t, tableau a ; -1 = non lue
    static int FluxAt(int fam, int idx, int g, int a, int t, int i) { int x = TrueIdx(i); if (x < 0) return -1;
        if (fam == 0) { int s = AcSrc(x, idx, g); return s < 0 ? -1 : RA[t][a][s]; }
        if (x >= N) return -1; if (fam == 1) return RKfull[a][idx][x]; if (fam == 2) return GRfull[idx][x]; return PGfull[idx][x]; }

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
    static void LoadTextFile(string path, int maxT) { List<string> ids = new List<string>(), tx = new List<string>();
        foreach (string ln in File.ReadAllLines(path)) { if (ln.Trim() == "") continue; string[] f = ln.Split('\t'); ids.Add(f[0]); tx.Add(f[1].Trim()); if (maxT > 0 && ids.Count >= maxT) break; }
        LoadTexts(ids.ToArray(), tx.ToArray()); if (TXL[0].Length != N) throw new Exception("texts"); }
    static void SetActive(int rem, int keep) { List<int> l = new List<int>(); for (int k = 0; k < keep; k++) if (k != rem) l.Add(k); act = l.ToArray(); nact = act.Length; }
    // flux complets (independants de delta)
    static void BuildFlows(bool rk2070) {
        List<string> wl = new List<string>(); HashSet<string> seen = new HashSet<string>(); Regex ok = new Regex("^(pt:K1|pt:K2eng|pt:K2cor|pt:K3|ct:K1|ct:K2|ct:K3)(\\|rev)?$");
        foreach (string ln in File.ReadAllLines(Path.Combine(ROOT, "W6-R/textes.txt"))) { if (ln.Trim() == "") continue; string[] f = ln.Split('\t'); if (rk2070 && !ok.IsMatch(f[0])) continue;
            StringBuilder sb = new StringBuilder(); foreach (char c in f[1].ToUpperInvariant()) if (c >= 'A' && c <= 'Z') sb.Append(c); string tx = sb.ToString();
            for (int o = 0; o + N <= tx.Length; o++) { string sub = tx.Substring(o, N); if (seen.Add(sub)) wl.Add(sub); } }
        RKs = wl.ToArray(); NF[1] = RKs.Length; RKfull = new byte[2][][];
        for (int a = 0; a < 2; a++) { RKfull[a] = new byte[NF[1]][]; for (int w = 0; w < NF[1]; w++) { byte[] fv = new byte[N]; for (int i = 0; i < N; i++) fv[i] = (byte)AL[a].IndexOf(RKs[w][i]); RKfull[a][w] = fv; } }
        List<string> gl = new List<string>(); List<byte[]> gf = new List<byte[]>(); HashSet<string> gs = new HashSet<string>();
        for (int L = 2; L <= 5; L++) { int lim = 1; for (int j = 0; j < L; j++) lim *= 10; for (int a0 = 0; a0 < lim; a0++) for (int rule = 1; rule <= 2; rule++) { byte[] k = new byte[N]; int x = a0; for (int j = L - 1; j >= 0; j--) { k[j] = (byte)(x % 10); x /= 10; }
                    for (int n = L; n < N; n++) k[n] = (byte)((rule == 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10);
                    char[] cs = new char[N]; for (int i = 0; i < N; i++) cs[i] = (char)('0' + k[i]); string s = new string(cs); if (gs.Add(s)) { gl.Add(s); gf.Add(k); } } }
        GRs = gl.ToArray(); GRfull = gf.ToArray(); NF[2] = GRs.Length;
        List<byte[]> pf = new List<byte[]>(); List<int[]> pq = new List<int[]>();
        for (int q = 2; q <= 26; q++) for (int d = 1; d <= 25; d++) { byte[] v = new byte[N]; for (int i = 0; i < N; i++) v[i] = (byte)((d * (i / q)) % 26); pf.Add(v); pq.Add(new int[] { q, d }); }
        PGcand = pf.ToArray(); PGcandqd = pq.ToArray(); NF[0] = 96; }
    // valeurs aux 24 positions a l'indice vrai (depend de delta) ; PG dedoublonne sur ces 24 valeurs (q croissant, puis d croissant)
    static void BuildV24() {
        V24[1] = new byte[2][][]; for (int a = 0; a < 2; a++) { V24[1][a] = new byte[NF[1]][]; for (int w = 0; w < NF[1]; w++) { byte[] v = new byte[NK]; for (int k = 0; k < NK; k++) v[k] = RKfull[a][w][XI[k]]; V24[1][a][w] = v; } }
        V24[2] = new byte[2][][]; byte[][] g24 = new byte[NF[2]][]; for (int g = 0; g < NF[2]; g++) { g24[g] = new byte[NK]; for (int k = 0; k < NK; k++) g24[g][k] = GRfull[g][XI[k]]; } V24[2][0] = g24; V24[2][1] = g24;
        List<byte[]> pf = new List<byte[]>(); List<int[]> pq = new List<int[]>(); HashSet<string> ps = new HashSet<string>();
        for (int h = 0; h < PGcand.Length; h++) { StringBuilder sb = new StringBuilder(); for (int k = 0; k < NK; k++) sb.Append((char)('A' + PGcand[h][XI[k]])); if (ps.Add(sb.ToString())) { pf.Add(PGcand[h]); pq.Add(PGcandqd[h]); } }
        PGfull = pf.ToArray(); PGqd = pq.ToArray(); NF[3] = PGfull.Length; V24[3] = new byte[2][][]; byte[][] p24 = new byte[NF[3]][]; for (int h = 0; h < NF[3]; h++) { p24[h] = new byte[NK]; for (int k = 0; k < NK; k++) p24[h][k] = PGfull[h][XI[k]]; } V24[3][0] = p24; V24[3][1] = p24;
        BuildAc();
        for (int f = 0; f < 4; f++) { sel[f] = new int[NF[f]]; for (int i = 0; i < NF[f]; i++) sel[f][i] = f == 0 ? i + 1 : i; } }
    static void LoadSub(string path) { foreach (string ln in File.ReadAllLines(path)) { string[] f = ln.Split(new char[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries); if (f.Length < 1) continue; int fam = FamOf(f[0]); int[] a = new int[f.Length - 1]; for (int i = 1; i < f.Length; i++) a[i - 1] = int.Parse(f[i]); sel[fam] = a; } }
    static void LoadQuad() { string[] ln = File.ReadAllLines(Path.Combine(ROOT, "W2-P4/quadgrams.txt")); double tot = 0; List<string> ks = new List<string>(); List<double> cs = new List<double>();
        foreach (string l in ln) { string[] f = l.Split(new char[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries); if (f.Length < 2 || f[0].Length != 4) continue; double c = double.Parse(f[1], CultureInfo.InvariantCulture); ks.Add(f[0]); cs.Add(c); tot += c; }
        qfloor = (float)Math.Log10(0.01 / tot); qg = new float[26 * 26 * 26 * 26]; for (int i = 0; i < qg.Length; i++) qg[i] = qfloor;
        for (int i = 0; i < ks.Count; i++) { string s = ks[i]; qg[(((s[0] - 'A') * 26 + (s[1] - 'A')) * 26 + (s[2] - 'A')) * 26 + (s[3] - 'A')] = (float)Math.Log10(cs[i] / tot); } }

    // ---------- tests exacts (identiques a w18.cs) ----------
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
    static string progFile; static object plock = new object(); static int itemsDone, itemsTotal; static string progLabel;
    static void Progress() { lock (plock) { itemsDone++; if (progFile != null && (itemsDone % 4 == 0 || itemsDone == itemsTotal)) { string lab = progLabel; if (lab.Length > 30) lab = lab.Substring(0, 30); File.WriteAllText(progFile, itemsDone + " " + itemsTotal + " " + lab + "\n"); } } }
    static byte[][] AcVals(int a, int[] src, int nt) { byte[][] acv = new byte[nt][]; for (int t = 0; t < nt; t++) { acv[t] = new byte[NK]; for (int k = 0; k < NK; k++) acv[t][k] = src[k] >= 0 ? RA[t][a][src[k]] : (byte)0; } return acv; }
    static int[] UsableKs(int[] s1v, int[] s2v) { List<int> l = new List<int>(); foreach (int k in act) if ((s1v == null || s1v[k] >= 0) && (s2v == null || s2v[k] >= 0)) l.Add(k); return l.ToArray(); }
    static Agg RunDirect(int place, int fx, int fy, int threads) {
        int acSlot = fx == 0 ? 1 : (fy == 0 ? 2 : 0); int[] l1 = sel[fx]; int[] l2 = fy >= 0 ? sel[fy] : new int[] { 0 };
        List<int[]> items = new List<int[]>(); // (a, L-or-chunkstart, g-or-chunkend)
        if (acSlot != 0) { int[] lacs = acSlot == 1 ? l1 : l2; for (int a = 0; a < 2; a++) foreach (int L in lacs) foreach (int g in acRep[L]) items.Add(new int[] { a, L, g }); }
        else { int n = l1.Length; int ch = Math.Max(1, Math.Min(2000, n / 24 + 1)); for (int a = 0; a < 2; a++) for (int s = 0; s < n; s += ch) items.Add(new int[] { a, s, Math.Min(n, s + ch) }); }
        itemsDone = 0; itemsTotal = items.Count; Agg tot = new Agg(); tot.dump = DUMP ? new StringBuilder() : null; object mlock = new object();
        ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
        Parallel.ForEach(items, po, delegate(int[] it) {
            Agg ag = new Agg(); ag.dump = DUMP ? new StringBuilder() : null; Scr S = new Scr(); int a = it[0]; int[] vt = new int[21]; int nt = NT;
            int L = acSlot != 0 ? it[1] : 0, gg = acSlot != 0 ? it[2] : 0; int[] src = acSlot != 0 ? AcVec(L, gg) : null; int[] ks = acSlot != 0 ? UsableKs(src, null) : act; int nk = ks.Length;
            byte[][] acv = acSlot != 0 ? AcVals(a, src, nt) : null;
            int i1a = 0, i1b = 0; if (acSlot != 1) { i1a = acSlot == 0 ? it[1] : 0; i1b = acSlot == 0 ? it[2] : l1.Length; }
            int[] sg = new int[] { 1, -1 };
            foreach (int s1 in sg) foreach (int s2 in (fy >= 0 ? sg : new int[] { 0 })) {
                if (acSlot == 1) { // slot1 = AC (L), slot2 = flux ou rien
                    for (int j = 0; j < l2.Length; j++) { byte[] sv2 = fy >= 0 ? V24[fy][a][l2[j]] : null; uint mask = 0;
                        for (int t = 0; t < nt; t++) { int v = Eval(place, t, a, ks, nk, acv[t], s1, sv2, s2, S); if (v >= 0) { mask |= 1u << t; vt[t] = v; } }
                        if (mask != 0) ag.Add(mask, vt, Pack(L * 64 + gg, fy >= 0 ? l2[j] : 0, s1, s2, a), nt); } }
                else if (acSlot == 2) { // slot1 = flux (premier etage), slot2 = AC (L)
                    for (int j = 0; j < l1.Length; j++) { byte[] sv1 = V24[fx][a][l1[j]]; uint mask = 0;
                        for (int t = 0; t < nt; t++) { int v = Eval(place, t, a, ks, nk, sv1, s1, acv[t], s2, S); if (v >= 0) { mask |= 1u << t; vt[t] = v; } }
                        if (mask != 0) ag.Add(mask, vt, Pack(l1[j], L * 64 + gg, s1, s2, a), nt); } }
                else { for (int j = i1a; j < i1b; j++) { byte[] sv1 = V24[fx][a][l1[j]]; for (int m = 0; m < l2.Length; m++) { if (fy == fx && (place == 2 ? l2[m] == l1[j] : l2[m] <= l1[j])) continue;
                            byte[] sv2 = fy >= 0 ? V24[fy][a][l2[m]] : null; uint mask = 0;
                            for (int t = 0; t < nt; t++) { int v = Eval(place, t, a, act, nact, sv1, s1, sv2, s2, S); if (v >= 0) { mask |= 1u << t; vt[t] = v; } }
                            if (mask != 0) ag.Add(mask, vt, Pack(l1[j], fy >= 0 ? l2[m] : 0, s1, s2, a), nt); } } } }
            lock (mlock) tot.Merge(ag); Progress(); });
        return tot; }
    // {AC,AC} en (P) : D_i = A(C_i) + s1 A(C_{i-L1}) + s2 A(C_{i-L2}), L1 < L2, classes jointes sur g
    static Agg RunAcAc(int threads) {
        int[] lac = sel[0]; List<int[]> items = new List<int[]>(); for (int a = 0; a < 2; a++) foreach (int L1 in lac) items.Add(new int[] { a, L1 });
        itemsDone = 0; itemsTotal = items.Count; Agg tot = new Agg(); tot.dump = DUMP ? new StringBuilder() : null; object mlock = new object();
        ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
        Parallel.ForEach(items, po, delegate(int[] it) {
            Agg ag = new Agg(); ag.dump = DUMP ? new StringBuilder() : null; Scr S = new Scr(); int a = it[0], L1 = it[1]; int[] vt = new int[21]; int nt = NT; int[] sg = new int[] { 1, -1 };
            foreach (int L2 in lac) { if (L2 <= L1) continue;
                foreach (int g in JointReps(L1, L2)) { int[] sa = AcVec(L1, g), sb = AcVec(L2, g); int[] ks = UsableKs(sa, sb); int nk = ks.Length; byte[][] av1 = AcVals(a, sa, nt), av2 = AcVals(a, sb, nt);
                    foreach (int s1 in sg) foreach (int s2 in sg) { uint mask = 0;
                        for (int t = 0; t < nt; t++) { int v = Eval(0, t, a, ks, nk, av1[t], s1, av2[t], s2, S); if (v >= 0) { mask |= 1u << t; vt[t] = v; } }
                        if (mask != 0) ag.Add(mask, vt, Pack(L1 * 64 + g, L2 * 64 + g, s1, s2, a), nt); } } }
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

    // ---------- lecture directe (indices vrais ; au delta non nul les positions gravees 34..62 ne sont pas lues) ----------
    public static char[] ReadCell(int place, int fx, int fy, ulong id, int t) {
        int a = (int)(id & 1), s2 = ((id >> 1) & 1) != 0 ? -1 : 1, s1 = ((id >> 2) & 1) != 0 ? -1 : 1; ulong r = id >> 3; int y = (int)(r & 0x1FFFFF), x = (int)(r >> 21);
        int xi = fx == 0 ? x >> 6 : x, gx = fx == 0 ? x & 63 : 0, yi = fy == 0 ? y >> 6 : y, gy = fy == 0 ? y & 63 : 0;
        List<int> kl = new List<int>(); foreach (int k in act) { if (FluxAt(fx, xi, gx, a, t, POS[k]) < 0) continue; if (fy >= 0 && FluxAt(fy, yi, gy, a, t, POS[k]) < 0) continue; kl.Add(k); }
        int[] ks = kl.ToArray(); int nk = ks.Length; int[] m1 = new int[26], m2 = new int[26]; for (int i = 0; i < 26; i++) { m1[i] = -1; m2[i] = -1; }
        for (int q = 0; q < nk; q++) { int k = ks[q]; int xv = FluxAt(fx, xi, gx, a, t, POS[k]), yv = fy >= 0 ? FluxAt(fy, yi, gy, a, t, POS[k]) : 0;
            if (place == 0) { int d = M26(CV[t][a][k] + s1 * xv + s2 * yv); m1[PLk[k]] = d; m2[d] = PLk[k]; }
            else if (place == 1) { int e = M26(PV[a][k] + s1 * xv + s2 * yv); m1[CLk[t][k]] = e; }
            else { int f = M26(PV[a][k] + s1 * xv), g = M26(CV[t][a][k] + s2 * yv); m1[f] = g; m2[g] = f; } }
        char[] rd = new char[N]; for (int i = 0; i < N; i++) { rd[i] = '.'; int xv = FluxAt(fx, xi, gx, a, t, i), yv = fy >= 0 ? FluxAt(fy, yi, gy, a, t, i) : 0; if (xv < 0 || yv < 0) continue;
            if (place == 0) { int d = M26(RA[t][a][i] + s1 * xv + s2 * yv); int l = m2[d]; if (l >= 0) rd[i] = (char)('A' + l); }
            else if (place == 1) { int e = m1[TXL[t][i]]; if (e >= 0) rd[i] = AL[a][M26(e - s1 * xv - s2 * yv)]; }
            else { int g = M26(RA[t][a][i] + s2 * yv); int f = m2[g]; if (f >= 0) rd[i] = AL[a][M26(f - s1 * xv)]; } }
        return rd; }
    // lecture d'une cellule {AC,AC} (P)
    public static char[] ReadCellAcAc(ulong id, int t) {
        int a = (int)(id & 1), s2 = ((id >> 1) & 1) != 0 ? -1 : 1, s1 = ((id >> 2) & 1) != 0 ? -1 : 1; ulong r = id >> 3; int y = (int)(r & 0x1FFFFF), x = (int)(r >> 21);
        int L1 = x >> 6, g = x & 63, L2 = y >> 6; int[] m2 = new int[26]; for (int i = 0; i < 26; i++) m2[i] = -1;
        foreach (int k in act) { int u = FluxAt(0, L1, g, a, t, POS[k]), v = FluxAt(0, L2, g, a, t, POS[k]); if (u < 0 || v < 0) continue; int d = M26(CV[t][a][k] + s1 * u + s2 * v); m2[d] = PLk[k]; }
        char[] rd = new char[N]; for (int i = 0; i < N; i++) { rd[i] = '.'; int u = FluxAt(0, L1, g, a, t, i), v = FluxAt(0, L2, g, a, t, i); if (u < 0 || v < 0) continue; int d = M26(RA[t][a][i] + s1 * u + s2 * v); int l = m2[d]; if (l >= 0) rd[i] = (char)('A' + l); }
        return rd; }
    static int ScoreWindows(char[] rd, out double mean) { int n = 0; double s = 0; for (int p = 0; p + 4 <= N; p++) { bool ok = true, unk = false; int idx = 0; for (int j = 0; j < 4; j++) { char c = rd[p + j]; if (c == '.') { ok = false; break; } if (!isKnownPos[p + j]) unk = true; idx = idx * 26 + (c - 'A'); }
            if (ok && unk) { n++; s += qg[idx]; } } mean = n > 0 ? s / n : -99; return n; }

    // ---------- lot ----------
    static long CountCells(int place, int fx, int fy) {
        if (fx == 0 && fy == 0) { long s = 0; foreach (int L1 in sel[0]) foreach (int L2 in sel[0]) if (L2 > L1) s += JointReps(L1, L2).Length; return s * 8; }
        long n1 = fx == 0 ? AcCfg(sel[0]) : sel[fx].Length, n2 = fy < 0 ? 0 : (fy == 0 ? AcCfg(sel[0]) : sel[fy].Length);
        if (fy < 0) return n1 * 4; if (fx != fy) return n1 * n2 * 8; return place == 2 ? n1 * (n1 - 1) * 8 : n1 * (n1 - 1) / 2 * 8; }
    static long AcCfg(int[] Ls) { long s = 0; foreach (int L in Ls) s += acRep[L].Length; return s; }
    static string Hist(long[] h) { StringBuilder sb = new StringBuilder(); for (int i = 0; i < h.Length; i++) if (h[i] != 0) sb.Append(i).Append(':').Append(h[i]).Append(' '); return sb.ToString().Trim(); }
    public class LotResult { public Agg ag; public long cells; public double sec; public int[] vFix; public bool low; public long nEntries; public double bestK4 = -99; public int bestK4n; public double bestSh = -99; public string note = ""; }
    static LotResult RunLot(int place, int fx, int fy, string name, int threads, bool naive) {
        Stopwatch sw = Stopwatch.StartNew(); LotResult R = new LotResult(); R.cells = CountCells(place, fx, fy); progLabel = name; Agg ag; int[] vFix = null; bool low = false; long ne = 0;
        bool needDirect = fx == 0 || fy == 0 || fy < 0;
        if (place == 1 && (fx == 0 || fy == 0)) throw new Exception("AC en (C) interdit");
        if (fx == 0 && fy == 0) { if (place != 0) throw new Exception("AC,AC seulement en (P)"); ag = RunAcAc(threads); }
        else if (needDirect) ag = RunDirect(place, fx, fy, threads);
        else { ulong[] ent = place == 2 ? RunJoinM(fx, fy, threads) : RunMitm(place, fx, fy, threads, out vFix, out low); ne = ent.Length; ag = Aggregate(ent, vFix); }
        R.ag = ag; R.vFix = vFix; R.low = low; R.nEntries = ne; R.sec = sw.Elapsed.TotalSeconds; return R; }
    static void Reading(LotResult R, int place, int fx, int fy) {
        Agg ag = R.ag; double best = -99; int bn = 0; int nread = 0;
        for (int i = 0; i < ag.k4T.Count; i++) { char[] rd = (fx == 0 && fy == 0) ? ReadCellAcAc(ag.k4T[i], 0) : ReadCell(place, fx, fy, ag.k4T[i], 0); double m; int n = ScoreWindows(rd, out m); if (n >= 30) { nread++; if (m > best) { best = m; bn = n; } } }
        R.bestK4 = best; R.bestK4n = bn; R.note = "cellules K4 testables lues (>=30 fenetres) : " + nread + " sur " + ag.k4T.Count + (ag.k4consT > ag.k4T.Count ? " (liste tronquee)" : ""); }
    static string Rank(long k4, long[] shuf) { int r = 1; for (int t = 1; t < 21; t++) if (shuf[t] > k4) r++; return r + "/21"; }
    static void WriteSummary(string path, string name, int place, int fx, int fy, LotResult R, int rem) {
        Agg ag = R.ag; long testable = R.cells - ag.nbad2; StringBuilder sb = new StringBuilder(); double ms = 0; long mn = long.MaxValue, mx = 0, mnL = long.MaxValue, mxL = 0; double msL = 0; for (int t = 1; t < NT; t++) { ms += ag.cons[t]; mn = Math.Min(mn, ag.cons[t]); mx = Math.Max(mx, ag.cons[t]); msL += ag.consLOO[t]; mnL = Math.Min(mnL, ag.consLOO[t]); mxL = Math.Max(mxL, ag.consLOO[t]); }
        ms /= Math.Max(1, NT - 1); msL /= Math.Max(1, NT - 1);
        string pl = place == 0 ? "(P)" : place == 1 ? "(C)" : "(M)"; sb.Append("lot ").Append(name).Append(" ").Append(pl).Append(" ").Append(FN[fx]).Append(fy >= 0 ? "," + FN[fy] : "").Append(" delta ").Append(DELTA).Append(" jeu ").Append(rem < 0 ? "base" : "sans couple " + rem).Append("\n");
        sb.Append("flux : ").Append(fx == 0 ? "AC(96 lags, " + AcCfg(sel[0]) + " configurations)" : sel[fx].Length.ToString()).Append(fy >= 0 ? " x " + (fy == 0 ? "AC(96 lags, " + AcCfg(sel[0]) + " configurations)" : sel[fy].Length.ToString()) : "").Append(" ; cellules ").Append(R.cells).Append(" ; testables ").Append(testable).Append(" ; mortes ").Append(testable - ag.k4consT).Append(" ; duree ").Append(R.sec.ToString("F1", CultureInfo.InvariantCulture)).Append(" s\n");
        sb.Append("K4 coherent ").Append(ag.k4cons).Append(" (dont testables ").Append(ag.k4consT).Append(", v>=6 testables ").Append(ag.k4v6T).Append(") ; melanges coherents min-moy-max ").Append(mn).Append("-").Append(ms.ToString("F1", CultureInfo.InvariantCulture)).Append("-").Append(mx).Append(" ; rang K4 ").Append(Rank(ag.cons[0], ag.cons)).Append("\n");
        sb.Append("rang equitable leave-one-out : K4 ").Append(ag.consLOO[0]).Append(", melanges ").Append(mnL).Append("-").Append(msL.ToString("F1", CultureInfo.InvariantCulture)).Append("-").Append(mxL).Append(" ; rang ").Append(Rank(ag.consLOO[0], ag.consLOO)).Append("\n");
        sb.Append("histogramme v (K4 coherent TESTABLE) : ").Append(Hist(ag.hK4T)).Append("\nhistogramme v (K4 coherent, toutes) : ").Append(Hist(ag.hK4all)).Append("\nhistogramme v (melanges coherents testables LOO, somme) : ").Append(Hist(ag.hShufLOO)).Append("\n");
        long[] hs = new long[26]; for (int t = 1; t < NT; t++) for (int j = 0; j < 26; j++) hs[j] += ag.hAll[t][j]; long mxv = 0; for (int j = 0; j < 26; j++) if (hs[j] != 0) mxv = j; long k4mx = 0; for (int j = 0; j < 26; j++) if (ag.hK4all[j] != 0) k4mx = j;
        sb.Append("histogramme v (melanges coherents, toutes, somme des 20) : ").Append(Hist(hs)).Append(" ; v max K4 ").Append(k4mx).Append(" ; v max melanges ").Append(mxv).Append("\n");
        sb.Append("K4 coherent a v>=4 : ").Append(ag.k4v4.Count).Append(" ; v>=6 : ").Append(ag.k4v4v.FindAll(delegate(int v) { return v >= 6; }).Count).Append("\n");
        sb.Append("ALERTES (K4 coherent, v>=8, aucun melange) : ").Append(ag.alerts); foreach (ulong id in ag.alertIds) sb.Append(" [" + IdStr(id).Replace('\t', ',') + "]"); sb.Append("\n");
        sb.Append("lecture directe : ").Append(R.note).Append(" ; meilleur score K4 ").Append(R.bestK4 > -90 ? R.bestK4.ToString("F2", CultureInfo.InvariantCulture) + " (" + R.bestK4n + " fenetres)" : "aucun").Append("\n");
        if (R.vFix != null) { sb.Append("v par texte (arêtes d'egalite) : "); for (int t = 0; t < NT; t++) sb.Append(R.vFix[t]).Append(t < NT - 1 ? " " : ""); sb.Append("\n"); if (R.low) sb.Append("ATTENTION : au moins un texte a moins de 4 aretes : non traite\n"); }
        sb.Append("par texte (K4 puis M01-M20), cellules coherentes LOO-testables a v>=3 : "); for (int t = 0; t < NT; t++) { long c3 = 0; for (int j = 3; j < 26; j++) c3 += ag.hLt[t][j]; sb.Append(c3).Append(t < NT - 1 ? " " : ""); } sb.Append("\n");
        sb.Append("par texte, a v>=4 : "); for (int t = 0; t < NT; t++) { long c3 = 0; for (int j = 4; j < 26; j++) c3 += ag.hLt[t][j]; sb.Append(c3).Append(t < NT - 1 ? " " : ""); } sb.Append("\n");
        sb.Append("coherentes par texte : "); for (int t = 0; t < NT; t++) sb.Append(ag.cons[t]).Append(t < NT - 1 ? " " : ""); sb.Append("\n");
        File.WriteAllText(path, sb.ToString()); Console.Write(sb.ToString()); }
    static void WriteK4(string path, int place, int fx, int fy, Agg ag) { StringBuilder sb = new StringBuilder(); sb.Append("x\ty\ts1\ts2\ttab\tv\n"); for (int i = 0; i < ag.k4T.Count; i++) sb.Append(IdStr2(ag.k4T[i], fx, fy)).Append('\t').Append(ag.k4Tv[i]).Append('\n'); File.WriteAllText(path, sb.ToString()); }
    static void WriteK4v4(string path, int fx, int fy, Agg ag) { StringBuilder sb = new StringBuilder(); sb.Append("x\ty\ts1\ts2\ttab\tv\n"); for (int i = 0; i < ag.k4v4.Count; i++) sb.Append(IdStr2(ag.k4v4[i], fx, fy)).Append('\t').Append(ag.k4v4v[i]).Append('\n'); File.WriteAllText(path, sb.ToString()); }
    static void WriteTsv(string path, Agg ag) { StringBuilder sb = new StringBuilder(); sb.Append("texte\tverifications\tsystemes_coherents\n"); for (int t = 0; t < NT; t++) for (int j = 0; j < 26; j++) if (ag.hAll[t][j] != 0) sb.Append(TID[t]).Append('\t').Append(j).Append('\t').Append(ag.hAll[t][j]).Append('\n'); File.WriteAllText(path, sb.ToString()); }

    static void Setup(string[] A) {
        string rr = Arg(A, "root", null); if (rr != null) ROOT = rr; LoadKnown(); LoadQuad(); string tp = Arg(A, "texts", Path.Combine(ROOT, "W13-K/textes_nul.txt")); LoadTextFile(tp, int.Parse(Arg(A, "nt", "0")));
        SetDelta(int.Parse(Arg(A, "delta", "0"))); BuildFlows(Arg(A, "rk2070", "0") == "1"); BuildV24(); SetActive(int.Parse(Arg(A, "rem", "-1")), int.Parse(Arg(A, "keep", "24"))); string sf = Arg(A, "sub", null); if (sf != null) LoadSub(sf); }

    // tableau SANS texte : lots, systemes, configurations ; testables (v>=6) en (P) calcules sur les lettres claires connues seules
    static void Table() {
        Console.WriteLine("delta " + DELTA + " ; RK " + NF[1] + " GR " + NF[2] + " PG " + NF[3] + " AC 96 lags ; configurations AC par lag : somme " + AcCfg(sel[0]) + " (min " + MinCfg() + ", max " + MaxCfg() + ")");
        // v en (P) pour AC(L) seul : positions utilisables - lettres claires distinctes parmi elles
        int t6 = 0, nL = 0; int[] vh = new int[26]; foreach (int L in sel[0]) foreach (int g in acRep[L]) { int[] src = AcVec(L, g); HashSet<int> pl = new HashSet<int>(); int u = 0; for (int k = 0; k < NK; k++) if (src[k] >= 0) { u++; pl.Add(PLk[k]); } int v = u - pl.Count; vh[v]++; nL++; if (v >= 6) t6++; }
        Console.WriteLine("AC(L,config) en (P) : " + nL + " configurations, dont v>=6 : " + t6 + " ; histogramme v (texte-independant) : " + Hist2(vh));
        long tot6 = 0; // {AC,flux de position} (P) : v = idem AC seul (flux de position ne change pas les utilisables)
        Console.WriteLine("lot\tplace\tflux\tcellules(systemes, toutes configurations)");
        string[] names = new string[] { "L0_P_AC", "L0_P_RK", "L0_P_GR", "L0_P_PG", "L0_C_RK", "L0_C_GR", "L0_C_PG", "L0_P_ACRK", "L1_P_RKRK", "L2_P_GRRK", "L2_P_GRGR", "L2_P_ACGR", "L3_C_RKRK", "L3_C_GRRK", "L3_C_GRGR", "L4_P_ACPG", "L4_P_PGRK", "L4_P_PGGR", "L4_P_PGPG", "L4_C_PGRK", "L4_C_PGGR", "L4_C_PGPG",
            "L5_M_RKRK", "L5_M_RKAC", "L5_M_GRAC", "L5_M_PGAC", "L5_M_RKGR", "L5_M_GRRK", "L5_M_GRGR", "L5_M_RKPG", "L5_M_GRPG", "L5_M_PGRK", "L5_M_PGGR", "L5_M_PGPG", "L2_P_ACAC" };
        string[] pls = new string[] { "P", "P", "P", "P", "C", "C", "C", "P", "P", "P", "P", "P", "C", "C", "C", "P", "P", "P", "P", "C", "C", "C", "M", "M", "M", "M", "M", "M", "M", "M", "M", "M", "M", "M", "P" };
        string[][] fl = new string[][] { new string[]{"AC",""}, new string[]{"RK",""}, new string[]{"GR",""}, new string[]{"PG",""}, new string[]{"RK",""}, new string[]{"GR",""}, new string[]{"PG",""}, new string[]{"AC","RK"}, new string[]{"RK","RK"}, new string[]{"GR","RK"}, new string[]{"GR","GR"}, new string[]{"AC","GR"},
            new string[]{"RK","RK"}, new string[]{"GR","RK"}, new string[]{"GR","GR"}, new string[]{"AC","PG"}, new string[]{"PG","RK"}, new string[]{"PG","GR"}, new string[]{"PG","PG"}, new string[]{"PG","RK"}, new string[]{"PG","GR"}, new string[]{"PG","PG"},
            new string[]{"RK","RK"}, new string[]{"RK","AC"}, new string[]{"GR","AC"}, new string[]{"PG","AC"}, new string[]{"RK","GR"}, new string[]{"GR","RK"}, new string[]{"GR","GR"}, new string[]{"RK","PG"}, new string[]{"GR","PG"}, new string[]{"PG","RK"}, new string[]{"PG","GR"}, new string[]{"PG","PG"}, new string[]{"AC","AC"} };
        double sum = 0; for (int i = 0; i < names.Length; i++) { int fx = FamOf(fl[i][0]), fy = FamOf(fl[i][1] == "" ? null : fl[i][1]); int place = pls[i] == "P" ? 0 : pls[i] == "C" ? 1 : 2; long c = CountCells(place, fx, fy); sum += c; Console.WriteLine(names[i] + "\t" + pls[i] + "\t" + fl[i][0] + (fl[i][1] != "" ? "," + fl[i][1] : "") + "\t" + c); }
        Console.WriteLine("TOTAL cellules (35 lots, 1 delta) : " + sum.ToString("E3", CultureInfo.InvariantCulture)); }
    static string Hist2(int[] h) { StringBuilder sb = new StringBuilder(); for (int i = 0; i < h.Length; i++) if (h[i] != 0) sb.Append(i).Append(':').Append(h[i]).Append(' '); return sb.ToString().Trim(); }
    static int MinCfg() { int m = 999; for (int L = 1; L <= 96; L++) m = Math.Min(m, acRep[L].Length); return m; }
    static int MaxCfg() { int m = 0; for (int L = 1; L <= 96; L++) m = Math.Max(m, acRep[L].Length); return m; }

    static int Main(string[] A) {
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
        string mode = A.Length > 0 ? A[0] : "";
        if (mode == "table") { Setup(A); Table(); return 0; }
        if (mode == "lot") { Setup(A); string pls = Arg(A, "place", "P"); int place = pls == "P" ? 0 : pls == "C" ? 1 : 2; int fx = FamOf(Arg(A, "fx", null)), fy = FamOf(Arg(A, "fy", null)); string name = Arg(A, "name", "lot"); string od = Arg(A, "out", "res"); int th = int.Parse(Arg(A, "threads", "3"));
            Directory.CreateDirectory(od); progFile = "avancement_" + name + ".txt"; string dm = Arg(A, "dump", null); DUMP = dm != null; int rem = int.Parse(Arg(A, "rem", "-1"));
            LotResult R = RunLot(place, fx, fy, name, th, false); Reading(R, place, fx, fy); WriteSummary(Path.Combine(od, name + "_resume.txt"), name, place, fx, fy, R, rem); WriteK4(Path.Combine(od, name + "_k4.tsv"), place, fx, fy, R.ag);
            WriteTsv(Path.Combine(od, name + "_tsv.tsv"), R.ag); WriteK4v4(Path.Combine(od, name + "_k4v4.tsv"), fx, fy, R.ag);
            if (DUMP) File.WriteAllText(dm, R.ag.dump.ToString()); return 0; }
        if (mode == "wit") { return Witnesses.Run(A); }
        Console.WriteLine("mode ?"); return 1; }

    // acces pour les temoins
    public static int WSetup(string[] A) { Setup(A); return 0; }
    public static void WSetDelta(int d) { SetDelta(d); BuildV24(); }
    public static LotResult WRun(int place, int fx, int fy, string name, int threads) { progFile = null; return RunLot(place, fx, fy, name, threads, false); }
    public static void WLoadTexts(string[] ids, string[] txs) { LoadTexts(ids, txs); }
    public static int[] Sel(int f) { return sel[f]; } public static void SetSel(int f, int[] s) { sel[f] = s; }
    public static int NFam(int f) { return NF[f]; }
    public static int FindFlow(int fam, string desc) { if (fam == 0) return int.Parse(desc); if (fam == 1) return Array.IndexOf(RKs, desc); if (fam == 2) return Array.IndexOf(GRs, desc);
        string[] f = desc.Split(','); int q = int.Parse(f[0]), d = int.Parse(f[1]); for (int h = 0; h < NF[3]; h++) if (PGqd[h][0] == q && PGqd[h][1] == d) return h;
        // forme PG absente du catalogue dedoublonne : chercher une forme equivalente sur les 24 valeurs aux indices vrais
        for (int h = 0; h < NF[3]; h++) { bool ok = true; for (int k = 0; k < NK; k++) if (PGfull[h][XI[k]] != (byte)((d * (XI[k] / q)) % 26)) { ok = false; break; } if (ok) return h; } return -1; }
    public static ulong PackId(int x, int y, int s1, int s2, int a) { return Pack(x, y, s1, s2, a); }
    public static void WReadStats(int place, int fx, int fy, ulong id, out string plain) { char[] rd = (fx == 0 && fy == 0) ? ReadCellAcAc(id, 0) : ReadCell(place, fx, fy, id, 0); plain = new string(rd); }
}

static class Witnesses {
    // fichier : id place fx fy tab s1 s2 xdesc ydesc ct pt delta g
    public static int Run(string[] A) {
        W.WSetup(A); string file = null; foreach (string s in A) if (s.StartsWith("file=")) file = s.Substring(5); string od = "res"; foreach (string s in A) if (s.StartsWith("out=")) od = s.Substring(4);
        string[] sh = File.ReadAllLines(Path.Combine(W.ROOT, "W13-K/textes_nul.txt")); List<string> sid = new List<string>(), stx = new List<string>(); foreach (string ln in sh) { if (ln.Trim() == "") continue; string[] f = ln.Split('\t'); sid.Add(f[0]); stx.Add(f[1].Trim()); }
        StringBuilder rep = new StringBuilder(); int found = 0, tot = 0; Random rnd = new Random(24);
        foreach (string ln in File.ReadAllLines(file)) { if (ln.Trim() == "" || ln.StartsWith("#")) continue; string[] f = ln.Split('\t'); // id place fx fy tab s1 s2 xdesc ydesc ct pt delta g
            string id = f[0]; int place = f[1] == "P" ? 0 : f[1] == "C" ? 1 : 2; int fx = Fam(f[2]), fy = Fam(f[3]); int tab = int.Parse(f[4]), s1 = int.Parse(f[5]), s2 = int.Parse(f[6]); string xd = f[7], yd = f[8], ct = f[9], pt = f[10]; int delta = int.Parse(f[11]), gp = int.Parse(f[12]);
            W.WSetDelta(delta); string[] ids = (string[])sid.ToArray().Clone(); string[] txs = (string[])stx.ToArray().Clone(); ids[0] = id; txs[0] = ct; W.WLoadTexts(ids, txs);
            int ix = W.FindFlow(fx, xd), iy = fy >= 0 ? W.FindFlow(fy, yd) : 0; if (ix < 0 || iy < 0) { rep.Append(id + "\tFLUX INTROUVABLE dans le catalogue\tretrouve False\n"); tot++; continue; }
            int[] fams = new int[] { fx, fy }; int[] idx = new int[] { ix, iy };
            for (int s = 0; s < 2; s++) { int fam = fams[s]; if (fam < 0) continue; List<int> L = new List<int>(); int n = W.NFam(fam); if (fam == 0) { for (int l = 1; l <= 96; l++) L.Add(l); }
                else { HashSet<int> hs = new HashSet<int>(); hs.Add(idx[s]); if (fx == fy) { hs.Add(idx[0]); hs.Add(idx[1]); } int want = Math.Min(n, 300); int g = 0; while (hs.Count < want && g++ < 100000) hs.Add(rnd.Next(n)); L.AddRange(hs); L.Sort(); } W.SetSel(fam, L.ToArray()); }
            if (fx == fy && fx >= 0 && ix == iy) { rep.Append(id + "\tmeme flux deux fois\tretrouve False\n"); tot++; continue; }
            int px = ix, py = iy, p1 = s1, p2 = s2; if (fx == fy && fx >= 0 && fx != 0 && place != 2 && px > py) { int tmp = px; px = py; py = tmp; tmp = p1; p1 = p2; p2 = tmp; }
            int cx = px, cy = py; int repg = 0;
            if (fx == 0 && fy == 0) { int L1 = ix, L2 = iy; if (L1 > L2) { int tmp = L1; L1 = L2; L2 = tmp; tmp = p1; p1 = p2; p2 = tmp; } repg = W.JointRepOf(L1, L2, gp); cx = L1 * 64 + repg; cy = L2 * 64 + repg; }
            else if (fx == 0) { repg = W.RepOf(ix, gp); cx = ix * 64 + repg; }
            else if (fy == 0) { repg = W.RepOf(iy, gp); cy = iy * 64 + repg; }
            ulong cid = W.PackId(cx, cy, p1, fy >= 0 ? p2 : 0, tab);
            W.LotResult R = W.WRun(place, fx, fy, id, 1); tot++; int pos = R.ag.k4all.IndexOf(cid); bool fnd = pos >= 0; int vfound = fnd ? R.ag.k4allV[pos] : -1;
            string plain = ""; int nread = 0, bad = 0; if (fnd) { W.WReadStats(place, fx, fy, cid, out plain); for (int i = 0; i < 97; i++) if (plain[i] != '.') { nread++; if (pt[i] != '?' && plain[i] != pt[i]) bad++; } }
            bool ok = fnd && bad == 0 && nread >= 24; if (ok) found++;
            rep.Append(id + "\t" + f[1] + " " + f[2] + (fy >= 0 ? "," + f[3] : "") + "\tdelta " + delta + " g " + gp + " repg " + repg + "\tcellule trouvee " + fnd + "\tv " + vfound + "\tlettres relues " + nread + " fausses " + bad + "\tretrouve " + ok + "\n"); }
        rep.Append("TOTAL temoins " + tot + " retrouves " + found + "\n"); Directory.CreateDirectory(od); File.WriteAllText(Path.Combine(od, "temoins_resume.txt"), rep.ToString()); Console.Write(rep.ToString()); return 0; }
    static int Fam(string s) { if (s == "-" || s == "") return -1; return s == "AC" ? 0 : s == "RK" ? 1 : s == "GR" ? 2 : 3; }
}
