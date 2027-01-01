// W6-R : transposition simple (liste W3-K/W4-K, 202 376) x cle courante lue dans les textes de la sculpture.
// Lit    : textes.txt (gen_textes.js), temoins.txt (temoins.js) pour la commande "temoin".
// Ecrit  : sur la console (rediriger vers temoin_log.txt / k4_log.txt / melange_log.txt), checkpoint_<nom>.txt,
//          avancement.txt (ligne "fait total libelle"), hit_<nom>.txt si un passage 24/24 apparait.
// Compiler : csc /nologo /optimize+ /platform:x64 /out:cle_courante.exe cle_courante.cs
// Lancer   : cle_courante.exe temoin 6 | cle_courante.exe k4 6 | cle_courante.exe melange 6 4   (4 melanges de K4)
// Principe : pour chaque transposition T, chaque forme (Vig/Beau/Var x alphabet std/KRYPTOS) et chaque mode
//   d'indexation (cle indexee par la position du clair i, ou du chiffre T[i]), la cle necessaire aux 24 positions
//   connues est determinee ; on cherche toutes les fenetres de 97 lettres (tous decalages de tous les textes)
//   dont les lettres a ces indices valent la cle necessaire. Code de la liste de transpositions : copie de stack2.cs.
using System; using System.Collections.Generic; using System.Diagnostics; using System.IO; using System.Text; using System.Threading; using System.Threading.Tasks;
class CleCourante {
  const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
  const string CTRL = "INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE";
  static readonly string[] ALPHS = { STD, KA };
  static readonly string[] FORMS = { "Vig", "Beau", "Var" };
  const int N = 97;
  static int[][] A2I = new int[2][];
  static int[] cribPos = new int[24]; static int[] cribLet = new int[24];
  static List<int[]> TS = new List<int[]>(); static List<string> TL = new List<string>();
  static HashSet<string> seen = new HashSet<string>(); static long nominal = 0;
  static byte[][] win = new byte[2][]; static int W; static List<string> winLab = new List<string>();
  static object LK = new object(); static List<string> HITS = new List<string>(); static long[] HIST = new long[25];
  static volatile bool stopFlag = false; static string root = "";

  // ---- liste de transpositions : copie de work/W4-K/stack2.cs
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

  // ---- fenetres de cle
  static void BuildWindows(string file) {
    HashSet<string> sw = new HashSet<string>(); List<string> ws = new List<string>(); int ntext = 0, nshort = 0;
    foreach (string line in File.ReadAllLines(file)) {
      string[] f = line.Split('\t'); if (f.Length < 2) continue; string t = f[1].Trim(); ntext++;
      if (t.Length < N) { nshort++; continue; }
      for (int s = 0; s + N <= t.Length; s++) { string sub = t.Substring(s, N); if (sw.Add(sub)) { ws.Add(sub); winLab.Add(f[0] + "@" + s); } }
    }
    W = ws.Count; Console.WriteLine("textes : " + ntext + " (dont " + nshort + " trop courts), fenetres de 97 lettres distinctes : " + W);
    for (int a = 0; a < 2; a++) {
      win[a] = new byte[N * W];
      for (int w = 0; w < W; w++) for (int idx = 0; idx < N; idx++) win[a][idx * W + w] = (byte)A2I[a][ws[w][idx] - 'A'];
    }
  }

  static void Hit(byte[] ct, int[] T, int a, int f, int mode, int w, string label, bool storeAll) {
    StringBuilder sb = new StringBuilder();
    for (int i = 0; i < N; i++) {
      int j = T[i]; int kidx = mode == 0 ? i : j; int kv = win[a][kidx * W + w]; int ac = A2I[a][ct[j]];
      int ap = f == 0 ? (ac - kv + 26) % 26 : f == 1 ? (kv - ac + 26) % 26 : (ac + kv) % 26;
      sb.Append(ALPHS[a][ap]);
    }
    lock (LK) { HITS.Add(sb.ToString() + " | " + label + " | " + FORMS[f] + "/" + (a == 0 ? "std" : "KRY") + " | cle indexee par " + (mode == 0 ? "clair" : "chiffre") + " | fenetre " + winLab[w]); }
    if (!storeAll) stopFlag = true;
  }

