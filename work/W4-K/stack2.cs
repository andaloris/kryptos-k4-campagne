// W4-K : une ou deux couches a mot-cle (liste mots.txt) empilees avec une transposition placee a tout rang.
// Meme principe que work/W3-K/stack.cs ; tables indexees (position, couche, lettre) pour rester dans le cache.
using System; using System.Collections.Generic; using System.Diagnostics; using System.IO; using System.Text; using System.Threading; using System.Threading.Tasks;
class Stack2 {
  const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
  const string CTRL = "INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE";
  static readonly string[] FORMS = { "Vig", "Beau", "Var" };
  const int N = 97;
  static string[] KW; static int NKP, NL; static int[] kpKey, kpPh;
  static byte[] dec, enc; static int[] invStart; static ushort[] invList;
  static int[] cribPos = new int[24]; static byte[] cribLet = new byte[24];
  static List<int[]> TS = new List<int[]>(); static List<string> TL = new List<string>();
  static HashSet<string> seen = new HashSet<string>(); static long nominal = 0;
  static long[] HIST = new long[25]; static object LK = new object(); static List<string> HITS = new List<string>(); static long done = 0;

  static int LId(int f, int a, string word, int ph) { for (int kp = 0; kp < NKP; kp++) if (KW[kpKey[kp]] == word && kpPh[kp] == ph) return (f * 2 + a) * NKP + kp; throw new Exception("mot absent : " + word); }
  static string LName(int l) { int kp = l % NKP, fa = l / NKP; return FORMS[fa / 2] + "/" + (fa % 2 == 0 ? "std" : "KRY") + "/" + KW[kpKey[kp]] + "+" + kpPh[kp]; }

  static void Build(string file) {
    List<string> ws = new List<string>(); foreach (string line in File.ReadAllLines(file)) { string w = line.Trim().ToUpper(); if (w.Length > 0) ws.Add(w); }
    KW = ws.ToArray(); NKP = 0; foreach (string w in KW) NKP += w.Length; NL = 6 * NKP;
    kpKey = new int[NKP]; kpPh = new int[NKP]; int q = 0;
    for (int k = 0; k < KW.Length; k++) for (int ph = 0; ph < KW[k].Length; ph++) { kpKey[q] = k; kpPh[q] = ph; q++; }
    dec = new byte[N * NL * 26]; enc = new byte[N * NL * 26];
    for (int l = 0; l < NL; l++) {
      int kp = l % NKP, fa = l / NKP, f = fa / 2; string A = (fa % 2 == 0) ? STD : KA; string key = KW[kpKey[kp]]; int ph = kpPh[kp];
      for (int idx = 0; idx < N; idx++) {
        int kv = A.IndexOf(key[(idx + ph) % key.Length]); int b0 = (idx * NL + l) * 26;
        for (int c = 0; c < 26; c++) {
          int a = A.IndexOf((char)('A' + c));
          int y = f == 0 ? (a + kv) % 26 : f == 1 ? (kv - a + 26) % 26 : (a - kv + 26) % 26;
          int outc = A[y] - 'A'; enc[b0 + c] = (byte)outc; dec[b0 + outc] = (byte)c;
        }
      }
    }
    int[] cnt = new int[N * 676]; invStart = new int[N * 676 + 1];
    for (int idx = 0; idx < N; idx++) for (int l = 0; l < NL; l++) for (int c = 0; c < 26; c++) cnt[idx * 676 + c * 26 + dec[(idx * NL + l) * 26 + c]]++;
    int s = 0; for (int b = 0; b < N * 676; b++) { invStart[b] = s; s += cnt[b]; }
    invStart[N * 676] = s; invList = new ushort[s]; int[] fill = new int[N * 676];
    for (int idx = 0; idx < N; idx++) for (int l = 0; l < NL; l++) for (int c = 0; c < 26; c++) { int b = idx * 676 + c * 26 + dec[(idx * NL + l) * 26 + c]; invList[invStart[b] + fill[b]++] = (ushort)l; }
    int n = 0; string w1 = "EASTNORTHEAST", w2 = "BERLINCLOCK";
    for (int j = 0; j < w1.Length; j++) { cribPos[n] = 21 + j; cribLet[n] = (byte)(w1[j] - 'A'); n++; }
    for (int j = 0; j < w2.Length; j++) { cribPos[n] = 63 + j; cribLet[n] = (byte)(w2[j] - 'A'); n++; }
  }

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

