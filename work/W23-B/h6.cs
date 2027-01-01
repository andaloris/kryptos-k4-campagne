// W23-B h6.cs = COPIE de h23.cs (voir ci-dessous) PLUS les lots h6a et h6b (Hill 2x2 affine + autocle par le CLAIR, decalage L = 1..96, signe +/-, 2 phases, 4 couples de tableaux ; m=2 seulement) :
//   h6a (autocle APRES Hill) : chiffrement C_i = ac[ h_i + sg*pa(P_(i-L)) ], h = Hill(clair) ; dechiffrement : h_i = ac(C_i) - sg*pa(P_(i-L)), p = D.h_bloc + e ; equation pour chaque lettre claire connue q
//     dont les DEUX lettres du bloc (s, s+1) ont leur lettre source P_(s-L), P_(s+1-L) connue (24 lettres, jeu actif).
//   h6b (autocle AVANT Hill) : q_i = pa(P_i) + sg*pa(P_(i-L)), c = A.q + b ; dechiffrement q = D.z + e, z = bloc chiffre (C[s],C[s+1]) ; equation pour chaque i connu dont P_(i-L) est connue.
//   Sorties comme h4 : <prefixe>_cnt.tsv (groupes de L : 1-12, 13-29, 30-52, 53-96 ; colonnes comme h15), _cand.tsv (cellules coherentes inversibles, sans lecture), cells=1 : <prefixe>_cells.tsv (texte 0, jeu 0 : n, rangs, v par cellule).
//   Usage : h6.exe run h6a|h6b <textes> <prefixe> <jeux 0-24> cells=1
// W23-B h23.cs = COPIE de work/W15-H/h15.cs (validee). Changements (tous commentes W23) : (1) option perm=f1,f2,.. : les transpositions T des lots h4a/h4b sont LUES dans des fichiers
//   (description TAB classe TAB 97 valeurs T[i], T[i] = position chiffree de la lettre claire i) au lieu de GenAll ; (2) option excl=1 : ecarte les groupes dont la signature est deja dans W5-C (GenAll) ;
//   (3) signature des groupes de h4a selon m (m=2 : positions 20-34 et 62-74 ; m=3 : 19-35 et 61-75, car un bloc de 3 lettres deborde de 2 positions) ; (4) commande groups ; (5) lots h6a, h6b (autocle par le CLAIR, voir plus bas).
//   Sans perm=, le comportement est celui de h15.cs (regression R0).
// W15-H h15.cs : Hill (2x2, option 3x3) AFFINE + un etage. Test de COHERENCE EXACTE, sens du dechiffrement.
// Hypothese : lettres (num. par alphabet std ou KRYPTOS, independamment cote clair pa et cote chiffre ac) ; blocs de m lettres
//   (m = 2 ; m = 3 pour H5) ; m phases. Dechiffrement : p_i = D . z_bloc + e (mod 26), D = A^-1 inversible, e = -D.b.
//   Chaque lettre claire connue (24) donne UNE equation lineaire en (D, e, [cle]) : le bloc chiffre (z) est connu en entier.
//   Lots (lot=) :
//    h1  : Hill + cle periodique LIBRE de P blocs : p = D.z + w[bloc mod P]   (w vecteur libre de m composantes)  P=1 : Hill seul
//    h1b : cle PAR LETTRE de periode p AVANT Hill : p = D.z + u + key'[i mod p]   (u = -D.b, m composantes libres)
//    h3  : Hill sur le flux D[i] = C[i] -/+ C[i-L] (autocle par le chiffre), L = 1..96, lettres avec i-L<0 laissees de cote
//    h4a : transposition APRES Hill (Hill sur le clair, puis C[T[i]] = h_i) : z = (C[T[s]], C[T[s+1]])
//    h4b : transposition AVANT Hill (P'[T[i]] = P[i], Hill dans le repere du chiffre) : k = T[i], z = (C[s], C[s+1])
//    h2p : masque libre cote CLAIR : tau(p) = D.z + e, tau injective (enumeration exhaustive des 157 248 x 676)
//    h2c : masque libre cote CHIFFRE : sigma(c) = A.p + b, sigma injective (blocs entierement connus, enumeration)
//    h5a, h5t : H5 = h3 et h4a/h4b avec m=3 (option m=3)
//   Coherence : Gauss dans F_2 et F_13 (CRT), puis existence d'une matrice D inversible (det impair, det non nul mod 13).
//   force v = log26(1/proba qu'un second membre aleatoire soit coherent) = equations - rang (si rangs egaux).
// Compiler: csc.exe -nologo -optimize+ -platform:x64 -out:h15.exe h15.cs
// Usage   : h15.exe run <lot> <textes.txt> <prefixe> <jeux ex: 0 ou 0-26 ou 3,5> [m=2] [pmax=8] [cells=1] [read=1]
//           h15.exe selftest      noyau lineaire contre enumeration naive (petits cas) + compte de GL2(Z26)
// Entrees : ../W6-F/jeux.json non lu : les 24 couples connus sont codes en dur (EASTNORTHEAST en 21-33, BERLINCLOCK en 63-73,
//           positions comptees depuis 0) ; ../W2-P4/quadgrams.txt ; fichier de textes (id<TAB>chiffre ou chiffre seul).
// Jeux    : 0 = base ; 1-24 = lettre connue j-1 retiree ; 25 / 26 = bloc 2 (positions >= 63) decale de -1 / +1 dans le repere
//           du clair (la phase des blocs de ce bloc change) ; H4 et H2 : jeux 0-24 seulement.
// Sorties : <prefixe>_cnt.tsv (texte, jeu, lot, groupe, cellules, testables v>=6, coherentes lin., coherentes inversibles,
//           id. et testables, id. et v>=8), <prefixe>_cand.tsv (chaque systeme coherent inversible : lecture, note),
//           <prefixe>_cells.tsv (option cells=1 : toutes les cellules du texte 0, jeu 0), <prefixe>_fait.txt, avancement_<prefixe>.txt
// Priorite BelowNormal, 3 fils.
using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Threading; using System.Threading.Tasks; using System.Text; using System.Globalization; using System.Diagnostics;

class H {
  const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  static readonly string[] AL = { STD, KRY };
  static readonly string[] ALN = { "std", "kry" };
  const int N = 97;
  static readonly double L2 = Math.Log10(2), L13 = Math.Log10(13), L26 = Math.Log10(26);
  static int[] KPOS = new int[24]; static char[] KCH = new char[24]; static bool[] ISK = new bool[N];
  static string[] ids = new string[0], cts = new string[0]; static int[][][] CI;
  static float[] quad; static string Dir, PREF; static int NT = 3, MB = 2, PMAX = 8; static bool CELLS = false, READ = true, FULL = false;
  static readonly int[] I13 = { 0, 1, 7, 9, 10, 8, 11, 2, 5, 3, 4, 6, 12 };
  static int Mod(int x, int q) { x %= q; return x < 0 ? x + q : x; }

