// W15-R w15r.cs : COPIE de work/W13-K/w13k.cs (solveur de E52). SEUL changement : la generation interne GenAll est remplacee par la lecture d'un
//   fichier de permutations (option perm=fichier) : une ligne = description TAB classe TAB 97 valeurs T[i] (T[i] = position dans le chiffre de la
//   lettre claire i ; separees par des espaces). La classe (0, 1 ou 2) fait partie de la cle de groupe comme dans w13k.cs (W5-C : colonnes w=7 -> 1, decimations a=19,38,59,78 -> 2 ;
//   toutes les autres familles : 0). Le reste (Group, test de coherence, lecture, sorties) est inchange.
// Usage W15-R : w15r.exe run <textes.txt> <prefixe> <jeux> perm=<fichier> [options de w13k]   |   w15r.exe struct <prefixe> perm=<fichier>
// ----- (en-tete d'origine de w13k.cs) -----
// W13-K w13k.cs : "cle, transposition, cle" avec DEUX cles periodiques LIBRES. Test de COHERENCE EXACTE.
// Hypothese : C[T[i]] = S2( S1( P[i] ) ), S1 : cle periodique p1 indexee par la position i du clair,
//             S2 : cle periodique p2 indexee par la position T[i] du chiffre ; T = transposition simple de la famille W5-C
//             (generateur copie de work/W12-T/w12t.cs : GenAll, Colonnes, Inv, Group ; l'identite est la decimation a=1,b=0).
//             Meme tableau (std ou KRYPTOS) pour les deux etages : avec des cles libres Vigenere/Beaufort/Variant se
//             ramenent a 2 flux par alphabet : d = c-p ("D") et d = c+p ("S") (indices dans l'alphabet, mod 26).
//             Contrainte par lettre connue : k1[i mod p1] + k2[T[i] mod p2] = d (mod 26). 4 flux : std-D std-S kry-D kry-S.
//             Graphe biparti (rangs de k1 / rangs de k2), 24 aretes. verifs = aretes - (noeuds touches - composantes).
//             Coherent : aucune arete en trop ne contredit les valeurs propagees (somme alternee sur chaque cycle = 0 mod 26).
//             Lecture directe : position i fixee quand ses deux rangs sont dans la meme composante.
//             Note quadgrammes (work/W2-P4/quadgrams.txt) : fenetres de 4 lettres fixees, >= 30 fenetres.
//               note "hors mots connus" (critere) : fenetres dont au moins une lettre n'est pas une lettre connue ;
//               note "stricte" : fenetres sans aucune lettre connue.
// Compiler: csc.exe /nologo /optimize+ /platform:x64 /out:w13k.exe w13k.cs
// Usage   : w13k.exe run <textes.txt> <prefixe> <jeux ex: 0 ou 0-26 ou 3-9> [options]
//             options : pmin=2 pmax=26 id (seulement T = identite, regression E39) tout (ecrit tout >= 3 verifs avec le clair)
//                       hl=4 (verifs minimales des lignes de candidates ; defaut 4)
//           w13k.exe struct <prefixe> [options]     histogramme des verifications (sans texte), jeu de base
//         textes.txt : une ligne par texte (id<TAB>chiffre ou chiffre seul), 97 lettres.
// Entrees : ../W2-P4/quadgrams.txt ; le fichier de textes.
// Sorties : <prefixe>_cnt.tsv (texte, jeu, flux, verifs, nb de systemes coherents), <prefixe>_struct.tsv (jeu, verifs, nb de
//           structures (T,p1,p2)), <prefixe>_couv.tsv (jeu 0 : p1, p2, nb de structures par verifs), <prefixe>_cand.tsv
//           (candidates), <prefixe>_best.tsv (meilleure lecture par texte et par jeu), avancement_<prefixe>.txt,
//           <prefixe>_fait.txt (jeux termines).
// Jeux de lettres connues : 0 = base ; 1-24 = lettre j-1 retiree ; 25 / 26 = bloc 2 (positions >= 63) decale de -1 / +1 sur
//           les DEUX indices de cle (positions 34-62 omises a la lecture).
// Priorite BelowNormal, 3 fils.
using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Threading; using System.Threading.Tasks; using System.Text; using System.Globalization; using System.Diagnostics;

