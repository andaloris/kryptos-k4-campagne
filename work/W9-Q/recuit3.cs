// W9-Q recuit3.cs : copie de recuit2.cs avec note INCRÉMENTALE dans la complétion (seuls les quadgrammes touchant
// une lettre de clair modifiée sont recalculés ; même note, même acceptation, aux arrondis près). Compiler : bash build.sh recuit3.
// Utilisé pour toutes les configurations de la reprise (étape 3 du coordinateur), K4, témoins et bruit compris.
// --- en-tête d'origine :
// W9-Q recuit2.cs : PARTIE 3 (version « lettres connues en contrainte dure »), alphabet LIBRE, clé périodique, jeu de base.
// 1) Énumère TOUTES les solutions partielles exactes compatibles avec les 24 lettres connues (rangs des lettres touchées
//    dans A, clés des rangs touchés), symétries quotientées : QI/QII (types 0-3) par union-find + placements des
//    composantes (rotation globale fixée) ; QIII (types 4-5) par recherche avec propagation (a(L0)=0, a(L1) dans {1,2,13}).
// 2) Pour chaque solution partielle : complétion (lettres libres dans les rangs libres de A, clés des rangs non touchés)
//    par recuit court (I1 itérations), note = somme des 94 quadgrammes (les 24 lettres connues sont justes par construction).
// 3) Les K meilleures solutions partielles : recuit long (R2 reprises x I2 itérations). Meilleur clair rendu.
// Types : 0 QI-std, 1 QI-KRY (a(P) = s(C) - k), 2 QII-std, 3 QII-KRY (s(P) = a(C) - k), 4 QIII-D (a(P) = a(C) - k),
//   5 QIII-S (a(P) = k - a(C)).
// Compiler : bash build.sh recuit2
// Lancer   : recuit2.exe <jobs.tsv> <sortie.tsv> <plafond_solutions> <I1> <K> <R2> <I2> <nfils> [graine]
//   jobs.tsv : label<TAB>type<TAB>p<TAB>chiffre<TAB>clair vrai (ou -) ; reprise : labels déjà dans la sortie sautés.
// Option 11 = nombre de melanges faisables gardes par (type, p) (defaut 5 ; option 10 = - si pas de mode vrai).
// Bruit : pour chaque (type, p), seuls les N premiers mélanges ayant au moins une solution partielle sont traités.
// Option 10 = vrai : pour les témoins (colonnes 6-7 = alphabet, clé), on ne traite que la solution partielle VRAIE
//   (mesure de la puissance de la complétion seule ; l'énumération est exacte et n'a pas besoin de témoin).
// Sortie : label type p nsol(+ si plafond atteint) note quad_moyen lettres_justes clair alphabet cle secondes rang_vrai
//   (rang_vrai : pour un témoin, rang de la solution partielle vraie à l'étape 1, -1 si absente, -2 si non témoin)
using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Threading.Tasks; using System.Globalization;

class R3 {
  const string AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  static float[] quad;
  static int[] cribPos = { 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73 };
  static string cribTxt = "EASTNORTHEASTBERLINCLOCK";
  static long CAP; static bool VRAI = false; static int NBRUIT = 5; static long NODELIM = 2000000000L;
  static void LoadQuad(string file) {
    quad = new float[26 * 26 * 26 * 26]; double total = 0; var L = new List<KeyValuePair<int, double>>();
    foreach (string line in File.ReadLines(file)) { string[] f = line.Split(' ', '\t'); if (f.Length < 2 || f[0].Length != 4) continue; int id = 0; bool ok = true;
      for (int i = 0; i < 4; i++) { int ch = f[0][i] - 'A'; if (ch < 0 || ch > 25) { ok = false; break; } id = id * 26 + ch; }
      double cnt; if (!ok || !double.TryParse(f[1], NumberStyles.Float, CultureInfo.InvariantCulture, out cnt)) continue; L.Add(new KeyValuePair<int, double>(id, cnt)); total += cnt; }
    float floor = (float)Math.Log10(0.01 / total); for (int i = 0; i < quad.Length; i++) quad[i] = floor; foreach (var kv in L) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
  }
  static int M(int x) { x %= 26; return x < 0 ? x + 26 : x; }
  class Sol { public sbyte[] a; public sbyte[] k; public float s1; }
  static List<Sol> sols; static bool capped;
  static int type, p; static int[] C = new int[97], sIdx = new int[26], sLet = new int[26];

