// W5-X test 1 : masque monoalphabetique quelconque + cle periodique + transposition simple (voir plan.md)
// Usage : t1.exe witness | scan <nshuffles> | score <nshuffles-for-noise>
using System; using System.Collections.Generic; using System.Diagnostics; using System.IO; using System.Text; using System.Threading; using System.Threading.Tasks;
class T1 {
  const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
  const string CTRL = "INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE";
  const int N = 97; const int NF = 6; const int PMAX = 48;
  static string[] FAMN = { "F1 affine97", "F2 mod98", "F3 mod99", "F4 rot simple", "F5 rot double", "F6 colonnes w2-7" };
  static int[] cribPos = new int[24], cribLet = new int[24];
  static int[] cribLetters; // lettres claires distinctes des cribs
  static int[][] A2I = new int[2][]; static string[] ALPH = { STD, KA };
  class En { public int[] T, ip, jc; public int fam; public string lab; }
  static List<En> ENS = new List<En>(); static HashSet<string> seen = new HashSet<string>();
  static int[] IDN = new int[N];
  static float[] Q4; static float QF;
  static string OUT = "";

  static string Key(int[] a, int[] b, int[] c) { StringBuilder sb = new StringBuilder(); foreach (int x in a) sb.Append((char)(x + 1)); sb.Append('|'); foreach (int x in b) sb.Append((char)(x + 1)); sb.Append('|'); foreach (int x in c) sb.Append((char)(x + 1)); return sb.ToString(); }
  static int[] Inv(int[] P) { int[] U = new int[P.Length]; for (int i = 0; i < P.Length; i++) U[P[i]] = i; return U; }
  static int Gcd(int a, int b) { while (b != 0) { int t = a % b; a = b; b = t; } return a; }
  // Ps : permutation de n cases (case claire s -> case chiffree Ps[s]) ; Qs : cases chiffrees vides (peut etre vide)
  static void AddSlots(int[] Ps, int[] Qs, int fam, string lab) {
    int n = Ps.Length; int[] inv = Inv(Ps);
    bool[] blankC = new bool[n], blankP = new bool[n];
    foreach (int q in Qs) { blankC[q] = true; blankP[inv[q]] = true; }
    int[] ctIdx = new int[n]; int t = 0; for (int s = 0; s < n; s++) ctIdx[s] = blankC[s] ? -1 : t++;
    for (int conv = 0; conv < (Qs.Length == 0 ? 1 : 2); conv++) {
      int[] T = new int[N], ip = new int[N], jc = new int[N]; int i = 0;
      for (int s = 0; s < n; s++) { if (blankP[s]) continue; T[i] = ctIdx[Ps[s]]; ip[i] = conv == 0 ? i : s; jc[i] = conv == 0 ? T[i] : Ps[s]; i++; }
      if (i != N) throw new Exception("longueur " + i);
      string k = Key(T, ip, jc); if (!seen.Add(k)) continue;
      En e = new En(); e.T = T; e.ip = ip; e.jc = jc; e.fam = fam; e.lab = lab + (Qs.Length == 0 ? "" : " Q=" + string.Join(",", Array.ConvertAll(Qs, x => x.ToString())) + (conv == 0 ? " cle/lettres" : " cle/cases"));
      ENS.Add(e);
    }
  }
  static int[] Col(int w, int[] ord, int dir) { int R = (N + w - 1) / w; int[] T = new int[N]; int k = 0;
    for (int q = 0; q < w; q++) { int c = ord[q]; if (dir == 0) { for (int r = 0; r < R; r++) { int i = r * w + c; if (i < N) T[i] = k++; } } else { for (int r = R - 1; r >= 0; r--) { int i = r * w + c; if (i < N) T[i] = k++; } } }
    return T; }
  static bool NextPerm(int[] a) { int n = a.Length; int i = n - 2; while (i >= 0 && a[i] >= a[i + 1]) i--; if (i < 0) return false; int j = n - 1; while (a[j] <= a[i]) j--; int t = a[i]; a[i] = a[j]; a[j] = t; for (int l = i + 1, r = n - 1; l < r; l++, r--) { t = a[l]; a[l] = a[r]; a[r] = t; } return true; }
  static void Add97(int[] T, int fam, string lab) { AddSlots(T, new int[0], fam, lab); AddSlots(Inv(T), new int[0], fam, lab + " inv"); }
  static void BuildAll() {
    for (int i = 0; i < N; i++) IDN[i] = i;
    for (int a = 1; a < 97; a++) for (int b = 0; b < 97; b++) { int[] P = new int[N]; for (int i = 0; i < N; i++) P[i] = (a * i + b) % 97; Add97(P, 0, "F1 a=" + a + " b=" + b); }
    foreach (int q in new int[] { 0, 97 }) for (int a = 1; a < 98; a++) if (Gcd(a, 98) == 1) for (int b = 0; b < 98; b++) {
      int[] P = new int[98]; for (int s = 0; s < 98; s++) P[s] = (a * s + b) % 98;
      AddSlots(P, new int[] { q }, 1, "F2 a=" + a + " b=" + b); AddSlots(Inv(P), new int[] { q }, 1, "F2 inv a=" + a + " b=" + b); }
    int[][] QS = { new int[] { 0, 98 }, new int[] { 0, 1 }, new int[] { 97, 98 } };
    foreach (int[] qs in QS) for (int a = 1; a < 99; a++) if (Gcd(a, 99) == 1) for (int b = 0; b < 99; b++) {
      int[] P = new int[99]; for (int s = 0; s < 99; s++) P[s] = (a * s + b) % 99;
      AddSlots(P, qs, 2, "F3 a=" + a + " b=" + b); AddSlots(Inv(P), qs, 2, "F3 inv a=" + a + " b=" + b); }
    int[][,] R = new int[49][,]; // R[w][m]
    List<int[]>[] RW = new List<int[]>[49];
    for (int w = 2; w <= 48; w++) { RW[w] = new List<int[]>(); int[] lr = new int[w], rl = new int[w]; for (int i = 0; i < w; i++) { lr[i] = i; rl[i] = w - 1 - i; }
      for (int m = 0; m < 4; m++) { int[] T = Col(w, (m & 1) == 1 ? rl : lr, m >> 1); RW[w].Add(T); Add97(T, 3, "F4 w=" + w + " m=" + m); } }
    for (int w1 = 2; w1 <= 48; w1++) for (int m1 = 0; m1 < 4; m1++) for (int w2 = 2; w2 <= 48; w2++) for (int m2 = 0; m2 < 4; m2++) {
      int[] T = new int[N]; for (int i = 0; i < N; i++) T[i] = RW[w2][m2][RW[w1][m1][i]]; Add97(T, 4, "F5 w1=" + w1 + " m1=" + m1 + " w2=" + w2 + " m2=" + m2); }
    for (int w = 2; w <= 7; w++) for (int dir = 0; dir < 2; dir++) { int[] ord = new int[w]; for (int i = 0; i < w; i++) ord[i] = i;
      do { int[] T = Col(w, ord, dir); Add97(T, 5, "F6 w=" + w + " dir=" + dir + " ord=" + string.Join("", Array.ConvertAll(ord, x => x.ToString("X")))); } while (NextPerm(ord)); }
  }