  static void SearchT(byte[] ct, int[] T, string label, long[] hist, bool storeAll) {
    int[] ii = new int[24], jj = new int[24], cc = new int[24], need = new int[24];
    for (int q = 0; q < 24; q++) { ii[q] = cribPos[q]; jj[q] = T[ii[q]]; cc[q] = ct[jj[q]]; }
    for (int a = 0; a < 2; a++) {
      int[] a2i = A2I[a]; byte[] b = win[a];
      for (int f = 0; f < 3; f++) {
        for (int q = 0; q < 24; q++) {
          int ac = a2i[cc[q]], ap = a2i[cribLet[q]];
          need[q] = f == 0 ? (ac - ap + 26) % 26 : f == 1 ? (ap + ac) % 26 : (ap - ac + 26) % 26;
        }
        for (int mode = 0; mode < 2; mode++) {
          int[] ix = mode == 0 ? ii : jj; int o0 = ix[0] * W; int n0 = need[0];
          for (int w = 0; w < W; w++) {
            if (b[o0 + w] != n0) continue;
            int n = 1; while (n < 24 && b[ix[n] * W + w] == need[n]) n++;
            hist[n]++;
            if (n == 24) Hit(ct, T, a, f, mode, w, label, storeAll);
          }
        }
      }
    }
  }

  static void WriteAvance(long done, long total, string name) {
    try { File.WriteAllText(root + "avancement.txt", done + " " + total + " transpositions (cle courante " + name + ")\n"); } catch (Exception) { }
  }

  static void Run(string name, string ctStr, int threads, bool storeAll, bool checkpoint) {
    byte[] ct = new byte[N]; for (int i = 0; i < N; i++) ct[i] = (byte)(ctStr[i] - 'A');
    Array.Clear(HIST, 0, 25); HITS.Clear(); stopFlag = false; Stopwatch sw = Stopwatch.StartNew();
    int total = TS.Count, block = 4000, start = 0; string cp = root + "checkpoint_" + name + ".txt";
    if (checkpoint && File.Exists(cp)) {
      string[] L = File.ReadAllLines(cp);
      if (L.Length >= 2 && L[0].StartsWith("v1 " + total + " " + W + " ")) {
        start = int.Parse(L[0].Split(' ')[3]); string[] h = L[1].Split(' '); for (int i = 0; i < 25; i++) HIST[i] = long.Parse(h[i]);
        for (int i = 2; i < L.Length; i++) if (L[i].Length > 0) HITS.Add(L[i]);
        Console.WriteLine("  reprise au bloc " + start + " (" + name + ")");
      }
    }
    ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
    for (int s0 = start; s0 < total && !stopFlag; s0 += block) {
      int s1 = Math.Min(total, s0 + block);
      Parallel.For(s0, s1, po, () => new long[25], (t, state, hist) => { SearchT(ct, TS[t], TL[t], hist, storeAll); return hist; },
        hist => { lock (LK) { for (int i = 0; i < 25; i++) HIST[i] += hist[i]; } });
      if (checkpoint) {
        StringBuilder sb = new StringBuilder(); sb.AppendLine("v1 " + total + " " + W + " " + s1);
        sb.AppendLine(string.Join(" ", Array.ConvertAll(HIST, x => x.ToString()))); foreach (string h in HITS) sb.AppendLine(h);
        File.WriteAllText(cp + ".tmp", sb.ToString()); File.Delete(cp); File.Move(cp + ".tmp", cp);
      }
      WriteAvance(s1, total, name);
      if ((s1 / block) % 10 == 0) Console.WriteLine("  " + name + " : " + s1 + "/" + total + " transpositions, " + (int)sw.Elapsed.TotalSeconds + " s");
    }
    double cfg = (double)total * 12.0 * W;
    Console.WriteLine(name + " : " + total + " transpositions x 12 formes/modes x " + W + " fenetres = " + cfg.ToString("E3") + " configurations, " + (int)sw.Elapsed.TotalSeconds + " s");
    long sum = 0; int best = 0; for (int q = 1; q <= 24; q++) { sum += HIST[q]; if (HIST[q] > 0) best = q; }
    Console.WriteLine("  1re lettre juste : " + sum + " (attendu naif " + (cfg / 26).ToString("E3") + ")");
    string hh = ""; for (int q = 3; q <= Math.Max(best, 3) && q <= 24; q++) hh += " " + q + ":" + HIST[q] + "(att " + (cfg * 25 / 26 / Math.Pow(26, q)).ToString("F2") + ")";
    Console.WriteLine("  lettres justes d'affilee exactement n -> nombre de configurations :" + hh);
    Console.WriteLine("  HISTOGRAMME " + name + " : " + string.Join(" ", Array.ConvertAll(HIST, x => x.ToString())));
    Console.WriteLine("  maximum : " + best + " lettres sur 24 ; passages 24/24 : " + HITS.Count);
  }

