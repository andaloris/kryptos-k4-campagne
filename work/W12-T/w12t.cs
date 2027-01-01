// W12-T w12t.cs : solveur "transposition simple x substitution periodique ou Quagmire", test de COHERENCE EXACTE.
// Role    : lot A (cle periodique, 6 variantes, periodes 17-52, 27 jeux de lettres connues) et lot B (Quagmire I-III a
//           alphabet mot-cle, transpositions de largeur 7, jeu de base), deux ordres de composition (ST, TS).
//           Un systeme est coherent si toutes les lettres connues d'un meme rang de cle donnent la meme valeur de cle.
//           verifications = lettres du jeu - rangs distincts touches. Pour verifications >= 3 : lecture directe des
//           positions dont le rang est fixe, note moyenne des quadgrammes entierement fixes contenant une lettre hors
//           lettres connues (>= 30 quadgrammes, sinon -99).
// Compiler: csc.exe /nologo /optimize+ /platform:x64 /out:w12t.exe w12t.cs
// Usage   : w12t.exe A <textes.txt> <prefixe> [tout] [Lmin Lmax]    lot A ; textes : une ligne par texte (id<TAB>...<TAB>chiffre, ou chiffre seul)
//           w12t.exe B <textes.txt> <prefixe> [tout] [periodes: ex 7,14,19,20,21] [limite alphabets]   lot B
//           w12t.exe attendu <prefixe>       (essais et faux positifs attendus, sans texte)
//           "tout" : ecrit toutes les candidates (temoins) ; sinon seulement jeu 0 ou note >= -6.8 (A) / >= -6.5 (B).
// Entrees : ../W2-P4/quadgrams.txt, ../W9-Q/alph.txt (lot B), le fichier de textes.
// Sorties : <prefixe>_cnt.tsv (lot A : texte, jeu, ordre, variante, periode, classe, verifs, nb de systemes coherents ;
//           lot B : texte, flux, ordre, periode, verifs, nb), <prefixe>_cand.tsv (candidates >= 3 verifs avec note),
//           <prefixe>_resume.tsv (une ligne par texte), avancement_<prefixe>.txt et <prefixe>_fait.txt (compteur).
// Priorite BelowNormal, 3 fils.
using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Threading; using System.Threading.Tasks; using System.Text; using System.Globalization; using System.Diagnostics;

class W {
  const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  const int N = 97;
  static int[] POS = new int[24]; static int[] PLI = new int[24]; // PLI : lettre claire 0..25 (A-Z)
  static int[,] PIDX = new int[2, 24];                              // indice de la lettre claire dans std / KRYPTOS
  static float[] quad; static string Dir; static int NT = 3;
  static string[] ids, cts;
  static int[][] KIDX; // indices du chiffre dans std (0) / KRYPTOS (1) : KIDX[av][pos]
  static int[] KL;     // lettres 0..25 du chiffre courant
  static string[] FLN = { "QIII-D", "QIII-S", "QI-std-D", "QI-std-S", "QI-kry-D", "QI-kry-S", "QII-std-D", "QII-std-S", "QII-kry-D", "QII-kry-S" };
  static string[] VAR = { "V-std", "B-std", "W-std", "V-kry", "B-kry", "W-kry" };