class W {
  const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  const int N = 97, NP = 53, NN = 106;
  static int[] POS = new int[24]; static int[,] PIDX = new int[2, 24];
  static float[] quad; static string Dir; static int NT = 3;
  static string[] ids = new string[0], cts = new string[0];
  static int[][][] CIX; // [texte][alphabet][position] : indice de la lettre du chiffre dans l'alphabet
  const double KEEP = -5.8; static int PMIN = 2, PMAX = 26, HL = 4; static bool ONLYID = false, TOUT = false;
  static string[] SNAME = { "std-D", "std-S", "kry-D", "kry-S" };

  static int M(int x) { x %= 26; return x < 0 ? x + 26 : x; }
  static void Init() {
    Dir = AppDomain.CurrentDomain.BaseDirectory; string B = Path.GetFullPath(Path.Combine(Dir, "..", ".."));
    string cr = "EASTNORTHEAST" + "BERLINCLOCK";
    for (int j = 0; j < 24; j++) { POS[j] = (j < 13 ? 21 + j : 63 + (j - 13)); PIDX[0, j] = STD.IndexOf(cr[j]); PIDX[1, j] = KRY.IndexOf(cr[j]); }
    quad = new float[26 * 26 * 26 * 26]; double total = 0; var L = new List<KeyValuePair<int, double>>();
    foreach (string line in File.ReadLines(Path.Combine(B, "work", "W2-P4", "quadgrams.txt"))) { string[] f = line.Split(' ', '\t'); if (f.Length < 2 || f[0].Length != 4) continue; int id = 0; bool ok = true;
      for (int i = 0; i < 4; i++) { int ch = f[0][i] - 'A'; if (ch < 0 || ch > 25) { ok = false; break; } id = id * 26 + ch; }
      double cnt; if (!ok || !double.TryParse(f[1], NumberStyles.Float, CultureInfo.InvariantCulture, out cnt)) continue; L.Add(new KeyValuePair<int, double>(id, cnt)); total += cnt; }
    float floor = (float)Math.Log10(0.01 / total); for (int i = 0; i < quad.Length; i++) quad[i] = floor; foreach (var kv in L) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
    try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
  }
  static void LoadTexts(string file) {
    var lines = File.ReadAllLines(file).Where(x => x.Trim() != "").ToArray(); ids = new string[lines.Length]; cts = new string[lines.Length];
    CIX = new int[lines.Length][][];
    for (int i = 0; i < lines.Length; i++) { string[] f = lines[i].Split('\t'); cts[i] = f[f.Length - 1].Trim(); ids[i] = f.Length > 1 ? f[0] : "T" + i; if (cts[i].Length != N) throw new Exception("longueur " + ids[i]);
      CIX[i] = new int[2][]; CIX[i][0] = new int[N]; CIX[i][1] = new int[N]; for (int q = 0; q < N; q++) { CIX[i][0][q] = STD.IndexOf(cts[i][q]); CIX[i][1][q] = KRY.IndexOf(cts[i][q]); } }
  }