  static void Main(string[] a) {
    Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
    string cmd = a.Length > 0 ? a[0] : "temoin"; int th = a.Length > 1 ? int.Parse(a[1]) : 6;
    root = AppDomain.CurrentDomain.BaseDirectory;
    for (int x = 0; x < 2; x++) { A2I[x] = new int[26]; for (int i = 0; i < 26; i++) A2I[x][ALPHS[x][i] - 'A'] = i; }
    string w1 = "EASTNORTHEAST", w2 = "BERLINCLOCK"; int n = 0;
    for (int j = 0; j < w1.Length; j++) { cribPos[n] = 21 + j; cribLet[n] = w1[j] - 'A'; n++; }
    for (int j = 0; j < w2.Length; j++) { cribPos[n] = 63 + j; cribLet[n] = w2[j] - 'A'; n++; }
    for (int i = 0; i < 24; i++) if (CTRL[cribPos[i]] - 'A' != cribLet[i]) throw new Exception("CTRL ne porte pas les cribs");
    BuildTS(8, 48); Console.WriteLine("transpositions distinctes : " + TS.Count + " (" + nominal + " nominales)");
    BuildWindows(root + "textes.txt");
    if (cmd == "temoin") {
      int ok = 0, tot = 0;
      foreach (string line in File.ReadAllLines(root + "temoins.txt")) {
        string[] f = line.Split('\t'); if (f.Length < 4) continue; tot++;
        Console.WriteLine("TEMOIN " + f[0] + " : " + f[3] + "\n  chiffre " + f[1]);
        Run("temoin_" + f[0], f[1], th, true, false);
        bool found = false; foreach (string h in HITS) if (h.StartsWith(f[2])) { found = true; Console.WriteLine("  TROUVE : " + h.Substring(N + 3)); }
        Console.WriteLine("TEMOIN " + f[0] + (found ? " : RETROUVE" : " : ECHEC") + " (" + HITS.Count + " passage(s))"); if (found) ok++;
      }
      Console.WriteLine(ok == tot ? "TEMOINS : tous retrouves (" + ok + "/" + tot + ")" : "TEMOINS : ECHEC " + ok + "/" + tot);
    } else if (cmd == "k4") {
      Run("K4", K4, th, false, true);
      foreach (string h in HITS) Console.WriteLine("PASSAGE 24/24 : " + h);
      if (HITS.Count > 0) File.WriteAllLines(root + "hit_K4.txt", HITS.ToArray());
    } else if (cmd == "melange") {
      int k = a.Length > 2 ? int.Parse(a[2]) : 4;
      for (int s = 1; s <= k; s++) {
        Random r = new Random(1000 + s); char[] c = K4.ToCharArray();
        for (int i = N - 1; i > 0; i--) { int j = r.Next(i + 1); char t = c[i]; c[i] = c[j]; c[j] = t; }
        Run("melange" + s, new string(c), th, true, true);
        if (HITS.Count > 0) File.WriteAllLines(root + "hit_melange" + s + ".txt", HITS.ToArray());
      }
    }
  }
}
