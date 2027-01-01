// W5-X test 2 : Gromark base 10 (amorces 5 chiffres), deux alphabets libres, recuit sur les quadgrammes (voir plan.md)
// Usage : g.exe <k4|witness|noise> <n> <restarts> <iters> [seed]
using System; using System.Collections.Generic; using System.Diagnostics; using System.IO; using System.Text; using System.Threading; using System.Threading.Tasks;
class G {
  const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
  const string CTRL = "INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE";
  const int N = 97;
  static int[] cribPos = new int[24], cribLet = new int[24];
  static float[] Q4; static int ONLY = 0;
  static int[] ToInt(string s) { int[] c = new int[s.Length]; for (int i = 0; i < c.Length; i++) c[i] = s[i] - 'A'; return c; }
  static void LoadQ(string path) { double tot = 0; double[] c = new double[26 * 26 * 26 * 26]; foreach (string l in File.ReadAllLines(path)) { string[] f = l.Split(' '); if (f.Length < 2 || f[0].Length != 4) continue; int ix = 0; foreach (char ch in f[0]) ix = ix * 26 + (ch - 'A'); double v = double.Parse(f[1], System.Globalization.CultureInfo.InvariantCulture); c[ix] = v; tot += v; }
    Q4 = new float[c.Length]; float qf = (float)Math.Log10(0.01 / tot); for (int i = 0; i < c.Length; i++) Q4[i] = c[i] > 0 ? (float)Math.Log10(c[i] / tot) : qf; }
  static int[] Expand(int pr, int n) { int[] k = new int[n]; for (int i = 4; i >= 0; i--) { k[i] = pr % 10; pr /= 10; } for (int i = 5; i < n; i++) k[i] = (k[i - 5] + k[i - 4]) % 10; return k; }
  static int Mod(int x, int m) { return ((x % m) + m) % m; }

  // ---- composantes du graphe clair/chiffre pour (ct, cle) ; retourne null si incoherent
  class Comp { public List<int> pl = new List<int>(), cl = new List<int>(); public List<int> ppot = new List<int>(), cpot = new List<int>(); }
  static List<Comp> Analyse(int[] ct, int[] k) {
    List<int>[] adjN = new List<int>[52], adjD = new List<int>[52]; for (int i = 0; i < 52; i++) { adjN[i] = new List<int>(); adjD[i] = new List<int>(); }
    for (int q = 0; q < 24; q++) { int p = cribLet[q], c = 26 + ct[cribPos[q]], d = k[cribPos[q]]; adjN[p].Add(c); adjD[p].Add(d); adjN[c].Add(p); adjD[c].Add(-d); }
    int[] comp = new int[52], pot = new int[52]; for (int i = 0; i < 52; i++) comp[i] = -1; List<Comp> res = new List<Comp>();
    for (int s = 0; s < 52; s++) { if (comp[s] >= 0 || adjN[s].Count == 0) continue; Comp C = new Comp(); int ci = res.Count; Stack<int> st = new Stack<int>(); st.Push(s); comp[s] = ci; pot[s] = 0; List<int> nodes = new List<int>(); nodes.Add(s);
      while (st.Count > 0) { int u = st.Pop(); for (int e = 0; e < adjN[u].Count; e++) { int v = adjN[u][e]; int pv = Mod(pot[u] + adjD[u][e], 26); if (comp[v] < 0) { comp[v] = ci; pot[v] = pv; st.Push(v); nodes.Add(v); } else if (pot[v] != pv) return null; } }
      int[] sp = new int[26], sc = new int[26];
      foreach (int u in nodes) { if (u < 26) { if (sp[pot[u]]++ > 0) return null; C.pl.Add(u); C.ppot.Add(pot[u]); } else { if (sc[pot[u]]++ > 0) return null; C.cl.Add(u - 26); C.cpot.Add(pot[u]); } }
      res.Add(C); }
    return res; }
  static bool Place(List<Comp> cs, int i, int[] off, bool[] usedP, bool[] usedC, Random rnd) {
    if (i == cs.Count) return true; int[] ord = new int[26]; for (int j = 0; j < 26; j++) ord[j] = j; for (int j = 25; j > 0; j--) { int r = rnd.Next(j + 1); int t = ord[j]; ord[j] = ord[r]; ord[r] = t; }
    Comp C = cs[i];
    foreach (int o in ord) { bool ok = true; foreach (int pp in C.ppot) if (usedP[(pp + o) % 26]) { ok = false; break; } if (ok) foreach (int cp in C.cpot) if (usedC[(cp + o) % 26]) { ok = false; break; } if (!ok) continue;
      foreach (int pp in C.ppot) usedP[(pp + o) % 26] = true; foreach (int cp in C.cpot) usedC[(cp + o) % 26] = true; off[i] = o;
      if (Place(cs, i + 1, off, usedP, usedC, rnd)) return true;
      foreach (int pp in C.ppot) usedP[(pp + o) % 26] = false; foreach (int cp in C.cpot) usedC[(cp + o) % 26] = false; }
    return false; }
  static bool Feasible(List<Comp> cs) { return Place(cs, 0, new int[cs.Count], new bool[26], new bool[26], new Random(1)); }

