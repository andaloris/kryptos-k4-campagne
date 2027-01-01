// W27-B w27d.cs : SOLVEUR de la piste D7 (trois etages alignes sur TABLEAUX DIFFERENTS std/KRYPTOS) pour UNE CLE LIBRE (periode p 1-20) + DEUX FLUX : lots E58 B1 {AC,AC}, B3 {AC,AP}, B4 {AP,AP}, B5 {AP,RK}
//   et E60 G1 {AC,GR}, G2 {AP,GR}, G3 {GR,RK}, G4 {GR,GR} (definitions exactes : plan.md de W27-B, partie 2). Test exact : la cle implicite de chaque lettre connue est unique, coherent = constante sur chaque classe i mod p.
// Modele  : etage s = 0,1,2 ; sortie = T_s[ e*rang(entree) + add ] ; etage a cle : e = ek, add = k[i mod p] ; etage a flux : forme V (e,sw) = (+1,+1), W (+1,-1), B (-1,+1), add = sw*x_i.
//           Flux : AC(L) x_i = rang dans T_s de C_{i-L} ; AP(L) x_i = rang dans T_s de la lettre claire connue p_{i-L} ; RK(w) x_i = rang dans T_s de la lettre i de la fenetre w ; GR(g) x_i = chiffre g_i.
//           Variante = (arrangement, t de 1 a 6 (triple de tableaux non tous egaux, 0 et 7 en regression), kp (place de la cle), fA, fB, ek) : 324 par arrangement.
// Usage   : w27d.exe run lot=B1|B3|B4|B5|G1|G2|G3|G4 texts=<fichier id<TAB>texte> ids=all|K4,M01,.. out=<prefixe> [vmin=4] [hmin=4] [nt=3] [hitall=0] [cap=100000]
//                      [reg=kp:<0|1|2>] (regression : tableaux t=0 et 7, 8 variantes representatives par tableau, pour kp donne) [lagmode=all|lt] [lmin=1] [lmax=96]
//           w27d.exe tab out=<fichier>     (tableau SANS texte)
// Entrees : fenetres.txt (17 430 fenetres de 97 lettres), textes, ../W2-P4/quadgrams.txt. Sorties : <out>_cnt.tsv (texte, verifs, coherents), <out>_systemes.tsv, <out>_hits.tsv (lecture directe), <out>_fait.txt, avancement_<out>.txt.
// Compiler: csc.exe /nologo /optimize+ /platform:x64 /out:w27d.exe w27d.cs      Priorite BelowNormal, 3 fils au plus.
using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Threading; using System.Threading.Tasks; using System.Text; using System.Globalization; using System.Diagnostics;

static class W2 {
  const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  const int N = 97, NK = 24, PMAX = 20;
  static int[][] RKr = new int[2][], LTr = new int[2][];
  static byte[] ST, STB;           // [((tab*2+ei)*26+add)*26+letter]
  static int[] POS = new int[NK], PL = new int[NK]; static bool[] KN = new bool[N]; static int[] PLN = new int[N];
  static float[] quad; static int NT = 3;
  static string[] ids = new string[0]; static int[][] CT = new int[0][]; static int[][] CK = new int[0][];
  static Dictionary<string, string> A = new Dictionary<string, string>();
  static int M(int x) { x %= 26; return x < 0 ? x + 26 : x; }
  static string Arg(string k, string d) { string v; return A.TryGetValue(k, out v) ? v : d; }
  static int ArgI(string k, int d) { string v; return A.TryGetValue(k, out v) ? int.Parse(v) : d; }
  static byte[][] XRK = new byte[2][];  // [tab][w*NK+j]
  static int nWin; static byte[][] WINL;   // fenetres lettres (97) pour la lecture
  static byte[] GRD; static int nGR; static byte[][] GRL; // flux Gromark : GRD[g*NK+j] ; GRL[g][97]