  static void Init() {
    Dir = AppDomain.CurrentDomain.BaseDirectory; string B = Path.GetFullPath(Path.Combine(Dir, "..", ".."));
    string cr = "EASTNORTHEAST" + "BERLINCLOCK";
    for (int j = 0; j < 24; j++) { KPOS[j] = (j < 13 ? 21 + j : 63 + (j - 13)); KCH[j] = cr[j]; ISK[KPOS[j]] = true; }
    quad = new float[26 * 26 * 26 * 26]; double total = 0; var Lq = new List<KeyValuePair<int, double>>();
    foreach (string line in File.ReadLines(Path.Combine(B, "work", "W2-P4", "quadgrams.txt"))) { string[] f = line.Split(' ', '\t'); if (f.Length < 2 || f[0].Length != 4) continue; int id = 0; bool ok = true;
      for (int i = 0; i < 4; i++) { int ch = f[0][i] - 'A'; if (ch < 0 || ch > 25) { ok = false; break; } id = id * 26 + ch; }
      double cnt; if (!ok || !double.TryParse(f[1], NumberStyles.Float, CultureInfo.InvariantCulture, out cnt)) continue; Lq.Add(new KeyValuePair<int, double>(id, cnt)); total += cnt; }
    float floor = (float)Math.Log10(0.01 / total); for (int i = 0; i < quad.Length; i++) quad[i] = floor; foreach (var kv in Lq) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
    try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
  }
  static void LoadTexts(string file) {
    var lines = File.ReadAllLines(file).Where(x => x.Trim() != "").ToArray(); ids = new string[lines.Length]; cts = new string[lines.Length]; CI = new int[lines.Length][][];
    for (int i = 0; i < lines.Length; i++) { string[] f = lines[i].Split('\t'); if (f.Length == 1) cts[i] = f[0].Trim(); else cts[i] = f[1].Trim(); ids[i] = f.Length > 1 ? f[0] : "T" + i; if (cts[i].Length != N) throw new Exception("longueur " + ids[i]);
      CI[i] = new int[2][]; for (int a = 0; a < 2; a++) { CI[i][a] = new int[N]; for (int q = 0; q < N; q++) CI[i][a][q] = AL[a].IndexOf(cts[i][q]); } }
  }
  class SetDef { public bool[] act = new bool[24]; public int[] shf = new int[24]; public int id; }
  static SetDef MakeSet(int s) { var d = new SetDef(); d.id = s; for (int j = 0; j < 24; j++) { d.act[j] = true; if (s == 25 && j >= 13) d.shf[j] = -1; if (s == 26 && j >= 13) d.shf[j] = 1; } if (s >= 1 && s <= 24) d.act[s - 1] = false; return d; }
  static int[] ParseSets(string sp) { var l = new List<int>(); foreach (string part in sp.Split(',')) { if (part.Contains("-")) { string[] ab = part.Split('-'); for (int x = int.Parse(ab[0]); x <= int.Parse(ab[1]); x++) l.Add(x); } else l.Add(int.Parse(part)); } return l.ToArray(); }

  // ---------------- solveur lineaire : Gauss-Jordan dans F_q ----------------
  class Sv {
    public int[][] M = new int[48][]; public int[] piv = new int[64]; public int rank, n, U, q; public bool cons;
    public Sv() { for (int i = 0; i < 48; i++) M[i] = new int[64]; }
    public void Elim(int q, int n, int U, int[][] coef, int[] rhs) {
      this.q = q; this.n = n; this.U = U;
      for (int r = 0; r < n; r++) { int[] row = M[r]; int[] cr = coef[r]; for (int c = 0; c < U; c++) row[c] = cr[c] % q; row[U] = rhs[r] % q; }
      int rk = 0;
      for (int col = 0; col < U && rk < n; col++) {
        int pr = -1; for (int r = rk; r < n; r++) if (M[r][col] != 0) { pr = r; break; }
        if (pr < 0) continue;
        int[] t = M[pr]; M[pr] = M[rk]; M[rk] = t; int[] R = M[rk];
        int iv = q == 2 ? 1 : I13[R[col]]; if (iv != 1) for (int k = col; k <= U; k++) R[k] = (R[k] * iv) % q;
        for (int r = 0; r < n; r++) { if (r == rk) continue; int[] O = M[r]; int f = O[col]; if (f == 0) continue; for (int k = col; k <= U; k++) { int v = (O[k] - f * R[k]) % q; if (v < 0) v += q; O[k] = v; } }
        piv[rk] = col; rk++;
      }
      rank = rk; cons = true; for (int r = rk; r < n; r++) if (M[r][U] != 0) { cons = false; break; }
    }
    public void Extract(out int[] x0, out List<int[]> basis) {
      x0 = new int[U]; basis = new List<int[]>(); bool[] isP = new bool[U];
      for (int k = 0; k < rank; k++) { x0[piv[k]] = M[k][U]; isP[piv[k]] = true; }
      for (int f = 0; f < U; f++) if (!isP[f]) { int[] v = new int[U]; v[f] = 1; for (int k = 0; k < rank; k++) v[piv[k]] = (q - M[k][f]) % q; basis.Add(v); }
    }
  }
  static int Det(int[] D, int m, int q) {
    if (m == 2) return Mod(D[0] * D[3] - D[1] * D[2], q);
    return Mod(D[0] * (D[4] * D[8] - D[5] * D[7]) - D[1] * (D[3] * D[8] - D[5] * D[6]) + D[2] * (D[3] * D[7] - D[4] * D[6]), q);
  }
  static int Crt(int r2, int r13) { for (int v = 0; v < 26; v++) if (v % 2 == r2 && v % 13 == r13) return v; return -1; }

  class Res { public bool cons, inv, dUniq, exact = true; public int r2, r13, n; public double v; public string reading = ""; public int nwin; public double score = double.NaN; }
  static double Score(string rd, out int nwin) {
    double s = 0; int c = 0;
    for (int i = 0; i + 3 < N; i++) { if (rd[i] == '?' || rd[i + 1] == '?' || rd[i + 2] == '?' || rd[i + 3] == '?') continue; if (ISK[i] && ISK[i + 1] && ISK[i + 2] && ISK[i + 3]) continue;
      int k = ((rd[i] - 'A') * 26 + (rd[i + 1] - 'A')) * 26 * 26 + (rd[i + 2] - 'A') * 26 + (rd[i + 3] - 'A'); s += quad[k]; c++; }
    nwin = c; return c > 0 ? s / c : double.NaN;
  }

