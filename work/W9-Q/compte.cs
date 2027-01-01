// W9-Q compte.cs : compte les solutions partielles exactes (lettres des couples connus + clés des rangs touchés),
// à alphabet libre, jeu de base, pour décider si la partie 3 peut énumérer au lieu de recuire.
// QI/QII (types 0-3) : nombre de placements des composantes (rotation globale quotientée).
// QIII (types 4-5) : nombre de solutions avec a(L0)=0 et a(L1) dans {1,2,13} (symétries affines quotientées, à peu près).
// Compiler : bash build.sh compte
// Lancer   : compte.exe <chiffres.txt> <c0> <c1> <types ex. 0,1,4,5> <periodes ex. 13,16> <plafond> <sortie>
// Sortie   : type p chiffre nombre(plafonné) lettres_fixees rangs_libres
using System; using System.IO; using System.Linq; using System.Collections.Generic;

class Cpt {
  const string AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  static int[] cribPos = { 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73 };
  static string cribTxt = "EASTNORTHEASTBERLINCLOCK";
  static long CAP; static long count;
  static int M(int x) { x %= 26; return x < 0 ? x + 26 : x; }
  static int Rot(int m, int t) { return t == 0 ? m : ((m << t) | (m >> (26 - t))) & ((1 << 26) - 1); }
  static void PlaceCount(int[] ms, int k, int occ) {
    if (count >= CAP) return; if (k == ms.Length) { count++; return; }
    for (int t = 0; t < (k == 0 ? 1 : 26); t++) { int r = Rot(ms[k], t); if ((r & occ) == 0) PlaceCount(ms, k + 1, occ | r); }
  }
  static long UF(int[] C, int p, int type, out int nlet) {
    string S = (type == 0 || type == 2) ? AZ : KRY; bool qi = type < 2; int N = 26 + p; int[] par = new int[N], pot = new int[N]; nlet = 0;
    for (int i = 0; i < N; i++) par[i] = i;
    Func<int, int> find = null; find = x => { if (par[x] == x) return x; int r = find(par[x]); pot[x] = (pot[x] + pot[par[x]]) % 26; par[x] = r; return r; };
    bool[] used = new bool[26];
    for (int n = 0; n < 24; n++) { int c = C[cribPos[n]], pl = cribTxt[n] - 'A'; int L = qi ? pl : c; int v = qi ? S.IndexOf((char)('A' + c)) : S.IndexOf((char)('A' + pl));
      int a = L, b = 26 + cribPos[n] % p; used[L] = true; int ra = find(a), rb = find(b), pa = pot[a], pb = pot[b];
      if (ra == rb) { if (M(pa - pb - v) != 0) return 0; } else { par[ra] = rb; pot[ra] = M(v - pa + pb); } }
    var masks = new Dictionary<int, int>();
    for (int L = 0; L < 26; L++) if (used[L]) { nlet++; int r = find(L); int o = pot[L]; int m; masks.TryGetValue(r, out m); if ((m >> o & 1) != 0) return 0; masks[r] = m | (1 << o); }
    count = 0; PlaceCount(masks.Values.OrderByDescending(x => x).ToArray(), 0, 0); return count;
  }
  // QIII
  static int[] cl = new int[24], pl = new int[24], rk = new int[24]; static int[] a = new int[26], kk; static int used; static bool sform; static bool[] inv = new bool[26];
  static bool Ok() { // verifie les contraintes entierement posees
    for (int i = 0; i < 24; i++) { int ac = a[cl[i]], ap = a[pl[i]]; if (ac < 0 || ap < 0) continue; int v = sform ? M(ac + ap) : M(ac - ap); if (kk[rk[i]] < 0) continue; if (kk[rk[i]] != v) return false; }
    return true;
  }
  static void Rec(int[] order, int d) {
    if (count >= CAP) return;
    if (d == order.Length) { count++; return; }
    int L = order[d]; int[] vals = d == 0 ? new int[] { 0 } : d == 1 ? new int[] { 1, 2, 13 } : Enumerable.Range(0, 26).ToArray();
    foreach (int v in vals) {
      if ((used >> v & 1) != 0) continue; a[L] = v; used |= 1 << v;
      // poser les cles deductibles et verifier
      var setK = new List<int>(); bool ok = true;
      for (int i = 0; i < 24 && ok; i++) { int ac = a[cl[i]], ap = a[pl[i]]; if (ac < 0 || ap < 0) continue; int w = sform ? M(ac + ap) : M(ac - ap); int r = rk[i];
        if (kk[r] < 0) { kk[r] = w; setK.Add(r); } else if (kk[r] != w) ok = false; }
      if (ok) Rec(order, d + 1);
      foreach (int r in setK) kk[r] = -1; a[L] = -1; used &= ~(1 << v);
    }
  }
  static long QIII(int[] C, int p, bool s, out int nlet) {
    sform = s; kk = new int[p]; for (int r = 0; r < p; r++) kk[r] = -1; for (int L = 0; L < 26; L++) { a[L] = -1; inv[L] = false; } used = 0;
    for (int n = 0; n < 24; n++) { cl[n] = C[cribPos[n]]; pl[n] = cribTxt[n] - 'A'; rk[n] = cribPos[n] % p; inv[cl[n]] = true; inv[pl[n]] = true; }
    // ordre : glouton, lettre la plus liee aux deja choisies
    var order = new List<int>(); var deg = new int[26];
    for (int n = 0; n < 24; n++) { deg[cl[n]]++; deg[pl[n]]++; }
    int first = Enumerable.Range(0, 26).Where(L => inv[L]).OrderByDescending(L => deg[L]).First(); order.Add(first);
    while (true) { int best = -1, bs = -1; for (int L = 0; L < 26; L++) if (inv[L] && !order.Contains(L)) { int sc = 0; for (int n = 0; n < 24; n++) { if (cl[n] == L && order.Contains(pl[n])) sc += 3; if (pl[n] == L && order.Contains(cl[n])) sc += 3; if (cl[n] == L || pl[n] == L) { for (int m = 0; m < 24; m++) if (m != n && rk[m] == rk[n] && order.Contains(cl[m]) && order.Contains(pl[m])) sc += 2; } } if (sc > bs) { bs = sc; best = L; } }
      if (best < 0) break; order.Add(best); }
    nlet = order.Count; count = 0; Rec(order.ToArray(), 0); return count;
  }
  static void Main(string[] args) {
    System.Diagnostics.Process.GetCurrentProcess().PriorityClass = System.Diagnostics.ProcessPriorityClass.BelowNormal;
    string[] cts = File.ReadAllLines(args[0]).Where(x => x.Trim() != "").ToArray(); int c0 = int.Parse(args[1]), c1 = int.Parse(args[2]);
    int[] types = args[3].Split(',').Select(int.Parse).ToArray(); int[] ps = args[4].Split(',').Select(int.Parse).ToArray(); CAP = long.Parse(args[5]);
    foreach (int t in types) foreach (int p in ps) for (int c = c0; c < c1; c++) {
      int[] C = cts[c].Select(ch => ch - 'A').ToArray(); int nlet; long n = t < 4 ? UF(C, p, t, out nlet) : QIII(C, p, t == 5, out nlet);
      int nfree = p - cribPos.Select(x => x % p).Distinct().Count();
      string o = t + " " + p + " " + c + " " + n + " " + nlet + " " + nfree; Console.WriteLine(o); File.AppendAllText(args[6], o + "\n");
    }
  }
}