  // ---------------- variantes ----------------
  class Var { public int[] tab = new int[3], ei = new int[3], kind = new int[3], sg = new int[3]; public int kp, t, fA, fB, ek, stA, stB; public string name; }
  static Var MakeVar(int t, int kp, int fA, int fB, int ek) {
    var V = new Var { kp = kp, t = t, fA = fA, fB = fB, ek = ek }; int[] kinds = kp == 0 ? new int[] { 0, 1, 2 } : kp == 1 ? new int[] { 1, 0, 2 } : new int[] { 1, 2, 0 };
    for (int s = 0; s < 3; s++) { V.tab[s] = (t >> (2 - s)) & 1; V.kind[s] = kinds[s]; int f = kinds[s] == 1 ? fA : fB;
      if (kinds[s] == 0) { V.ei[s] = ek < 0 ? 1 : 0; V.sg[s] = 1; } else { V.ei[s] = f == 2 ? 1 : 0; V.sg[s] = f == 1 ? -1 : 1; }
      if (kinds[s] == 1) V.stA = s; if (kinds[s] == 2) V.stB = s; }
    string tt = ""; for (int s = 0; s < 3; s++) tt += V.tab[s] == 0 ? "S" : "K"; V.name = tt + " cle@" + (kp + 1) + " A=" + "VWB"[fA] + " B=" + "VWB"[fB] + " ek" + (ek < 0 ? "-" : "+"); return V; }
  static List<Var> VarList(int[] ts) { var L = new List<Var>(); foreach (int t in ts) for (int kp = 0; kp < 3; kp++) for (int fA = 0; fA < 3; fA++) for (int fB = 0; fB < 3; fB++) for (int ek = 1; ek >= -1; ek -= 2) L.Add(MakeVar(t, kp, fA, fB, ek)); return L; }
  // signes effectifs (E, sigmaA, sigmaB) d'une variante (pour la regression a tableaux egaux)
  static int[] EffSigns(Var V) { int E = 1; for (int s = 0; s < 3; s++) E *= V.ei[s] == 0 ? 1 : -1; int[] sig = new int[3];
    for (int s = 0; s < 3; s++) { if (V.kind[s] == 0) continue; int prod = V.sg[s]; for (int q = s + 1; q < 3; q++) prod *= V.ei[q] == 0 ? 1 : -1; sig[V.kind[s]] = prod; } return new int[] { E, sig[1], sig[2] }; }
  static List<Var> RegVars(int kp) { var L = new List<Var>(); foreach (int t in new[] { 0, 7 }) { var seen = new HashSet<string>(); foreach (Var V in VarList(new[] { t })) { if (V.kp != kp) continue; int[] es = EffSigns(V); string k = es[0] + "," + es[1] + "," + es[2]; if (seen.Add(k)) L.Add(V); } } return L; }

  // cle implicite d'une lettre connue (clair P, chiffre C) ; xa = valeur du flux de l'etage A, xb = du flux de l'etage B
  static int KeyX(Var V, int P, int C, int xa, int xb) {
    int L = P, s = 0;
    for (; V.kind[s] != 0; s++) { int x = V.kind[s] == 1 ? xa : xb; int add = V.sg[s] > 0 ? x : (26 - x) % 26; L = ST[((V.tab[s] * 2 + V.ei[s]) * 26 + add) * 26 + L]; }
    int u = L, kp = s, w = C;
    for (int q = 2; q > kp; q--) { int x = V.kind[q] == 1 ? xa : xb; int add = V.sg[q] > 0 ? x : (26 - x) % 26; w = STB[((V.tab[q] * 2 + V.ei[q]) * 26 + add) * 26 + w]; }
    int tb = V.tab[kp]; int k = RKr[tb][w] - (V.ei[kp] == 0 ? 1 : -1) * RKr[tb][u]; k %= 26; return k < 0 ? k + 26 : k; }
  static int DecX(Var V, int C, int xa, int xb, int k) {
    int L = C; for (int q = 2; q >= 0; q--) { int tb = V.tab[q]; if (V.kind[q] == 0) { int e = V.ei[q] == 0 ? 1 : -1; L = LTr[tb][M(e * (RKr[tb][L] - k))]; } else { int x = V.kind[q] == 1 ? xa : xb; int add = V.sg[q] > 0 ? x : (26 - x) % 26; L = STB[((tb * 2 + V.ei[q]) * 26 + add) * 26 + L]; } } return L; }