  // chaque modele fournit : n equations (coef[j], rhs[j]) ; exprRow(i) pour la lecture ; m, U
  static Res Analyze(Sv sv, int m, int U, int n, int[][] coef, int[] rhs, Func<int, int[]> expr, int pa, bool read) {
    Res res = new Res(); res.n = n;
    sv.Elim(2, n, U, coef, rhs); res.r2 = sv.rank; bool c2 = sv.cons; int[] x2 = null; List<int[]> b2 = null; if (c2) sv.Extract(out x2, out b2);
    sv.Elim(13, n, U, coef, rhs); res.r13 = sv.rank; bool c13 = sv.cons; int[] x13 = null; List<int[]> b13 = null; if (c13) sv.Extract(out x13, out b13);
    res.v = ((n - res.r2) * L2 + (n - res.r13) * L13) / L26;
    if (!(c2 && c13)) return res;
    res.cons = true;
    bool[] invq = new bool[2], uq = new bool[2];
    for (int t = 0; t < 2; t++) {
      int q = t == 0 ? 2 : 13; int[] x0 = t == 0 ? x2 : x13; List<int[]> bs = t == 0 ? b2 : b13; int mm = m * m;
      var fr = new List<int[]>(); foreach (int[] bv in bs) { bool nz = false; for (int c = 0; c < mm; c++) if (bv[c] != 0) nz = true; if (nz) fr.Add(bv); }
      uq[t] = fr.Count == 0; int[] D = new int[mm];
      if (fr.Count == 0) { Array.Copy(x0, D, mm); invq[t] = Det(D, m, q) != 0; }
      else {
        double tot = Math.Pow(q, fr.Count);
        if (tot <= 30000) { res.exact = res.exact && true; long T = (long)tot; for (long it = 0; it < T && !invq[t]; it++) { long z = it; for (int c = 0; c < mm; c++) D[c] = x0[c]; foreach (int[] bv in fr) { int co = (int)(z % q); z /= q; for (int c = 0; c < mm; c++) D[c] = (D[c] + co * bv[c]) % q; } if (Det(D, m, q) != 0) invq[t] = true; } }
        else { res.exact = false; Random rnd = new Random(12345 + n); for (int it = 0; it < 30000 && !invq[t]; it++) { for (int c = 0; c < mm; c++) D[c] = x0[c]; foreach (int[] bv in fr) { int co = rnd.Next(q); for (int c = 0; c < mm; c++) D[c] = (D[c] + co * bv[c]) % q; } if (Det(D, m, q) != 0) invq[t] = true; } }
      }
    }
    res.inv = invq[0] && invq[1]; res.dUniq = uq[0] && uq[1];
    if (res.inv && res.dUniq && read && expr != null) {
      var sb = new StringBuilder();
      for (int i = 0; i < N; i++) {
        int[] ex = expr(i); if (ex == null) { sb.Append('?'); continue; }
        int[] val = new int[2]; bool det = true;
        for (int t = 0; t < 2 && det; t++) { int q = t == 0 ? 2 : 13; int[] x0 = t == 0 ? x2 : x13; List<int[]> bs = t == 0 ? b2 : b13; int s = 0; for (int c = 0; c < U; c++) s += ex[c] * x0[c]; val[t] = Mod(s, q);
          foreach (int[] bv in bs) { int z = 0; for (int c = 0; c < U; c++) z += ex[c] * bv[c]; if (Mod(z, q) != 0) { det = false; break; } } }
        sb.Append(det ? AL[pa][Crt(val[0], val[1])] : '?');
      }
      res.reading = sb.ToString(); res.score = Score(res.reading, out res.nwin);
    }
    return res;
  }

  // ---------------- modeles lineaires ----------------
  class Model {
    public int lot; // 1 h1, 2 h1b, 3 h3, 4 h4a, 5 h4b
    public int m = 2, phase, ac, pa, P, p, L, sg, U; public byte[] T; public int[] z; // z : flux cote chiffre (H1, H1b, H3)
    public string desc;
    // coef (longueur U) pour la lettre de rang clair q et de position chiffree cpos ; faux si inutilisable
    public bool Row(int q, int cpos, int[] coef) {
      for (int c = 0; c < U; c++) coef[c] = 0; int mm = m * m; int r, s;
      if (lot <= 3) {
        r = Mod(q - phase, m); s = cpos - r; if (s < 0 || s + m - 1 > N - 1) return false;
        for (int c = 0; c < m; c++) { int zz = z[s + c]; if (zz < 0) return false; coef[m * r + c] = zz; }
        if (lot == 1) { int bn = ((q - phase) - r) / m; if (q - phase - r < 0) bn = -((-(q - phase - r)) / m); coef[mm + m * Mod(bn, P) + r] = 1; }
        else if (lot == 2) { coef[mm + r] = 1; coef[mm + m + Mod(q, p)] = 1; }
        else coef[mm + r] = 1;
        return true;
      }
      if (lot == 4) { r = Mod(q - phase, m); s = q - r; if (s < 0 || s + m - 1 > N - 1) return false; for (int c = 0; c < m; c++) coef[m * r + c] = z[T[s + c]]; coef[mm + r] = 1; return true; }
      { int k = T[q]; r = Mod(k - phase, m); s = k - r; if (s < 0 || s + m - 1 > N - 1) return false; for (int c = 0; c < m; c++) coef[m * r + c] = z[s + c]; coef[mm + r] = 1; return true; }
    }
  }
  static int[] AutoStream(int ti, int ac, int L, int sg) { int[] d = new int[N]; int[] c = CI[ti][ac]; for (int k = 0; k < N; k++) d[k] = k < L ? -1 : Mod(c[k] + sg * c[k - L], 26); return d; }

  class Th { public Sv sv = new Sv(); public int[][] coef = new int[32][]; public int[] rhs = new int[32]; public Th() { for (int i = 0; i < 32; i++) coef[i] = new int[64]; } }

  // evalue un modele sur un texte et un jeu ; renvoie Res (lecture seulement si read)
  static Res Eval(Th th, Model md, SetDef sd, int ti, bool read) {
    int n = 0;
    for (int j = 0; j < 24; j++) { if (!sd.act[j]) continue; if (!md.Row(KPOS[j] + sd.shf[j], KPOS[j], th.coef[n])) continue; th.rhs[n] = AL[md.pa].IndexOf(KCH[j]); n++; }
    Func<int, int[]> ex = null;
    if (read && sd.id <= 24) ex = i => { int[] c = new int[md.U]; return md.Row(i, i, c) ? c : null; };
    return Analyze(th.sv, md.m, md.U, n, th.coef, th.rhs, ex, md.pa, read);
  }