  static int M(int x) { x %= 26; return x < 0 ? x + 26 : x; }
  static void Init() {
    Dir = AppDomain.CurrentDomain.BaseDirectory; string B = Path.GetFullPath(Path.Combine(Dir, "..", ".."));
    string cr = "EASTNORTHEAST" + "BERLINCLOCK"; int[] p0 = { 21, 63 };
    for (int j = 0; j < 24; j++) { POS[j] = (j < 13 ? 21 + j : 63 + (j - 13)); PLI[j] = cr[j] - 'A'; PIDX[0, j] = STD.IndexOf(cr[j]); PIDX[1, j] = KRY.IndexOf(cr[j]); }
    quad = new float[26 * 26 * 26 * 26]; double total = 0; var L = new List<KeyValuePair<int, double>>();
    foreach (string line in File.ReadLines(Path.Combine(B, "work", "W2-P4", "quadgrams.txt"))) { string[] f = line.Split(' ', '\t'); if (f.Length < 2 || f[0].Length != 4) continue; int id = 0; bool ok = true;
      for (int i = 0; i < 4; i++) { int ch = f[0][i] - 'A'; if (ch < 0 || ch > 25) { ok = false; break; } id = id * 26 + ch; }
      double cnt; if (!ok || !double.TryParse(f[1], NumberStyles.Float, CultureInfo.InvariantCulture, out cnt)) continue; L.Add(new KeyValuePair<int, double>(id, cnt)); total += cnt; }
    float floor = (float)Math.Log10(0.01 / total); for (int i = 0; i < quad.Length; i++) quad[i] = floor; foreach (var kv in L) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
    try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
  }
  static void LoadTexts(string file) {
    var lines = File.ReadAllLines(file).Where(x => x.Trim() != "").ToArray(); ids = new string[lines.Length]; cts = new string[lines.Length];
    for (int i = 0; i < lines.Length; i++) { string[] f = lines[i].Split('\t'); cts[i] = f[f.Length - 1].Trim(); ids[i] = f.Length > 1 ? f[0] : "T" + i; if (cts[i].Length != N) throw new Exception("longueur " + ids[i]); }
  }
  static void SetText(string ct) {
    KL = new int[N]; KIDX = new int[2][]; KIDX[0] = new int[N]; KIDX[1] = new int[N];
    for (int i = 0; i < N; i++) { KL[i] = ct[i] - 'A'; KIDX[0][i] = STD.IndexOf(ct[i]); KIDX[1][i] = KRY.IndexOf(ct[i]); }
  }
  // note par quadgrammes : pl[i] = lettre claire 0..25 ou -1 ; known[i] = lettre connue du jeu
  static double Score(int[] pl, bool[] known, out int nq) {
    double s = 0; nq = 0;
    for (int i = 0; i + 3 < N; i++) {
      int a = pl[i], b = pl[i + 1], c = pl[i + 2], d = pl[i + 3];
      if ((a | b | c | d) < 0) continue;
      if (known[i] && known[i + 1] && known[i + 2] && known[i + 3]) continue;
      s += quad[((a * 26 + b) * 26 + c) * 26 + d]; nq++;
    }
    return nq >= 30 ? s / nq : -99.0;
  }

  // ---------- transpositions (famille de work/W5-C/c3t.js) ----------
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
  static void GenAll(bool onlyW7) {
    if (!onlyW7) for (int a = 1; a < N; a++) for (int b = 0; b < N; b++) { byte[] T = new byte[N]; for (int i = 0; i < N; i++) T[i] = (byte)((a * i + b) % N); Add(T, "decimation a=" + a + " b=" + b, (a == 19 || a == 38 || a == 59 || a == 78) ? 2 : 0); }
    for (int w = onlyW7 ? 7 : 2; w <= (onlyW7 ? 7 : 8); w++) { int ww = w; Perms(w, ord => { for (int dir = 0; dir < 2; dir++) { byte[] T = Colonnes(ww, ord, dir); string d = "colonnes w=" + ww + " ordre=" + string.Join("", ord.Select(x => x.ToString()).ToArray()) + " sens=" + dir; int cl = ww == 7 ? 1 : 0; Add(T, d + " direct", cl); Add(Inv(T), d + " inverse", cl); } }); }
  }
  // groupes : lignes restreintes aux 24 positions connues + classe
  static List<byte[]> rr = new List<byte[]>(); static List<int> gcls = new List<int>(); static List<List<int>> gmem = new List<List<int>>();
  static void Group() {
    var seen = new Dictionary<string, int>();
    for (int t = 0; t < fullT.Count; t++) { byte[] r = new byte[24]; for (int j = 0; j < 24; j++) r[j] = fullT[t][POS[j]];
      string k = new string(r.Select(x => (char)x).ToArray()) + (char)('A' + clsT[t]); int g;
      if (!seen.TryGetValue(k, out g)) { g = rr.Count; seen[k] = g; rr.Add(r); gcls.Add(clsT[t]); gmem.Add(new List<int>()); }
      gmem[g].Add(t); }
  }