  // ---------- transpositions (COPIE de work/W12-T/w12t.cs, famille de work/W5-C/c3t.js) ----------
  static List<byte[]> fullT = new List<byte[]>(); static List<string> descT = new List<string>(); static List<byte> clsT = new List<byte>();
  static void Perms(int n, Action<int[]> f) { int[] a = new int[n]; for (int i = 0; i < n; i++) a[i] = i; Rec(a, 0, f); }
  static void Rec(int[] a, int k, Action<int[]> f) { if (k == a.Length) { f((int[])a.Clone()); return; } for (int i = k; i < a.Length; i++) { int t = a[k]; a[k] = a[i]; a[i] = t; Rec(a, k + 1, f); t = a[k]; a[k] = a[i]; a[i] = t; } }
  static byte[] Colonnes(int w, int[] ord, int dir) {
    byte[] T = new byte[N]; int k = 0; int nr = (N + w - 1) / w;
    for (int r = 0; r < w; r++) { int c = ord[r];
      if (dir == 0) { for (int l = 0; l < nr; l++) { int p = l * w + c; if (p < N) T[p] = (byte)(k++); } }
      else { for (int l = nr - 1; l >= 0; l--) { int p = l * w + c; if (p < N) T[p] = (byte)(k++); } } }
    return T;
  }
  static byte[] Inv(byte[] T) { byte[] U = new byte[N]; for (int i = 0; i < N; i++) U[T[i]] = (byte)i; return U; }
  static int generated = 0;
  static void Add(byte[] T, string d, int cls) { generated++; fullT.Add(T); descT.Add(d); clsT.Add((byte)cls); }
  static string PERMFILE = null;
  static void LoadPerms() {
    foreach (string line in File.ReadLines(PERMFILE)) { if (line.Trim() == "") continue; string[] f = line.Split('\t'); if (f.Length != 3) throw new Exception("ligne de permutation mal formee");
      string[] v = f[2].Split(' '); if (v.Length != N) throw new Exception("longueur de permutation " + v.Length + " : " + f[0]);
      byte[] T = new byte[N]; bool[] seen = new bool[N]; for (int i = 0; i < N; i++) { int x = int.Parse(v[i]); if (x < 0 || x >= N || seen[x]) throw new Exception("pas une permutation : " + f[0]); seen[x] = true; T[i] = (byte)x; }
      Add(T, f[0], int.Parse(f[1])); }
  }
  static List<byte[]> rr = new List<byte[]>(); static List<int> gcls = new List<int>(); static List<List<int>> gmem = new List<List<int>>();
  static void Group() {
    var seen = new Dictionary<string, int>();
    for (int t = 0; t < fullT.Count; t++) { byte[] r = new byte[24]; for (int j = 0; j < 24; j++) r[j] = fullT[t][POS[j]];
      string k = new string(r.Select(x => (char)x).ToArray()) + (char)('A' + clsT[t]); int g;
      if (!seen.TryGetValue(k, out g)) { g = rr.Count; seen[k] = g; rr.Add(r); gcls.Add(clsT[t]); gmem.Add(new List<int>()); }
      gmem[g].Add(t); }
  }
  // (fin de la copie)

  // ---------- jeux : decalages ----------
  static int[] SH = new int[N]; static bool[] OM = new bool[N]; static int[] SHJ = new int[24]; static int[][] AI = new int[NP][]; static int[][] AJ = new int[NP][];
  static void SetupSet(int set) {
    int dl = set == 25 ? -1 : set == 26 ? 1 : 0;
    for (int i = 0; i < N; i++) { SH[i] = 0; OM[i] = false; if (dl != 0) { if (i >= 34 && i <= 62) OM[i] = true; else if (i >= 63) SH[i] = dl; } }
    for (int j = 0; j < 24; j++) SHJ[j] = (j >= 13 ? dl : 0);
    for (int p = 1; p < NP; p++) { AI[p] = new int[N]; AJ[p] = new int[24]; for (int i = 0; i < N; i++) AI[p][i] = (((i + SH[i]) % p) + p) % p; for (int j = 0; j < 24; j++) AJ[p][j] = (((POS[j] + SHJ[j]) % p) + p) % p; }
  }

  class TS {
    public int[] D; public int[] ea = new int[24], eb = new int[24], ej = new int[24];
    public int[] head = new int[NN], nx = new int[48], to = new int[48], comp = new int[NN], par = new int[NN], pe = new int[NN], dep = new int[NN], qn = new int[NN], val = new int[NN];
    public bool[] tree = new bool[24]; public int[] cyc = new int[4096], cycS = new int[26], vs = new int[64], us = new int[64];
    public int m, qc, ncomp, nh;
    public long[] cnt, nread, nhigh; public long dropped = 0; public long[] hst = new long[26]; public long[] cov; public long ntrivial = 0, nflag = 0, nsys = 0, nlines = 0;
    public int[] TB; public int[] BJ = new int[24]; public int[] pl = new int[N]; public bool[] kn = new bool[N]; public bool[] fx = new bool[N];
    public List<string> lines = new List<string>(); public double[] bestP, bestS; public string[] bestPd, bestSd; public int[] bestPn, bestSn;
    public TS() { for (int i = 0; i < NN; i++) { head[i] = -1; comp[i] = -1; } }
  }