  static void Init() {
    string Dir = AppDomain.CurrentDomain.BaseDirectory; string B = Path.GetFullPath(Path.Combine(Dir, "..", ".."));
    string[] al = { STD, KRY }; for (int a = 0; a < 2; a++) { RKr[a] = new int[26]; LTr[a] = new int[26]; for (int r = 0; r < 26; r++) { int l = al[a][r] - 'A'; LTr[a][r] = l; RKr[a][l] = r; } }
    ST = new byte[2 * 2 * 26 * 26]; STB = new byte[2 * 2 * 26 * 26];
    for (int tab = 0; tab < 2; tab++) for (int ei = 0; ei < 2; ei++) for (int add = 0; add < 26; add++) for (int l = 0; l < 26; l++) { int e = ei == 0 ? 1 : -1;
      ST[((tab * 2 + ei) * 26 + add) * 26 + l] = (byte)LTr[tab][M(e * RKr[tab][l] + add)]; STB[((tab * 2 + ei) * 26 + add) * 26 + l] = (byte)LTr[tab][M(e * (RKr[tab][l] - add))]; }
    string cr = "EASTNORTHEAST" + "BERLINCLOCK"; for (int i = 0; i < N; i++) PLN[i] = -1;
    for (int j = 0; j < NK; j++) { POS[j] = j < 13 ? 21 + j : 63 + (j - 13); PL[j] = cr[j] - 'A'; KN[POS[j]] = true; PLN[POS[j]] = PL[j]; }
    quad = new float[26 * 26 * 26 * 26]; double total = 0; var L = new List<KeyValuePair<int, double>>();
    foreach (string line in File.ReadLines(Path.Combine(B, "work", "W2-P4", "quadgrams.txt"))) { string[] f = line.Split(' ', '\t'); if (f.Length < 2 || f[0].Length != 4) continue; int id = 0; bool ok = true;
      for (int i = 0; i < 4; i++) { int ch = f[0][i] - 'A'; if (ch < 0 || ch > 25) { ok = false; break; } id = id * 26 + ch; }
      double cnt; if (!ok || !double.TryParse(f[1], NumberStyles.Float, CultureInfo.InvariantCulture, out cnt)) continue; L.Add(new KeyValuePair<int, double>(id, cnt)); total += cnt; }
    float floor = (float)Math.Log10(0.01 / total); for (int i = 0; i < quad.Length; i++) quad[i] = floor; foreach (var kv in L) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
    try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
  }
  static void LoadTexts(string file, string sel) {
    var lines = File.ReadAllLines(file).Where(x => x.Trim() != "").ToList(); var wanted = sel == null || sel == "all" ? null : new HashSet<string>(sel.Split(','));
    var li = new List<string>(); var lc = new List<string>();
    foreach (string l in lines) { string[] f = l.Split('\t'); string id = f.Length > 1 ? f[0] : "T" + li.Count; string c = f[f.Length - 1].Trim(); if (c.Length != N) throw new Exception("longueur " + id); if (wanted != null && !wanted.Contains(id)) continue; li.Add(id); lc.Add(c); }
    ids = li.ToArray(); CT = new int[ids.Length][]; CK = new int[ids.Length][];
    for (int t = 0; t < ids.Length; t++) { CT[t] = new int[N]; for (int i = 0; i < N; i++) CT[t][i] = lc[t][i] - 'A'; CK[t] = new int[NK]; for (int j = 0; j < NK; j++) CK[t][j] = CT[t][POS[j]]; }
  }
  static void LoadWindows() {
    var wl = File.ReadAllLines("fenetres.txt").Where(x => x.Length == N).ToList(); nWin = wl.Count; WINL = new byte[nWin][];
    for (int a = 0; a < 2; a++) XRK[a] = new byte[nWin * NK];
    for (int w = 0; w < nWin; w++) { WINL[w] = new byte[N]; for (int i = 0; i < N; i++) WINL[w][i] = (byte)(wl[w][i] - 'A'); for (int j = 0; j < NK; j++) for (int a = 0; a < 2; a++) XRK[a][w * NK + j] = (byte)RKr[a][WINL[w][POS[j]]]; }
  }
  static void LoadGromark() {
    var seen = new HashSet<string>(); var rows = new List<byte[]>();
    for (int rule = 1; rule <= 2; rule++) for (int Lp = 2; Lp <= 5; Lp++) { int lim = 1; for (int i = 0; i < Lp; i++) lim *= 10;
      for (int z = 0; z < lim; z++) { int[] g = new int[N]; int q = z; for (int i = Lp - 1; i >= 0; i--) { g[i] = q % 10; q /= 10; }
        for (int m = Lp; m < N; m++) g[m] = rule == 1 ? (g[m - Lp] + g[m - Lp + 1]) % 10 : (g[m - 1] + g[m - Lp]) % 10;
        var sb = new char[N]; for (int i = 0; i < N; i++) sb[i] = (char)('0' + g[i]); string key = new string(sb); if (!seen.Add(key)) continue; byte[] r = new byte[N]; for (int i = 0; i < N; i++) r[i] = (byte)g[i]; rows.Add(r); } }
    nGR = rows.Count; GRL = rows.ToArray(); GRD = new byte[nGR * NK]; for (int g = 0; g < nGR; g++) for (int j = 0; j < NK; j++) GRD[g * NK + j] = GRL[g][POS[j]];
  }