  // ---------- union-find pondere sur Z26 : pot[a]-pot[b] = d
  [ThreadStatic] static int[] par, wt;
  static int Find(int x, out int wx) {
    int r = x, acc = 0; while (par[r] != r) { acc += wt[r]; r = par[r]; }
    int cur = x, rem = acc; while (cur != r) { int nx = par[cur]; int wc = wt[cur]; par[cur] = r; wt[cur] = rem % 26; rem -= wc; cur = nx; }
    wx = acc % 26; return r; }
  // v : indices de chiffre aux 24 cribs ; kx : index de cle ; retourne 0 incoherent, 1 coherent sans injectivite, 2 coherent + masque injectif
  static int Coh(int[] v, int[] kx, int p) {
    if (par == null) { par = new int[26 + PMAX]; wt = new int[26 + PMAX]; }
    int n = 26 + p; for (int i = 0; i < n; i++) { par[i] = i; wt[i] = 0; }
    for (int q = 0; q < 24; q++) {
      int a = cribLet[q], b = 26 + kx[q] % p, d = v[q], wa, wb; int ra = Find(a, out wa), rb = Find(b, out wb);
      if (ra == rb) { if ((((wa - wb - d) % 26) + 26) % 26 != 0) return 0; }
      else { par[ra] = rb; wt[ra] = (((d - wa + wb) % 26) + 26) % 26; }
    }
    int L = cribLetters.Length; int[] rr = new int[L], pp = new int[L];
    for (int i = 0; i < L; i++) { int w0; rr[i] = Find(cribLetters[i], out w0); pp[i] = w0; }
    for (int i = 0; i < L; i++) for (int j = i + 1; j < L; j++) if (rr[i] == rr[j] && pp[i] == pp[j]) return 1;
    return 2;
  }
  // decode partiel apres Coh == (1|2) : renvoie char[N]
  static char[] Decode(En e, int side, int a, int p, int[] ct) {
    int n = 26 + p; int[] root = new int[n], pot = new int[n]; for (int i = 0; i < n; i++) { int w0; root[i] = Find(i, out w0); pot[i] = w0; }
    int[,] look = new int[n, 26]; for (int i = 0; i < n; i++) for (int j = 0; j < 26; j++) look[i, j] = -1;
    foreach (int x in cribLetters) look[root[x], pot[x]] = x;
    char[] s = new char[N]; int[] I = A2I[a];
    for (int i = 0; i < N; i++) { int kxi = side == 0 ? e.ip[i] : e.jc[i]; int b = 26 + kxi % p; int v = I[ct[e.T[i]]]; int x = look[root[b], (pot[b] + v) % 26]; s[i] = x < 0 ? '.' : (char)('A' + x); }
    return s; }
  static double Score(char[] s, out int nq) { double t = 0; nq = 0; for (int i = 0; i + 4 <= s.Length; i++) { if ((i >= 21 && i + 3 <= 33) || (i >= 63 && i + 3 <= 73)) continue; int ix = 0; bool ok = true; for (int k = 0; k < 4; k++) { if (s[i + k] == '.') { ok = false; break; } ix = ix * 26 + (s[i + k] - 'A'); } if (!ok) continue; t += Q4[ix]; nq++; } return nq == 0 ? -99 : t / nq; }
  static void LoadQ(string path) { double tot = 0; double[] c = new double[26 * 26 * 26 * 26]; foreach (string l in File.ReadAllLines(path)) { string[] f = l.Split(' '); if (f.Length < 2 || f[0].Length != 4) continue; int ix = 0; foreach (char ch in f[0]) ix = ix * 26 + (ch - 'A'); double v = double.Parse(f[1]); c[ix] = v; tot += v; }
    Q4 = new float[c.Length]; QF = (float)Math.Log10(0.01 / tot); for (int i = 0; i < c.Length; i++) Q4[i] = c[i] > 0 ? (float)Math.Log10(c[i] / tot) : QF; }