  // construit le graphe, le plongement en arbres (BFS), et les cycles ; renvoie h (verifications)
  static int Build(TS s, int[] A, int[] B, int skip) {
    int m = 0; for (int j = 0; j < 24; j++) { if (j == skip) continue; s.ea[m] = A[j]; s.eb[m] = NP + B[j]; s.ej[m] = j; m++; }
    s.m = m;
    for (int e = 0; e < m; e++) { s.tree[e] = false; int u = s.ea[e], v = s.eb[e]; s.to[2 * e] = v; s.nx[2 * e] = s.head[u]; s.head[u] = 2 * e; s.to[2 * e + 1] = u; s.nx[2 * e + 1] = s.head[v]; s.head[v] = 2 * e + 1; }
    int qc = 0, nc = 0;
    for (int e = 0; e < m; e++) { int st = s.ea[e]; if (s.comp[st] >= 0) continue;
      s.comp[st] = nc; s.par[st] = -1; s.pe[st] = -1; s.dep[st] = 0; int qh = qc; s.qn[qc++] = st;
      while (qh < qc) { int u = s.qn[qh++]; for (int hh = s.head[u]; hh >= 0; hh = s.nx[hh]) { int v = s.to[hh]; if (s.comp[v] < 0) { s.comp[v] = nc; s.par[v] = u; s.pe[v] = hh >> 1; s.dep[v] = s.dep[u] + 1; s.tree[hh >> 1] = true; s.qn[qc++] = v; } } }
      nc++; }
    s.qc = qc; s.ncomp = nc; s.nh = m - (qc - nc);
    return s.nh;
  }
  static void Clear(TS s) { for (int k = 0; k < s.qc; k++) { int v = s.qn[k]; s.head[v] = -1; s.comp[v] = -1; } }
  static void Cycles(TS s) {
    int cc = 0, pos = 0;
    for (int e = 0; e < s.m; e++) { if (s.tree[e]) continue; s.cycS[cc++] = pos; int u = s.ea[e], v = s.eb[e]; s.cyc[pos++] = s.ej[e] * 2; int t = 1;
      int x = v, y = u, lv = 0, lu = 0;
      while (x != y) { if (s.dep[x] >= s.dep[y]) { s.vs[lv++] = s.pe[x]; x = s.par[x]; } else { s.us[lu++] = s.pe[y]; y = s.par[y]; } }
      for (int k = 0; k < lv; k++) { s.cyc[pos++] = s.ej[s.vs[k]] * 2 + (t & 1); t++; }
      for (int k = lu - 1; k >= 0; k--) { s.cyc[pos++] = s.ej[s.us[k]] * 2 + (t & 1); t++; } }
    s.cycS[cc] = pos;
  }
  static bool LaneOk(TS s, int lane) {
    int off = lane * 24;
    for (int c = 0; c < s.nh; c++) { int sum = 0; int e = s.cycS[c + 1];
      for (int k = s.cycS[c]; k < e; k++) { int code = s.cyc[k]; int d = s.D[off + (code >> 1)]; if ((code & 1) != 0) sum -= d; else sum += d; }
      if (sum % 26 != 0) return false; }
    return true;
  }
  static void Vals(TS s, int lane) {
    int off = lane * 24;
    for (int k = 0; k < s.qc; k++) { int v = s.qn[k]; if (s.par[v] < 0) s.val[v] = 0; else s.val[v] = M(s.D[off + s.ej[s.pe[v]]] - s.val[s.par[v]]); }
  }
  // positions fixees (independant du texte) pour le membre de transposition dont les rangs b sont tb[off..off+N)
  static int FixedWin(TS s, int p1, int tbOff, bool[] known) {
    int[] ai = AI[p1]; int[] tb = s.TB;
    for (int i = 0; i < N; i++) { if (OM[i]) { s.fx[i] = false; continue; } int a = ai[i]; int ca = s.comp[a]; s.fx[i] = ca >= 0 && ca == s.comp[NP + tb[tbOff + i]]; }
    int nw = 0;
    for (int i = 0; i + 3 < N; i++) { if (s.fx[i] && s.fx[i + 1] && s.fx[i + 2] && s.fx[i + 3] && !(known[i] && known[i + 1] && known[i + 2] && known[i + 3])) nw++; }
    return nw;
  }

