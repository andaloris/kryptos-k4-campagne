// W3-K : empilement des cles de K1-K3 (PALIMPSEST, ABSCISSA, KRYPTOS) avec une transposition.
// 1 a 3 couches (Vigenere / Beaufort / Variante, alphabet std ou KRYPTOS, toutes phases de cle), appliquees dans
// l'ordre ; la transposition est inseree apres les m premieres couches (m = 0..k). Une couche placee avant la
// transposition est indexee par la position du clair, une couche placee apres par la position du chiffre.
// Cle entierement connue : test exact sur les 24 lettres, 26^-24 par hasard par configuration.
using System; using System.Collections.Generic; using System.Diagnostics; using System.Text; using System.Threading; using System.Threading.Tasks;
class Stack {
  const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
  const string CTRL = "INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE";
  static readonly string[] KEYS = { "PALIMPSEST", "ABSCISSA", "KRYPTOS" };
  static readonly int[] KOFF = { 0, 10, 18 };
  static readonly string[] FORMS = { "Vig", "Beau", "Var" };
  const int NL = 150, N = 97;
  const long PAR_T = 150L * 2 + 22500L * 3 + 3375000L * 4;
  static byte[] dec = new byte[NL * N * 26], enc = new byte[NL * N * 26];
  static int[] invStart = new int[N * 676 + 1]; static byte[] invList;
  static int[] cribPos = new int[24]; static byte[] cribLet = new byte[24];
  static string[] kpKey = new string[25]; static int[] kpPh = new int[25];
  static List<int[]> TS = new List<int[]>(); static List<string> TL = new List<string>();
  static HashSet<string> seen = new HashSet<string>(); static long nominal = 0;
  static long[] HIST = new long[25]; static object LK = new object(); static List<string> HITS = new List<string>(); static long done = 0;

  static int LId(int f, int a, int key, int ph) { return (f * 2 + a) * 25 + KOFF[key] + ph; }
  static string LName(int l) { int kp = l % 25, fa = l / 25; return FORMS[fa / 2] + "/" + (fa % 2 == 0 ? "std" : "KRY") + "/" + kpKey[kp] + "+" + kpPh[kp]; }

  static void Build() {
    int q = 0; for (int k = 0; k < 3; k++) for (int ph = 0; ph < KEYS[k].Length; ph++) { kpKey[q] = KEYS[k]; kpPh[q] = ph; q++; }
    for (int l = 0; l < NL; l++) {
      int kp = l % 25, fa = l / 25, f = fa / 2; string A = (fa % 2 == 0) ? STD : KA; string key = kpKey[kp]; int ph = kpPh[kp];
      for (int idx = 0; idx < N; idx++) {
        int kv = A.IndexOf(key[(idx + ph) % key.Length]);
        for (int c = 0; c < 26; c++) {
          int a = A.IndexOf((char)('A' + c));
          int y = f == 0 ? (a + kv) % 26 : f == 1 ? (kv - a + 26) % 26 : (a - kv + 26) % 26;
          int outc = A[y] - 'A';
          enc[(l * N + idx) * 26 + c] = (byte)outc; dec[(l * N + idx) * 26 + outc] = (byte)c;
        }
      }
    }
    int[] cnt = new int[N * 676];
    for (int l = 0; l < NL; l++) for (int idx = 0; idx < N; idx++) for (int c = 0; c < 26; c++) cnt[idx * 676 + c * 26 + dec[(l * N + idx) * 26 + c]]++;
    int s = 0; for (int b = 0; b < N * 676; b++) { invStart[b] = s; s += cnt[b]; }
    invStart[N * 676] = s; invList = new byte[s];
    int[] fill = new int[N * 676];
    for (int l = 0; l < NL; l++) for (int idx = 0; idx < N; idx++) for (int c = 0; c < 26; c++) { int b = idx * 676 + c * 26 + dec[(l * N + idx) * 26 + c]; invList[invStart[b] + fill[b]++] = (byte)l; }
    int n = 0; string w1 = "EASTNORTHEAST", w2 = "BERLINCLOCK";
    for (int j = 0; j < w1.Length; j++) { cribPos[n] = 21 + j; cribLet[n] = (byte)(w1[j] - 'A'); n++; }
    for (int j = 0; j < w2.Length; j++) { cribPos[n] = 63 + j; cribLet[n] = (byte)(w2[j] - 'A'); n++; }
  }