  // ---------- passe 1 : comptages
  static long[,] Scan(int[] ct, bool[] cntInj0, out long[,] cnt0) { // renvoie cnt[fam,p] (injectif) ; cnt0 sans injectivite
    long[,] cnt = new long[NF, PMAX + 1]; long[,] c0 = new long[NF, PMAX + 1]; object lk = new object();
    ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = 3;
    Parallel.ForEach(Partitioner(), po, delegate (int[] rg) {
      long[,] lc = new long[NF, PMAX + 1], l0 = new long[NF, PMAX + 1];
      int[] kx = new int[24], v = new int[24]; bool[] known2 = new bool[PMAX + 1];
      for (int ei = rg[0]; ei < rg[1]; ei++) { En e = ENS[ei];
        for (int side = 0; side < 2; side++) { int[] KI = side == 0 ? e.ip : e.jc; for (int q = 0; q < 24; q++) kx[q] = KI[cribPos[q]];
          for (int a = 0; a < 2; a++) { int[] I = A2I[a]; for (int q = 0; q < 24; q++) v[q] = I[ct[e.T[cribPos[q]]]];
            Array.Clear(known2, 0, known2.Length);
            for (int p = 1; p <= PMAX; p++) {
              int r; if (known2[p]) r = 2; else r = Coh(v, kx, p);
              if (r >= 1) { l0[e.fam, p]++; if (r == 2) { lc[e.fam, p]++; for (int m = 2 * p; m <= PMAX; m += p) known2[m] = true; } }
            } } } }
      lock (lk) { for (int f = 0; f < NF; f++) for (int p = 0; p <= PMAX; p++) { cnt[f, p] += lc[f, p]; c0[f, p] += l0[f, p]; } }
    });
    cnt0 = c0; return cnt;
  }
  static IEnumerable<int[]> Partitioner() { int step = 2000; for (int s = 0; s < ENS.Count; s += step) yield return new int[] { s, Math.Min(ENS.Count, s + step) }; }