  // ---------- lot A ----------
  class LA { public long[] cnt; public List<string> cand = new List<string>(); public int[] tab = new int[64], st = new int[64], q0 = new int[24], qm = new int[24], qp = new int[24], v = new int[24], keyv = new int[64]; public int stamp = 0;
    public int[] pl = new int[N]; public bool[] kn = new bool[N]; public double best0 = -99, bestAll = -99; public long ncoh3_0 = 0, ncoh3_all = 0; public long ntests = 0; public string bestDesc0 = "", bestDescAll = ""; }
  static int LMIN = 17, LMAX = 52, NL;
  static int CntIdx(int set, int order, int variant, int Li, int cls, int ch) { return ((((set * 2 + order) * 6 + variant) * NL + Li) * 3 + cls) * 25 + ch; }
  // test de coherence d'un jeu ; renvoie vrai/faux et le nombre de rangs distincts
  static bool Coh(LA s, int[] q, int[] v, int skip, out int distinct) {
    int stamp = ++s.stamp; int d = 0; int[] tab = s.tab, st = s.st;
    for (int j = 0; j < 24; j++) { if (j == skip) continue; int t = q[j];
      if (st[t] == stamp) { if (tab[t] != v[j]) { distinct = 0; return false; } } else { st[t] = stamp; tab[t] = v[j]; d++; } }
    distinct = d; return true;
  }
  static double ReadoutA(LA s, byte[] T, int order, int L, int av, int f, int set, int skip, out int nq, out int nfix) {
    int delta = set == 25 ? -1 : set == 26 ? 1 : 0; string al = av == 0 ? STD : KRY;
    for (int t = 0; t < L; t++) s.keyv[t] = (s.st[t] == s.stamp) ? s.tab[t] : -1;
    nfix = 0;
    for (int i = 0; i < N; i++) { s.pl[i] = -1; s.kn[i] = false;
      int sh = 0; if (delta != 0) { if (i >= 34 && i <= 62) continue; if (i >= 63) sh = delta; }
      int rb = order == 0 ? i : T[i]; int q = ((rb + sh) % L + L) % L; int k = s.keyv[q]; if (k < 0) continue;
      int c = KIDX[av][T[i]]; int p = f == 0 ? M(c - k) : f == 1 ? M(k - c) : M(c + k); s.pl[i] = al[p] - 'A'; nfix++; }
    for (int j = 0; j < 24; j++) if (j != skip) s.kn[POS[j]] = true;
    return Score(s.pl, s.kn, out nq);
  }
  static void RunA(string tfile, string pre, bool tout) {
    NL = LMAX - LMIN + 1; LoadTexts(tfile); GenAll(false); Group();
    Console.WriteLine("A : " + generated + " transpositions engendrees, " + rr.Count + " groupes (lignes restreintes x classe)");
    var sw = new StreamWriter(pre + "_cnt.tsv", false); var sc = new StreamWriter(pre + "_cand.tsv", false); var sr = new StreamWriter(pre + "_resume.tsv", false);
    sw.WriteLine("texte\tjeu\tordre\tvariante\tperiode\tclasse\tverifs\tnb_coherents");
    sc.WriteLine("texte\tjeu\tordre\tvariante\tperiode\tverifs\tclasse\tgroupe(membres)\tnote\tnq\tfixees\tmeilleur_membre\tmembres");
    sr.WriteLine("texte\tcoh3_jeu0\tcoh3_tous_jeux\tcoh1_2_jeu0\tmeilleure_note_jeu0\tmeilleure_note_tous_jeux\tdescription_meilleure_jeu0\tdescription_meilleure_tous");
    string fait = pre + "_fait.txt"; File.WriteAllText(fait, "");
    File.WriteAllText("avancement_" + pre + ".txt", "@" + pre + "_fait.txt " + ids.Length + " lot A : textes\r\n");
    int G = rr.Count; var opt = new ParallelOptions(); opt.MaxDegreeOfParallelism = NT;
    for (int ti = 0; ti < ids.Length; ti++) {
      SetText(cts[ti]); long[] cntAll = new long[27 * 2 * 6 * NL * 3 * 25]; var cands = new List<string>(); double b0 = -99, bA = -99; string d0 = "", dA = ""; long c30 = 0, c3A = 0; object lk = new object();
      Parallel.For(0, G, opt, () => { LA s = new LA(); s.cnt = new long[cntAll.Length]; return s; }, (g, state, s) => {
        byte[] r = rr[g]; int cls = gcls[g];
        int[][] cc = new int[2][]; cc[0] = new int[24]; cc[1] = new int[24]; for (int j = 0; j < 24; j++) { cc[0][j] = KIDX[0][r[j]]; cc[1][j] = KIDX[1][r[j]]; }
        for (int order = 0; order < 2; order++) for (int Li = 0; Li < NL; Li++) { int L = LMIN + Li;
          for (int j = 0; j < 24; j++) { int b = order == 0 ? POS[j] : r[j]; s.q0[j] = b % L; s.qm[j] = ((b + (j >= 13 ? -1 : 0)) % L + L) % L; s.qp[j] = (b + (j >= 13 ? 1 : 0)) % L; }
          for (int av = 0; av < 2; av++) for (int f = 0; f < 3; f++) { int variant = av * 3 + f;
            for (int j = 0; j < 24; j++) { int c = cc[av][j], p = PIDX[av, j]; s.v[j] = f == 0 ? M(c - p) : f == 1 ? (c + p) % 26 : M(p - c); }
            for (int set = 0; set < 27; set++) { int[] q = set == 25 ? s.qm : set == 26 ? s.qp : s.q0; int skip = (set >= 1 && set <= 24) ? set - 1 : -1; int dist;
              s.ntests++;
              if (!Coh(s, q, s.v, skip, out dist)) continue;
              int nl = skip < 0 ? 24 : 23; int ch = nl - dist; s.cnt[CntIdx(set, order, variant, Li, cls, ch)]++;
              if (ch < 3) continue;
              s.ncoh3_all++; if (set == 0) s.ncoh3_0++;
              double bs = -100; int bm = -1, bnq = 0, bnf = 0; var mem = gmem[g];
              for (int mi = 0; mi < mem.Count; mi++) { int nq, nf; double sc0 = ReadoutA(s, fullT[mem[mi]], order, L, av, f, set, skip, out nq, out nf); if (sc0 > bs) { bs = sc0; bm = mi; bnq = nq; bnf = nf; } }
              if (set == 0 && bs > s.best0) { s.best0 = bs; s.bestDesc0 = (order == 0 ? "ST" : "TS") + " " + VAR[variant] + " L=" + L + " " + descT[mem[bm]]; }
              if (bs > s.bestAll) { s.bestAll = bs; s.bestDescAll = "jeu" + set + " " + (order == 0 ? "ST" : "TS") + " " + VAR[variant] + " L=" + L + " " + descT[mem[bm]]; }
              if (tout || set == 0 || bs >= -6.8) {
                var sbd = new StringBuilder(); if (tout) { for (int mi = 0; mi < mem.Count; mi++) { if (mi > 0) sbd.Append(" ; "); sbd.Append(descT[mem[mi]]); } }
                s.cand.Add(string.Join("\t", new string[] { "@", set.ToString(), order == 0 ? "ST" : "TS", VAR[variant], L.ToString(), ch.ToString(), cls.ToString(), mem.Count.ToString(), bs.ToString("F3", CultureInfo.InvariantCulture), bnq.ToString(), bnf.ToString(), descT[mem[bm]], sbd.ToString() })); }
            } } }
        return s; }, s => { lock (lk) { for (int i = 0; i < cntAll.Length; i++) cntAll[i] += s.cnt[i]; cands.AddRange(s.cand); if (s.best0 > b0) { b0 = s.best0; d0 = s.bestDesc0; } if (s.bestAll > bA) { bA = s.bestAll; dA = s.bestDescAll; } c30 += s.ncoh3_0; c3A += s.ncoh3_all; } });
      long c12 = 0;
      for (int set = 0; set < 27; set++) for (int order = 0; order < 2; order++) for (int vr = 0; vr < 6; vr++) for (int Li = 0; Li < NL; Li++) for (int cl = 0; cl < 3; cl++) for (int ch = 0; ch < 25; ch++) { long n = cntAll[CntIdx(set, order, vr, Li, cl, ch)]; if (n == 0) continue; if (set == 0 && (ch == 1 || ch == 2)) c12 += n; sw.WriteLine(ids[ti] + "\t" + set + "\t" + (order == 0 ? "ST" : "TS") + "\t" + VAR[vr] + "\t" + (LMIN + Li) + "\t" + cl + "\t" + ch + "\t" + n); }
      foreach (string c in cands) sc.WriteLine(ids[ti] + c.Substring(1));
      sr.WriteLine(ids[ti] + "\t" + c30 + "\t" + c3A + "\t" + c12 + "\t" + b0.ToString("F3", CultureInfo.InvariantCulture) + "\t" + bA.ToString("F3", CultureInfo.InvariantCulture) + "\t" + d0 + "\t" + dA);
      sw.Flush(); sc.Flush(); sr.Flush(); File.AppendAllText(fait, ids[ti] + "\r\n"); Console.WriteLine("A " + ids[ti] + " fait ; coh3 jeu0=" + c30 + " tous=" + c3A + " best0=" + b0.ToString("F2") + " bestAll=" + bA.ToString("F2"));
    }
    sw.Close(); sc.Close(); sr.Close();
    File.WriteAllText("avancement_" + pre + ".txt", "fait " + ids.Length + " lot A termine\r\n");
  }