  // ---------------- flux petits (AC, AP) : valeurs par (tableau, lag, lettre connue j) ; -1 = equation non utilisable ----------------
  static int[][][] AP_V;            // [tab][L][j]
  static int[][][] BuildAC(int t) { var r = new int[2][][]; for (int a = 0; a < 2; a++) { r[a] = new int[97][]; for (int L = 1; L <= 96; L++) { r[a][L] = new int[NK]; for (int j = 0; j < NK; j++) r[a][L][j] = POS[j] >= L ? RKr[a][CT[t][POS[j] - L]] : -1; } } return r; }
  static void BuildAP() { AP_V = new int[2][][]; for (int a = 0; a < 2; a++) { AP_V[a] = new int[97][]; for (int L = 1; L <= 96; L++) { AP_V[a][L] = new int[NK]; for (int j = 0; j < NK; j++) { int q = POS[j] - L; AP_V[a][L][j] = (q >= 0 && KN[q]) ? RKr[a][PLN[q]] : -1; } } } }

  // plan d'une cellule : equations (paires consecutives de meme classe) pour une liste d'indices j utilisables
  class Plan { public int[] a, b; public int v; }
  static Plan MakePlan(bool[] usable, int p) { var last = new int[p]; for (int i = 0; i < p; i++) last[i] = -1; var la = new List<int>(); var lb = new List<int>();
    for (int j = 0; j < NK; j++) { if (!usable[j]) continue; int r = POS[j] % p; if (last[r] >= 0) { la.Add(last[r]); lb.Add(j); } last[r] = j; } return new Plan { a = la.ToArray(), b = lb.ToArray(), v = la.Count }; }

  // ---------------- lots ----------------
  // type de flux : 0 AC, 1 AP, 2 RK, 3 GR
  static readonly string[] TN = { "AC", "AP", "RK", "GR" };
  static int[][] Arrangements(string lot) {
    switch (lot) { case "B1": return new[] { new[] { 0, 0 } }; case "B3": return new[] { new[] { 0, 1 }, new[] { 1, 0 } }; case "B4": return new[] { new[] { 1, 1 } }; case "B5": return new[] { new[] { 1, 2 }, new[] { 2, 1 } };
      case "G1": return new[] { new[] { 0, 3 }, new[] { 3, 0 } }; case "G2": return new[] { new[] { 1, 3 }, new[] { 3, 1 } }; case "G3": return new[] { new[] { 3, 2 }, new[] { 2, 3 } }; case "G4": return new[] { new[] { 3, 3 } };
      default: throw new Exception("lot " + lot); } }
  static bool IsBig(int ty) { return ty >= 2; }

  // comptes
  class Hit { public int t, v, arr, pa, pb, p, vv; }
  class Loc { public long[][] cnt; public long[] sys; public List<Hit> hits = new List<Hit>(); public Loc(int T) { cnt = new long[T][]; for (int t = 0; t < T; t++) cnt[t] = new long[40]; sys = new long[T]; } }
  static List<Loc> LOCS; static object GLK = new object();
  static int HMIN = 4, VMIN = 4; static bool HITALL = false; static int HITMODE = 0; static int CAP = 100000;

  static void AddHit(Loc L, int t, int vi, int arr, int pa, int pb, int p, int v) { L.cnt[t][v]++; if ((HITALL || ids[t] == "K4") && v >= HMIN && L.hits.Count < CAP) L.hits.Add(new Hit { t = t, v = vi, arr = arr, pa = pa, pb = pb, p = p, vv = v }); }

  static string Elapsed(string pre, string msg) { File.AppendAllText(Path.Combine(Path.GetDirectoryName(Path.GetFullPath(pre)), "avancement_" + Path.GetFileName(pre) + ".txt"), DateTime.Now.ToString("HH:mm:ss") + " " + msg + "\r\n"); return msg; }