  static string PlainString(TS s) { var sb = new StringBuilder(); for (int i = 0; i < N; i++) sb.Append(s.pl[i] < 0 ? '.' : (char)('A' + s.pl[i])); return sb.ToString(); }
  // lecture d'un membre pour une voie ; renvoie le nombre de fenetres (hors mots connus), note, note stricte
  static void Readout(TS s, int ti, int stream, int[] ai, int tbOff, byte[] T, bool[] known, out int nq, out double sc, out int nqs, out double scs, out int nfix) {
    int alph = stream >> 1, form = stream & 1; string al = alph == 0 ? STD : KRY; int[] cix = CIX[ti][alph]; nfix = 0;
    for (int i = 0; i < N; i++) { s.pl[i] = -1; if (OM[i]) continue; int a = ai[i]; int ca = s.comp[a]; int bn = NP + s.TB[tbOff + i]; if (ca < 0 || ca != s.comp[bn]) continue;
      int d = M(s.val[a] + s.val[bn]); int c = cix[T[i]]; int p = form == 0 ? M(c - d) : M(d - c); s.pl[i] = al[p] - 'A'; nfix++; }
    double sum = 0, sums = 0; nq = 0; nqs = 0;
    for (int i = 0; i + 3 < N; i++) { int a = s.pl[i], b = s.pl[i + 1], c = s.pl[i + 2], d = s.pl[i + 3]; if ((a | b | c | d) < 0) continue;
      bool k0 = known[i], k1 = known[i + 1], k2 = known[i + 2], k3 = known[i + 3]; if (k0 && k1 && k2 && k3) continue;
      float q = quad[((a * 26 + b) * 26 + c) * 26 + d]; sum += q; nq++; if (!(k0 || k1 || k2 || k3)) { sums += q; nqs++; } }
    sc = nq >= 30 ? sum / nq : -99.0; scs = nqs >= 30 ? sums / nqs : -99.0;
  }

  static string F3(double x) { return x.ToString("F3", CultureInfo.InvariantCulture); }