  class Res { public double sc = -1e9; public char[] plain; public int primer; }
  // recuit pour un (ct, cle, composantes) ; renvoie meilleur score total (somme log10 sur 94 quadgrammes) et clair
  static Res Anneal(int[] ct, int[] k, List<Comp> cs, int restarts, int iters, int seed) {
    Random rnd = new Random(seed); Res best = new Res();
    int nc = cs.Count;
    bool[] pinP = new bool[26], pinC = new bool[26]; foreach (Comp C in cs) { foreach (int x in C.pl) pinP[x] = true; foreach (int x in C.cl) pinC[x] = true; }
    List<int> freeP = new List<int>(), freeC = new List<int>(); for (int x = 0; x < 26; x++) { if (!pinP[x]) freeP.Add(x); if (!pinC[x]) freeC.Add(x); }
    int[] slotP = new int[26], apL = new int[26], pcS = new int[26], acL = new int[26];
    int[] sP2 = new int[26], aL2 = new int[26], pS2 = new int[26], cL2 = new int[26];
    int[] pl = new int[N]; int[] off = new int[nc];
    for (int rs = 0; rs < restarts; rs++) {
      // placement aleatoire faisable
      if (!Place(cs, 0, off, new bool[26], new bool[26], rnd)) return best;
      for (int i = 0; i < 26; i++) { apL[i] = -1; acL[i] = -1; }
      for (int c = 0; c < nc; c++) { Comp C = cs[c]; for (int j = 0; j < C.pl.Count; j++) { int s = (C.ppot[j] + off[c]) % 26; apL[s] = C.pl[j]; slotP[C.pl[j]] = s; } for (int j = 0; j < C.cl.Count; j++) { int s = (C.cpot[j] + off[c]) % 26; acL[s] = C.cl[j]; pcS[C.cl[j]] = s; } }
      { List<int> fs = new List<int>(); for (int s = 0; s < 26; s++) if (apL[s] < 0) fs.Add(s); for (int j = fs.Count - 1; j > 0; j--) { int r = rnd.Next(j + 1); int t = fs[j]; fs[j] = fs[r]; fs[r] = t; } for (int j = 0; j < freeP.Count; j++) { apL[fs[j]] = freeP[j]; slotP[freeP[j]] = fs[j]; } }
      { List<int> fs = new List<int>(); for (int s = 0; s < 26; s++) if (acL[s] < 0) fs.Add(s); for (int j = fs.Count - 1; j > 0; j--) { int r = rnd.Next(j + 1); int t = fs[j]; fs[j] = fs[r]; fs[r] = t; } for (int j = 0; j < freeC.Count; j++) { acL[fs[j]] = freeC[j]; pcS[freeC[j]] = fs[j]; } }
      double cur = Eval(ct, k, apL, pcS, pl);
      // verifie les 24 lettres connues
      for (int q = 0; q < 24; q++) if (pl[cribPos[q]] != cribLet[q]) throw new Exception("crib viole a l'initialisation");
      double T0 = 3.0, T1 = 0.15;
      for (int it = 0; it < iters; it++) {
        double T = T0 * Math.Pow(T1 / T0, (double)it / iters); int mv = rnd.Next(100);
        if (mv < 45 && freeP.Count > 1) { int a = freeP[rnd.Next(freeP.Count)], b = freeP[rnd.Next(freeP.Count)]; if (a == b) continue; int sa = slotP[a], sb = slotP[b]; apL[sa] = b; apL[sb] = a; slotP[a] = sb; slotP[b] = sa;
          double nw = Eval(ct, k, apL, pcS, pl); if (nw >= cur || rnd.NextDouble() < Math.Exp((nw - cur) / T)) cur = nw; else { apL[sa] = a; apL[sb] = b; slotP[a] = sa; slotP[b] = sb; } }
        else if (mv < 90 && freeC.Count > 1) { int a = freeC[rnd.Next(freeC.Count)], b = freeC[rnd.Next(freeC.Count)]; if (a == b) continue; int sa = pcS[a], sb = pcS[b]; pcS[a] = sb; pcS[b] = sa; acL[sa] = b; acL[sb] = a;
          double nw = Eval(ct, k, apL, pcS, pl); if (nw >= cur || rnd.NextDouble() < Math.Exp((nw - cur) / T)) cur = nw; else { pcS[a] = sa; pcS[b] = sb; acL[sa] = a; acL[sb] = b; } }
        else if (nc > 1) { // decalage d'une composante
          int c = rnd.Next(nc); int d = 1 + rnd.Next(25); Comp C = cs[c];
          Array.Copy(slotP, sP2, 26); Array.Copy(apL, aL2, 26); Array.Copy(pcS, pS2, 26); Array.Copy(acL, cL2, 26);
          if (!Shift(C, d, slotP, apL, pinP, true, rnd) || !Shift(C, d, pcS, acL, pinC, false, rnd)) { Array.Copy(sP2, slotP, 26); Array.Copy(aL2, apL, 26); Array.Copy(pS2, pcS, 26); Array.Copy(cL2, acL, 26); continue; }
          double nw = Eval(ct, k, apL, pcS, pl); if (nw >= cur || rnd.NextDouble() < Math.Exp((nw - cur) / T)) cur = nw; else { Array.Copy(sP2, slotP, 26); Array.Copy(aL2, apL, 26); Array.Copy(pS2, pcS, 26); Array.Copy(cL2, acL, 26); } }
        if (cur > best.sc) { best.sc = cur; Eval(ct, k, apL, pcS, pl); char[] s = new char[N]; for (int i = 0; i < N; i++) s[i] = (char)('A' + pl[i]); best.plain = s; }
      }
    }
    return best; }
  // decale les lettres epinglees de la composante C de d crans ; slotOf[lettre] -> case ; at[case] -> lettre ; plain=true : lettres claires
  static bool Shift(Comp C, int d, int[] slotOf, int[] at, bool[] pin, bool plain, Random rnd) {
    List<int> L = plain ? C.pl : C.cl; int n = L.Count; int[] oldS = new int[n], newS = new int[n]; bool[] inOld = new bool[26], inNew = new bool[26], own = new bool[26];
    for (int j = 0; j < n; j++) { oldS[j] = slotOf[L[j]]; newS[j] = (oldS[j] + d) % 26; inOld[oldS[j]] = true; inNew[newS[j]] = true; own[L[j]] = true; }
    List<int> disp = new List<int>(), vac = new List<int>();
    for (int j = 0; j < n; j++) { int s = newS[j]; if (inOld[s]) continue; int x = at[s]; if (pin[x]) return false; disp.Add(x); }
    for (int j = 0; j < n; j++) if (!inNew[oldS[j]]) vac.Add(oldS[j]);
    if (disp.Count != vac.Count) return false;
    for (int j = vac.Count - 1; j > 0; j--) { int r = rnd.Next(j + 1); int t = vac[j]; vac[j] = vac[r]; vac[r] = t; }
    for (int j = 0; j < disp.Count; j++) { slotOf[disp[j]] = vac[j]; at[vac[j]] = disp[j]; }
    for (int j = 0; j < n; j++) { slotOf[L[j]] = newS[j]; at[newS[j]] = L[j]; }
    return true; }
  static double Eval(int[] ct, int[] k, int[] apL, int[] pcS, int[] pl) {
    for (int i = 0; i < N; i++) { int s = pcS[ct[i]] - k[i]; if (s < 0) s += 26; pl[i] = apL[s]; }
    double t = 0; for (int i = 0; i + 4 <= N; i++) t += Q4[((pl[i] * 26 + pl[i + 1]) * 26 + pl[i + 2]) * 26 + pl[i + 3]]; return t; }

