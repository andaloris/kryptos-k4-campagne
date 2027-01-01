// COPIE MODIFIEE par work/W27-B/patch27c.js (19/12) : indices de position lus a l'indice VRAI (argument delta=-1|0|1) ; voir plan.md de W27-B. Original : work/W21-C/w21c.cs.
// W21-C w21c.cs : solveur de la piste D7 : TROIS ETAGES ALIGNES sur des TABLEAUX DIFFERENTS (std / KRYPTOS), coherence EXACTE par propagation.
// Modele  : un etage = lettre de sortie = A[ e*A(entree) + kappa ] dans SON tableau A (A1, A2, A3 pris dans {std,kry}, pas tous egaux sauf regressions) ;
//           la lettre est gardee entre deux etages (son rang est relu dans le tableau suivant). Positions 0-indexees, lettre i du clair en face de la lettre i du chiffre.
//           Connues : EASTNORTHEAST 21-33, BERLINCLOCK 63-73 (jeu de base). Voir plan.md pour les definitions exactes (variantes, effB, v).
// Modes   : tab   : tableau SANS texte (structures, systemes, attendu hasard)                         w21c.exe tab out=tableau_sans_texte.txt
//           t1    : deux etages a cle libre (periodes pa,pb) + un etage a fenetre (E53)               w21c.exe t1 set=diff|eq|nul texts=.. out=.. ids=..
//           prog  : deux cles libres + etage a cle progressive d*floor(i/q), q = pa ou pb (E57 A3)    w21c.exe prog texts=.. out=..
//           ac    : deux cles libres + etage AUTOCLE PAR LE CHIFFRE en dernier etage, L 1-96 (E57 A1)  w21c.exe ac texts=.. out=..
//           gr    : deux cles libres + etage a flux Gromark (221 082 flux, E57 A4)                     w21c.exe gr texts=.. out=.. ids=.. wlo=.. whi=..
//           t3a   : une cle libre au milieu + deux etages a fenetre, rencontre au milieu (E58 B6)       w21c.exe t3a texts=.. out=..
//           t3ac  : une cle libre au milieu + fenetre puis autocle par le chiffre                       w21c.exe t3ac texts=.. out=..
//           t3k   : une cle libre en position 1 ou 3 + deux fenetres de K1 a K3 (fenetres_k123.txt)     w21c.exe t3k texts=.. out=..
//           brut  : regression : force brute pour pa+pb <= 4 contre la propagation                       w21c.exe brut out=..
// Entrees : fenetres.txt (17 430), fenetres_k123.txt (2 070), textes (id<TAB>chiffre, 97 lettres), ../W2-P4/quadgrams.txt.
// Sorties : <out>_cnt.tsv (texte, variante, effB, nb coherents), <out>_cyc.tsv (idem par nombre de cycles), <out>_pairs.tsv (texte, pa, pb, nb),
//           <out>_hits.tsv (systemes coherents a effB >= recmin, lecture directe), <out>_fait.txt, avancement_<out>.txt.
// Compiler: csc.exe /nologo /optimize+ /platform:x64 /out:w21c.exe w21c.cs      Priorite BelowNormal, 3 fils au plus (nt=3).
using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Threading; using System.Threading.Tasks; using System.Text; using System.Globalization; using System.Diagnostics;

static partial class W {
  const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  const int N = 97, NK = 24, NV = 288;
  static int[] POS = new int[NK], PL = new int[NK], IDX = new int[NK]; static bool[] ISK = new bool[N]; static int DELTA = 0;
  static int EP(int i) { if (DELTA == 0) return i < N ? i : -1; if (i <= 33) return i; if (i >= 63 + DELTA && i - DELTA < N) return i - DELTA; return -1; }
  static int[][] RK = new int[2][], LT = new int[2][];
  static float[] quad; static int NT = 3;
  static string[] ids = new string[0]; static int[][] CT = new int[0][]; static int[][] CK = new int[0][];
  static Dictionary<string, string> A = new Dictionary<string, string>();
  static int M(int x) { x %= 26; return x < 0 ? x + 26 : x; }
  static string Arg(string k, string d) { string v; return A.TryGetValue(k, out v) ? v : d; }
  static int ArgI(string k, int d) { string v; return A.TryGetValue(k, out v) ? int.Parse(v) : d; }