  // ---- transpositions : T[i] = position dans le chiffre de la lettre claire i
  static int[] Rot(int w, int sense) {
    int R = (N + w - 1) / w; int[] T = new int[N]; int k = 0;
    if (sense == 0) { for (int c = 0; c < w; c++) for (int r = R - 1; r >= 0; r--) { int i = r * w + c; if (i < N) T[i] = k++; } }
    else { for (int c = w - 1; c >= 0; c--) for (int r = 0; r < R; r++) { int i = r * w + c; if (i < N) T[i] = k++; } }
    return T;
  }
  static int[] Col(int w, int[] ord, int dir) {
    int R = (N + w - 1) / w; int[] T = new int[N]; int k = 0;
    for (int q = 0; q < w; q++) {
      int c = ord[q];
      if (dir == 0) { for (int r = 0; r < R; r++) { int i = r * w + c; if (i < N) T[i] = k++; } }
      else { for (int r = R - 1; r >= 0; r--) { int i = r * w + c; if (i < N) T[i] = k++; } }
    }
    return T;
  }
  static int[] Inv(int[] T) { int[] U = new int[N]; for (int i = 0; i < N; i++) U[T[i]] = i; return U; }
  static int[] Comp(int[] T1, int[] T2) { int[] T = new int[N]; for (int i = 0; i < N; i++) T[i] = T2[T1[i]]; return T; }
  static void AddT(int[] T, string label) {
    nominal++; char[] ch = new char[N]; for (int i = 0; i < N; i++) ch[i] = (char)(T[i] + 1);
    if (seen.Add(new string(ch))) { TS.Add(T); TL.Add(label); }
  }
  static void PermRec(int w, int[] ord, bool[] used, int d) {
    if (d == w) {
      for (int dir = 0; dir < 2; dir++) { int[] T = Col(w, ord, dir); string lab = "colonnes w=" + w + " ordre=" + string.Join(",", ord) + " sens=" + dir; AddT(T, lab + " T"); AddT(Inv(T), lab + " inverse"); }
      return;
    }
    for (int c = 0; c < w; c++) if (!used[c]) { used[c] = true; ord[d] = c; PermRec(w, ord, used, d + 1); used[c] = false; }
  }
  static void BuildTS(int wcol, int wrot) {
    int[] id = new int[N]; for (int i = 0; i < N; i++) id[i] = i; AddT(id, "aucune");
    for (int w = 2; w <= wrot; w++) for (int s = 0; s < 2; s++) { int[] T = Rot(w, s); string lab = "rotation w=" + w + " s=" + s; AddT(T, lab + " T"); AddT(Inv(T), lab + " inverse"); }
    for (int w1 = 2; w1 <= wrot; w1++) for (int s1 = 0; s1 < 2; s1++) {
      int[] A = Rot(w1, s1);
      for (int w2 = 2; w2 <= wrot; w2++) for (int s2 = 0; s2 < 2; s2++) { int[] T = Comp(A, Rot(w2, s2)); string lab = "double rotation w1=" + w1 + " s1=" + s1 + " w2=" + w2 + " s2=" + s2; AddT(T, lab + " T"); AddT(Inv(T), lab + " inverse"); }
    }
    for (int w = 2; w <= wcol; w++) PermRec(w, new int[w], new bool[w], 0);
    int[] pal = { 1, 7, 3, 2, 4, 0, 5, 6, 8, 9 };
    for (int dir = 0; dir < 2; dir++) { int[] T = Col(10, pal, dir); AddT(T, "colonnes PALIMPSEST sens=" + dir + " T"); AddT(Inv(T), "colonnes PALIMPSEST sens=" + dir + " inverse"); }
  }