  // ---------- attendu (sans texte) ----------
  static void Attendu(string pre) {
    NL = LMAX - LMIN + 1; GenAll(false); Group(); int G = rr.Count;
    double[] esp3 = new double[27]; double[] espAll = new double[27]; long[,] hist = new long[27, 25]; object lk = new object(); long[] ess = new long[27];
    Parallel.For(0, G, new ParallelOptions { MaxDegreeOfParallelism = NT }, () => new long[27 * 25], (g, st, h) => {
      byte[] r = rr[g]; int[] q = new int[24]; int[] seen = new int[64]; int stamp = 0;
      for (int order = 0; order < 2; order++) for (int L = LMIN; L <= LMAX; L++) for (int set = 0; set < 27; set++) {
        int skip = (set >= 1 && set <= 24) ? set - 1 : -1; int dl = set == 25 ? -1 : set == 26 ? 1 : 0; stamp++; int d = 0;
        for (int j = 0; j < 24; j++) { if (j == skip) continue; int b = order == 0 ? POS[j] : r[j]; int t = ((b + (j >= 13 ? dl : 0)) % L + L) % L; if (seen[t] != stamp) { seen[t] = stamp; d++; } }
        int ch = (skip < 0 ? 24 : 23) - d; h[set * 25 + ch] += 6; }
      return h; }, h => { lock (lk) { for (int s = 0; s < 27; s++) for (int c = 0; c < 25; c++) hist[s, c] += h[s * 25 + c]; } });
    var w = new StreamWriter(pre + "_A.txt");
    w.WriteLine("Lot A, attendu par hasard (sans texte). Systemes = groupes x ordre x periode 17-52 x 6 variantes (x jeu). Groupes : " + G + " (engendrees " + generated + ").");
    w.WriteLine("jeu\tsystemes\tfaux_positifs_attendus(somme 26^-verifs, verifs>=1)\tdont_verifs>=3\tsystemes_verifs>=3\tsystemes_0_verif");
    double t0 = 0, t3 = 0, tAll = 0, tAll3 = 0; long nAll = 0;
    for (int s = 0; s < 27; s++) { long n = 0, n3 = 0, n0 = 0; double e = 0, e3 = 0; for (int c = 0; c < 25; c++) { long h = hist[s, c]; n += h; if (c == 0) n0 += h; if (c >= 1) e += h * Math.Pow(26, -c); if (c >= 3) { e3 += h * Math.Pow(26, -c); n3 += h; } }
      w.WriteLine(s + "\t" + n + "\t" + e.ToString("G4", CultureInfo.InvariantCulture) + "\t" + e3.ToString("G4", CultureInfo.InvariantCulture) + "\t" + n3 + "\t" + n0); if (s == 0) { t0 = e; t3 = e3; } tAll += e; tAll3 += e3; nAll += n; }
    w.WriteLine("TOTAL 27 jeux\t" + nAll + "\t" + tAll.ToString("G4", CultureInfo.InvariantCulture) + "\t" + tAll3.ToString("G4", CultureInfo.InvariantCulture));
    w.WriteLine("Histogramme des verifications, jeu 0 (nb de systemes) : " + string.Join(" ", Enumerable.Range(0, 25).Select(c => c + ":" + hist[0, c]).ToArray()));
    w.Close(); Console.WriteLine("attendu A ecrit");
  }