  // ---------------- variantes ----------------
  // v = ((t*3 + pos)*3 + form)*4 + ee ; t = triple de tableaux (bits a1 a2 a3 ; 0 = std, 1 = KRYPTOS ; 0 et 7 = tous egaux, regressions seulement)
  // pos = place de l'etage a flux (0, 1, 2) ; form : 0 = (ew,sw) = (+1,+1) Vigenere, 1 = (+1,-1) Variante, 2 = (-1,+1) Beaufort ; ee : bit1 = ea negatif, bit0 = eb negatif
  // etages : kind 0 = cle libre "a" (periode pa), 1 = cle libre "b" (periode pb), 2 = flux. pos 0 : [flux, a, b] ; pos 1 : [a, flux, b] ; pos 2 : [a, b, flux]
  static int[][] STAB = new int[NV][], SE = new int[NV][], SKD = new int[NV][]; static int[] SSG = new int[NV], VPOS = new int[NV], VFORM = new int[NV], VT = new int[NV], VEE = new int[NV], VST = new int[NV];
  static void InitVariants() {
    for (int t = 0; t < 8; t++) for (int pos = 0; pos < 3; pos++) for (int f = 0; f < 3; f++) for (int ee = 0; ee < 4; ee++) {
      int v = ((t * 3 + pos) * 3 + f) * 4 + ee; int ea = (ee & 2) != 0 ? -1 : 1, eb = (ee & 1) != 0 ? -1 : 1, ew = f == 2 ? -1 : 1, sw = f == 1 ? -1 : 1;
      STAB[v] = new int[] { (t >> 2) & 1, (t >> 1) & 1, t & 1 }; SE[v] = new int[3]; SKD[v] = new int[3];
      int[] kinds = pos == 0 ? new int[] { 2, 0, 1 } : pos == 1 ? new int[] { 0, 2, 1 } : new int[] { 0, 1, 2 };
      for (int s = 0; s < 3; s++) { SKD[v][s] = kinds[s]; SE[v][s] = kinds[s] == 0 ? ea : kinds[s] == 1 ? eb : ew; }
      SSG[v] = sw; VPOS[v] = pos; VFORM[v] = f; VT[v] = t; VEE[v] = ee; VST[v] = STAB[v][pos]; }
  }
  static string VName(int v) { string tt = ""; for (int s = 0; s < 3; s++) tt += STAB[v][s] == 0 ? "S" : "K"; return tt + " flux@" + (VPOS[v] + 1) + " " + (VFORM[v] == 0 ? "V" : VFORM[v] == 1 ? "W" : "B") + " ea" + ((VEE[v] & 2) != 0 ? "-" : "+") + " eb" + ((VEE[v] & 1) != 0 ? "-" : "+"); }
  static int Stage(int tab, int e, int add, int L) { return LT[tab][M(e * RK[tab][L] + add)]; }
  static int StageB(int tab, int e, int add, int L) { return LT[tab][M(e * (RK[tab][L] - add))]; }
  // chiffrement direct complet (sert a la force brute et aux controles)
  static int Enc(int v, int P, int ka, int kb, int x) {
    int L = P; for (int s = 0; s < 3; s++) { int k = SKD[v][s]; int add = k == 0 ? ka : k == 1 ? kb : SSG[v] * x; L = Stage(STAB[v][s], SE[v][s], add, L); } return L; }
  static int Dec(int v, int C, int ka, int kb, int x) {
    int L = C; for (int s = 2; s >= 0; s--) { int k = SKD[v][s]; int add = k == 0 ? ka : k == 1 ? kb : SSG[v] * x; L = StageB(STAB[v][s], SE[v][s], add, L); } return L; }