  static object LK = new object();
  static StreamWriter wCnt, wCand, wCells, wFait;
  class Agg { public long[] a = new long[7]; }
  static void Flush(Dictionary<string, Agg> d, string pre) {
    lock (LK) { foreach (var kv in d) { var a = kv.Value.a; wCnt.WriteLine(pre + "\t" + kv.Key + "\t" + string.Join("\t", a.Select(x => x.ToString()).ToArray())); } wCnt.Flush(); }
  }
  static void Rec(Dictionary<string, Agg> d, string grp, Res r) {
    Agg g; if (!d.TryGetValue(grp, out g)) { g = new Agg(); d[grp] = g; }
    g.a[0]++; bool t = r.v >= 6 - 1e-9; if (t) g.a[1]++; if (r.cons) { g.a[2]++; if (t) g.a[3]++; } if (r.cons && r.inv) { g.a[4]++; if (t) g.a[5]++; if (r.v >= 8 - 1e-9) g.a[6]++; }
  }
  static string F3(double x) { return double.IsNaN(x) ? "NA" : x.ToString("F3", CultureInfo.InvariantCulture); }
  static void Cand(string lot, int ti, int sid, string desc, Res r) {
    lock (LK) { wCand.WriteLine(ids[ti] + "\t" + sid + "\t" + lot + "\t" + desc + "\tn=" + r.n + "\tr2=" + r.r2 + "\tr13=" + r.r13 + "\tv=" + F3(r.v) + "\tdUniq=" + (r.dUniq ? 1 : 0) + "\tnwin=" + r.nwin + "\tscore=" + F3(r.score) + "\t" + r.reading); wCand.Flush(); }
  }
  static void CellLine(string lot, string desc, Res r) { lock (LK) { wCells.WriteLine(lot + "\t" + desc + "\t" + r.n + "\t" + r.r2 + "\t" + r.r13 + "\t" + F3(r.v) + "\t" + (r.cons ? 1 : 0) + "\t" + (r.inv ? 1 : 0)); } }

  // ---------------- lots h1, h1b, h3, h5a ----------------
  static void RunSimple(string lot, int ti, int sid) {
    Th th = new Th(); SetDef sd = MakeSet(sid); var agg = new Dictionary<string, Agg>(); int m = MB;
    for (int pa = 0; pa < 2; pa++) for (int ac = 0; ac < 2; ac++) for (int ph = 0; ph < m; ph++) {
      if (lot == "h1" || lot == "h1b") {
        int lo = lot == "h1" ? 1 : 2, hi = lot == "h1" ? PMAX : PMAX;
        for (int P = lo; P <= hi; P++) {
          Model md = new Model(); md.m = m; md.phase = ph; md.ac = ac; md.pa = pa; md.z = CI[ti][ac]; if (lot == "h1") { md.lot = 1; md.P = P; md.U = m * m + m * P; } else { md.lot = 2; md.p = P; md.U = m * m + m + P; }
          md.desc = "pa=" + ALN[pa] + " ac=" + ALN[ac] + " ph=" + ph + (lot == "h1" ? " P=" : " p=") + P;
          Res r = Eval(th, md, sd, ti, READ); Rec(agg, (lot == "h1" ? "P" : "p") + P, r);
          if (CELLS && ti == 0 && sid == 0) CellLine(lot, md.desc, r);
          if (r.cons && r.inv) Cand(lot, ti, sid, md.desc, r);
        }
      } else { // h3 / h5a
        for (int sg = -1; sg <= 1; sg += 2) for (int L = 1; L <= 96; L++) {
          Model md = new Model(); md.m = m; md.lot = 3; md.phase = ph; md.ac = ac; md.pa = pa; md.L = L; md.sg = sg; md.U = m * m + m; md.z = AutoStream(ti, ac, L, sg);
          md.desc = "pa=" + ALN[pa] + " ac=" + ALN[ac] + " ph=" + ph + " sg=" + (sg < 0 ? "-" : "+") + " L=" + L;
          Res r = Eval(th, md, sd, ti, READ); Rec(agg, "L" + (L <= 24 ? "1-24" : L <= 48 ? "25-48" : L <= 72 ? "49-72" : "73-96"), r);
          if (CELLS && ti == 0 && sid == 0) CellLine(lot, md.desc, r);
          if (r.cons && r.inv) Cand(lot, ti, sid, md.desc, r);
        }
      }
    }
    Flush(agg, ids[ti] + "\t" + sid + "\t" + lot);
  }