  // ---------- QI/QII
  static void EnumUF() {
    bool qi = type < 2; int N = 26 + p; int[] par = new int[N], pot = new int[N]; for (int i = 0; i < N; i++) par[i] = i;
    Func<int, int> find = null; find = x => { if (par[x] == x) return x; int r = find(par[x]); pot[x] = (pot[x] + pot[par[x]]) % 26; par[x] = r; return r; };
    bool[] used = new bool[N];
    for (int n = 0; n < 24; n++) { int c = C[cribPos[n]], pl = cribTxt[n] - 'A'; int L = qi ? pl : c; int v = qi ? sIdx[c] : sIdx[pl];
      int a = L, b = 26 + cribPos[n] % p; used[L] = true; used[b] = true; int ra = find(a), rb = find(b), pa = pot[a], pb = pot[b];
      if (ra == rb) { if (M(pa - pb - v) != 0) return; } else { par[ra] = rb; pot[ra] = M(v - pa + pb); } }
    // composantes
    var roots = new List<int>(); var masks = new List<int>(); var rootIdx = new Dictionary<int, int>();
    for (int L = 0; L < 26; L++) if (used[L]) { int r = find(L); int ix; if (!rootIdx.TryGetValue(r, out ix)) { ix = roots.Count; rootIdx[r] = ix; roots.Add(r); masks.Add(0); } int o = pot[L]; if ((masks[ix] >> o & 1) != 0) return; masks[ix] |= 1 << o; }
    int nc = roots.Count; int[] shift = new int[nc]; int[] ord = Enumerable.Range(0, nc).OrderByDescending(i => Pop(masks[i])).ToArray();
    // valeur(noeud) = shift[comp] + pot[noeud] ; lettre : a = val ; rang : z = val, k = -z
    Action<int, int> rec = null;
    rec = (d, occ) => {
      if (capped) return;
      if (d == nc) {
        Sol s = new Sol(); s.a = new sbyte[26]; s.k = new sbyte[p];
        for (int L = 0; L < 26; L++) s.a[L] = (sbyte)(used[L] ? M(shift[rootIdx[find(L)]] + pot[L]) : -1);
        for (int r = 0; r < p; r++) { int nd = 26 + r; if (!used[nd]) { s.k[r] = -1; continue; } int ix; if (!rootIdx.TryGetValue(find(nd), out ix)) { s.k[r] = -1; continue; } int z = M(shift[ix] + pot[nd]); s.k[r] = (sbyte)(qi ? M(-z) : z); }
        sols.Add(s); if (sols.Count >= CAP) capped = true; return;
      }
      int c = ord[d]; for (int t = 0; t < (d == 0 ? 1 : 26); t++) { int m = Rot(masks[c], t); if ((m & occ) != 0) continue; shift[c] = t; rec(d + 1, occ | m); }
    };
    rec(0, 0);
  }
  static int Pop(int x) { int c = 0; while (x != 0) { c++; x &= x - 1; } return c; }
  static int Rot(int m, int t) { return t == 0 ? m : ((m << t) | (m >> (26 - t))) & ((1 << 26) - 1); }
  // Remarque QI/QII : un rang touché est toujours dans une composante contenant une lettre ; pas de rang isolé.

