// W9-Q faisab.cs : PARTIE 1, faisabilité exacte d'un Quagmire à UN alphabet libre A et clé périodique.
// Types : 0 QI-std, 1 QI-KRY, 2 QII-std, 3 QII-KRY (formes D et S équivalentes à alphabet libre), 4 QIII-D, 5 QIII-S.
//   QI  : s(C) - a(P) = k[r]  -> x(P) - z(r) = s(C)            (union-find à potentiels, injectivité, placement)
//   QII : a(C) - s(P) = k[r]  -> x(C) - z(r) = s(P)
//   QIII-D : a(C) - a(P) = k[r] ; QIII-S : a(C) + a(P) = k[r]  (recherche exhaustive + propagation, symétries affines)
// Compiler : csc /nologo /optimize+ /platform:x64 /out:faisab.exe faisab.cs
// Lancer   : faisab.exe k4 <chiffres.txt> <jeux.txt> <sortie.tsv> <nfils> [types=0,1,2,3,4,5] [pmin] [pmax] [limite_noeuds=2e8] [lite : melanges au jeu de base seulement]
//            faisab.exe temoins <temoins.txt> <jeux.txt> <sortie.tsv>   (jeu de base ; type et p du témoin)
// Sortie k4 : une ligne par (type, p, jeu, chiffre) : type p jeu chiffre res(0 impossible,1 faisable,2 indetermine) noeuds
// Reprise : les (type, p) deja dans avancement_faisab_fait.txt sont sautes.
// Compteur : une ligne par (type, p) terminé ajoutée à avancement_faisab_fait.txt.
using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Threading; using System.Threading.Tasks;

class F {
  const string AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  public struct Pair { public int idx, p, c; }
  static long NODELIM = 200000000L; static bool LITE = false;

  // ---------- QI / QII : union-find
  static int FeasUF(Pair[] ps, int p, int type) {
    string S = (type == 0 || type == 2) ? AZ : KRY; bool qi = type < 2;
    int N = 26 + p; int[] par = new int[N], pot = new int[N];
    for (int i = 0; i < N; i++) { par[i] = i; pot[i] = 0; }
    Func<int, int> find = null;
    find = delegate (int x) { if (par[x] == x) return x; int r = find(par[x]); pot[x] = (pot[x] + pot[par[x]]) % 26; par[x] = r; return r; };
    bool[] used = new bool[26];
    foreach (Pair q in ps) {
      int L = qi ? q.p : q.c; int v = qi ? S.IndexOf((char)('A' + q.c)) : S.IndexOf((char)('A' + q.p));
      int a = L, b = 26 + (q.idx % p); used[L] = true;
      // val(a) - val(b) = v
      int ra = find(a), rb = find(b); int pa = pot[a], pb = pot[b];
      if (ra == rb) { if (((pa - pb - v) % 26 + 26) % 26 != 0) return 0; }
      else { par[ra] = rb; pot[ra] = ((v - pa + pb) % 26 + 26) % 26; }
    }
    // composantes : masques d'offsets des lettres
    Dictionary<int, int> masks = new Dictionary<int, int>();
    for (int L = 0; L < 26; L++) if (used[L]) {
      int r = find(L); int o = pot[L] % 26; int m; masks.TryGetValue(r, out m);
      if ((m >> o & 1) != 0) return 0; masks[r] = m | (1 << o);
    }
    int[] ms = masks.Values.OrderByDescending(x => Pop(x)).ToArray();
    return Place(ms, 0, 0, true) ? 1 : 0;
  }
  static int Pop(int x) { int c = 0; while (x != 0) { c++; x &= x - 1; } return c; }
  static int Rot(int m, int t) { return ((m << t) | (m >> (26 - t))) & ((1 << 26) - 1); }
  static bool Place(int[] ms, int k, int occ, bool first) {
    if (k == ms.Length) return true;
    for (int t = 0; t < (first ? 1 : 26); t++) { int r = t == 0 ? ms[k] : Rot(ms[k], t); if ((r & occ) == 0 && Place(ms, k + 1, occ | r, false)) return true; }
    return false;
  }