  // ---------------- lots h4a / h4b : transpositions de la famille W5-C ----------------
  static List<byte[]> fullT = new List<byte[]>(); static List<string> descT = new List<string>();
  static void Perms(int n, Action<int[]> f) { int[] a = new int[n]; for (int i = 0; i < n; i++) a[i] = i; PRec(a, 0, f); }
  static void PRec(int[] a, int k, Action<int[]> f) { if (k == a.Length) { f((int[])a.Clone()); return; } for (int i = k; i < a.Length; i++) { int t = a[k]; a[k] = a[i]; a[i] = t; PRec(a, k + 1, f); t = a[k]; a[k] = a[i]; a[i] = t; } }
  static byte[] Colonnes(int w, int[] ord, int dir) {
    byte[] T = new byte[N]; int k = 0; int nr = (N + w - 1) / w;
    for (int r = 0; r < w; r++) { int c = ord[r];
      if (dir == 0) { for (int l = 0; l < nr; l++) { int p = l * w + c; if (p < N) T[p] = (byte)(k++); } }
      else { for (int l = nr - 1; l >= 0; l--) { int p = l * w + c; if (p < N) T[p] = (byte)(k++); } } }
    return T;
  }
  static byte[] InvT(byte[] T) { byte[] U = new byte[N]; for (int i = 0; i < N; i++) U[T[i]] = (byte)i; return U; }
  static void GenAll() {
    for (int a = 1; a < N; a++) for (int b = 0; b < N; b++) { byte[] T = new byte[N]; for (int i = 0; i < N; i++) T[i] = (byte)((a * i + b) % N); fullT.Add(T); descT.Add("decimation a=" + a + " b=" + b); }
    for (int w = 2; w <= 8; w++) { int ww = w; Perms(w, ord => { for (int dir = 0; dir < 2; dir++) { byte[] T = Colonnes(ww, ord, dir); string d = "colonnes w=" + ww + " ordre=" + string.Join("", ord.Select(x => x.ToString()).ToArray()) + " sens=" + dir; fullT.Add(T); descT.Add(d + " direct"); fullT.Add(InvT(T)); descT.Add(d + " inverse"); } }); }
  }
  static HashSet<string> W5SIG = null;
  static string SigKey(byte[] T, List<int> pos) { char[] k = new char[pos.Count]; for (int j = 0; j < pos.Count; j++) k[j] = (char)T[pos[j]]; return new string(k); }
  static List<int> GroupT(int order) { // reps : indices de T representants (signature sur les positions utiles)
    var pos = new List<int>();
    if (order == 5) { for (int j = 0; j < 24; j++) pos.Add(KPOS[j]); } else if (MB == 2) { for (int i = 20; i <= 34; i++) pos.Add(i); for (int i = 62; i <= 74; i++) pos.Add(i); } else { for (int i = 19; i <= 35; i++) pos.Add(i); for (int i = 61; i <= 75; i++) pos.Add(i); } // W23 : m=3 -> 19-35, 61-75
    var seen = new Dictionary<string, int>(); var reps = new List<int>(); grpCount = new List<int>();
    for (int t = 0; t < fullT.Count; t++) { char[] k = new char[pos.Count]; for (int j = 0; j < pos.Count; j++) k[j] = (char)fullT[t][pos[j]]; string key = new string(k); int g;
      if (W5SIG != null && W5SIG.Contains(key)) { exclCount++; exclKeys.Add(key); continue; } // W23 excl=1
      if (!seen.TryGetValue(key, out g)) { g = reps.Count; seen[key] = g; reps.Add(t); grpCount.Add(0); } grpCount[g]++; }
    return reps;
  }
  static List<int> grpCount; static long exclCount = 0; static HashSet<string> exclKeys = new HashSet<string>(); static string[] PERM = null; static bool EXCL = false;
  static void LoadPerms(string[] files) { // W23
    foreach (string f in files) foreach (string line in File.ReadLines(f)) { string[] p = line.Split('\t'); if (p.Length < 3) continue; string[] v = p[2].Split(' '); if (v.Length != N) throw new Exception("permutation de longueur " + v.Length); byte[] T = new byte[N]; for (int i = 0; i < N; i++) T[i] = (byte)int.Parse(v[i]); fullT.Add(T); descT.Add(p[0]); } }
  static List<int> GroupsFor(int order) { // W23 : renvoie les representants selon perm= / excl=
    if (PERM == null) { GenAll(); return GroupT(order); }
    if (EXCL) { GenAll(); var pos0 = SigPos(order); W5SIG = new HashSet<string>(); foreach (byte[] T in fullT) W5SIG.Add(SigKey(T, pos0)); fullT.Clear(); descT.Clear(); }
    LoadPerms(PERM); return GroupT(order); }
  static List<int> SigPos(int order) { var pos = new List<int>(); if (order == 5) { for (int j = 0; j < 24; j++) pos.Add(KPOS[j]); } else if (MB == 2) { for (int i = 20; i <= 34; i++) pos.Add(i); for (int i = 62; i <= 74; i++) pos.Add(i); } else { for (int i = 19; i <= 35; i++) pos.Add(i); for (int i = 61; i <= 75; i++) pos.Add(i); } return pos; }
  static void RunT(string lot, int ti, int sid, List<int> reps, List<int> cnts) {
    SetDef sd = MakeSet(sid); int m = MB; int nT = reps.Count; var agg = new Dictionary<string, Agg>[NT]; for (int i = 0; i < NT; i++) agg[i] = new Dictionary<string, Agg>();
    Th[] ths = new Th[NT]; for (int i = 0; i < NT; i++) ths[i] = new Th();
    int chunk = (nT + NT - 1) / NT;
    Parallel.For(0, NT, new ParallelOptions { MaxDegreeOfParallelism = NT }, w => {
      Th th = ths[w]; var ag = agg[w]; Model md = new Model(); md.m = m; md.lot = lot == "h4a" ? 4 : 5; md.U = m * m + m;
      for (int g = w * chunk; g < Math.Min(nT, (w + 1) * chunk); g++) {
        md.T = fullT[reps[g]];
        for (int pa = 0; pa < 2; pa++) for (int ac = 0; ac < 2; ac++) { md.pa = pa; md.ac = ac; md.z = CI[ti][ac];
          for (int ph = 0; ph < m; ph++) { md.phase = ph;
            int n = 0; for (int j = 0; j < 24; j++) { if (!sd.act[j]) continue; if (!md.Row(KPOS[j], KPOS[j], th.coef[n])) continue; th.rhs[n] = AL[pa].IndexOf(KCH[j]); n++; }
            // test rapide : rangs et coherence
            th.sv.Elim(2, n, md.U, th.coef, th.rhs); int r2 = th.sv.rank; bool c2 = th.sv.cons; th.sv.Elim(13, n, md.U, th.coef, th.rhs); int r13 = th.sv.rank; bool c13 = th.sv.cons;
            double v = ((n - r2) * L2 + (n - r13) * L13) / L26; Res r = new Res(); r.n = n; r.r2 = r2; r.r13 = r13; r.v = v; r.cons = c2 && c13;
            if (r.cons) { string desc = "pa=" + ALN[pa] + " ac=" + ALN[ac] + " ph=" + ph + " T[" + reps[g] + "]=" + descT[reps[g]] + " (x" + cnts[g] + ")"; Model mc = CloneModel(md);
              Res r2f = Eval(th, mc, sd, ti, READ); r = r2f; if (r.inv) Cand(lot, ti, sid, desc, r); }
            Rec(ag, lot, r);
          } } }
    });
    var tot = new Dictionary<string, Agg>(); foreach (var d in agg) foreach (var kv in d) { Agg g; if (!tot.TryGetValue(kv.Key, out g)) { g = new Agg(); tot[kv.Key] = g; } for (int i = 0; i < 7; i++) g.a[i] += kv.Value.a[i]; }
    Flush(tot, ids[ti] + "\t" + sid + "\t" + lot);
  }
  
  static Model CloneModel(Model a) { Model b = new Model(); b.lot = a.lot; b.m = a.m; b.phase = a.phase; b.ac = a.ac; b.pa = a.pa; b.U = a.U; b.T = a.T; b.z = a.z; b.P = a.P; b.p = a.p; b.L = a.L; b.sg = a.sg; return b; }