  static void RunSets(string pre, int s0, int s1, bool structOnly) {
    int nT = ids.Length, lanes = nT * 4; int G = rr.Count; int NPR = PMAX + 1;
    File.WriteAllText("avancement_" + pre + ".txt", "0 " + ((long)G * (s1 - s0 + 1)) + " W13-K " + pre + "\r\n");
    bool newf = !File.Exists(pre + "_cnt.tsv");
    var swc = new StreamWriter(pre + "_cnt.tsv", true); var sws = new StreamWriter(pre + "_struct.tsv", true); var swd = new StreamWriter(pre + "_cand.tsv", true); var swb = new StreamWriter(pre + "_best.tsv", true); var swl = new StreamWriter(pre + "_lect.tsv", true); if (newf) swl.WriteLine("texte\tjeu\tflux\tsystemes_lus(>=30 fenetres)\tdont_note>=-5.2");
    if (newf) { swc.WriteLine("texte\tjeu\tflux\tverifs\tnb_coherents"); sws.WriteLine("jeu\tverifs\tnb_structures"); swd.WriteLine("texte\tjeu\tflux\tp1\tp2\tverifs\tfenetres\tnote_hors_connus\tfenetres_strictes\tnote_stricte\tfixees\tgroupe\tnmembres\tmembre\tclair\tmembres_clairs(tout)"); swb.WriteLine("texte\tjeu\tmeilleure_note_hors_connus\tdescription\tmeilleure_note_stricte\tdescription_stricte"); }
    string fait = pre + "_fait.txt"; long doneAll = 0; int maxMem = 0; for (int g = 0; g < G; g++) maxMem = Math.Max(maxMem, gmem[g].Count);
    var sw0 = Stopwatch.StartNew();
    for (int set = s0; set <= s1; set++) {
      SetupSet(set); int skip = (set >= 1 && set <= 24) ? set - 1 : -1; bool[] known = new bool[N]; for (int j = 0; j < 24; j++) if (j != skip) known[POS[j]] = true;
      var all = new List<TS>(); object lk = new object(); long dset = 0; int setf = set;
      Parallel.For(0, G, new ParallelOptions { MaxDegreeOfParallelism = NT }, () => { TS s = new TS(); s.D = new int[Math.Max(1, lanes) * 24]; s.cnt = new long[Math.Max(1, lanes) * 26]; s.nread = new long[Math.Max(1, lanes)]; s.nhigh = new long[Math.Max(1, lanes)]; s.cov = new long[NPR * NPR * 26]; s.TB = new int[maxMem * N];
        s.bestP = new double[nT]; s.bestS = new double[nT]; s.bestPd = new string[nT]; s.bestSd = new string[nT]; for (int q = 0; q < nT; q++) { s.bestP[q] = -99; s.bestS[q] = -99; s.bestPd[q] = ""; s.bestSd[q] = ""; } lock (lk) { all.Add(s); } return s; },
        (g, st, s) => {
          byte[] r = rr[g]; List<int> mem = gmem[g]; int nm = mem.Count;
          for (int ti = 0; ti < nT; ti++) for (int stm = 0; stm < 4; stm++) { int alph = stm >> 1, form = stm & 1; int off = (ti * 4 + stm) * 24;
            for (int j = 0; j < 24; j++) { int c = CIX[ti][alph][r[j]], p = PIDX[alph, j]; s.D[off + j] = form == 0 ? M(c - p) : (c + p) % 26; } }
          for (int p2 = PMIN; p2 <= PMAX; p2++) {
            for (int j = 0; j < 24; j++) s.BJ[j] = (((r[j] + SHJ[j]) % p2) + p2) % p2;
            for (int k = 0; k < nm; k++) { byte[] T = fullT[mem[k]]; for (int i = 0; i < N; i++) s.TB[k * N + i] = (((T[i] + SH[i]) % p2) + p2) % p2; }
            for (int p1 = PMIN; p1 <= PMAX; p1++) {
              int h = Build(s, AJ[p1], s.BJ, skip); s.nsys++;
              if (setf == 0) s.cov[(p1 * NPR + p2) * 26 + h]++;
              s.hst[h]++;
              bool readAll = (setf == 0) || h >= 3;
              int flagged = 0; // nombre de membres avec >= 30 fenetres
              int[] flm = null;
              if (readAll && lanes > 0 || structOnly) { for (int k = 0; k < nm; k++) { int nw = FixedWin(s, p1, k * N, known); if (nw >= 30) { if (flm == null) flm = new int[nm]; flm[flagged++] = k; } } }
              if (flagged > 0) s.nflag++;
              if (h == 0 && flagged == 0) { s.ntrivial++; Clear(s); continue; }
              if (h > 0 && lanes > 0) Cycles(s);
              if (lanes > 0) {
                for (int lane = 0; lane < lanes; lane++) {
                  if (h > 0 && !LaneOk(s, lane)) continue;
                  s.cnt[lane * 26 + h]++;
                  bool wantLine = (h >= HL) || (TOUT && h >= 3);
                  if (flagged == 0 && !wantLine) continue;
                  int ti = lane >> 2, stm = lane & 3; Vals(s, lane);
                  double bp = -99, bs = -99; int bnq = 0, bnqs = 0, bnf = 0, bk = -1; string bpl = "", allpl = "";
                  if (flagged > 0 || (wantLine && nm > 0)) {
                    int nloop = (flagged > 0 && !TOUT) ? flagged : nm;
                    for (int q = 0; q < nloop; q++) { int k = (flagged > 0 && !TOUT) ? flm[q] : q; int nq, nqs, nf; double sc, scs; Readout(s, ti, stm, AI[p1], k * N, fullT[mem[k]], known, out nq, out sc, out nqs, out scs, out nf);
                      if (TOUT) allpl += descT[mem[k]] + "|" + PlainString(s) + " ; "; bool better = (bk < 0) || sc > bp || (sc == bp && nf > bnf); if (better) { bp = sc; bnq = nq; bnf = nf; bk = k; bpl = (TOUT || sc > -99) ? PlainString(s) : ""; }
                      if (scs > s.bestS[ti]) { s.bestS[ti] = scs; s.bestSd[ti] = SNAME[stm] + " p1=" + p1 + " p2=" + p2 + " h=" + h + " " + descT[mem[k]]; }
                      if (scs > bs) { bs = scs; bnqs = nqs; }
                      if (sc > s.bestP[ti]) { s.bestP[ti] = sc; s.bestPd[ti] = SNAME[stm] + " p1=" + p1 + " p2=" + p2 + " h=" + h + " " + descT[mem[k]]; } } }
                  if (bp > -99) { s.nread[lane]++; if (bp >= -5.2) s.nhigh[lane]++; }
                  if (wantLine || bp >= KEEP) { s.nlines++; if (s.lines.Count >= 300000) { s.dropped++; } else s.lines.Add(ids[ti] + "\t" + setf + "\t" + SNAME[stm] + "\t" + p1 + "\t" + p2 + "\t" + h + "\t" + bnq + "\t" + F3(bp) + "\t" + bnqs + "\t" + F3(bs) + "\t" + bnf + "\t" + g + "\t" + nm + "\t" + (bk >= 0 ? descT[mem[bk]] : "") + "\t" + (TOUT || bp > -99 ? bpl : "") + (TOUT ? "\t" + allpl : "")); }
                }
              }
              Clear(s);
            }
          }
          long dn = Interlocked.Increment(ref dset); if (dn % 2000 == 0) { File.WriteAllText("avancement_" + pre + ".txt", (doneAll + dn) + " " + ((long)G * (s1 - s0 + 1)) + " " + ("W13-K " + pre + " j" + setf) + "\r\n"); }
          return s; }, s => { });
      doneAll += G;
      // fusion
      long[] cntAll = new long[Math.Max(1, lanes) * 26]; long[] hs = new long[26]; long[] cov = new long[NPR * NPR * 26]; long nflag = 0, nsys = 0, ntriv = 0, ndrop = 0;
      var bp2 = new double[nT]; var bs2 = new double[nT]; var bpd = new string[nT]; var bsd = new string[nT]; for (int q = 0; q < nT; q++) { bp2[q] = -99; bs2[q] = -99; bpd[q] = ""; bsd[q] = ""; }
      long[] nreadAll = new long[Math.Max(1, lanes)], nhighAll = new long[Math.Max(1, lanes)];
      foreach (TS s in all) { for (int q = 0; q < lanes; q++) { nreadAll[q] += s.nread[q]; nhighAll[q] += s.nhigh[q]; } for (int q = 0; q < cntAll.Length; q++) cntAll[q] += s.cnt[q]; for (int q = 0; q < 26; q++) hs[q] += s.hst[q]; for (int q = 0; q < cov.Length; q++) cov[q] += s.cov[q]; nflag += s.nflag; ndrop += s.dropped; nsys += s.nsys; ntriv += s.ntrivial;
        for (int q = 0; q < nT; q++) { if (s.bestP[q] > bp2[q]) { bp2[q] = s.bestP[q]; bpd[q] = s.bestPd[q]; } if (s.bestS[q] > bs2[q]) { bs2[q] = s.bestS[q]; bsd[q] = s.bestSd[q]; } }
        foreach (string l in s.lines) swd.WriteLine(l); }
      for (int lane = 0; lane < lanes; lane++) cntAll[lane * 26] += ntriv;
      for (int lane = 0; lane < lanes; lane++) swl.WriteLine(ids[lane >> 2] + "\t" + set + "\t" + SNAME[lane & 3] + "\t" + nreadAll[lane] + "\t" + nhighAll[lane]);
      for (int lane = 0; lane < lanes; lane++) for (int h = 0; h < 26; h++) { long n = cntAll[lane * 26 + h]; if (n == 0) continue; swc.WriteLine(ids[lane >> 2] + "\t" + set + "\t" + SNAME[lane & 3] + "\t" + h + "\t" + n); }
      for (int h = 0; h < 26; h++) if (hs[h] > 0) sws.WriteLine(set + "\t" + h + "\t" + hs[h]);
      for (int q = 0; q < nT; q++) swb.WriteLine(ids[q] + "\t" + set + "\t" + F3(bp2[q]) + "\t" + bpd[q] + "\t" + F3(bs2[q]) + "\t" + bsd[q]);
      swl.Flush(); swc.Flush(); sws.Flush(); swd.Flush(); swb.Flush(); File.AppendAllText(fait, "jeu " + set + " fini, systemes (structures) " + nsys + ", structures avec >= 30 fenetres lisibles " + nflag + ", lignes de candidates non ecrites (plafond) " + ndrop + ", t=" + (sw0.ElapsedMilliseconds / 1000) + " s\r\n");
      if (set == 0) { using (var wc = new StreamWriter(pre + "_couv.tsv")) { wc.WriteLine("p1\tp2\tstructures\th>=1\th>=3\th>=6\th>=8"); for (int a = PMIN; a <= PMAX; a++) for (int b = PMIN; b <= PMAX; b++) { long t = 0, h1 = 0, h3 = 0, h6 = 0, h8 = 0; for (int h = 0; h < 26; h++) { long n = cov[(a * NPR + b) * 26 + h]; t += n; if (h >= 1) h1 += n; if (h >= 3) h3 += n; if (h >= 6) h6 += n; if (h >= 8) h8 += n; } wc.WriteLine(a + "\t" + b + "\t" + t + "\t" + h1 + "\t" + h3 + "\t" + h6 + "\t" + h8); } } }
      Console.WriteLine("jeu " + set + " fini, " + nsys + " structures, t=" + (sw0.ElapsedMilliseconds / 1000) + " s");
    }
    swl.Close(); swc.Close(); sws.Close(); swd.Close(); swb.Close();
    File.WriteAllText("avancement_" + pre + ".txt", (long)G * (s1 - s0 + 1) + " " + (long)G * (s1 - s0 + 1) + " W13-K " + pre + " termine\r\n");
  }