  // ---- pipeline : primers coherents puis recuit
  static List<int> Primers(int[] ct) { List<int> r = new List<int>(); for (int pr = 1; pr < 100000; pr++) { int[] k = Expand(pr, N); List<Comp> cs = Analyse(ct, k); if (cs == null) continue; if (Feasible(cs)) r.Add(pr); } return r; }
  static Res Pipeline(int[] ct, int restarts, int iters, int seed, List<int> primers, Dictionary<int, double> perPrimer) {
    Res best = new Res(); object lk = new object(); ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = 3;
    if (ONLY > 0) { List<int> f = new List<int>(); foreach (int x in primers) if (x == ONLY) f.Add(x); primers = f; }
    List<int[]> jobs = new List<int[]>(); foreach (int pr0 in primers) { if (primers.Count == 1) { for (int j = 0; j < 3; j++) jobs.Add(new int[] { pr0, j, restarts / 3 }); } else jobs.Add(new int[] { pr0, 0, restarts }); }
    Parallel.ForEach(jobs, po, delegate (int[] jb) { int pr = jb[0]; int[] k = Expand(pr, N); List<Comp> cs = Analyse(ct, k); Res r = Anneal(ct, k, cs, jb[2], iters, seed + pr + 7919 * jb[1]); r.primer = pr;
      lock (lk) { if (perPrimer != null && (!perPrimer.ContainsKey(pr) || perPrimer[pr] < r.sc)) perPrimer[pr] = r.sc; if (r.sc > best.sc) best = r; } });
    return best; }
  static string Fmt(double sum) { return (sum / 94.0).ToString("F3", System.Globalization.CultureInfo.InvariantCulture); }
  static int Match(char[] a, string b) { int m = 0; for (int i = 0; i < N; i++) if (a[i] == b[i]) m++; return m; }
  static int[] Rnd26(Random rnd) { int[] a = new int[26]; for (int i = 0; i < 26; i++) a[i] = i; for (int i = 25; i > 0; i--) { int j = rnd.Next(i + 1); int t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  static void Progress(string f, long done, long total, string lab) { try { File.WriteAllText(f, done + " " + total + " " + lab + "\n"); } catch (Exception) { } }

  static void Main(string[] args) {
    Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
    string w1 = "EASTNORTHEAST", w2 = "BERLINCLOCK"; int n0 = 0;
    for (int j = 0; j < 13; j++) { cribPos[n0] = 21 + j; cribLet[n0] = w1[j] - 'A'; n0++; }
    for (int j = 0; j < 11; j++) { cribPos[n0] = 63 + j; cribLet[n0] = w2[j] - 'A'; n0++; }
    LoadQ("../../work/W2-P4/quadgrams.txt");
    string mode = args[0]; int n = int.Parse(args[1]); int restarts = int.Parse(args[2]); int iters = int.Parse(args[3]); int seed = args.Length > 4 ? int.Parse(args[4]) : 1; if (args.Length > 6) ONLY = int.Parse(args[6]);
    int[] k4 = ToInt(K4); Stopwatch sw = Stopwatch.StartNew();
    List<int> p39 = Primers(k4); Console.WriteLine("amorces coherentes sur K4 : " + p39.Count + " (" + (int)sw.Elapsed.TotalSeconds + " s)");
    double ctrlSc; { int[] pc = ToInt(CTRL); double t = 0; for (int i = 0; i + 4 <= N; i++) t += Q4[((pc[i] * 26 + pc[i + 1]) * 26 + pc[i + 2]) * 26 + pc[i + 3]]; ctrlSc = t; }
    Console.WriteLine("note du clair de controle : " + Fmt(ctrlSc) + " ; restarts=" + restarts + " iters=" + iters);
    if (mode == "k4") {
      Dictionary<int, double> pp = new Dictionary<int, double>(); Res b = Pipeline(k4, restarts, iters, seed, p39, pp);
      List<KeyValuePair<int, double>> l = new List<KeyValuePair<int, double>>(pp); l.Sort(delegate (KeyValuePair<int, double> x, KeyValuePair<int, double> y) { return y.Value.CompareTo(x.Value); });
      Console.WriteLine("K4 : meilleur " + Fmt(b.sc) + " amorce " + b.primer.ToString("D5") + " : " + new string(b.plain));
      StringBuilder sb = new StringBuilder(); for (int i = 0; i < l.Count; i++) sb.Append(l[i].Key.ToString("D5") + "=" + Fmt(l[i].Value) + " "); Console.WriteLine("par amorce : " + sb); return; }
    if (mode == "witness") {
      Random rnd = new Random(777 + seed);
      for (int w = 0; w < n; w++) {
        int pr = p39[rnd.Next(p39.Count)]; if (args.Length > 5) pr = int.Parse(args[5]); int[] k = Expand(pr, N); int[] ap = Rnd26(rnd), ac = Rnd26(rnd); // ap[slot]=lettre ; ac[slot]=lettre
        int[] apS = new int[26], acS = new int[26]; for (int i = 0; i < 26; i++) { apS[ap[i]] = i; acS[ac[i]] = i; }
        int[] ct = new int[N]; for (int i = 0; i < N; i++) ct[i] = ac[(apS[CTRL[i] - 'A'] + k[i]) % 26];
        List<int> pw = Primers(ct); int ncons = pw.Count; if (pw.Count > 39) { List<int> sub = new List<int>(); sub.Add(pr); List<int> oth = new List<int>(pw); oth.Remove(pr); for (int j = oth.Count - 1; j > 0; j--) { int r = rnd.Next(j + 1); int t = oth[j]; oth[j] = oth[r]; oth[r] = t; } for (int j = 0; j < 38; j++) sub.Add(oth[j]); pw = sub; }
        Dictionary<int, double> pp = new Dictionary<int, double>(); Res b = Pipeline(ct, restarts, iters, seed * 100 + w, pw, pp);
        bool has = pw.Contains(pr); double tsc = pp.ContainsKey(pr) ? pp[pr] : -999; int mt = Match(b.plain, CTRL); int mtt = 0;
        Console.WriteLine("TEMOIN " + w + " amorce vraie " + pr.ToString("D5") + " (dans l'ensemble coherent : " + has + ", " + ncons + " amorces coherentes, " + pw.Count + " recuites) : meilleur " + Fmt(b.sc) + " amorce " + b.primer.ToString("D5") + ", lettres justes " + mt + "/97 ; note de l'amorce vraie " + Fmt(tsc) + " ; clair " + new string(b.plain) + " ; " + (int)sw.Elapsed.TotalSeconds + " s");
        Progress("avancement_g.txt", w + 1, n, "temoins Gromark"); }
      return; }
    if (mode == "noise") {
      for (int s = 0; s < n; s++) {
        Random rnd = new Random(5000 + s); int[] ct = (int[])k4.Clone(); List<int> idx = new List<int>(); bool[] cr = new bool[N]; foreach (int p in cribPos) cr[p] = true; for (int i = 0; i < N; i++) if (!cr[i]) idx.Add(i);
        List<int> vals = new List<int>(); foreach (int i in idx) vals.Add(ct[i]); for (int i = vals.Count - 1; i > 0; i--) { int j = rnd.Next(i + 1); int t = vals[i]; vals[i] = vals[j]; vals[j] = t; } for (int i = 0; i < idx.Count; i++) ct[idx[i]] = vals[i];
        List<int> pn = Primers(ct); Res b = Pipeline(ct, restarts, iters, seed * 100 + s, pn, null);
        string o = "BRUIT " + s + " : amorces " + pn.Count + " meilleur " + Fmt(b.sc) + " amorce " + b.primer.ToString("D5") + " " + new string(b.plain); Console.WriteLine(o + " ; " + (int)sw.Elapsed.TotalSeconds + " s"); File.AppendAllText("g_bruit.txt", o + "\n");
        Progress("avancement_g.txt", s + 1, n, "bruit Gromark"); }
      return; }
  }
}