  static int[] Shuffled(int seed) { Random rnd = new Random(seed); int[] c = new int[N]; for (int i = 0; i < N; i++) c[i] = K4[i] - 'A'; for (int i = N - 1; i > 0; i--) { int j = rnd.Next(i + 1); int t = c[i]; c[i] = c[j]; c[j] = t; } return c; }
  static int[] ToInt(string s) { int[] c = new int[s.Length]; for (int i = 0; i < c.Length; i++) c[i] = s[i] - 'A'; return c; }
  static string FlatCounts(long[,] c) { StringBuilder sb = new StringBuilder(); for (int f = 0; f < NF; f++) { for (int p = 1; p <= PMAX; p++) { if (f > 0 || p > 1) sb.Append(','); sb.Append(c[f, p]); } sb.Append(';'); } return sb.ToString(); }
  static long[,] ParseCounts(string s) { long[,] c = new long[NF, PMAX + 1]; string[] fs = s.Split(new char[] { ';' }, StringSplitOptions.RemoveEmptyEntries); for (int f = 0; f < NF; f++) { string[] ps = fs[f].Split(','); for (int p = 1; p <= PMAX; p++) c[f, p] = long.Parse(ps[p - 1].Trim(',')); } return c; }

  // ---------- passe 2 : clair partiel pour les periodes testables
  class Best { public double sc = -99; public int nq; public string line; }
  static void Pass2(int[] ct, bool[] ptest, List<string> keep, ref long ncoh, ref double bestSc, ref string bestLine, double thr) {
    object lk = new object(); long nc = 0; double bs = -99; string bl = "";
    ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = 3; List<string> lines = new List<string>();
    Parallel.ForEach(Partitioner(), po, delegate (int[] rg) {
      int[] kx = new int[24], v = new int[24]; long lnc = 0; double lb = -99; string lbl = ""; List<string> ll = new List<string>();
      for (int ei = rg[0]; ei < rg[1]; ei++) { En e = ENS[ei];
        for (int side = 0; side < 2; side++) { int[] KI = side == 0 ? e.ip : e.jc; for (int q = 0; q < 24; q++) kx[q] = KI[cribPos[q]];
          for (int a = 0; a < 2; a++) { int[] I = A2I[a]; for (int q = 0; q < 24; q++) v[q] = I[ct[e.T[cribPos[q]]]];
            for (int p = 1; p <= PMAX; p++) { if (!ptest[p]) continue; int r = Coh(v, kx, p); if (r != 2) continue; lnc++;
              char[] s = Decode(e, side, a, p, ct); int nq; double sc = Score(s, out nq); if (nq < 8) continue; // il faut au moins 8 quadgrammes determines
              string line = sc.ToString("F3", System.Globalization.CultureInfo.InvariantCulture) + " nq=" + nq + " " + new string(s) + " | " + e.lab + " side=" + side + " alph=" + (a == 0 ? "std" : "KA") + " p=" + p;
              if (sc > lb) { lb = sc; lbl = line; } if (sc > thr) ll.Add(line); } } } }
      lock (lk) { nc += lnc; if (lb > bs) { bs = lb; bl = lbl; } lines.AddRange(ll); }
    });
    ncoh += nc; if (bs > bestSc) { bestSc = bs; bestLine = bl; } if (keep != null) keep.AddRange(lines);
  }