  // ---------------- lots h6a, h6b : Hill 2x2 + autocle par le CLAIR (W23) ----------------
  static void RunH6(string lot, int ti, int sid) {
    Th th = new Th(); SetDef sd = MakeSet(sid); var agg = new Dictionary<string, Agg>(); const int m = 2, mm = 4, U = 6; bool A = lot == "h6a";
    int[] knownAt = new int[N]; for (int i = 0; i < N; i++) knownAt[i] = -1; for (int j = 0; j < 24; j++) if (sd.act[j] && sd.shf[j] == 0) knownAt[KPOS[j]] = j;
    for (int pa = 0; pa < 2; pa++) for (int ac = 0; ac < 2; ac++) for (int ph = 0; ph < 2; ph++) for (int sg = -1; sg <= 1; sg += 2) for (int L = 1; L <= 96; L++) {
      int n = 0; int[] zc = CI[ti][ac];
      for (int j = 0; j < 24; j++) {
        if (!sd.act[j] || sd.shf[j] != 0) continue; int q = KPOS[j]; int r = Mod(q - ph, 2); int s = q - r; if (s < 0 || s + 1 > N - 1) continue; int[] cf = th.coef[n]; for (int c = 0; c < U; c++) cf[c] = 0;
        if (A) { int s0 = s - L, s1 = s + 1 - L; if (s0 < 0 || knownAt[s0] < 0 || knownAt[s1] < 0) continue; // les deux sources connues
          int h0 = Mod(zc[s] - sg * AL[pa].IndexOf(KCH[knownAt[s0]]), 26), h1 = Mod(zc[s + 1] - sg * AL[pa].IndexOf(KCH[knownAt[s1]]), 26); cf[2 * r] = h0; cf[2 * r + 1] = h1; cf[mm + r] = 1; th.rhs[n] = AL[pa].IndexOf(KCH[j]); }
        else { int sq = q - L; if (sq < 0 || knownAt[sq] < 0) continue; cf[2 * r] = zc[s]; cf[2 * r + 1] = zc[s + 1]; cf[mm + r] = 1; th.rhs[n] = Mod(AL[pa].IndexOf(KCH[j]) + sg * AL[pa].IndexOf(KCH[knownAt[sq]]), 26); }
        n++; }
      Th t2 = th; t2.sv.Elim(2, n, U, t2.coef, t2.rhs); int r2 = t2.sv.rank; bool c2 = t2.sv.cons; t2.sv.Elim(13, n, U, t2.coef, t2.rhs); int r13 = t2.sv.rank; bool c13 = t2.sv.cons;
      Res res = new Res(); res.n = n; res.r2 = r2; res.r13 = r13; res.v = ((n - r2) * L2 + (n - r13) * L13) / L26; res.cons = c2 && c13;
      string desc = "pa=" + ALN[pa] + " ac=" + ALN[ac] + " ph=" + ph + " sg=" + (sg < 0 ? "-" : "+") + " L=" + L;
      if (res.cons) { Model md = new Model(); md.m = 2; md.U = U; Res rf = Analyze(th.sv, 2, U, n, th.coef, th.rhs, null, pa, false); res = rf; if (res.inv) Cand(lot, ti, sid, desc, res); }
      Rec(agg, lot + " L" + (L <= 12 ? "1-12" : L <= 29 ? "13-29" : L <= 52 ? "30-52" : "53-96"), res);
      if (CELLS && ti == 0 && sid == 0) CellLine(lot, desc, res); }
    Flush(agg, ids[ti] + "\t" + sid + "\t" + lot);
  }