  static void RunLot(string lot, string pre) {
    int[][] arrs = Arrangements(lot); if (A.ContainsKey("arr")) arrs = new[] { arrs[ArgI("arr", 0)] }; var sw0 = Stopwatch.StartNew(); int T = ids.Length; string reg = Arg("reg", ""); bool lagLt = Arg("lagmode", "all") == "lt"; int lmin = ArgI("lmin", 1), lmax = ArgI("lmax", 96);
    List<Var> vars; if (reg.StartsWith("kp:")) vars = RegVars(int.Parse(reg.Substring(3))); else vars = VarList(new[] { 1, 2, 3, 4, 5, 6 });
    bool needWin = lot == "B5" || lot == "G3"; bool needGR = lot.StartsWith("G"); if (needWin) LoadWindows(); if (needGR) LoadGromark(); BuildAP();
    LOCS = new List<Loc>(); var acv = new int[T][][][]; for (int t = 0; t < T; t++) acv[t] = BuildAC(t);
    Console.WriteLine("lot " + lot + " textes " + T + " variantes " + vars.Count + " arrangements " + arrs.Length + " vmin " + VMIN); Elapsed(pre, "debut " + lot + " " + T + " textes " + vars.Count + " variantes");
    var big0 = IsBig(arrs[0][0]) || IsBig(arrs[0][1]);
    bool bothBig = IsBig(arrs[0][0]) && IsBig(arrs[0][1]);
    if (bothBig) throw new Exception("lots G3 et G4 : voir mode gg");
    if (!big0) {
      // petit x petit : taches = (arrangement, L1)
      var tasks = new List<int[]>(); for (int ai = 0; ai < arrs.Length; ai++) for (int L1 = lmin; L1 <= lmax; L1++) tasks.Add(new[] { ai, L1 });
      int done = 0;
      Parallel.ForEach(tasks, new ParallelOptions { MaxDegreeOfParallelism = NT }, () => { var l = new Loc(T); lock (GLK) LOCS.Add(l); return l; }, (task, st, L) => {
        int ai = task[0], L1 = task[1]; int ta = arrs[ai][0], tb = arrs[ai][1]; var used = new bool[NK];
        for (int L2 = lmin; L2 <= lmax; L2++) { if (lagLt && !(L1 < L2)) continue;
          for (int t = 0; t < T; t++) {
            int[][] xaT = new int[2][], xbT = new int[2][];
            for (int a = 0; a < 2; a++) { xaT[a] = ta == 0 ? acv[t][a][L1] : AP_V[a][L1]; xbT[a] = tb == 0 ? acv[t][a][L2] : AP_V[a][L2]; }
            for (int j = 0; j < NK; j++) used[j] = xaT[0][j] >= 0 && xbT[0][j] >= 0;
            for (int p = 1; p <= PMAX; p++) { Plan P = MakePlan(used, p); if (P.v < VMIN) continue;
              for (int vi = 0; vi < vars.Count; vi++) { Var V = vars[vi]; int[] xa = xaT[V.tab[V.stA]], xb = xbT[V.tab[V.stB]]; L.sys[t]++; bool ok = true;
                for (int e = 0; e < P.v; e++) { int ja = P.a[e], jb = P.b[e]; if (KeyX(V, PL[ja], CK[t][ja], xa[ja], xb[ja]) != KeyX(V, PL[jb], CK[t][jb], xa[jb], xb[jb])) { ok = false; break; } }
                if (ok) AddHit(L, t, vi, ai, L1, L2, p, P.v); } } } }
        int dd = Interlocked.Increment(ref done); if (dd % 20 == 0) Elapsed(pre, "taches " + dd + "/" + tasks.Count + " t=" + (sw0.ElapsedMilliseconds / 1000) + " s"); return L; }, L => { });
    } else {
      // gros x petit : taches = (L du petit flux, p) ; arrangements sur place
      int bigTy = IsBig(arrs[0][0]) ? arrs[0][0] : arrs[0][1], smallTy = IsBig(arrs[0][0]) ? arrs[0][1] : arrs[0][0]; int nBig = bigTy == 2 ? nWin : nGR, D = bigTy == 2 ? 26 : 10;
      var tasks = new List<int[]>(); for (int L1 = lmin; L1 <= lmax; L1++) for (int p = 1; p <= PMAX; p++) tasks.Add(new[] { L1, p });
      int done = 0;
      Parallel.ForEach(tasks, new ParallelOptions { MaxDegreeOfParallelism = NT }, () => { var l = new Loc(T); lock (GLK) LOCS.Add(l); return new object[] { l, new int[2][], new int[2][], new int[NK * 26], new int[26] }; }, (task, st, loc) => {
        Loc L = (Loc)loc[0]; int L1 = task[0], p = task[1]; var used = new bool[NK];
        // plan commun a tous les textes : AC depend du texte seulement par les valeurs, pas par l'usage ; AP idem
        for (int j = 0; j < NK; j++) used[j] = smallTy == 0 ? POS[j] >= L1 : AP_V[0][L1][j] >= 0;
        Plan P = MakePlan(used, p); if (P.v < VMIN) { Interlocked.Increment(ref done); return loc; }
        int j0 = P.a[0], j1 = P.b[0];
        // index des flux gros par (x en j0, x en j1), pour chaque tableau de l'etage porteur (RK : 2 tableaux ; GR : 1)
        int nTab = bigTy == 2 ? 2 : 1; var start = new int[nTab][]; var order = new int[nTab][];
        for (int a = 0; a < nTab; a++) { byte[] src = bigTy == 2 ? XRK[a] : GRD; var cntK = new int[D * D + 1]; for (int w = 0; w < nBig; w++) cntK[src[w * NK + j0] * D + src[w * NK + j1] + 1]++; for (int k = 0; k < D * D; k++) cntK[k + 1] += cntK[k];
          start[a] = (int[])cntK.Clone(); var pos = (int[])cntK.Clone(); var ord = new int[nBig]; for (int w = 0; w < nBig; w++) ord[pos[src[w * NK + j0] * D + src[w * NK + j1]]++] = w; order[a] = ord; }
        var keytab = (int[])loc[3]; var inv = (int[])loc[4];
        for (int t = 0; t < T; t++) {
          int[][] smallV = new int[2][]; for (int a = 0; a < 2; a++) smallV[a] = smallTy == 0 ? acv[t][a][L1] : AP_V[a][L1];
          for (int ai = 0; ai < arrs.Length; ai++) { bool bigIsA = IsBig(arrs[ai][0]);
            for (int vi = 0; vi < vars.Count; vi++) { Var V = vars[vi]; L.sys[t] += nBig;
              int stBig = bigIsA ? V.stA : V.stB, stSmall = bigIsA ? V.stB : V.stA; int[] sv = smallV[V.tab[stSmall]]; int btab = bigTy == 2 ? V.tab[stBig] : 0;
              // table des cles pour chaque lettre connue utilisable et chaque valeur x du gros flux
              for (int j = 0; j < NK; j++) { if (!used[j]) continue; int pj = PL[j], cj = CK[t][j], s = sv[j];
                if (bigIsA) for (int x = 0; x < D; x++) keytab[j * 26 + x] = KeyX(V, pj, cj, x, s); else for (int x = 0; x < D; x++) keytab[j * 26 + x] = KeyX(V, pj, cj, s, x); }
              for (int k = 0; k < 26; k++) inv[k] = -1; for (int x1 = 0; x1 < D; x1++) inv[keytab[j1 * 26 + x1]] = x1;
              byte[] src = bigTy == 2 ? XRK[btab] : GRD; int[] stt = start[btab], ord = order[btab];
              for (int x0 = 0; x0 < D; x0++) { int x1 = inv[keytab[j0 * 26 + x0]]; if (x1 < 0) continue; int b = x0 * D + x1;
                for (int q = stt[b]; q < stt[b + 1]; q++) { int w = ord[q]; bool ok = true; int wb = w * NK;
                  for (int e = 1; e < P.v; e++) { int ja = P.a[e], jb = P.b[e]; if (keytab[ja * 26 + src[wb + ja]] != keytab[jb * 26 + src[wb + jb]]) { ok = false; break; } }
                  if (ok) { if (bigIsA) AddHit(L, t, vi, ai, w, L1, p, P.v); else AddHit(L, t, vi, ai, L1, w, p, P.v); } } } } } }
        int dd = Interlocked.Increment(ref done); if (dd % 50 == 0) Elapsed(pre, "taches " + dd + "/" + tasks.Count + " t=" + (sw0.ElapsedMilliseconds / 1000) + " s"); return loc; }, loc => { });
    }
    Finish(lot, pre, vars, arrs, acv, sw0);
  }