  // ---------- QIII : CSP
  class Csp {
    public int nC; public int[] cl, pl, rk; public bool sform; public int p;
    public int[] a = new int[26], k; public int used; public long nodes;
    public List<int>[] byL = new List<int>[26]; public List<int>[] byR;
    public int[] trail = new int[1000]; public int tn;
    public bool[] inv = new bool[26]; public int[] order;
    public Csp(Pair[] ps, int p_, bool s) {
      p = p_; sform = s; nC = ps.Length; cl = new int[nC]; pl = new int[nC]; rk = new int[nC]; k = new int[p];
      byR = new List<int>[p]; for (int r = 0; r < p; r++) { byR[r] = new List<int>(); k[r] = -1; }
      for (int L = 0; L < 26; L++) { byL[L] = new List<int>(); a[L] = -1; }
      for (int i = 0; i < nC; i++) { cl[i] = ps[i].c; pl[i] = ps[i].p; rk[i] = ps[i].idx % p; byL[cl[i]].Add(i); if (pl[i] != cl[i]) byL[pl[i]].Add(i); byR[rk[i]].Add(i); inv[cl[i]] = true; inv[pl[i]] = true; }
    }
    // valeurs codées : trail entries = L (0..25) pour lettres, 100+r pour cles
    bool SetL(int L, int v, Queue<int> q) { if (a[L] >= 0) return a[L] == v; if ((used >> v & 1) != 0) return false; a[L] = v; used |= 1 << v; trail[tn++] = L; q.Enqueue(L); return true; }
    bool SetK(int r, int v, Queue<int> q) { if (k[r] >= 0) return k[r] == v; k[r] = v; trail[tn++] = 100 + r; q.Enqueue(100 + r); return true; }
    void Undo(int to) { while (tn > to) { int e = trail[--tn]; if (e < 100) { used &= ~(1 << a[e]); a[e] = -1; } else k[e - 100] = -1; } }
    static int M(int x) { x %= 26; return x < 0 ? x + 26 : x; }
    public bool Check(int i, Queue<int> q) {
      int C = cl[i], P = pl[i], r = rk[i]; int ac = a[C], ap = a[P], kr = k[r];
      if (C == P) {
        if (!sform) return SetK(r, 0, q);
        if (ac >= 0) return SetK(r, M(2 * ac), q);
        return true; // 2a = k : verifie plus tard
      }
      int unk = (ac < 0 ? 1 : 0) + (ap < 0 ? 1 : 0) + (kr < 0 ? 1 : 0);
      if (unk >= 2) return true;
      if (!sform) { // ac - ap = kr
        if (kr < 0) return SetK(r, M(ac - ap), q);
        if (ac < 0) return SetL(C, M(ap + kr), q);
        if (ap < 0) return SetL(P, M(ac - kr), q);
        return M(ac - ap) == kr;
      } else { // ac + ap = kr
        if (kr < 0) return SetK(r, M(ac + ap), q);
        if (ac < 0) return SetL(C, M(kr - ap), q);
        if (ap < 0) return SetL(P, M(kr - ac), q);
        return M(ac + ap) == kr;
      }
    }
    public bool Prop(Queue<int> q) {
      while (q.Count > 0) {
        int e = q.Dequeue(); List<int> lst = e < 100 ? byL[e] : byR[e - 100];
        foreach (int i in lst) if (!Check(i, q)) { q.Clear(); return false; }
      }
      return true;
    }
    int PickLetter() {
      int best = -1, bs = -1;
      for (int L = 0; L < 26; L++) if (inv[L] && a[L] < 0) {
        int s = 0; foreach (int i in byL[L]) { int o = cl[i] == L ? pl[i] : cl[i]; s += 1 + (k[rk[i]] >= 0 ? 4 : 0) + (o != L && a[o] >= 0 ? 2 : 0); }
        if (s > bs) { bs = s; best = L; }
      }
      return best;
    }
    public int Solve(int depth) {
      if (++nodes > NODELIM) return 2;
      int L = PickLetter();
      if (L < 0) { // toutes les lettres posees ; verifier C==P en forme S
        for (int i = 0; i < nC; i++) if (cl[i] == pl[i] && sform && k[rk[i]] != M(2 * a[cl[i]])) return 0;
        return 1;
      }
      int[] vals; if (depth == 0) vals = new int[] { 0 }; else if (depth == 1) vals = new int[] { 1, 2, 13 }; else { vals = new int[26]; for (int v = 0; v < 26; v++) vals[v] = v; }
      Queue<int> q = new Queue<int>(); bool undet = false;
      foreach (int v in vals) {
        if ((used >> v & 1) != 0) continue;
        int save = tn; if (SetL(L, v, q) && Prop(q)) { int r = Solve(depth + 1); if (r == 1) return 1; if (r == 2) undet = true; }
        q.Clear(); Undo(save);
        if (undet && nodes > NODELIM) return 2;
      }
      return undet ? 2 : 0;
    }
  }
  static int FeasCsp(Pair[] ps, int p, bool s, out long nodes) {
    Csp c = new Csp(ps, p, s); Queue<int> q = new Queue<int>();
    // contraintes C==P en forme D : k=0 d'emblee
    for (int i = 0; i < c.nC; i++) if (!c.Check(i, q) || !c.Prop(q)) { nodes = 0; return 0; }
    int r = c.Solve(0); nodes = c.nodes; return r;
  }
  // La symetrie depth 0/1 suppose qu'aucune lettre n'est posee avant : vrai sauf si propagation initiale pose une lettre (impossible : seules des cles k=0).