  // ---------- attendu lot B (sans texte) ----------
  static void AttenduB(string pre, int[] periods) {
    GenAll(true); Group(); int G = rr.Count; long[] hist = new long[25]; int[] anchor = new int[64];
    foreach (int L in periods) for (int order = 0; order < 2; order++) for (int g = 0; g < G; g++) { byte[] r = rr[g]; for (int t = 0; t < L; t++) anchor[t] = -1; int n = 0; for (int j = 0; j < 24; j++) { int q = (order == 0 ? POS[j] : r[j]) % L; if (anchor[q] < 0) anchor[q] = j; else n++; } hist[n]++; }
    LoadAlph(); long nal = aw.Length; double e = 0, e3 = 0; long ns = 0, ns3 = 0;
    var w = new StreamWriter(pre + "_B.txt"); w.WriteLine("Lot B, attendu par hasard (sans texte) : " + G + " groupes w7 (" + generated + " engendrees), periodes " + string.Join(",", periods.Select(x => x.ToString()).ToArray()) + ", 2 ordres, 10 flux, " + nal + " alphabets (" + (G * 2L * periods.Length * 10L * nal) + " systemes)");
    for (int n = 0; n < 25; n++) { if (hist[n] == 0) continue; long sy = hist[n] * 10L * nal; ns += sy; if (n >= 1) e += sy * Math.Pow(26, -n); if (n >= 3) { e3 += sy * Math.Pow(26, -n); ns3 += sy; } w.WriteLine("verifs=" + n + " entrees(groupe,ordre,periode)=" + hist[n] + " systemes=" + sy); }
    w.WriteLine("faux positifs attendus (verifs>=1) : " + e.ToString("G4", CultureInfo.InvariantCulture) + " ; dont verifs>=3 : " + e3.ToString("G4", CultureInfo.InvariantCulture) + " (" + ns3 + " systemes a >=3 verifs)"); w.Close();
  }