  // ---------------- lecture directe et sorties ----------------
  static int SVal(int ty, int param, int tab, int i, int[] plain, int t) {
    switch (ty) { case 0: return i >= param ? RKr[tab][CT[t][i - param]] : -1; case 1: return (i >= param && plain[i - param] >= 0) ? RKr[tab][plain[i - param]] : -1;
      case 2: return RKr[tab][WINL[param][i]]; default: return GRL[param][i]; } }
  static string Reading(Hit h, Var V, int[][] arrs, out int nfix, out int nq, out double sc) {
    int t = h.t, ta = arrs[h.arr][0], tb = arrs[h.arr][1]; int[] plain = new int[N]; for (int i = 0; i < N; i++) plain[i] = PLN[i];
    int[] kc = new int[h.p]; for (int r = 0; r < h.p; r++) kc[r] = -1;
    for (int j = 0; j < NK; j++) { int i = POS[j]; int xa = SVal(ta, h.pa, V.tab[V.stA], i, plain, t), xb = SVal(tb, h.pb, V.tab[V.stB], i, plain, t); if (xa < 0 || xb < 0) continue; int k = KeyX(V, PL[j], CK[t][j], xa, xb); if (kc[i % h.p] < 0) kc[i % h.p] = k; }
    int[] dec = new int[N]; for (int i = 0; i < N; i++) dec[i] = PLN[i];
    for (int i = 0; i < N; i++) { if (PLN[i] >= 0) continue; int k = kc[i % h.p]; if (k < 0) continue; int xa = SVal(ta, h.pa, V.tab[V.stA], i, dec, t), xb = SVal(tb, h.pb, V.tab[V.stB], i, dec, t); if (xa < 0 || xb < 0) continue; dec[i] = DecX(V, CT[t][i], xa, xb, k); }
    nfix = 0; var sb = new StringBuilder(); for (int i = 0; i < N; i++) { if (dec[i] >= 0) { nfix++; sb.Append((char)('A' + dec[i])); } else sb.Append('.'); }
    double sum = 0; nq = 0; for (int i = 0; i + 3 < N; i++) { int a = dec[i], b = dec[i + 1], c = dec[i + 2], d = dec[i + 3]; if ((a | b | c | d) < 0) continue; if (KN[i] && KN[i + 1] && KN[i + 2] && KN[i + 3]) continue; sum += quad[((a * 26 + b) * 26 + c) * 26 + d]; nq++; }
    sc = nq >= 30 ? sum / nq : -99.0; return sb.ToString(); }
  static string PName(int ty, int p) { return ty == 2 ? "fen#" + p : ty == 3 ? "gr#" + p : TN[ty] + p; }
  static void Finish(string lot, string pre, List<Var> vars, int[][] arrs, int[][][][] acv, Stopwatch sw0) {
    int T = ids.Length; var cnt = new long[T][]; var sys = new long[T]; var hits = new List<Hit>(); for (int t = 0; t < T; t++) cnt[t] = new long[40];
    foreach (Loc L in LOCS) { for (int t = 0; t < T; t++) { for (int k = 0; k < 40; k++) cnt[t][k] += L.cnt[t][k]; sys[t] += L.sys[t]; } hits.AddRange(L.hits); }
    using (var sc = new StreamWriter(pre + "_cnt.tsv")) { sc.WriteLine("texte\tverifs\tcoherents"); for (int t = 0; t < T; t++) for (int k = 1; k < 40; k++) if (cnt[t][k] > 0) sc.WriteLine(ids[t] + "\t" + k + "\t" + cnt[t][k]); }
    using (var sy = new StreamWriter(pre + "_systemes.tsv")) { sy.WriteLine("texte\tsystemes_evalues(v>=" + VMIN + ")"); for (int t = 0; t < T; t++) sy.WriteLine(ids[t] + "\t" + sys[t]); }
    // lectures : K4 (ou tous si hitall) ; meilleur score par texte
    var best = new double[T]; var bestL = new string[T]; for (int t = 0; t < T; t++) { best[t] = -99; bestL[t] = ""; }
    using (var sh = new StreamWriter(pre + "_hits.tsv")) { sh.WriteLine("texte\tvariante\tarrangement\tflux_A\tflux_B\tp\tverifs\tfixees\tnq\tnote_hors_connus\tclair");
      int n = 0; foreach (Hit h in hits.OrderBy(x => x.t).ThenByDescending(x => x.vv)) { Var V = vars[h.v]; int nf, nq; double sc; string pl = Reading(h, V, arrs, out nf, out nq, out sc);
        if (sc > best[h.t]) { best[h.t] = sc; bestL[h.t] = V.name + " " + TN[arrs[h.arr][0]] + h.pa + "/" + TN[arrs[h.arr][1]] + h.pb + " p" + h.p + " v" + h.vv; }
        if (n++ < CAP && (HITMODE >= 2 || ids[h.t] == "K4")) sh.WriteLine(ids[h.t] + "\t" + V.name + "\t" + TN[arrs[h.arr][0]] + "," + TN[arrs[h.arr][1]] + "\t" + PName(arrs[h.arr][0], h.pa) + "\t" + PName(arrs[h.arr][1], h.pb) + "\t" + h.p + "\t" + h.vv + "\t" + nf + "\t" + nq + "\t" + (sc <= -98 ? "" : sc.ToString("F3", CultureInfo.InvariantCulture)) + "\t" + pl); } }
    using (var sb = new StreamWriter(pre + "_meilleurs.tsv")) { sb.WriteLine("texte\tmeilleure_lecture(>=30 fenetres)\tsysteme"); for (int t = 0; t < T; t++) sb.WriteLine(ids[t] + "\t" + (best[t] <= -98 ? "" : best[t].ToString("F3", CultureInfo.InvariantCulture)) + "\t" + bestL[t]); }
    string msg = "lot " + lot + " textes " + T + " variantes " + vars.Count + " vmin " + VMIN + " t=" + (sw0.ElapsedMilliseconds / 1000) + " s"; File.WriteAllText(pre + "_fait.txt", msg + "\r\n"); Console.WriteLine(msg);
  }