  static void Progress(long done, long total, string lab) { try { File.WriteAllText(OUT + "avancement.txt", done + " " + total + " " + lab + "\n"); } catch (Exception) { } }

  static void Main(string[] args) {
    Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
    string root = "../../"; OUT = "";
    for (int a = 0; a < 2; a++) { A2I[a] = new int[26]; for (int i = 0; i < 26; i++) A2I[a][ALPH[a][i] - 'A'] = i; }
    string w1 = "EASTNORTHEAST", w2 = "BERLINCLOCK"; int n0 = 0;
    for (int j = 0; j < 13; j++) { cribPos[n0] = 21 + j; cribLet[n0] = w1[j] - 'A'; n0++; }
    for (int j = 0; j < 11; j++) { cribPos[n0] = 63 + j; cribLet[n0] = w2[j] - 'A'; n0++; }
    HashSet<int> ls = new HashSet<int>(cribLet); cribLetters = new int[ls.Count]; ls.CopyTo(cribLetters);
    LoadQ(root + "work/W2-P4/quadgrams.txt");
    Stopwatch sw = Stopwatch.StartNew(); BuildAll();
    Console.WriteLine("transpositions (distinctes, avec indexation de cle) : " + ENS.Count + " ; par famille : " + FamCounts() + " ; " + (int)sw.Elapsed.TotalSeconds + " s");
    string mode = args.Length > 0 ? args[0] : "witness";
    int[] k4 = ToInt(K4);
    if (mode == "witness") {
      Random rnd = new Random(2024); bool all = true;
      // (famille, p, side, alphabet)
      int[][] W = { new int[] { 0, 7, 0, 1 }, new int[] { 5, 11, 1, 0 }, new int[] { 4, 5, 1, 1 }, new int[] { 2, 9, 0, 0 }, new int[] { 3, 13, 1, 1 }, new int[] { 1, 3, 1, 0 } };
      foreach (int[] wv in W) {
        List<En> cand = new List<En>(); foreach (En e in ENS) if (e.fam == wv[0]) cand.Add(e); En en = cand[rnd.Next(cand.Count)];
        int fam = wv[0], p = wv[1], side = wv[2], a = wv[3];
        int[] mask = new int[26]; for (int i = 0; i < 26; i++) mask[i] = i; for (int i = 25; i > 0; i--) { int j = rnd.Next(i + 1); int t = mask[i]; mask[i] = mask[j]; mask[j] = t; }
        int[] key = new int[p]; for (int i = 0; i < p; i++) key[i] = rnd.Next(26);
        int[] C = new int[N]; for (int i = 0; i < N; i++) { int kxi = side == 0 ? en.ip[i] : en.jc[i]; C[en.T[i]] = ALPH[a][(mask[CTRL[i] - 'A'] + key[kxi % p]) % 26] - 'A'; }
        int[] kx = new int[24], v = new int[24]; int[] KI = side == 0 ? en.ip : en.jc; for (int q = 0; q < 24; q++) { kx[q] = KI[cribPos[q]]; v[q] = A2I[a][C[en.T[cribPos[q]]]]; }
        int r = Coh(v, kx, p); char[] s = Decode(en, side, a, p, C); bool okc = true; int det = 0; for (int i = 0; i < N; i++) if (s[i] != '.') { det++; if (s[i] != CTRL[i]) okc = false; }
        int nq; double sc = Score(s, out nq);
        // rang parmi tous les systemes coherents de la meme periode
        bool[] pt = new bool[PMAX + 1]; pt[p] = true; List<string> keep = new List<string>(); long ncoh = 0; double bs = -99; string bl = "";
        Pass2(C, pt, keep, ref ncoh, ref bs, ref bl, -99);
        bool found = false; foreach (string ln in keep) if (ln.Contains(en.lab + " side=" + side + " alph=" + (a == 0 ? "std" : "KA") + " p=" + p + "") && ln.Split(' ')[2] != null) { found = true; }
        SortDesc(keep); int rank = 0; for (int i = 0; i < keep.Count; i++) if (keep[i].Contains(en.lab + " side=" + side + " alph=" + (a == 0 ? "std" : "KA") + " p=" + p) ) { rank = i + 1; break; }
        bool ok = (r == 2) && okc && found; all &= ok;
        Console.WriteLine("TEMOIN " + FAMN[fam] + " p=" + p + " side=" + side + " alph=" + (a == 0 ? "std" : "KA") + " [" + en.lab + "] : coherent=" + r + " clair partiel correct=" + okc + " (" + det + " lettres, score " + sc.ToString("F2") + ", nq=" + nq + ") ; systemes coherents notes a p=" + p + " : " + keep.Count + ", rang du plante " + rank + " ; meilleur " + bs.ToString("F2") + " => " + (ok ? "RETROUVE" : "ECHEC"));
      }
      Console.WriteLine(all ? "TEMOINS : tous retrouves" : "TEMOINS : ECHEC");
      return;
    }
    if (mode == "scan") {
      int ns = int.Parse(args[1]); long tot = (long)ENS.Count * 4 * PMAX;
      long[,] c0; long[,] ck = Scan(k4, null, out c0); Console.WriteLine("K4 scanne : " + (int)sw.Elapsed.TotalSeconds + " s");
      File.WriteAllText("p1_k4.txt", FlatCounts(ck) + "\n" + FlatCounts(c0) + "\n");
      HashSet<int> done = new HashSet<int>(); if (File.Exists("p1_sh.txt")) foreach (string l in File.ReadAllLines("p1_sh.txt")) { string[] f = l.Split('\t'); if (f.Length >= 3) done.Add(int.Parse(f[0])); }
      for (int s = 0; s < ns; s++) { if (done.Contains(s)) continue; long[,] s0; long[,] cs = Scan(Shuffled(1000 + s), null, out s0);
        File.AppendAllText("p1_sh.txt", s + "\t" + FlatCounts(cs) + "\t" + FlatCounts(s0) + "\n"); Progress(s + 1, ns, "melanges (passe 1)"); }
      Console.WriteLine("fini " + (int)sw.Elapsed.TotalSeconds + " s"); return;
    }
    if (mode == "score") {
      // args : score <nbruit> <p1,p2,...>
      int ns = int.Parse(args[1]); bool[] pt = new bool[PMAX + 1]; foreach (string t in args[2].Split(',')) pt[int.Parse(t)] = true;
      List<string> keep = new List<string>(); long ncoh = 0; double bs = -99; string bl = "";
      Pass2(k4, pt, keep, ref ncoh, ref bs, ref bl, -7.0); SortDesc(keep);
      Console.WriteLine("K4 : coherents (injectifs) aux periodes testables " + ncoh + " ; notes retenues (nq>=8) " + keep.Count + " ; meilleure " + bs.ToString("F3") + " ; " + (int)sw.Elapsed.TotalSeconds + " s");
      File.WriteAllLines("p2_k4.txt", keep.GetRange(0, Math.Min(200, keep.Count)).ToArray());
      for (int i = 0; i < Math.Min(8, keep.Count); i++) Console.WriteLine("  " + keep[i]);
      for (int s = 0; s < ns; s++) { long nc = 0; double b = -99; string bl2 = ""; Pass2(Shuffled(1000 + s), pt, null, ref nc, ref b, ref bl2, 0);
        string o = "melange " + s + " : coherents " + nc + " meilleure note " + b.ToString("F3") + " | " + bl2; Console.WriteLine(o); File.AppendAllText("p2_sh.txt", o + "\n"); Progress(s + 1, ns, "melanges (passe 2)"); }
      return;
    }
  }
  static void SortDesc(List<string> l) { l.Sort(delegate (string x, string y) { double a = double.Parse(x.Substring(0, x.IndexOf(' ')), System.Globalization.CultureInfo.InvariantCulture), b = double.Parse(y.Substring(0, y.IndexOf(' ')), System.Globalization.CultureInfo.InvariantCulture); return b.CompareTo(a); }); }
  static string FamCounts() { int[] c = new int[NF]; foreach (En e in ENS) c[e.fam]++; StringBuilder sb = new StringBuilder(); for (int f = 0; f < NF; f++) sb.Append(FAMN[f] + "=" + c[f] + " "); return sb.ToString(); }
}