  // ---------- QIII (propagation)
  static int[] cl = new int[24], pl = new int[24], rk = new int[24]; static int[] av = new int[26], kv; static int usedV; static bool sform;
  static List<int>[] byL, byR; static int[] trail = new int[200]; static int tn; static bool[] inv = new bool[26]; static long nodes;
  static bool SetL(int L, int v, Queue<int> q) { if (av[L] >= 0) return av[L] == v; if ((usedV >> v & 1) != 0) return false; av[L] = v; usedV |= 1 << v; trail[tn++] = L; q.Enqueue(L); return true; }
  static bool SetK(int r, int v, Queue<int> q) { if (kv[r] >= 0) return kv[r] == v; kv[r] = v; trail[tn++] = 100 + r; q.Enqueue(100 + r); return true; }
  static void Undo(int to) { while (tn > to) { int e = trail[--tn]; if (e < 100) { usedV &= ~(1 << av[e]); av[e] = -1; } else kv[e - 100] = -1; } }
  static bool Check(int i, Queue<int> q) {
    int Cc = cl[i], P = pl[i], r = rk[i]; int ac = av[Cc], ap = av[P], kr = kv[r];
    if (Cc == P) { if (!sform) return SetK(r, 0, q); if (ac >= 0) return SetK(r, M(2 * ac), q); return true; }
    int unk = (ac < 0 ? 1 : 0) + (ap < 0 ? 1 : 0) + (kr < 0 ? 1 : 0); if (unk >= 2) return true;
    if (!sform) { if (kr < 0) return SetK(r, M(ac - ap), q); if (ac < 0) return SetL(Cc, M(ap + kr), q); if (ap < 0) return SetL(P, M(ac - kr), q); return M(ac - ap) == kr; }
    else { if (kr < 0) return SetK(r, M(ac + ap), q); if (ac < 0) return SetL(Cc, M(kr - ap), q); if (ap < 0) return SetL(P, M(kr - ac), q); return M(ac + ap) == kr; }
  }
  static bool Prop(Queue<int> q) { while (q.Count > 0) { int e = q.Dequeue(); List<int> lst = e < 100 ? byL[e] : byR[e - 100]; foreach (int i in lst) if (!Check(i, q)) { q.Clear(); return false; } } return true; }
  static int Pick() { int best = -1, bs = -1; for (int L = 0; L < 26; L++) if (inv[L] && av[L] < 0) { int s = 0; foreach (int i in byL[L]) { int o = cl[i] == L ? pl[i] : cl[i]; s += 1 + (kv[rk[i]] >= 0 ? 4 : 0) + (o != L && av[o] >= 0 ? 2 : 0); } if (s > bs) { bs = s; best = L; } } return best; }
  static void Rec3(int depth) {
    if (capped || ++nodes > NODELIM) { capped = true; return; }
    int L = Pick();
    if (L < 0) {
      for (int i = 0; i < 24; i++) if (cl[i] == pl[i] && sform && kv[rk[i]] != M(2 * av[cl[i]])) return;
      Sol s = new Sol(); s.a = new sbyte[26]; s.k = new sbyte[p]; for (int x = 0; x < 26; x++) s.a[x] = (sbyte)av[x]; for (int r = 0; r < p; r++) s.k[r] = (sbyte)kv[r];
      sols.Add(s); if (sols.Count >= CAP) capped = true; return;
    }
    int[] vals = depth == 0 ? new int[] { 0 } : depth == 1 ? new int[] { 1, 2, 13 } : Enumerable.Range(0, 26).ToArray();
    Queue<int> q = new Queue<int>();
    foreach (int v in vals) { if ((usedV >> v & 1) != 0) continue; int save = tn; if (SetL(L, v, q) && Prop(q)) Rec3(depth + 1); q.Clear(); Undo(save); if (capped) return; }
  }
  static void EnumQIII() {
    sform = type == 5; kv = new int[p]; for (int r = 0; r < p; r++) kv[r] = -1; for (int L = 0; L < 26; L++) { av[L] = -1; inv[L] = false; } usedV = 0; tn = 0; nodes = 0;
    byL = new List<int>[26]; byR = new List<int>[p]; for (int L = 0; L < 26; L++) byL[L] = new List<int>(); for (int r = 0; r < p; r++) byR[r] = new List<int>();
    for (int n = 0; n < 24; n++) { cl[n] = C[cribPos[n]]; pl[n] = cribTxt[n] - 'A'; rk[n] = cribPos[n] % p; byL[cl[n]].Add(n); if (pl[n] != cl[n]) byL[pl[n]].Add(n); byR[rk[n]].Add(n); inv[cl[n]] = true; inv[pl[n]] = true; }
    Queue<int> q0 = new Queue<int>(); for (int i = 0; i < 24; i++) if (!Check(i, q0) || !Prop(q0)) return;
    Rec3(0);
  }