  // ---------------- tableau sans texte ----------------
  static void Tab() {
    string pre = Arg("out", "tableau_sans_texte_p2.txt"); var sw = new StreamWriter(pre); Action<string> P = s => { sw.WriteLine(s); Console.WriteLine(s); }; BuildAP();
    P("W27-B TABLEAU SANS TEXTE, partie 2 (D7, une cle libre p 1-20 + deux flux, jeu de base : 24 lettres connues). Aucun texte, K4 ni melange, n'est lu. v = equations utilisables - classes touchees.");
    long NV = 324; int nWinC = 17430, nGRc = 221082;
    foreach (string lot in new[] { "B1", "B3", "B4", "B5", "G1", "G2", "G3", "G4" }) {
      int[][] arrs = Arrangements(lot); long s4 = 0, s6 = 0, cells4 = 0, cells6 = 0; double e4 = 0, e6 = 0; long sAll = 0; var perV = new long[30];
      bool bB = IsBig(arrs[0][0]) || IsBig(arrs[0][1]); bool bothBig = IsBig(arrs[0][0]) && IsBig(arrs[0][1]);
      foreach (int[] arr in arrs) { int ta = arr[0], tb = arr[1];
        if (bothBig) { for (int p = 1; p <= PMAX; p++) { var usedAll = Enumerable.Repeat(true, NK).ToArray(); var pl = MakePlan(usedAll, p); double nb = ta == 3 && tb == 3 ? (double)nGRc * nGRc : (double)nGRc * nWinC; double sy = nb * NV; sAll += (long)sy; if (pl.v >= 1) { if (pl.v >= 4) { s4 += (long)sy; e4 += sy * Math.Pow(26, -pl.v); cells4++; } if (pl.v >= 6) { s6 += (long)sy; e6 += sy * Math.Pow(26, -pl.v); cells6++; } perV[Math.Min(pl.v, 29)] += (long)sy; } } continue; }
        int sTy = ta <= 1 ? ta : (tb <= 1 ? tb : -1);
        for (int L1 = 1; L1 <= 96; L1++) for (int L2 = 1; L2 <= (bB ? 1 : 96); L2++) {
          bool[] used = new bool[NK];
          for (int j = 0; j < NK; j++) { if (bB) used[j] = sTy == 0 ? POS[j] >= L1 : AP_V[0][L1][j] >= 0; else { bool ua = ta == 0 ? POS[j] >= L1 : AP_V[0][L1][j] >= 0, ub = tb == 0 ? POS[j] >= L2 : AP_V[0][L2][j] >= 0; used[j] = ua && ub; } }
          for (int p = 1; p <= PMAX; p++) { var pl = MakePlan(used, p); if (pl.v < 1) continue; double nb = bB ? ((ta == 2 || tb == 2) ? nWinC : nGRc) : 1; double sy = nb * NV; sAll += (long)sy; perV[Math.Min(pl.v, 29)] += (long)sy;
            if (pl.v >= 4) { s4 += (long)sy; e4 += sy * Math.Pow(26, -pl.v); cells4++; } if (pl.v >= 6) { s6 += (long)sy; e6 += sy * Math.Pow(26, -pl.v); cells6++; } } } }
      P(lot + " {" + TN[arrs[0][0]] + "," + TN[arrs[0][1]] + "} arrangements " + arrs.Length + " : systemes (v>=1) " + sAll.ToString("N0", CultureInfo.InvariantCulture) + " ; v>=4 : " + s4.ToString("N0", CultureInfo.InvariantCulture) + " (cellules " + cells4 + ", attendu hasard par texte " + e4.ToString("G3", CultureInfo.InvariantCulture) + ") ; v>=6 : " + s6.ToString("N0", CultureInfo.InvariantCulture) + " (cellules " + cells6 + ", attendu hasard par texte " + e6.ToString("G3", CultureInfo.InvariantCulture) + ")");
    }
    sw.Close();
  }

  static void Main(string[] args) {
    foreach (string a in args.Skip(1)) { int e = a.IndexOf('='); if (e > 0) A[a.Substring(0, e)] = a.Substring(e + 1); }
    NT = ArgI("nt", 3); VMIN = ArgI("vmin", 4); HMIN = ArgI("hmin", 4); HITMODE = ArgI("hitall", 0); HITALL = HITMODE != 0; CAP = ArgI("cap", 100000); Init();
    string mode = args[0];
    if (mode == "run") { LoadTexts(Arg("texts", "../W13-K/textes_nul.txt"), Arg("ids", "all")); RunLot(Arg("lot", "B1"), Arg("out", "run")); }
    else if (mode == "tab") Tab(); else throw new Exception("mode");
  }
}