  public static int Feas(Pair[] ps, int p, int type, out long nodes) {
    nodes = 0; if (type < 4) return FeasUF(ps, p, type); return FeasCsp(ps, p, type == 5, out nodes);
  }

  static List<Pair[]> LoadSets(string f, string ct) {
    List<Pair[]> sets = new List<Pair[]>();
    foreach (string line in File.ReadAllLines(f)) {
      if (line.Trim() == "") continue; string[] t = line.Split('\t'); List<Pair> l = new List<Pair>();
      foreach (string tok in t[2].Split(' ')) { string[] u = tok.Split(':'); Pair q; q.idx = int.Parse(u[0]); q.p = u[1][0] - 'A'; q.c = ct[int.Parse(u[2])] - 'A'; l.Add(q); }
      sets.Add(l.ToArray());
    }
    return sets;
  }

  static void Main(string[] args) {
    System.Diagnostics.Process.GetCurrentProcess().PriorityClass = System.Diagnostics.ProcessPriorityClass.BelowNormal;
    string mode = args[0];
    if (mode == "temoins") {
      List<string> outl = new List<string>();
      foreach (string line in File.ReadAllLines(args[1])) {
        if (line.Trim() == "") continue; string[] t = line.Split('\t');
        string ct = t[5]; int p = int.Parse(t[4]); int type = t[1] == "QIII" ? (t[2] == "D" ? 4 : 5) : (t[1] == "QI" ? 0 : 2) + (t[3] == "KRY" ? 1 : 0);
        Pair[] ps = LoadSets(args[2], ct)[0]; long nd; int r = Feas(ps, p, type, out nd);
        outl.Add(t[0] + "\ttype" + type + "\tp" + p + "\tres=" + r + "\tnoeuds=" + nd);
      }
      File.WriteAllLines(args[3], outl); Console.WriteLine(string.Join("\n", outl)); return;
    }
    string[] cts = File.ReadAllLines(args[1]).Where(x => x.Trim() != "").ToArray();
    int nf = int.Parse(args[4]);
    int[] types = args.Length > 5 ? args[5].Split(',').Select(int.Parse).ToArray() : new int[] { 0, 1, 2, 3, 4, 5 };
    if (args.Length > 9 && args[9] == "lite") LITE = true;
    if (args.Length > 8) NODELIM = long.Parse(args[8]);
    int pmin = args.Length > 6 ? int.Parse(args[6]) : 1, pmax = args.Length > 7 ? int.Parse(args[7]) : 52;
    List<List<Pair[]>> all = cts.Select(c => LoadSets(args[2], c)).ToList();
    string outf = args[3]; string prog = Path.Combine(Path.GetDirectoryName(Path.GetFullPath(outf)), "avancement_faisab_fait.txt");
    object lk = new object();
    HashSet<string> fait = new HashSet<string>(); if (File.Exists(prog)) foreach (string l in File.ReadAllLines(prog)) fait.Add(l.Trim());
    List<int[]> jobs = new List<int[]>(); foreach (int ty in types) for (int p = pmin; p <= pmax; p++) if (!fait.Contains(ty + " " + p)) jobs.Add(new int[] { ty, p });
    jobs = jobs.OrderBy(x => x[1] >= 13 && x[1] <= 30 ? 1 : 0).ToList();
    ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = nf;
    Parallel.ForEach(jobs, po, delegate (int[] jb) {
      int ty = jb[0], p = jb[1]; System.Text.StringBuilder sb = new System.Text.StringBuilder();
      for (int j = 0; j < all[0].Count; j++) for (int c = 0; c < cts.Length; c++) {
        if (LITE && c > 0 && j > 0) continue;
        long nd; int r = Feas(all[c][j], p, ty, out nd); sb.Append(ty + " " + p + " " + j + " " + c + " " + r + " " + nd + "\n");
      }
      lock (lk) { File.AppendAllText(outf, sb.ToString()); File.AppendAllText(prog, ty + " " + p + "\n"); }
    });
  }
}