  static void Check(byte[] ct, int[] T, string label, int[] cj, byte[] cc, int[] ls, int k, int m, long[] hist) {
    int q = 1;
    for (; q < 24; q++) {
      int x = cc[q]; int i = cribPos[q], j = cj[q];
      for (int t = k - 1; t >= 0; t--) x = dec[(((t < m) ? i : j) * NL + ls[t]) * 26 + x];
      if (x != cribLet[q]) break;
    }
    hist[q]++;
    if (q == 24) {
      StringBuilder sb = new StringBuilder();
      for (int i = 0; i < N; i++) { int j = T[i]; int x = ct[j]; for (int t = k - 1; t >= 0; t--) x = dec[(((t < m) ? i : j) * NL + ls[t]) * 26 + x]; sb.Append((char)('A' + x)); }
      string names = ""; for (int t = 0; t < k; t++) names += (t > 0 ? " puis " : "") + LName(ls[t]);
      lock (LK) { HITS.Add(sb.ToString() + " | " + label + " | couches=" + k + " avant_transpo=" + m + " | " + names); }
    }
  }
  static void SearchT(byte[] ct, int[] T, string label, long[] hist) {
    int[] cj = new int[24]; byte[] cc = new byte[24];
    for (int q = 0; q < 24; q++) { cj[q] = T[cribPos[q]]; cc[q] = ct[cj[q]]; }
    int i0 = cribPos[0], j0 = cj[0], c0 = cc[0], p0 = cribLet[0];
    int[] ls = new int[2];
    for (int m = 0; m <= 1; m++) {
      int idx1 = (0 < m) ? i0 : j0; int b = idx1 * 676 + c0 * 26 + p0;
      for (int e = invStart[b]; e < invStart[b + 1]; e++) { ls[0] = invList[e]; Check(ct, T, label, cj, cc, ls, 1, m, hist); }
    }
    for (int m = 0; m <= 2; m++) {
      int idx2 = (1 < m) ? i0 : j0, idx1 = (0 < m) ? i0 : j0;
      for (int l2 = 0; l2 < NL; l2++) {
        int x2 = dec[(idx2 * NL + l2) * 26 + c0]; int b = idx1 * 676 + x2 * 26 + p0; ls[1] = l2;
        for (int e = invStart[b]; e < invStart[b + 1]; e++) { ls[0] = invList[e]; Check(ct, T, label, cj, cc, ls, 2, m, hist); }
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
      if (d % 2000 == 0) Console.WriteLine("  " + name + " : " + d + "/" + total + " transpositions, " + (int)sw.Elapsed.TotalSeconds + " s");
      return hist;
    }, hist => { lock (LK) { for (int i = 0; i < 25; i++) HIST[i] += hist[i]; } });
    double parT = (double)NL * 2 + (double)NL * NL * 3, cfg = total * parT;
    Console.WriteLine(name + " : " + total + " transpositions distinctes x " + parT.ToString("E3") + " empilements = " + cfg.ToString("E3") + " configurations, " + (int)sw.Elapsed.TotalSeconds + " s");
    long sum = 0; int best = 0; for (int q = 1; q <= 24; q++) { sum += HIST[q]; if (HIST[q] > 0) best = q; }
    Console.WriteLine("  ont passe la 1re lettre : " + sum + " (attendu par hasard " + (cfg / 26).ToString("E3") + ")");
    string h = ""; for (int q = 6; q <= Math.Min(best, 11); q++) h += " " + q + ":" + HIST[q] + "(att " + (cfg * 25 / 26 / Math.Pow(26, q)).ToString("F1") + ")";
    Console.WriteLine("  lettres justes d'affilee -> nombre de configurations :" + h);
    Console.WriteLine("  maximum : " + best + " lettres sur 24 ; passages 24/24 : " + HITS.Count);
  }
  static string Plant(int[] T, int[] ls, int k, int m) {
    int[] x = new int[N]; for (int i = 0; i < N; i++) x[i] = CTRL[i] - 'A';
    for (int t = 0; t < m; t++) for (int i = 0; i < N; i++) x[i] = enc[(i * NL + ls[t]) * 26 + x[i]];
    int[] y = new int[N]; for (int i = 0; i < N; i++) y[T[i]] = x[i];
    for (int t = m; t < k; t++) for (int j = 0; j < N; j++) y[j] = enc[(j * NL + ls[t]) * 26 + y[j]];
    StringBuilder sb = new StringBuilder(); for (int j = 0; j < N; j++) sb.Append((char)('A' + y[j])); return sb.ToString();
  }
  static bool Witness(int num, string desc, int[] T, int[] ls, int k, int m, int threads) {
    string ct = Plant(T, ls, k, m); Console.WriteLine("TEMOIN " + num + " plante : " + desc + " -> " + ct);
    Run("temoin " + num, ct, threads);
    int ok = 0; foreach (string hline in HITS) if (hline.StartsWith(CTRL)) ok++;
    Console.WriteLine("TEMOIN " + num + (ok > 0 ? " : RETROUVE (" + ok + " description(s) donnent le clair exact, " + HITS.Count + " passage(s) en tout)" : " : ECHEC"));
    if (HITS.Count > 0) Console.WriteLine("  ex. " + HITS[0].Substring(N + 3));
    return ok > 0;
  }
  static void Main(string[] a) {
    Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
    string cmd = a.Length > 0 ? a[0] : "temoin"; int th = a.Length > 1 ? int.Parse(a[1]) : 3;
    Build(a.Length > 2 ? a[2] : "mots.txt");
    Console.WriteLine(KW.Length + " mots, " + NKP + " couples (mot, phase), " + NL + " couches possibles");
    if (cmd == "temoin") {
      BuildTS(5, 12); Console.WriteLine("jeu reduit pour les temoins : " + TS.Count + " transpositions distinctes (" + nominal + " nominales)");
      bool ok1 = Witness(1, "double rotation w1=11 s1=0 w2=9 s2=1 ; Vig/KRY/SHADOW+2 AVANT puis Beau/std/LANGLEY+4 APRES",
        Comp(Rot(11, 0), Rot(9, 1)), new int[] { LId(0, 1, "SHADOW", 2), LId(1, 0, "LANGLEY", 4) }, 2, 1, th);
      bool ok2 = Witness(2, "colonnes w=5 ordre 3,0,4,1,2 sens 1 inverse ; Var/KRY/INVISIBLE+5 puis Vig/std/CLOCK+1, toutes deux APRES",
        Inv(Col(5, new int[] { 3, 0, 4, 1, 2 }, 1)), new int[] { LId(2, 1, "INVISIBLE", 5), LId(0, 0, "CLOCK", 1) }, 2, 0, th);
      Console.WriteLine(ok1 && ok2 ? "TEMOINS : tous retrouves" : "TEMOINS : ECHEC");
    } else {
      BuildTS(8, 48); Console.WriteLine("K4 : " + TS.Count + " transpositions distinctes (" + nominal + " nominales)");
      Run("K4", K4, th);
      foreach (string hline in HITS) Console.WriteLine("PASSAGE 24/24 : " + hline);
    }
  }
}