  static void Init() {
    string Dir = AppDomain.CurrentDomain.BaseDirectory; string B = Path.GetFullPath(Path.Combine(Dir, "..", ".."));
    string[] al = { STD, KRY }; for (int a = 0; a < 2; a++) { RK[a] = new int[26]; LT[a] = new int[26]; for (int r = 0; r < 26; r++) { int l = al[a][r] - 'A'; LT[a][r] = l; RK[a][l] = r; } }
    string cr = "EASTNORTHEAST" + "BERLINCLOCK"; for (int j = 0; j < NK; j++) { POS[j] = j < 13 ? 21 + j : 63 + (j - 13); PL[j] = cr[j] - 'A'; IDX[j] = POS[j] + (POS[j] >= 63 ? DELTA : 0); ISK[IDX[j]] = true; }
    InitVariants();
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

  // ---------------- tables F (ka -> kb) et G (kb -> ka), par variante, arete j, valeur de flux x ----------------
  const int TS = NV * NK * 26 * 26;
  static int FI(int v, int j, int x) { return ((v * NK + j) * 26 + x) * 26; }
  static void BuildTables(int[] ck, int[] vlist, byte[] F, byte[] G) {
    foreach (int v in vlist) {
      int sb = SKD[v][1] == 1 ? 1 : 2; int tb = STAB[v][sb], eb = SE[v][sb];
      for (int j = 0; j < NK; j++) for (int x = 0; x < 26; x++) for (int ka = 0; ka < 26; ka++) {
        int L = PL[j]; for (int s = 0; s < sb; s++) { int k = SKD[v][s]; int add = k == 0 ? ka : SSG[v] * x; L = Stage(STAB[v][s], SE[v][s], add, L); }
        int u = L; int w = ck[j]; for (int s = 2; s > sb; s--) { w = StageB(STAB[v][s], SE[v][s], SSG[v] * x, w); }
        int kb = M(RK[tb][w] - eb * RK[tb][u]); int b0 = FI(v, j, x); F[b0 + ka] = (byte)kb; G[b0 + kb] = (byte)ka; } }
  }

  // ---------------- structures (graphe biparti des rangs de cle) ----------------
  class Comp { public int cyc, ns; public int[] ops; }
  class Struct { public int pa, pb, eff, cyc, ne; public Comp[] comps; public int[] nodeComp, nodeSlot, used; }
  static Struct BuildStruct(int pa, int pb, int[] used) {
    int nn = pa + pb, ne = used.Length; var S = new Struct { pa = pa, pb = pb, ne = ne, used = used };
    int[] eu = new int[ne], ev = new int[ne]; var adj = new List<int>[nn]; for (int i = 0; i < nn; i++) adj[i] = new List<int>();
    for (int e = 0; e < ne; e++) { eu[e] = IDX[used[e]] % pa; ev[e] = pa + IDX[used[e]] % pb; adj[eu[e]].Add(e); adj[ev[e]].Add(e); }
    int[] cid = new int[nn], slot = new int[nn], pe = new int[nn]; bool[] tree = new bool[ne]; for (int i = 0; i < nn; i++) cid[i] = -1;
    var comps = new List<Comp>(); var nodeList = new List<int[]>(); int nc = 0;
    for (int r = 0; r < nn; r++) { if (cid[r] >= 0 || adj[r].Count == 0) continue;
      var q = new List<int>(); q.Add(r); cid[r] = nc; slot[r] = 0; pe[r] = -1;
      for (int h = 0; h < q.Count; h++) { int u = q[h]; foreach (int e in adj[u]) { int o = eu[e] == u ? ev[e] : eu[e]; if (cid[o] < 0) { cid[o] = nc; slot[o] = q.Count; pe[o] = e; tree[e] = true; q.Add(o); } } }
      int edges = 0; foreach (int u in q) foreach (int e in adj[u]) if (eu[e] == u) edges++;
      var c = new Comp { cyc = edges - q.Count + 1, ns = q.Count }; var ops = new List<int>();
      for (int k = 0; k < q.Count; k++) { int v = q[k];
        if (k > 0) { int e = pe[v]; int o = eu[e] == v ? ev[e] : eu[e]; ops.Add(v >= pa ? 0 : 1); ops.Add(used[e]); ops.Add(slot[o]); ops.Add(slot[v]); }
        foreach (int e in adj[v]) { if (tree[e]) continue; int o = eu[e] == v ? ev[e] : eu[e]; if (slot[o] < slot[v] && cid[o] == cid[v]) { int a = eu[e], b = ev[e]; ops.Add(2); ops.Add(used[e]); ops.Add(slot[a]); ops.Add(slot[b]); } } }
      c.ops = ops.ToArray(); comps.Add(c); nodeList.Add(q.ToArray()); nc++; }
    // tri par nombre de cycles decroissant, garder cyc > 0
    var idx = Enumerable.Range(0, comps.Count).Where(i => comps[i].cyc > 0).OrderByDescending(i => comps[i].cyc).ToArray();
    S.comps = idx.Select(i => comps[i]).ToArray(); S.nodeComp = new int[nn]; S.nodeSlot = new int[nn]; for (int i = 0; i < nn; i++) { S.nodeComp[i] = -1; S.nodeSlot[i] = -1; }
    for (int k = 0; k < idx.Length; k++) foreach (int nd in nodeList[idx[k]]) { S.nodeComp[nd] = k; S.nodeSlot[nd] = slot[nd]; }
    S.eff = 0; S.cyc = 0; foreach (Comp c in S.comps) { S.eff += c.cyc - 1; S.cyc += c.cyc; }
    return S;
  }
  static bool RunComp(Comp c, byte[] F, byte[] G, int[] off, int g, byte[] val) {
    int[] ops = c.ops; val[0] = (byte)g; int n = ops.Length;
    for (int b = 0; b < n; b += 4) { int o = off[ops[b + 1]]; int kind = ops[b];
      if (kind == 0) val[ops[b + 3]] = F[o + val[ops[b + 2]]]; else if (kind == 1) val[ops[b + 3]] = G[o + val[ops[b + 2]]]; else if (F[o + val[ops[b + 2]]] != val[ops[b + 3]]) return false; }
    return true;
  }
  static bool Coherent(Struct S, byte[] F, byte[] G, int[] off, byte[] val) {
    Comp[] cs = S.comps;
    for (int ci = 0; ci < cs.Length; ci++) { Comp c = cs[ci]; int[] ops = c.ops; int n = ops.Length; bool ok = false;
      for (int g = 0; g < 26; g++) { val[0] = (byte)g; bool good = true;
        for (int b = 0; b < n; b += 4) { int o = off[ops[b + 1]]; int kind = ops[b];
          if (kind == 0) val[ops[b + 3]] = F[o + val[ops[b + 2]]]; else if (kind == 1) val[ops[b + 3]] = G[o + val[ops[b + 2]]]; else if (F[o + val[ops[b + 2]]] != val[ops[b + 3]]) { good = false; break; } }
        if (good) { ok = true; break; } }
      if (!ok) return false; }
    return true;
  }
  static int[] AllUsed() { return Enumerable.Range(0, NK).ToArray(); }
  static List<int[]> Couples250() { var L = new List<int[]>(); for (int a = 2; a <= 26; a++) for (int b = a; b <= 26; b++) { int g = a, h = b; while (h != 0) { int t = g % h; g = h; h = t; } if (a / g * b > 24) L.Add(new int[] { a, b }); } return L; }
  // liste de structures : ordered = les deux ordres ; minEff / minCyc : seuils
  static List<Struct> StructList(List<int[]> pairs, bool both, int minEff, int minCyc, int[] used) {
    var L = new List<Struct>(); foreach (int[] p in pairs) { var s = BuildStruct(p[0], p[1], used); if (s.eff >= minEff && s.cyc >= minCyc) L.Add(s); if (both && p[0] != p[1]) { var s2 = BuildStruct(p[1], p[0], used); if (s2.eff >= minEff && s2.cyc >= minCyc) L.Add(s2); } } return L; }

  // ---------------- flux ----------------
  class StreamSet { public string name; public int n; public byte[][] x97 = new byte[2][], x24 = new byte[2][]; public bool tabDep;
    public void Fin() { for (int a = 0; a < 2; a++) { if (x97[a] == null) continue; x24[a] = new byte[n * NK]; for (int w = 0; w < n; w++) for (int j = 0; j < NK; j++) x24[a][w * NK + j] = x97[a][w * N + IDX[j]]; } if (x97[1] == null) { x97[1] = x97[0]; x24[1] = x24[0]; } } }
  static List<string> ReadWindows(string f) { return File.ReadAllLines(f).Where(x => x.Length == N).ToList(); }
  static StreamSet WindowSet(List<string> wl) {
    var ss = new StreamSet { name = "fenetres", n = wl.Count, tabDep = true }; for (int a = 0; a < 2; a++) { ss.x97[a] = new byte[wl.Count * N]; for (int w = 0; w < wl.Count; w++) for (int i = 0; i < N; i++) ss.x97[a][w * N + i] = (byte)RK[a][wl[w][i] - 'A']; } ss.Fin(); return ss; }
  static StreamSet ZeroSet() { var ss = new StreamSet { name = "nul", n = 1, tabDep = false }; ss.x97[0] = new byte[N]; ss.Fin(); return ss; }
  static StreamSet GromarkSet() {
    var seen = new Dictionary<string, int>(); var rows = new List<byte[]>(); long total = 0;
    for (int rule = 1; rule <= 2; rule++) for (int Lp = 2; Lp <= 5; Lp++) { int lim = 1; for (int i = 0; i < Lp; i++) lim *= 10;
      for (int z = 0; z < lim; z++) { int[] g = new int[N]; int q = z; for (int i = Lp - 1; i >= 0; i--) { g[i] = q % 10; q /= 10; }
        for (int m = Lp; m < N; m++) g[m] = rule == 1 ? (g[m - Lp] + g[m - Lp + 1]) % 10 : (g[m - 1] + g[m - Lp]) % 10;
        total++; var sb = new char[N]; for (int i = 0; i < N; i++) sb[i] = (char)('0' + g[i]); string key = new string(sb); if (seen.ContainsKey(key)) continue; seen[key] = rows.Count; byte[] r = new byte[N]; for (int i = 0; i < N; i++) r[i] = (byte)g[i]; rows.Add(r); } }
    var ss = new StreamSet { name = "gromark", n = rows.Count, tabDep = false }; ss.x97[0] = new byte[rows.Count * N]; for (int w = 0; w < rows.Count; w++) Array.Copy(rows[w], 0, ss.x97[0], w * N, N); ss.Fin();
    Console.WriteLine("flux Gromark " + rows.Count + " (avant fusion " + total + ")"); return ss; }

  // ---------------- comptes globaux ----------------
  static long[][] GV, GC; static long[][] GP; static List<string> HITLINES = new List<string>(); static object GLK = new object();
  static void InitCounts() { int nt = ids.Length; GV = new long[nt][]; GC = new long[nt][]; GP = new long[nt][]; for (int t = 0; t < nt; t++) { GV[t] = new long[NV * 26]; GC[t] = new long[NV * 26]; GP[t] = new long[32 * 32]; } }
  class Hit { public int v, s, w; }
  static string F3(double x) { return x.ToString("F3", CultureInfo.InvariantCulture); }

  // balayage : pour chaque flux w de [wlo, whi), chaque variante de vlist, chaque structure
  static void RunStreams(int ti, byte[] F, byte[] G, StreamSet ss, List<Struct> st, int[] vlist, int recmin, int wlo, int whi) {
    Struct[] sa = st.ToArray(); int nS = sa.Length; if (nS == 0 || vlist.Length == 0) return; var hits = new List<Hit>(); int chunk = 64; int nch = (whi - wlo + chunk - 1) / chunk;
    Parallel.For(0, nch, new ParallelOptions { MaxDegreeOfParallelism = NT }, () => new object[] { new long[NV * 26], new long[NV * 26], new long[32 * 32], new List<Hit>(), new int[NK], new byte[64] },
      (ch, state, loc) => {
        long[] cv = (long[])loc[0], cc = (long[])loc[1], cp = (long[])loc[2]; var lh = (List<Hit>)loc[3]; int[] off = (int[])loc[4]; byte[] val = (byte[])loc[5];
        int w0 = wlo + ch * chunk, w1 = Math.Min(whi, w0 + chunk);
        for (int w = w0; w < w1; w++) foreach (int v in vlist) { byte[] x24 = ss.x24[ss.tabDep ? VST[v] : 0]; int bw = w * NK;
          for (int j = 0; j < NK; j++) off[j] = FI(v, j, x24[bw + j]);
          for (int s = 0; s < nS; s++) { Struct S = sa[s]; if (!Coherent(S, F, G, off, val)) continue;
            cv[v * 26 + Math.Min(S.eff, 25)]++; cc[v * 26 + Math.Min(S.cyc, 25)]++; cp[S.pa * 32 + S.pb]++; if (S.eff >= recmin && lh.Count < 20000) lh.Add(new Hit { v = v, s = s, w = w }); } }
        return loc; },
      loc => { lock (GLK) { long[] cv = (long[])loc[0], cc = (long[])loc[1], cp = (long[])loc[2]; for (int q = 0; q < cv.Length; q++) { GV[ti][q] += cv[q]; GC[ti][q] += cc[q]; } for (int q = 0; q < cp.Length; q++) GP[ti][q] += cp[q]; hits.AddRange((List<Hit>)loc[3]); } });
    int[] off2 = new int[NK]; byte[] val2 = new byte[64]; int nh = 0;
    foreach (Hit h in hits) { if (nh++ > 5000) break; Struct S = sa[h.s]; byte[] x24 = ss.x24[ss.tabDep ? VST[h.v] : 0]; for (int j = 0; j < NK; j++) off2[j] = FI(h.v, j, x24[h.w * NK + j]);
      string pl; int nf, nq; double sc; Readout(ti, h.v, S, ss, h.w, F, G, off2, out pl, out nf, out nq, out sc);
      HITLINES.Add(ids[ti] + "\t" + VName(h.v) + "\t" + S.pa + "\t" + S.pb + "\t" + S.eff + "\t" + ss.name + "#" + h.w + "\t" + nf + "\t" + nq + "\t" + F3(sc) + "\t" + pl); }
  }
  static double Score(int[] pl, out int nq) {
    double sum = 0; nq = 0; for (int i = 0; i + 3 < N; i++) { int a = pl[i], b = pl[i + 1], c = pl[i + 2], d = pl[i + 3]; if ((a | b | c | d) < 0) continue; if (ISK[i] && ISK[i + 1] && ISK[i + 2] && ISK[i + 3]) continue; sum += quad[((a * 26 + b) * 26 + c) * 26 + d]; nq++; }
    return nq >= 30 ? sum / nq : -99.0; }
  static void Readout(int ti, int v, Struct S, StreamSet ss, int w, byte[] F, byte[] G, int[] off, out string pls, out int nfix, out int nq, out double sc) {
    // toutes les valeurs de depart valides par composante ; une lettre est lue si elle est la meme pour toutes les solutions valides (cas lineaire : jauge ka+kb)
    var sols = new List<byte[]>[S.comps.Length]; byte[] val = new byte[64];
    for (int ci = 0; ci < S.comps.Length; ci++) { sols[ci] = new List<byte[]>(); for (int g = 0; g < 26; g++) if (RunComp(S.comps[ci], F, G, off, g, val)) sols[ci].Add((byte[])val.Clone()); }
    int[] pl = new int[N]; nfix = 0; byte[] xx = ss.x97[ss.tabDep ? VST[v] : 0];
    for (int i = 0; i < N; i++) { pl[i] = -1; int ep = EP(i); if (ep < 0) continue; int na = i % S.pa, nb = S.pa + i % S.pb; int ca = S.nodeComp[na], cb = S.nodeComp[nb]; if (ca < 0 || cb < 0 || sols[ca].Count == 0 || sols[cb].Count == 0) continue;
      int x = xx[w * N + i]; if (x == 255) continue; int res = -2; bool same = true;
      if (ca == cb) { foreach (byte[] sv in sols[ca]) { int p = Dec(v, CT[ti][ep], sv[S.nodeSlot[na]], sv[S.nodeSlot[nb]], x); if (res == -2) res = p; else if (res != p) { same = false; break; } } }
      else { foreach (byte[] s1 in sols[ca]) { foreach (byte[] s2 in sols[cb]) { int p = Dec(v, CT[ti][ep], s1[S.nodeSlot[na]], s2[S.nodeSlot[nb]], x); if (res == -2) res = p; else if (res != p) { same = false; break; } } if (!same) break; } }
      if (same && res >= 0) { pl[i] = res; nfix++; } }
    var sb = new StringBuilder(); for (int i = 0; i < N; i++) sb.Append(pl[i] < 0 ? '.' : (char)('A' + pl[i])); pls = sb.ToString(); sc = Score(pl, out nq);
  }
  static int[] VList(Func<int, bool> pred) { var l = new List<int>(); for (int v = 0; v < NV; v++) if (pred(v)) l.Add(v); return l.ToArray(); }
  static bool NonUniform(int v) { return VT[v] >= 1 && VT[v] <= 6; }

  static void WriteOut(string pre, string extra) {
    var sc = new StreamWriter(pre + "_cnt.tsv"); var sy = new StreamWriter(pre + "_cyc.tsv"); var sp = new StreamWriter(pre + "_pairs.tsv"); var sh = new StreamWriter(pre + "_hits.tsv");
    sc.WriteLine("texte\tvariante\teffB\tnb_coherents"); sy.WriteLine("texte\tvariante\tcycles\tnb_coherents"); sp.WriteLine("texte\tpa\tpb\tnb_coherents"); sh.WriteLine("texte\tvariante\tpa\tpb\teffB\tflux\tfixees\tnq\tnote_hors_connus\tclair");
    for (int t = 0; t < ids.Length; t++) { for (int v = 0; v < NV; v++) for (int h = 0; h < 26; h++) { if (GV[t][v * 26 + h] > 0) sc.WriteLine(ids[t] + "\t" + VName(v) + "\t" + h + "\t" + GV[t][v * 26 + h]); if (GC[t][v * 26 + h] > 0) sy.WriteLine(ids[t] + "\t" + VName(v) + "\t" + h + "\t" + GC[t][v * 26 + h]); }
      for (int a = 0; a < 32; a++) for (int b = 0; b < 32; b++) if (GP[t][a * 32 + b] > 0) sp.WriteLine(ids[t] + "\t" + a + "\t" + b + "\t" + GP[t][a * 32 + b]); }
    foreach (string l in HITLINES) sh.WriteLine(l); sc.Close(); sy.Close(); sp.Close(); sh.Close(); File.WriteAllText(pre + "_fait.txt", extra + "\r\n");
  }

  // ---------------- t1 / prog / ac / gr ----------------
  // cellule E53 d'une variante a tableaux egaux : (tableau, eta, sigma) avec C + eta*P = cle + sigma*R
  static string E53Cell(int v) {
    int pos = VPOS[v]; int ea = (VEE[v] & 2) != 0 ? -1 : 1, eb = (VEE[v] & 1) != 0 ? -1 : 1, ew = SE[v][pos], sw = SSG[v]; int eta, sg;
    if (pos == 0) { eta = -(eb * ea * ew); sg = eb * ea * sw; } else if (pos == 1) { eta = -(eb * ew * ea); sg = eb * sw; } else { eta = -(ew * eb * ea); sg = sw; }
    return STAB[v][0] + "," + eta + "," + sg; }
  static int[] RepVariants() { var seen = new HashSet<string>(); var l = new List<int>(); for (int v = 0; v < NV; v++) if (VT[v] == 0 || VT[v] == 7) { string c = E53Cell(v); if (seen.Add((VT[v]) + c)) l.Add(v); } return l.ToArray(); }
  static void Elapsed(string pre, string msg) { File.AppendAllText("avancement_" + pre + ".txt", DateTime.Now.ToString("HH:mm:ss") + " " + msg + "\r\n"); }

  static void ModeT1() {
    string set = Arg("set", "diff"), pre = Arg("out", "t1"); LoadTexts(Arg("texts", "../W13-K/textes_nul.txt"), Arg("ids", "all")); InitCounts(); var sw0 = Stopwatch.StartNew();
    var wl = ReadWindows("fenetres.txt"); StreamSet ss; int[] vl; List<Struct> st; int recmin = ArgI("recmin", 6);
    if (set == "diff") { ss = WindowSet(wl); vl = VList(v => NonUniform(v)); st = StructList(Couples250(), true, ArgI("eff", 6), 0, AllUsed()); }
    else if (set == "eq") { ss = WindowSet(wl); vl = RepVariants(); st = StructList(Couples250(), false, 0, 1, AllUsed()); recmin = 99; }
    else if (set == "nul") { ss = ZeroSet(); vl = VList(v => (VT[v] == 2 || VT[v] == 4) && VPOS[v] == 2 && VFORM[v] == 0); var all = new List<int[]>(); for (int a = 2; a <= 26; a++) for (int b = 2; b <= 26; b++) all.Add(new int[] { a, b }); st = StructList(all, false, 0, 1, AllUsed()); recmin = ArgI("recmin", 3); }
    else throw new Exception("set");
    if (Arg("vname", "") != "") { string vn = Arg("vname", ""); vl = vl.Where(v => VName(v) == vn).ToArray(); }
    if (Arg("pair", "") != "") { string[] pq = Arg("pair", "").Split(','); int qa = int.Parse(pq[0]), qb = int.Parse(pq[1]); st = st.Where(s => s.pa == qa && s.pb == qb).ToList(); }
    if (Arg("pmax", "") != "") { int pm = ArgI("pmax", 26); st = st.Where(s => s.pa <= pm && s.pb <= pm).ToList(); }
    Console.WriteLine("t1 " + set + " : textes " + ids.Length + ", variantes " + vl.Length + ", structures " + st.Count + ", flux " + ss.n); Elapsed(pre, "debut " + set + " " + ids.Length + " textes " + vl.Length + " variantes " + st.Count + " structures");
    byte[] F = new byte[TS], G = new byte[TS];
    for (int ti = 0; ti < ids.Length; ti++) { BuildTables(CK[ti], vl, F, G); RunStreams(ti, F, G, ss, st, vl, recmin, ArgI("wlo", 0), Math.Min(ss.n, ArgI("whi", ss.n))); Elapsed(pre, "texte " + ids[ti] + " fini t=" + (sw0.ElapsedMilliseconds / 1000) + " s"); }
    WriteOut(pre, "t1 " + set + " textes " + ids.Length + " variantes " + vl.Length + " structures " + st.Count + " flux " + ss.n + " t=" + (sw0.ElapsedMilliseconds / 1000) + " s"); Console.WriteLine("fini t=" + (sw0.ElapsedMilliseconds / 1000) + " s");
  }
  static void ModeProg() {
    string pre = Arg("out", "prog"); LoadTexts(Arg("texts", "../W13-K/textes_nul.txt"), Arg("ids", "all")); InitCounts(); var sw0 = Stopwatch.StartNew();
    int[] vl = VList(v => NonUniform(v) && VFORM[v] != 1); var st = StructList(Couples250(), true, ArgI("eff", 6), 0, AllUsed()); Elapsed(pre, "debut prog " + vl.Length + " variantes " + st.Count + " structures");
    byte[] F = new byte[TS], G = new byte[TS];
    for (int ti = 0; ti < ids.Length; ti++) { BuildTables(CK[ti], vl, F, G);
      foreach (Struct S in st) { var qs = new List<int>(); qs.Add(S.pa); if (S.pb != S.pa) qs.Add(S.pb);
        var ss = new StreamSet { name = "prog", n = 25 * qs.Count, tabDep = false }; ss.x97[0] = new byte[ss.n * N]; int w = 0; foreach (int q in qs) for (int d = 1; d <= 25; d++) { for (int i = 0; i < N; i++) ss.x97[0][w * N + i] = (byte)((d * (i / q)) % 26); w++; } ss.Fin();
        RunStreams(ti, F, G, ss, new List<Struct> { S }, vl, ArgI("recmin", 6), 0, ss.n); }
      Elapsed(pre, "texte " + ids[ti] + " fini t=" + (sw0.ElapsedMilliseconds / 1000) + " s"); }
    WriteOut(pre, "prog textes " + ids.Length + " variantes " + vl.Length + " structures " + st.Count + " t=" + (sw0.ElapsedMilliseconds / 1000) + " s");
  }
  static void ModeAc() { if (DELTA != 0) throw new Exception("mode ac : delta != 0 hors portee");
    string pre = Arg("out", "ac"); LoadTexts(Arg("texts", "../W13-K/textes_nul.txt"), Arg("ids", "all")); InitCounts(); var sw0 = Stopwatch.StartNew();
    int[] vl = VList(v => NonUniform(v) && VPOS[v] == 2); var full = StructList(Couples250(), true, ArgI("eff", 6), 0, AllUsed()); var pairs = full.Select(s => new int[] { s.pa, s.pb }).ToList(); int Lmax = ArgI("lmax", 96);
    Elapsed(pre, "debut ac " + vl.Length + " variantes " + full.Count + " structures a 24 aretes"); byte[] F = new byte[TS], G = new byte[TS];
    for (int ti = 0; ti < ids.Length; ti++) { BuildTables(CK[ti], vl, F, G);
      for (int L = 1; L <= Lmax; L++) { var used = Enumerable.Range(0, NK).Where(j => POS[j] >= L).ToArray(); if (used.Length < 7) break;
        var st = new List<Struct>(); foreach (int[] p in pairs) { var s = BuildStruct(p[0], p[1], used); if (s.eff >= ArgI("eff", 6)) st.Add(s); } if (st.Count == 0) continue;
        var ss = new StreamSet { name = "AC" + L, n = 1, tabDep = true }; for (int a = 0; a < 2; a++) { ss.x97[a] = new byte[N]; for (int i = 0; i < N; i++) ss.x97[a][i] = i >= L ? (byte)RK[a][CT[ti][i - L]] : (byte)255; } ss.Fin();
        RunStreams(ti, F, G, ss, st, vl, ArgI("recmin", 6), 0, 1); }
      Elapsed(pre, "texte " + ids[ti] + " fini t=" + (sw0.ElapsedMilliseconds / 1000) + " s"); }
    WriteOut(pre, "ac textes " + ids.Length + " variantes " + vl.Length + " t=" + (sw0.ElapsedMilliseconds / 1000) + " s");
  }
  static void ModeGr() {
    string pre = Arg("out", "gr"); LoadTexts(Arg("texts", "../W13-K/textes_nul.txt"), Arg("ids", "all")); InitCounts(); var sw0 = Stopwatch.StartNew(); var ss = GromarkSet();
    int wlo = ArgI("wlo", 0), whi = Math.Min(ss.n, ArgI("whi", ss.n)); int[] vl = VList(v => NonUniform(v)); var st = StructList(Couples250(), true, ArgI("eff", 6), 0, AllUsed());
    Elapsed(pre, "debut gr flux " + wlo + "-" + whi + " " + vl.Length + " variantes " + st.Count + " structures"); byte[] F = new byte[TS], G = new byte[TS];
    for (int ti = 0; ti < ids.Length; ti++) { BuildTables(CK[ti], vl, F, G); RunStreams(ti, F, G, ss, st, vl, ArgI("recmin", 6), wlo, whi); Elapsed(pre, "texte " + ids[ti] + " fini t=" + (sw0.ElapsedMilliseconds / 1000) + " s"); }
    WriteOut(pre, "gr flux " + wlo + "-" + whi + " textes " + ids.Length + " variantes " + vl.Length + " structures " + st.Count + " t=" + (sw0.ElapsedMilliseconds / 1000) + " s");
  }
  static void Main(string[] args) {
    foreach (string a in args.Skip(1)) { int e = a.IndexOf('='); if (e > 0) A[a.Substring(0, e)] = a.Substring(e + 1); }
    NT = ArgI("nt", 3); DELTA = ArgI("delta", 0); Init(); string mode = args[0];
    if (mode == "t1") ModeT1(); else if (mode == "prog") ModeProg(); else if (mode == "ac") ModeAc(); else if (mode == "gr") ModeGr();
    else if (mode == "tab") Tab(); else if (mode == "brut") Brut(); else if (mode == "t3a") T3a(); else if (mode == "t3ac") T3ac(); else if (mode == "t3k") T3k();
    else throw new Exception("mode");
  }
}