  // ---------- completion
  static float Score(int[] apos, int[] alet, int[] key, int[] pt) {
    for (int i = 0; i < 97; i++) { int k = key[i % p];
      if (type == 4) pt[i] = alet[M(apos[C[i]] - k)]; else if (type == 5) pt[i] = alet[M(k - apos[C[i]])];
      else if (type < 2) pt[i] = alet[M(sIdx[C[i]] - k)]; else pt[i] = sLet[M(apos[C[i]] - k)]; }
    float s = 0; int q = (pt[0] * 26 + pt[1]) * 26 + pt[2]; for (int i = 3; i < 97; i++) { q = (q % 17576) * 26 + pt[i]; s += quad[q]; } return s;
  }
  static void Dec(int[] apos, int[] alet, int[] key, int[] pt) {
    for (int i = 0; i < 97; i++) { int k = key[i % p];
      if (type == 4) pt[i] = alet[M(apos[C[i]] - k)]; else if (type == 5) pt[i] = alet[M(k - apos[C[i]])];
      else if (type < 2) pt[i] = alet[M(sIdx[C[i]] - k)]; else pt[i] = sLet[M(apos[C[i]] - k)]; }
  }
  class Fill { public float sc; public int[] alet, key, pt; }
  static Fill Complete(Sol s, int iters, Random rnd) {
    int[] apos = new int[26], alet = new int[26], key = new int[p]; for (int i = 0; i < 26; i++) alet[i] = -1;
    var freeL = new List<int>(); for (int L = 0; L < 26; L++) { apos[L] = s.a[L]; if (s.a[L] >= 0) alet[s.a[L]] = L; else freeL.Add(L); }
    var freeS = new List<int>(); for (int i = 0; i < 26; i++) if (alet[i] < 0) freeS.Add(i);
    // QII : A ne sert que cote chiffre ; QI : cote clair ; les lettres libres comptent dans les deux cas
    var sh = freeL.OrderBy(x => rnd.Next()).ToList(); for (int j = 0; j < sh.Count; j++) { alet[freeS[j]] = sh[j]; apos[sh[j]] = freeS[j]; }
    var freeR = new List<int>(); for (int r = 0; r < p; r++) { key[r] = s.k[r]; if (s.k[r] < 0) { freeR.Add(r); key[r] = rnd.Next(26); } }
    int[] pt = new int[97]; float cur = Score(apos, alet, key, pt);
    Fill best = new Fill(); best.sc = cur; best.alet = (int[])alet.Clone(); best.key = (int[])key.Clone(); best.pt = (int[])pt.Clone();
    int nS = freeS.Count, nR = freeR.Count; if (nS < 2 && nR == 0) return best;
    double T0 = 3.0, T1 = 0.2, lr = Math.Log(T1 / T0); int[] pt2 = new int[97], chg = new int[97], mark = new int[94]; int stamp = 0;
    for (int it = 0; it < iters; it++) {
      double T = T0 * Math.Exp(lr * it / iters);
      bool km = nR > 0 && (nS < 2 || rnd.Next(100) < 25); int r = 0, ko = 0, i1 = 0, i2 = 0;
      if (km) { r = freeR[rnd.Next(nR)]; ko = key[r]; key[r] = (ko + 1 + rnd.Next(25)) % 26; }
      else { i1 = freeS[rnd.Next(nS)]; do { i2 = freeS[rnd.Next(nS)]; } while (i2 == i1); int x = alet[i1]; alet[i1] = alet[i2]; alet[i2] = x; apos[alet[i1]] = i1; apos[alet[i2]] = i2; }
      Dec(apos, alet, key, pt2); int nch = 0; float dl = 0; stamp++;
      for (int i = 0; i < 97; i++) if (pt2[i] != pt[i]) { chg[nch++] = i; for (int j = Math.Max(0, i - 3); j <= Math.Min(i, 93); j++) if (mark[j] != stamp) { mark[j] = stamp; dl += quad[((pt2[j] * 26 + pt2[j + 1]) * 26 + pt2[j + 2]) * 26 + pt2[j + 3]] - quad[((pt[j] * 26 + pt[j + 1]) * 26 + pt[j + 2]) * 26 + pt[j + 3]]; } }
      float sc = cur + dl; float d = dl;
      if (d >= 0 || rnd.NextDouble() < Math.Exp(d / T)) { cur = sc; for (int c = 0; c < nch; c++) pt[chg[c]] = pt2[chg[c]]; if (sc > best.sc) { best.sc = sc; Array.Copy(alet, best.alet, 26); Array.Copy(key, best.key, p); Array.Copy(pt, best.pt, 97); } }
      else { if (km) key[r] = ko; else { int x = alet[i1]; alet[i1] = alet[i2]; alet[i2] = x; apos[alet[i1]] = i1; apos[alet[i2]] = i2; } }
    }
    { int[] tmp = new int[97]; best.sc = Score(apos2(best.alet), best.alet, best.key, tmp); }
    return best;
  }
  static int[] apos2(int[] alet) { int[] a = new int[26]; for (int i = 0; i < 26; i++) a[alet[i]] = i; return a; }