  static void Main(string[] a) {
    Init(); string mode = a[0]; string pre; string tfile = null; int s0 = 0, s1 = 0; int oi;
    if (mode == "run") { tfile = a[1]; pre = a[2]; string js = a[3]; if (js.Contains("-")) { s0 = int.Parse(js.Split('-')[0]); s1 = int.Parse(js.Split('-')[1]); } else { s0 = s1 = int.Parse(js); } oi = 4; }
    else { pre = a[1]; oi = 2; }
    for (int i = oi; i < a.Length; i++) { string o = a[i]; if (o.StartsWith("pmin=")) PMIN = int.Parse(o.Substring(5)); else if (o.StartsWith("pmax=")) PMAX = int.Parse(o.Substring(5)); else if (o.StartsWith("hl=")) HL = int.Parse(o.Substring(3)); else if (o == "id") ONLYID = true; else if (o == "tout") TOUT = true; else if (o.StartsWith("nt=")) NT = int.Parse(o.Substring(3)); else if (o.StartsWith("perm=")) PERMFILE = o.Substring(5); }
    if (PMAX >= NP) throw new Exception("pmax trop grand");
    if (tfile != null) LoadTexts(tfile);
    if (PERMFILE == null) throw new Exception("perm=fichier obligatoire"); LoadPerms(); Group();
    if (ONLYID) { var r2 = new List<byte[]>(); var c2 = new List<int>(); var m2 = new List<List<int>>(); for (int g = 0; g < rr.Count; g++) { bool id = true; for (int j = 0; j < 24; j++) if (rr[g][j] != POS[j]) id = false; if (id) { r2.Add(rr[g]); c2.Add(gcls[g]); m2.Add(gmem[g]); } } rr = r2; gcls = c2; gmem = m2; }
    Console.WriteLine(generated + " transpositions engendrees, " + rr.Count + " groupes, textes " + ids.Length + ", periodes " + PMIN + "-" + PMAX);
    RunSets(pre, s0, s1, mode == "struct");
  }
}