  // ---------- lot B ----------
  static byte[][] apos, alet; static string[] aw; static int[] sStd = new int[26], sKry = new int[26]; static int[] sKryL = new int[26];
  static void LoadAlph() {
    string B = Path.GetFullPath(Path.Combine(Dir, "..", ".."));
    var al = File.ReadAllLines(Path.Combine(B, "work", "W9-Q", "alph.txt")).Where(x => x.Trim() != "").ToArray();
    aw = new string[al.Length]; apos = new byte[al.Length][]; alet = new byte[al.Length][];
    for (int a = 0; a < al.Length; a++) { string[] t = al[a].Split('\t'); aw[a] = t[0] + "/" + t[1]; apos[a] = new byte[26]; alet[a] = new byte[26]; for (int i = 0; i < 26; i++) { apos[a][t[2][i] - 'A'] = (byte)i; alet[a][i] = (byte)(t[2][i] - 'A'); } }
    for (int i = 0; i < 26; i++) { sStd[i] = i; sKry[KRY[i] - 'A'] = i; sKryL[i] = KRY[i] - 'A'; }
  }
  // flux f, alphabet a : valeur de cle du couple (lettre chiffree c, lettre claire p), memes formules que work/W9-Q/dico2.cs
  static int ValB(int f, byte[] ap, int c, int p) {
    int[] s = (f == 2 || f == 3 || f == 6 || f == 7) ? sStd : sKry;
    switch (f) { case 0: return M(ap[c] - ap[p]); case 1: return M(ap[c] + ap[p]); case 2: case 4: return M(s[c] - ap[p]); case 3: case 5: return M(s[c] + ap[p]); default: return (f % 2 == 0) ? M(ap[c] - s[p]) : M(ap[c] + s[p]); }
  }
  static int DecB(int f, int a, int c, int k) {
    byte[] ap = apos[a], al = alet[a];
    switch (f) { case 0: return al[M(ap[c] - k)]; case 1: return al[M(k - ap[c])];
      case 2: return al[M(sStd[c] - k)]; case 3: return al[M(k - sStd[c])]; case 4: return al[M(sKry[c] - k)]; case 5: return al[M(k - sKry[c])];
      case 6: return M(ap[c] - k); case 7: return M(k - ap[c]); case 8: return sKryL[M(ap[c] - k)]; default: return sKryL[M(k - ap[c])]; }
  }
  // note: pour QII std (f=6,7) le clair est l'indice dans std = la lettre elle-meme ; pour f=8,9 la lettre est KRY[indice]
  class LB { public long[] cnt; public List<string> cand = new List<string>(); public int[] keyv = new int[64]; public int[] pl = new int[N]; public bool[] kn = new bool[N]; public double best = -99; public string bestD = ""; public long coh3 = 0; }
  static void RunB(string tfile, string pre, bool tout, int[] periods, int limit) {
    LoadTexts(tfile); LoadAlph(); GenAll(true); Group(); int G = rr.Count; int NP = periods.Length; int nA = limit > 0 ? Math.Min(limit, aw.Length) : aw.Length;
    Console.WriteLine("B : " + generated + " transpositions w7, " + G + " groupes, " + nA + " alphabets, periodes " + string.Join(",", periods.Select(x => x.ToString()).ToArray()));
    var sw = new StreamWriter(pre + "_cnt.tsv", false); var sc = new StreamWriter(pre + "_cand.tsv", false); var sr = new StreamWriter(pre + "_resume.tsv", false);
    sw.WriteLine("texte\tflux\tordre\tperiode\tverifs\tnb_coherents"); sc.WriteLine("texte\tflux\tordre\tperiode\tverifs\talphabet\tnote\tnq\tfixees\tmeilleur_membre\tnmembres\tmembres");
    sr.WriteLine("texte\tcoh3\tmeilleure_note\tdescription"); string fait = pre + "_fait.txt"; File.WriteAllText(fait, "");
    File.WriteAllText("avancement_" + pre + ".txt", "@" + pre + "_fait.txt " + ids.Length + " lot B : textes\r\n");
    // entrees : (groupe, ordre, periode) avec au moins 1 verification
    int maxE = G * 2 * NP; ushort[] A1 = new ushort[maxE], B1 = new ushort[maxE]; int[] Ext = new int[maxE]; byte[] Nn = new byte[maxE]; int[] Eg = new int[maxE]; byte[] Eo = new byte[maxE], Ep = new byte[maxE];
    var X = new List<ushort>(); long untest = 0; int[] anchor = new int[64];
    var opt = new ParallelOptions(); opt.MaxDegreeOfParallelism = NT;
    for (int ti = 0; ti < ids.Length; ti++) {
      SetText(cts[ti]); int E = 0; X.Clear(); untest = 0;
      for (int g = 0; g < G; g++) { byte[] r = rr[g];
        for (int order = 0; order < 2; order++) for (int pi = 0; pi < NP; pi++) { int L = periods[pi]; for (int t = 0; t < L; t++) anchor[t] = -1; int n = 0; int first = -1; int ext0 = X.Count; ushort fa = 0, fb = 0;
          for (int j = 0; j < 24; j++) { int q = (order == 0 ? POS[j] : r[j]) % L;
            if (anchor[q] < 0) { anchor[q] = j; continue; }
            int aj = anchor[q]; ushort x = (ushort)(KL[r[aj]] * 26 + PLI[aj]), y = (ushort)(KL[r[j]] * 26 + PLI[j]);
            if (n == 0) { fa = x; fb = y; } else { X.Add(x); X.Add(y); } n++; }
          if (n == 0) { untest++; continue; }
          A1[E] = fa; B1[E] = fb; Ext[E] = ext0; Nn[E] = (byte)n; Eg[E] = g; Eo[E] = (byte)order; Ep[E] = (byte)pi; E++; } }
      ushort[] XL = X.ToArray(); long[] cntAll = new long[10 * 2 * NP * 25]; var cands = new List<string>(); double bst = -99; string bD = ""; long c3 = 0; object lk = new object(); int EE = E;
      Parallel.For(0, nA, opt, () => { LB s = new LB(); s.cnt = new long[cntAll.Length]; return s; }, (a, state, s) => {
        byte[] ap = apos[a]; byte[] V = new byte[676];
        for (int f = 0; f < 10; f++) {
          for (int c = 0; c < 26; c++) for (int p = 0; p < 26; p++) V[c * 26 + p] = (byte)ValB(f, ap, c, p);
          for (int e = 0; e < EE; e++) {
            if (V[A1[e]] != V[B1[e]]) continue;
            int n = Nn[e]; int o = Ext[e]; bool ok = true;
            for (int k = 1; k < n; k++) { if (V[XL[o]] != V[XL[o + 1]]) { ok = false; break; } o += 2; }
            if (!ok) continue;
            s.cnt[((f * 2 + Eo[e]) * NP + Ep[e]) * 25 + n]++;
            if (n < 3) continue;
            s.coh3++;
            int g = Eg[e], order = Eo[e], L = periods[Ep[e]]; byte[] r = rr[g];
            for (int t = 0; t < L; t++) s.keyv[t] = -1;
            for (int j = 0; j < 24; j++) { int q = (order == 0 ? POS[j] : r[j]) % L; if (s.keyv[q] < 0) s.keyv[q] = V[KL[r[j]] * 26 + PLI[j]]; }
            double bs = -100; int bm = -1, bnq = 0, bnf = 0; var mem = gmem[g];
            for (int mi = 0; mi < mem.Count; mi++) { byte[] T = fullT[mem[mi]]; int nf = 0;
              for (int i = 0; i < N; i++) { s.pl[i] = -1; s.kn[i] = false; int q = (order == 0 ? i : T[i]) % L; int k = s.keyv[q]; if (k < 0) continue; s.pl[i] = DecB(f, a, KL[T[i]], k); nf++; }
              for (int j = 0; j < 24; j++) s.kn[POS[j]] = true; int nq; double sc0 = Score(s.pl, s.kn, out nq); if (sc0 > bs) { bs = sc0; bm = mi; bnq = nq; bnf = nf; } }
            if (bs > s.best) { s.best = bs; s.bestD = FLN[f] + " " + (order == 0 ? "ST" : "TS") + " L=" + L + " " + aw[a] + " " + descT[mem[bm]]; }
            if (tout || bs >= -6.5) {
              var sbd = new StringBuilder(); if (tout) { for (int mi = 0; mi < mem.Count; mi++) { if (mi > 0) sbd.Append(" ; "); sbd.Append(descT[mem[mi]]); } }
              s.cand.Add(string.Join("\t", new string[] { "@", FLN[f], order == 0 ? "ST" : "TS", L.ToString(), n.ToString(), aw[a], bs.ToString("F3", CultureInfo.InvariantCulture), bnq.ToString(), bnf.ToString(), descT[mem[bm]], mem.Count.ToString(), sbd.ToString() })); }
          } }
        return s; }, s => { lock (lk) { for (int i = 0; i < cntAll.Length; i++) cntAll[i] += s.cnt[i]; cands.AddRange(s.cand); if (s.best > bst) { bst = s.best; bD = s.bestD; } c3 += s.coh3; } });
      for (int f = 0; f < 10; f++) for (int order = 0; order < 2; order++) for (int pi = 0; pi < NP; pi++) for (int ch = 0; ch < 25; ch++) { long n = cntAll[((f * 2 + order) * NP + pi) * 25 + ch]; if (n > 0) sw.WriteLine(ids[ti] + "\t" + FLN[f] + "\t" + (order == 0 ? "ST" : "TS") + "\t" + periods[pi] + "\t" + ch + "\t" + n); }
      foreach (string c in cands) sc.WriteLine(ids[ti] + c.Substring(1));
      sr.WriteLine(ids[ti] + "\t" + c3 + "\t" + bst.ToString("F3", CultureInfo.InvariantCulture) + "\t" + bD);
      sw.Flush(); sc.Flush(); sr.Flush(); File.AppendAllText(fait, ids[ti] + "\r\n"); Console.WriteLine("B " + ids[ti] + " fait ; entrees " + EE + " sans verif " + untest + " ; coh3=" + c3 + " best=" + bst.ToString("F2"));
    }
    sw.Close(); sc.Close(); sr.Close(); File.WriteAllText("avancement_" + pre + ".txt", "fait " + ids.Length + " lot B termine\r\n");
  }

  static void Main(string[] args) {
    Init(); Directory.SetCurrentDirectory(Dir);
    string mode = args[0];
    if (mode == "attendu") { Attendu(args[1]); return; }
    if (mode == "attenduB") { AttenduB(args[1], args.Length > 2 ? args[2].Split(",".ToCharArray()).Select(x => int.Parse(x)).ToArray() : new int[] { 7, 14, 19, 20, 21 }); return; }
    string tfile = args[1], pre = args[2]; bool tout = args.Length > 3 && args[3] == "tout";
    if (mode == "A") { int i = tout ? 4 : 3; if (args.Length > i + 1) { LMIN = int.Parse(args[i]); LMAX = int.Parse(args[i + 1]); } RunA(tfile, pre, tout); }
    else if (mode == "B") { int i = tout ? 4 : 3; int[] per = args.Length > i ? args[i].Split(',').Select(x => int.Parse(x)).ToArray() : new int[] { 7, 14, 19, 20, 21 }; int lim = args.Length > i + 1 ? int.Parse(args[i + 1]) : 0; RunB(tfile, pre, tout, per, lim); }
  }
}