  // ---- recherche
  static void Check(byte[] ct, int[] T, string label, int[] cj, byte[] cc, int[] ls, int k, int m, long[] hist) {
    int q = 1;
    for (; q < 24; q++) {
      int x = cc[q]; int i = cribPos[q], j = cj[q];
      for (int t = k - 1; t >= 0; t--) x = dec[(ls[t] * N + ((t < m) ? i : j)) * 26 + x];
      if (x != cribLet[q]) break;
    }
    hist[q]++;
    if (q == 24) {
      StringBuilder sb = new StringBuilder();
      for (int i = 0; i < N; i++) { int j = T[i]; int x = ct[j]; for (int t = k - 1; t >= 0; t--) x = dec[(ls[t] * N + ((t < m) ? i : j)) * 26 + x]; sb.Append((char)('A' + x)); }
      string names = ""; for (int t = 0; t < k; t++) names += (t > 0 ? " puis " : "") + LName(ls[t]);
      lock (LK) { HITS.Add(sb.ToString() + " | " + label + " | couches=" + k + " avant_transpo=" + m + " | " + names); }
    }
  }
  static void SearchT(byte[] ct, int[] T, string label, long[] hist) {
    int[] cj = new int[24]; byte[] cc = new byte[24];
    for (int q = 0; q < 24; q++) { cj[q] = T[cribPos[q]]; cc[q] = ct[cj[q]]; }
    int i0 = cribPos[0], j0 = cj[0], c0 = cc[0], p0 = cribLet[0];
    int[] ls = new int[3];
    for (int m = 0; m <= 1; m++) {
      int idx1 = (0 < m) ? i0 : j0; int b = idx1 * 676 + c0 * 26 + p0;
      for (int e = invStart[b]; e < invStart[b + 1]; e++) { ls[0] = invList[e]; Check(ct, T, label, cj, cc, ls, 1, m, hist); }
    }
    for (int m = 0; m <= 2; m++) {
      int idx2 = (1 < m) ? i0 : j0, idx1 = (0 < m) ? i0 : j0;
      for (int l2 = 0; l2 < NL; l2++) {
        int x2 = dec[(l2 * N + idx2) * 26 + c0]; int b = idx1 * 676 + x2 * 26 + p0; ls[1] = l2;
        for (int e = invStart[b]; e < invStart[b + 1]; e++) { ls[0] = invList[e]; Check(ct, T, label, cj, cc, ls, 2, m, hist); }
      }
    }
    for (int m = 0; m <= 3; m++) {
      int idx3 = (2 < m) ? i0 : j0, idx2 = (1 < m) ? i0 : j0, idx1 = (0 < m) ? i0 : j0;
      for (int l3 = 0; l3 < NL; l3++) {
        int x3 = dec[(l3 * N + idx3) * 26 + c0]; ls[2] = l3;
        for (int l2 = 0; l2 < NL; l2++) {
          int x2 = dec[(l2 * N + idx2) * 26 + x3]; int b = idx1 * 676 + x2 * 26 + p0; ls[1] = l2;
          for (int e = invStart[b]; e < invStart[b + 1]; e++) { ls[0] = invList[e]; Check(ct, T, label, cj, cc, ls, 3, m, hist); }
        }
      }
    }
  }
  static void Run(string name, string ctStr, int threads) {
    byte[] ct = new byte[N]; for (int i = 0; i < N; i++) ct[i] = (byte)(ctStr[i] - 'A');
    Array.Clear(HIST, 0, 25); HITS.Clear(); done = 0; Stopwatch sw = Stopwatch.StartNew(); int total = TS.Count;
    ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
    Parallel.For(0, total, po, () => new long[25], (t, state, hist) => {
      SearchT(ct, TS[t], TL[t], hist);
      long d = Interlocked.Increment(ref done);
      if (d % 20000 == 0) Console.WriteLine("  " + name + " : " + d + "/" + total + " transpositions, " + (int)sw.Elapsed.TotalSeconds + " s");
      return hist;
    }, hist => { lock (LK) { for (int i = 0; i < 25; i++) HIST[i] += hist[i]; } });
    double cfg = (double)total * PAR_T;
    Console.WriteLine(name + " : " + total + " transpositions distinctes x " + PAR_T + " empilements = " + cfg.ToString("E3") + " configurations, " + (int)sw.Elapsed.TotalSeconds + " s");
    long sum = 0; int best = 0; for (int q = 1; q <= 24; q++) { sum += HIST[q]; if (HIST[q] > 0) best = q; }
    Console.WriteLine("  ont passe la 1re lettre : " + sum + " (attendu par hasard " + (cfg / 26).ToString("E3") + ")");
    string h = ""; for (int q = 6; q <= best; q++) h += " " + q + ":" + HIST[q] + "(att " + (cfg * 25 / 26 / Math.Pow(26, q)).ToString("F1") + ")";
    Console.WriteLine("  lettres justes d'affilee -> nombre de configurations :" + h);
    Console.WriteLine("  maximum : " + best + " lettres sur 24 ; passages 24/24 : " + HITS.Count);
  }
  static string Plant(int[] T, int[] ls, int k, int m) {
    int[] x = new int[N]; for (int i = 0; i < N; i++) x[i] = CTRL[i] - 'A';
    for (int t = 0; t < m; t++) for (int i = 0; i < N; i++) x[i] = enc[(ls[t] * N + i) * 26 + x[i]];
    int[] y = new int[N]; for (int i = 0; i < N; i++) y[T[i]] = x[i];
    for (int t = m; t < k; t++) for (int j = 0; j < N; j++) y[j] = enc[(ls[t] * N + j) * 26 + y[j]];
    StringBuilder sb = new StringBuilder(); for (int j = 0; j < N; j++) sb.Append((char)('A' + y[j])); return sb.ToString();
  }
  static bool Witness(int num, string desc, int[] T, int[] ls, int k, int m, int threads) {
    string ct = Plant(T, ls, k, m); Console.WriteLine("TEMOIN " + num + " plante : " + desc + " -> " + ct);
    Run("temoin " + num, ct, threads);
    int ok = 0; foreach (string hline in HITS) if (hline.StartsWith(CTRL)) ok++;
    Console.WriteLine("TEMOIN " + num + (ok > 0 ? " : RETROUVE (" + ok + " description(s) donnent le clair exact)" : " : ECHEC"));
    if (HITS.Count > 0) Console.WriteLine("  ex. " + HITS[0].Substring(N + 3));
    return ok > 0;
  }
  static void Main(string[] a) {
    Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; Build();
    string cmd = a.Length > 0 ? a[0] : "temoin"; int th = a.Length > 1 ? int.Parse(a[1]) : 3;
    if (cmd == "temoin") {
      BuildTS(6, 20); Console.WriteLine("jeu reduit pour les temoins : " + TS.Count + " transpositions distinctes (" + nominal + " nominales)");
      bool ok1 = Witness(1, "double rotation w1=14 s1=0 w2=9 s2=1 ; Vig/KRY/PALIMPSEST+3 AVANT, puis Beau/std/ABSCISSA+5 et Var/KRY/KRYPTOS+2 APRES",
        Comp(Rot(14, 0), Rot(9, 1)), new int[] { LId(0, 1, 0, 3), LId(1, 0, 1, 5), LId(2, 1, 2, 2) }, 3, 1, th);
      bool ok2 = Witness(2, "colonnes w=6 ordre 3,0,5,1,4,2 sens 1 inverse ; Beau/KRY/KRYPTOS+4 puis Vig/std/PALIMPSEST+7, toutes deux AVANT",
        Inv(Col(6, new int[] { 3, 0, 5, 1, 4, 2 }, 1)), new int[] { LId(1, 1, 2, 4), LId(0, 0, 0, 7), 0 }, 2, 2, th);
      Console.WriteLine(ok1 && ok2 ? "TEMOINS : tous retrouves" : "TEMOINS : ECHEC");
    } else {
      BuildTS(8, 48); Console.WriteLine("K4 : " + TS.Count + " transpositions distinctes (" + nominal + " nominales)");
      Run("K4", K4, th);
      foreach (string hline in HITS) Console.WriteLine("PASSAGE 24/24 : " + hline);
    }
  }
}