  static void Main(string[] args) {
    System.Diagnostics.Process.GetCurrentProcess().PriorityClass = System.Diagnostics.ProcessPriorityClass.BelowNormal;
    string dir = AppDomain.CurrentDomain.BaseDirectory; LoadQuad(Path.GetFullPath(Path.Combine(dir, "..", "W2-P4", "quadgrams.txt")));
    string jf = args[0], of = args[1]; CAP = long.Parse(args[2]); int I1 = int.Parse(args[3]), K = int.Parse(args[4]), RR = int.Parse(args[5]), I2 = int.Parse(args[6]), nf = int.Parse(args[7]);
    int seed0 = args.Length > 8 ? int.Parse(args[8]) : 1; VRAI = args.Length > 9 && args[9] == "vrai"; if (args.Length > 10) NBRUIT = int.Parse(args[10]);
    var done = new HashSet<string>(); var nb = new Dictionary<string, int>(); if (File.Exists(of)) foreach (string l in File.ReadAllLines(of)) if (l.Trim() != "") { string[] u = l.Split('\t'); done.Add(u[0]); if (u[0].StartsWith("bruit") && u[3] != "0" && u[3] != "saute") { string kb = u[1] + "|" + u[2]; int v; nb.TryGetValue(kb, out v); nb[kb] = v + 1; } }
    ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = nf;
    foreach (string line in File.ReadAllLines(jf)) {
      if (line.Trim() == "") continue; string[] t = line.Split('\t'); if (done.Contains(t[0])) continue;
      string kbj = t[1] + "|" + t[2]; int nbv; nb.TryGetValue(kbj, out nbv); if (t[0].StartsWith("bruit") && nbv >= NBRUIT) { File.AppendAllText(of, t[0] + "\t" + t[1] + "\t" + t[2] + "\tsaute\n"); continue; }
      var sw = System.Diagnostics.Stopwatch.StartNew();
      type = int.Parse(t[1]); p = int.Parse(t[2]); string ct = t[3], truth = t.Length > 4 ? t[4] : "-";
      string S = (type == 1 || type == 3) ? KRY : AZ; for (int i = 0; i < 26; i++) { sIdx[S[i] - 'A'] = i; sLet[i] = S[i] - 'A'; }
      for (int i = 0; i < 97; i++) C[i] = ct[i] - 'A';
      sols = new List<Sol>(); capped = false;
      if (VRAI && t.Length > 6 && t[5] != "-") { // temoin, mode vrai : seule la solution partielle vraie (lettres des couples connus, cles des rangs touches)
        Sol sv = new Sol(); sv.a = new sbyte[26]; sv.k = new sbyte[p]; bool[] lu = new bool[26]; bool[] rt = new bool[p];
        for (int n = 0; n < 24; n++) { int cc = C[cribPos[n]], pp = cribTxt[n] - 'A'; if (type < 2 || type >= 4) lu[pp] = true; if (type >= 2) lu[cc] = true; rt[cribPos[n] % p] = true; }
        for (int L = 0; L < 26; L++) sv.a[L] = (sbyte)(lu[L] ? t[5].IndexOf((char)('A' + L)) : -1);
        for (int r = 0; r < p; r++) sv.k[r] = (sbyte)(rt[r] ? t[6][r] - 'A' : -1);
        sols.Add(sv);
      } else if (type < 4) EnumUF(); else EnumQIII();
      int ns = sols.Count; int hs = t[0].GetHashCode() & 0xffff;
      // etape 1
      Fill[] f1 = new Fill[ns];
      Parallel.For(0, ns, po, i => { var rnd = new Random(seed0 * 7919 + hs * 31 + i); Fill f = Complete(sols[i], I1, rnd); sols[i].s1 = f.sc; f1[i] = f; });
      int[] order = Enumerable.Range(0, ns).OrderByDescending(i => sols[i].s1).ToArray();
      // rang de la solution vraie (temoin)
      int rv = -2;
      if (truth != "-") { rv = -1; for (int j = 0; j < ns; j++) { var s = sols[order[j]]; var f = f1[order[j]]; int ok = 0; for (int i = 0; i < 97; i++) if (f.pt[i] == truth[i] - 'A') ok++;
          // solution partielle vraie : les lettres fixees decodent juste partout ou elles decident
          if (ok >= 90) { rv = j; break; } } }
      // etape 2
      int KK = Math.Min(K, ns); Fill[] f2 = new Fill[KK * RR];
      Parallel.For(0, KK * RR, po, x => { var rnd = new Random(seed0 * 104729 + hs * 17 + x); f2[x] = Complete(sols[order[x / RR]], I2, rnd); });
      Fill b = null; foreach (var f in f2) if (b == null || f.sc > b.sc) b = f; foreach (var f in f1) if (b == null || f.sc > b.sc) b = f;
      string o;
      if (b == null) o = t[0] + "\t" + type + "\t" + p + "\t0\t-\t-\t-\t-\t-\t-\t" + (sw.ElapsedMilliseconds / 1000.0).ToString("F1", CultureInfo.InvariantCulture) + "\t" + rv;
      else {
        string pts = new string(b.pt.Select(x => (char)('A' + x)).ToArray()); int ok = -1; if (truth != "-") { ok = 0; for (int i = 0; i < 97; i++) if (pts[i] == truth[i]) ok++; }
        o = t[0] + "\t" + type + "\t" + p + "\t" + ns + (capped ? "+" : "") + "\t" + b.sc.ToString("F2", CultureInfo.InvariantCulture) + "\t" + (b.sc / 94).ToString("F3", CultureInfo.InvariantCulture) + "\t" + ok + "\t" + pts + "\t" + new string(b.alet.Select(x => (char)('A' + x)).ToArray()) + "\t" + string.Join(",", b.key) + "\t" + (sw.ElapsedMilliseconds / 1000.0).ToString("F1", CultureInfo.InvariantCulture) + "\t" + rv;
        if (truth == "-" && b.sc / 94 > -5.2 && t[0].StartsWith("k4")) File.AppendAllText(Path.Combine(dir, "ALERTE_recuit.txt"), o + "\n");
      }
      File.AppendAllText(of, o + "\n");
      if (t[0].StartsWith("bruit") && ns > 0) nb[kbj] = nbv + 1;
    }
  }
}