  // ---------------- lots h2p, h2c : masque libre, enumeration de GL2(Z26) x b ----------------
  static int[][] GL;
  static void BuildGL() { var l = new List<int[]>(); for (int a = 0; a < 26; a++) for (int b = 0; b < 26; b++) for (int c = 0; c < 26; c++) for (int d = 0; d < 26; d++) { int de = Mod(a * d - b * c, 26); if (de % 2 != 0 && de % 13 != 0) l.Add(new int[] { a, b, c, d }); } GL = l.ToArray(); }
  static double Pinj(int d) { double p = 1; for (int k = 0; k < d; k++) p *= (26.0 - k) / 26.0; return p; }
  static int Inv26(int x) { for (int y = 1; y < 26; y++) if ((x * y) % 26 == 1) return y; return -1; }
  class MaskRes { public long cons; public int n, d; public double expFP, v; public List<string> cands = new List<string>(); }
  static void RunMask(string lot, int ti, int sid) {
    SetDef sd = MakeSet(sid); var agg = new Dictionary<string, Agg>();
    for (int side = 0; side < 2; side++) for (int ph = 0; ph < 2; ph++) {
      int fixedAlph = side; // h2p : alphabet cote chiffre ac ; h2c : alphabet cote clair pa
      int[] eqR = new int[24], eqZ0 = new int[24], eqZ1 = new int[24], eqL = new int[24], eqS = new int[24]; int[] eqP0 = new int[24], eqP1 = new int[24], eqL2 = new int[24]; int n = 0; bool pm = lot == "h2p";
      if (pm) {
        for (int j = 0; j < 24; j++) { if (!sd.act[j]) continue; int q = KPOS[j] + sd.shf[j]; int r = Mod(q - ph, 2); int s = KPOS[j] - r; if (s < 0 || s + 1 > N - 1) continue; eqR[n] = r; eqZ0[n] = CI[ti][fixedAlph][s]; eqZ1[n] = CI[ti][fixedAlph][s + 1]; eqL[n] = KCH[j] - 'A'; n++; }
      } else {
        for (int j = 0; j < 23; j++) { if (!sd.act[j] || !sd.act[j + 1]) continue; if (sd.shf[j] != 0 || sd.shf[j + 1] != 0) continue; if (KPOS[j + 1] != KPOS[j] + 1) continue; if (Mod(KPOS[j] - ph, 2) != 0) continue;
          eqP0[n] = AL[fixedAlph].IndexOf(KCH[j]); eqP1[n] = AL[fixedAlph].IndexOf(KCH[j + 1]); eqL[n] = cts[ti][KPOS[j]] - 'A'; eqL2[n] = cts[ti][KPOS[j + 1]] - 'A'; n++; }
      }
      // d = nombre de lettres distinctes du cote masque, equations = valeurs affectees
      int nval = pm ? n : 2 * n; var dist = new HashSet<int>(); if (pm) { for (int i = 0; i < n; i++) dist.Add(eqL[i]); } else { for (int i = 0; i < n; i++) { dist.Add(eqL[i]); dist.Add(eqL2[i]); } }
      int dd = dist.Count; double expFP = 340704.0 * Math.Pow(26.0, -(nval - dd)) * Pinj(dd); double vv = expFP > 0 ? -Math.Log10(expFP) / L26 : 99;
      long cons = 0; var cl = new List<string>(); int G = GL.Length; int chunk = (G + NT - 1) / NT; long[] cc = new long[NT]; var cands = new List<int[]>[NT]; for (int i = 0; i < NT; i++) cands[i] = new List<int[]>();
      Parallel.For(0, NT, new ParallelOptions { MaxDegreeOfParallelism = NT }, w => {
        int[] tau = new int[26], tst = new int[26], inv = new int[26], ist = new int[26]; int stamp = 0; int[] vals = new int[48];
        for (int g = w * chunk; g < Math.Min(G, (w + 1) * chunk); g++) {
          int[] A = GL[g];
          if (pm) { for (int i = 0; i < n; i++) { int r = eqR[i]; vals[i] = (A[2 * r] * eqZ0[i] + A[2 * r + 1] * eqZ1[i]) % 26; } }
          else { for (int i = 0; i < n; i++) { vals[2 * i] = (A[0] * eqP0[i] + A[1] * eqP1[i]) % 26; vals[2 * i + 1] = (A[2] * eqP0[i] + A[3] * eqP1[i]) % 26; } }
          for (int e0 = 0; e0 < (FULL ? 26 : 1); e0++) for (int e1 = 0; e1 < 26; e1++) {
            stamp++; bool ok = true;
            if (pm) { for (int i = 0; i < n && ok; i++) { int val = (vals[i] + (eqR[i] == 0 ? e0 : e1)) % 26; int l = eqL[i]; if (tst[l] == stamp) { if (tau[l] != val) ok = false; } else { if (ist[val] == stamp) ok = false; else { tst[l] = stamp; tau[l] = val; ist[val] = stamp; inv[val] = l; } } } }
            else { for (int i = 0; i < n && ok; i++) for (int h = 0; h < 2 && ok; h++) { int val = (vals[2 * i + h] + (h == 0 ? e0 : e1)) % 26; int l = h == 0 ? eqL[i] : eqL2[i]; if (tst[l] == stamp) { if (tau[l] != val) ok = false; } else { if (ist[val] == stamp) ok = false; else { tst[l] = stamp; tau[l] = val; ist[val] = stamp; inv[val] = l; } } } }
            if (ok) { cc[w]++; if (cands[w].Count < 20) cands[w].Add(new int[] { A[0], A[1], A[2], A[3], e0, e1 }); }
          }
        }
      });
      long raw = 0; foreach (long x in cc) raw += x; cons = raw / (FULL ? 312 : 12); if (raw % (FULL ? 312 : 12) != 0) Console.WriteLine("ALERTE orbite non entiere " + raw);
      Res r0 = new Res(); r0.n = nval - dd; r0.v = vv; r0.cons = cons > 0; r0.inv = cons > 0;
      string grp = lot + (pm ? " ac=" : " pa=") + ALN[fixedAlph] + " ph=" + ph;
      Agg g2; if (!agg.TryGetValue(grp, out g2)) { g2 = new Agg(); agg[grp] = g2; }
      g2.a[0] = 1; if (vv >= 6) g2.a[1] = 1; g2.a[2] = cons; if (vv >= 6) g2.a[3] = cons; g2.a[4] = cons; if (vv >= 6) g2.a[5] = cons; if (vv >= 8) g2.a[6] = cons;
      lock (LK) { wCells.WriteLine(ids[ti] + "\t" + sid + "\t" + grp + "\teq=" + nval + "\td=" + dd + "\texpFP=" + expFP.ToString("E2", CultureInfo.InvariantCulture) + "\tv=" + F3(vv) + "\tcons=" + cons + "\traw=" + raw); wCells.Flush(); }
      // lectures des premiers candidats
      foreach (var lst in cands) foreach (int[] c in lst) {
        string reading = MaskReading(pm, ti, fixedAlph, ph, c, sd); int nw; double sc = Score(reading, out nw);
        lock (LK) { wCand.WriteLine(ids[ti] + "\t" + sid + "\t" + lot + "\t" + grp + " A=" + c[0] + "," + c[1] + "," + c[2] + "," + c[3] + " b=" + c[4] + "," + c[5] + "\tn=" + r0.n + "\tv=" + F3(vv) + "\tnwin=" + nw + "\tscore=" + F3(sc) + "\t" + reading); wCand.Flush(); }
      }
    }
    Flush(agg, ids[ti] + "\t" + sid + "\t" + lot);
  }
  // lecture d'un candidat masque : renvoie 97 caracteres ('?' si le masque n'est pas determine en ce point)
  static string MaskReading(bool pm, int ti, int alph, int ph, int[] c, SetDef sd) {
    char[] o = new char[N]; for (int i = 0; i < N; i++) o[i] = '?';
    if (pm) { // tau : lettre claire -> valeur ; on reconstruit depuis les equations
      int[] tau = new int[26]; for (int i = 0; i < 26; i++) tau[i] = -1; int[] inv = new int[26]; for (int i = 0; i < 26; i++) inv[i] = -1;
      for (int j = 0; j < 24; j++) { if (!sd.act[j]) continue; int q = KPOS[j] + sd.shf[j]; int r = Mod(q - ph, 2); int s = KPOS[j] - r; if (s < 0 || s + 1 > N - 1) continue; int val = (c[2 * r] * CI[ti][alph][s] + c[2 * r + 1] * CI[ti][alph][s + 1] + c[4 + r]) % 26; tau[KCH[j] - 'A'] = val; inv[val] = KCH[j] - 'A'; }
      for (int i = 0; i < N; i++) { int r = Mod(i - ph, 2); int s = i - r; if (s < 0 || s + 1 > N - 1) continue; int val = (c[2 * r] * CI[ti][alph][s] + c[2 * r + 1] * CI[ti][alph][s + 1] + c[4 + r]) % 26; if (inv[val] >= 0) o[i] = (char)('A' + inv[val]); }
    } else {
      int[] sig = new int[26]; for (int i = 0; i < 26; i++) sig[i] = -1;
      for (int j = 0; j < 23; j++) { if (!sd.act[j] || !sd.act[j + 1]) continue; if (sd.shf[j] != 0 || sd.shf[j + 1] != 0) continue; if (KPOS[j + 1] != KPOS[j] + 1) continue; if (Mod(KPOS[j] - ph, 2) != 0) continue;
        int p0 = AL[alph].IndexOf(KCH[j]), p1 = AL[alph].IndexOf(KCH[j + 1]); sig[cts[ti][KPOS[j]] - 'A'] = (c[0] * p0 + c[1] * p1 + c[4]) % 26; sig[cts[ti][KPOS[j + 1]] - 'A'] = (c[2] * p0 + c[3] * p1 + c[5]) % 26; }
      int det = Mod(c[0] * c[3] - c[1] * c[2], 26), idet = Inv26(det); int[] B = { Mod(c[3] * idet, 26), Mod(-c[1] * idet, 26), Mod(-c[2] * idet, 26), Mod(c[0] * idet, 26) };
      for (int s = Mod(ph, 2); s + 1 < N; s += 2) { int l0 = cts[ti][s] - 'A', l1 = cts[ti][s + 1] - 'A'; if (sig[l0] < 0 || sig[l1] < 0) continue; int x0 = Mod(sig[l0] - c[4], 26), x1 = Mod(sig[l1] - c[5], 26);
        o[s] = AL[alph][(B[0] * x0 + B[1] * x1) % 26]; o[s + 1] = AL[alph][(B[2] * x0 + B[3] * x1) % 26]; }
    }
    return new string(o);
  }

  // ---------------- autotest : noyau lineaire contre enumeration naive ----------------
  static int SelfTest() {
    Init(); BuildGL(); Console.WriteLine("GL2(Z26) = " + GL.Length + (GL.Length == 157248 ? " OK" : " ERREUR"));
    Random R = new Random(7); Sv sv = new Sv(); int bad = 0, tests = 0, consT = 0;
    for (int it = 0; it < 3000; it++) {
      int U = 1 + R.Next(3), n = 1 + R.Next(6); int[][] coef = new int[n][]; int[] rhs = new int[n]; int[] xs = new int[U]; for (int c = 0; c < U; c++) xs[c] = R.Next(26);
      for (int r = 0; r < n; r++) { coef[r] = new int[U]; int s = 0; for (int c = 0; c < U; c++) { coef[r][c] = R.Next(4) == 0 ? 0 : R.Next(26); s += coef[r][c] * xs[c]; } rhs[r] = R.Next(2) == 0 ? Mod(s, 26) : R.Next(26); }
      // naif
      long cnt = 0; int total = 1; for (int c = 0; c < U; c++) total *= 26; int[] x = new int[U];
      for (int z = 0; z < total; z++) { int zz = z; for (int c = 0; c < U; c++) { x[c] = zz % 26; zz /= 26; } bool ok = true; for (int r = 0; r < n && ok; r++) { int s = 0; for (int c = 0; c < U; c++) s += coef[r][c] * x[c]; if (Mod(s - rhs[r], 26) != 0) ok = false; } if (ok) cnt++; }
      sv.Elim(2, n, U, coef, rhs); bool c2 = sv.cons; int k2 = U - sv.rank; sv.Elim(13, n, U, coef, rhs); bool c13 = sv.cons; int k13 = U - sv.rank;
      long pred = (c2 && c13) ? (1L << k2) * (long)Math.Pow(13, k13) : 0; tests++; if (c2 && c13) consT++;
      if (pred != cnt) { bad++; if (bad < 5) Console.WriteLine("ECART " + pred + " vs " + cnt); }
      // extraction : x0 doit etre solution mod 13 et mod 2
      if (c13) { sv.Elim(13, n, U, coef, rhs); int[] x0; List<int[]> bs; sv.Extract(out x0, out bs); for (int r = 0; r < n; r++) { int s = 0; for (int c = 0; c < U; c++) s += coef[r][c] * x0[c]; if (Mod(s - rhs[r], 13) != 0) { bad++; Console.WriteLine("x0 faux"); break; } } foreach (int[] bv in bs) for (int r = 0; r < n; r++) { int s = 0; for (int c = 0; c < U; c++) s += coef[r][c] * bv[c]; if (Mod(s, 13) != 0) { bad++; Console.WriteLine("base fausse"); break; } } }
    }
    Console.WriteLine("autotest : " + tests + " systemes (" + consT + " coherents), ecarts = " + bad);
    return bad == 0 ? 0 : 1;
  }

  static int Main(string[] args) {
    if (args.Length >= 1 && args[0] == "selftest") return SelfTest();
    if (args.Length >= 2 && args[0] == "groups") { // W23 : groups <h4a|h4b> [m=2] [perm=..] [excl=1] : nombre de groupes, sans texte
      Init(); for (int i = 2; i < args.Length; i++) { string[] kv = args[i].Split('='); if (kv[0] == "m") MB = int.Parse(kv[1]); else if (kv[0] == "perm") PERM = kv[1].Split(','); else if (kv[0] == "excl") EXCL = kv[1] == "1"; }
      var rp = GroupsFor(args[1] == "h4a" ? 4 : 5); Console.WriteLine(args[1] + " m=" + MB + " : permutations " + fullT.Count + ", groupes " + rp.Count + ", permutations ecartees " + exclCount + " (signatures W5-C distinctes touchees : " + exclKeys.Count + ")"); return 0; }
    if (args.Length < 5 || args[0] != "run") { Console.WriteLine("usage: h15.exe run <lot> <textes> <prefixe> <jeux> [m=2] [pmax=8] [cells=1] [read=0]"); return 1; }
    Init(); string lot = args[1]; LoadTexts(args[2]); PREF = args[3]; int[] sets = ParseSets(args[4]);
    for (int i = 5; i < args.Length; i++) { string[] kv = args[i].Split('='); if (kv[0] == "m") MB = int.Parse(kv[1]); else if (kv[0] == "pmax") PMAX = int.Parse(kv[1]); else if (kv[0] == "cells") CELLS = kv[1] == "1"; else if (kv[0] == "read") READ = kv[1] == "1"; else if (kv[0] == "nt") NT = int.Parse(kv[1]); else if (kv[0] == "full") FULL = kv[1] == "1"; else if (kv[0] == "perm") PERM = kv[1].Split(','); else if (kv[0] == "excl") EXCL = kv[1] == "1"; }
    string wd = Path.GetDirectoryName(Path.GetFullPath(PREF + "_x")); string pfx = Path.GetFileName(PREF);
    HashSet<string> done = new HashSet<string>(); string fa = PREF + "_fait.txt"; if (File.Exists(fa)) foreach (string l in File.ReadAllLines(fa)) done.Add(l.Trim());
    wCnt = new StreamWriter(PREF + "_cnt.tsv", true); wCand = new StreamWriter(PREF + "_cand.tsv", true); wCells = new StreamWriter(PREF + "_cells.tsv", true); wFait = new StreamWriter(fa, true);
    var work = new List<int[]>(); for (int s = 0; s < sets.Length; s++) for (int t = 0; t < ids.Length; t++) if (!done.Contains(ids[t] + "|" + sets[s])) work.Add(new int[] { t, sets[s] });
    int total = work.Count, cntDone = 0; string avf = Path.Combine(wd, "avancement_" + pfx + ".txt"); Stopwatch sw = Stopwatch.StartNew();
    Action<int> avance = d => File.WriteAllText(avf, d + " " + total + " " + (pfx.Length > 30 ? pfx.Substring(0, 30) : pfx));
    if (lot == "h2p" || lot == "h2c") {
      BuildGL(); Console.WriteLine("GL2 = " + GL.Length);
      foreach (int[] w in work) { RunMask(lot, w[0], w[1]); lock (LK) { wFait.WriteLine(ids[w[0]] + "|" + w[1]); wFait.Flush(); } cntDone++; avance(cntDone); }
    } else if (lot == "h4a" || lot == "h4b") {
      int order = lot == "h4a" ? 4 : 5; var reps = GroupsFor(order); var cnts = grpCount; Console.WriteLine("T lues/generees " + fullT.Count + ", groupes " + reps.Count + ", ecartes (deja W5-C) " + exclCount);
      foreach (int[] w in work) { RunT(lot, w[0], w[1], reps, cnts); lock (LK) { wFait.WriteLine(ids[w[0]] + "|" + w[1]); wFait.Flush(); } cntDone++; avance(cntDone); }
    } else if (lot == "h6a" || lot == "h6b") {
      Parallel.ForEach(work, new ParallelOptions { MaxDegreeOfParallelism = NT }, w => { RunH6(lot, w[0], w[1]); lock (LK) { wFait.WriteLine(ids[w[0]] + "|" + w[1]); wFait.Flush(); cntDone++; avance(cntDone); } });
    } else {
      Parallel.ForEach(work, new ParallelOptions { MaxDegreeOfParallelism = NT }, w => { RunSimple(lot, w[0], w[1]); lock (LK) { wFait.WriteLine(ids[w[0]] + "|" + w[1]); wFait.Flush(); cntDone++; avance(cntDone); } });
    }
    wCnt.Close(); wCand.Close(); wCells.Close(); wFait.Close();
    Console.WriteLine("fini " + total + " blocs en " + sw.Elapsed.TotalSeconds.ToString("F1", CultureInfo.InvariantCulture) + " s"); return 0;
  }
}
