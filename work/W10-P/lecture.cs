// W10-P lecture.cs : « lecture directe » ; tableau fini (std, KRYPTOS, liste W9-Q), les lettres connues fixent la cle, on dechiffre et on note en quadgrammes.
// Partie A : cle periodique p (p a moins de 4 verifications pour le jeu) ; partie B : autocle par le clair, retard L (chaines).
// Forme Variant de la partie A = clair de Vigenere (cle opposee) : non recalculee. Partie B : Vigenere, Beaufort, Variant.
// Compiler (PowerShell) : C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /optimize+ /platform:x64 /out:lecture.exe lecture.cs
// Lancer : lecture.exe <tag> <textes.txt> <jeux: 0 | base3 | loo | all | liste> <groupes 0,1,2> <familles A|B|AB> <fils> [debut-fin textes]
//   groupes : 0 = std (std/std), 1 = KRYPTOS (QI, QII, QIII), 2 = liste work/W9-Q/alph_grand.txt dedoublonnee (QI, QII, QIII).
//   base3 = jeux 0, 25, 26 ; loo = jeux 1-24 (groupes 0 et 1 seulement) ; all = base3 + loo (groupe 2 : base3 seulement).
// Lit : textes.txt (id TAB chiffre), ../W9-Q/jeux.txt, ../W9-Q/alph_grand.txt, ../W2-P4/quadgrams.txt.
// Ecrit : cases_<tag>.tsv (une ligne par texte et case), avancement_<tag>.txt (@ ligne) et avancement_<tag>_fait.txt (unites finies, reprise), ALERTE_<tag>.txt (K4 > -5,0).
using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Threading.Tasks; using System.Text; using System.Globalization;

class Jeu {
  public int id, delta, n; public int[] idx, let, pos; public int[] idx2pos = new int[98]; public bool[] kn = new bool[98];
  public List<int> perA = new List<int>(); public int[][] dI = new int[53][], dPos = new int[53][], dR = new int[53][], rk = new int[53][];
}
class TL {
  public const int NC = 2 * 3 * 4 * 53;
  public double[] best = new double[NC]; public long[] tested = new long[NC], cons = new long[NC], scored = new long[NC];
  public int[] bA = new int[NC], bF = new int[NC], bK = new int[NC], bJ = new int[NC], bN = new int[NC]; public byte[][] bpt = new byte[NC][]; public sbyte[][] bkey = new sbyte[NC][];
  public int[] pt = new int[98], key = new int[53], rpL = new int[26], lp = new int[26], rcL = new int[26], lc = new int[26], cr = new int[97];
  public TL() { for (int i = 0; i < NC; i++) best[i] = -1e9; }
}
class L {
  const string AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  static float[] quad; static int[] M = new int[160]; static string Dir, B; static List<Jeu> allJeux = new List<Jeu>();
  static int[] LAGS = new int[] { 10, 11, 12, 25, 26, 27, 28, 29, 30, 31, 32, 33, 49, 50, 51, 52 };
  static byte[][] AP = new byte[3][], AL = new byte[3][]; static string[][] NAMES = new string[3][]; static int[] NALPH = new int[3];
  static string tag; static object lk = new object(); static string alertFile;

  static void LoadQuad(string file) {
    quad = new float[26 * 26 * 26 * 26]; double total = 0; var Lst = new List<KeyValuePair<int, double>>();
    foreach (string line in File.ReadLines(file)) { string[] f = line.Split(' ', '\t'); if (f.Length < 2 || f[0].Length != 4) continue; int id = 0; bool ok = true;
      for (int i = 0; i < 4; i++) { int ch = f[0][i] - 'A'; if (ch < 0 || ch > 25) { ok = false; break; } id = id * 26 + ch; }
      double cnt; if (!ok || !double.TryParse(f[1], NumberStyles.Float, CultureInfo.InvariantCulture, out cnt)) continue; Lst.Add(new KeyValuePair<int, double>(id, cnt)); total += cnt; }
    float floor = (float)Math.Log10(0.01 / total); for (int i = 0; i < quad.Length; i++) quad[i] = floor; foreach (var kv in Lst) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
  }
  static void LoadJeux() {
    foreach (string l in File.ReadAllLines(Path.Combine(B, "work", "W9-Q", "jeux.txt")).Where(x => x.Trim() != "")) {
      string[] f = l.Split('\t'); Jeu j = new Jeu(); j.id = int.Parse(f[0]); j.delta = j.id == 25 ? -1 : j.id == 26 ? 1 : 0;
      string[] tk = f[2].Split(' '); j.n = tk.Length; j.idx = new int[j.n]; j.let = new int[j.n]; j.pos = new int[j.n];
      for (int q = 0; q < j.n; q++) { string[] u = tk[q].Split(':'); j.idx[q] = int.Parse(u[0]); j.let[q] = u[1][0] - 'A'; j.pos[q] = int.Parse(u[2]); j.kn[j.idx[q]] = true; }
      for (int i = 0; i < 98; i++) j.idx2pos[i] = -1;
      for (int pos = 0; pos < 97; pos++) { if (j.delta == 0) j.idx2pos[pos] = pos; else if (pos <= 33) j.idx2pos[pos] = pos; else if (pos >= 63) j.idx2pos[pos + j.delta] = pos; }
      for (int p = 1; p <= 52; p++) {
        var hs = new HashSet<int>(); foreach (int i in j.idx) hs.Add(i % p); if (j.n - hs.Count < 4) j.perA.Add(p);
        var a = new List<int>(); var b = new List<int>(); var c = new List<int>();
        for (int i = 0; i < 98; i++) if (j.idx2pos[i] >= 0) { a.Add(i); b.Add(j.idx2pos[i]); c.Add(i % p); }
        j.dI[p] = a.ToArray(); j.dPos[p] = b.ToArray(); j.dR[p] = c.ToArray(); j.rk[p] = j.idx.Select(i => i % p).ToArray();
      }
      allJeux.Add(j);
    }
  }
  static void LoadAlph() {
    AP[0] = new byte[26]; AL[0] = new byte[26]; AP[1] = new byte[26]; AL[1] = new byte[26];
    for (int i = 0; i < 26; i++) { AP[0][i] = (byte)i; AL[0][i] = (byte)i; AL[1][i] = (byte)(KRY[i] - 'A'); AP[1][KRY[i] - 'A'] = (byte)i; }
    NAMES[0] = new string[] { "std" }; NAMES[1] = new string[] { "KRYPTOS" }; NALPH[0] = 1; NALPH[1] = 1;
    var seen = new HashSet<string>(); seen.Add(AZ); seen.Add(KRY); var ap = new List<byte>(); var al = new List<byte>(); var nm = new List<string>();
    foreach (string line in File.ReadLines(Path.Combine(B, "work", "W9-Q", "alph_grand.txt"))) {
      string[] t = line.Split('\t'); if (t.Length < 3 || t[2].Length != 26) continue; if (!seen.Add(t[2])) continue;
      byte[] p = new byte[26]; for (int i = 0; i < 26; i++) { p[t[2][i] - 'A'] = (byte)i; al.Add((byte)(t[2][i] - 'A')); } ap.AddRange(p); nm.Add(t[0] + "#" + t[1]);
    }
    AP[2] = ap.ToArray(); AL[2] = al.ToArray(); NAMES[2] = nm.ToArray(); NALPH[2] = nm.Count;
  }
  static double Score(int[] pt, bool[] kn, out int nq) {
    double s = 0; nq = 0; int run = 0;
    for (int i = 0; i < 98; i++) {
      if (pt[i] < 0) { run = 0; continue; }
      run++; if (run < 4) continue;
      if (kn[i] && kn[i - 1] && kn[i - 2] && kn[i - 3]) continue;
      s += quad[((pt[i - 3] * 26 + pt[i - 2]) * 26 + pt[i - 1]) * 26 + pt[i]]; nq++;
    }
    return nq >= 30 ? s / nq : -99;
  }
  static void Upd(TL t, int cell, double sc, int nq, int g, int a, int c, int f, int kc, Jeu j, bool isK4, string tid, int p, int fam) {
    t.scored[cell]++;
    if (sc <= t.best[cell]) return;
    t.best[cell] = sc; t.bA[cell] = a; t.bF[cell] = f; t.bK[cell] = kc; t.bJ[cell] = j.id; t.bN[cell] = nq;
    byte[] b = t.bpt[cell]; if (b == null) { b = new byte[98]; t.bpt[cell] = b; } for (int i = 0; i < 98; i++) b[i] = (byte)(t.pt[i] + 1);
    if (fam == 0) { sbyte[] k = t.bkey[cell]; if (k == null) { k = new sbyte[53]; t.bkey[cell] = k; } for (int r = 0; r < 53; r++) k[r] = (sbyte)(r < p ? t.key[r] : -1); }
    if (isK4 && sc > -5.0) lock (lk) { File.AppendAllText(alertFile, DateTime.Now.ToString("HH:mm:ss") + "\tALERTE fam=" + fam + " g=" + g + " alph=" + NAMES[g][a] + " c=" + c + " f=" + f + " kc=" + kc + " jeu=" + j.id + " p=" + p + " sc=" + sc.ToString("F3", CultureInfo.InvariantCulture) + " nq=" + nq + "\t" + PtStr(t.pt) + "\n"); }
  }
  static string PtStr(int[] pt) { var sb = new StringBuilder(); for (int i = 0; i < 98; i++) sb.Append(pt[i] < 0 ? '.' : (char)('A' + pt[i])); return sb.ToString(); }

  // Prepare rpL (rang clair), lp (rang -> lettre clair), rcL (rang chiffre), lc, cr (rang chiffre des lettres du chiffre) pour (groupe g, alphabet a, construction c : 0 std, 1 QI, 2 QII, 3 QIII)
  static void Prep(TL t, int g, int a, int c, int[] ct) {
    byte[] ap = AP[g], al = AL[g]; int o = a * 26;
    for (int i = 0; i < 26; i++) {
      bool pm = (c == 1 || c == 3), cm = (c == 2 || c == 3);
      t.rpL[i] = pm ? ap[o + i] : i; t.lp[i] = pm ? al[o + i] : i; t.rcL[i] = cm ? ap[o + i] : i; t.lc[i] = cm ? al[o + i] : i;
    }
    for (int i = 0; i < 97; i++) t.cr[i] = t.rcL[ct[i]];
  }
  static void RunA(TL t, int g, int a, int c, int[] ct, List<Jeu> jx, bool isK4, string tid) {
    Prep(t, g, a, c, ct); int[] cr = t.cr, rpL = t.rpL, lp = t.lp, key = t.key, pt = t.pt;
    for (int f = 0; f < 2; f++) foreach (Jeu j in jx) foreach (int p in j.perA) {
      int cell = ((0 * 3 + g) * 4 + c) * 53 + p; t.tested[cell]++;
      for (int r = 0; r < p; r++) key[r] = -1;
      bool ok = true; int[] rk = j.rk[p];
      for (int q = 0; q < j.n; q++) {
        int kv = f == 0 ? M[cr[j.pos[q]] - rpL[j.let[q]] + 52] : M[cr[j.pos[q]] + rpL[j.let[q]] + 52]; int r = rk[q];
        if (key[r] < 0) key[r] = kv; else if (key[r] != kv) { ok = false; break; }
      }
      if (!ok) continue; t.cons[cell]++;
      for (int i = 0; i < 98; i++) pt[i] = -1;
      int[] dI = j.dI[p], dPos = j.dPos[p], dR = j.dR[p];
      for (int e = 0; e < dI.Length; e++) { int kk = key[dR[e]]; if (kk < 0) continue; int v = f == 0 ? cr[dPos[e]] - kk : kk - cr[dPos[e]]; pt[dI[e]] = lp[M[v + 52]]; }
      int nq; double sc = Score(pt, j.kn, out nq); if (sc < -90) continue;
      Upd(t, cell, sc, nq, g, a, c, f, 0, j, isK4, tid, p, 0);
    }
  }
  static void RunB(TL t, int g, int a, int c, int[] ct, List<Jeu> jx, bool isK4, string tid) {
    Prep(t, g, a, c, ct); int[] cr = t.cr, rpL = t.rpL, lp = t.lp, pt = t.pt;
    int nkc = (g > 0 && (c == 1 || c == 2)) ? 2 : 1;
    for (int kc = 0; kc < nkc; kc++) {
      int[] kr = kc == 0 ? t.rpL : t.rcL; int[] lk2 = kc == 0 ? t.lp : t.lc;
      for (int f = 0; f < 3; f++) foreach (Jeu j in jx) foreach (int Lg in LAGS) {
        int cell = ((1 * 3 + g) * 4 + c) * 53 + Lg; t.tested[cell]++;
        for (int i = 0; i < 98; i++) pt[i] = -1;
        for (int q = 0; q < j.n; q++) pt[j.idx[q]] = j.let[q];
        bool ok = true;
        for (int q = 0; q < j.n && ok; q++) {   // propagation avant depuis chaque lettre connue (les chaines sont courtes)
          for (int i = j.idx[q] + Lg; i < 98; i += Lg) {
            int pos = j.idx2pos[i]; if (pos < 0) break; int x = pt[i - Lg]; if (x < 0) break;
            int v = f == 0 ? cr[pos] - kr[x] : f == 1 ? kr[x] - cr[pos] : cr[pos] + kr[x]; int y = lp[M[v + 52]];
            if (pt[i] >= 0) { if (pt[i] != y) { ok = false; break; } } else pt[i] = y;
          }
        }
        for (int q = j.n - 1; q >= 0 && ok; q--) {   // propagation arriere
          for (int i = j.idx[q]; i >= Lg; i -= Lg) {
            int pos = j.idx2pos[i]; if (pos < 0) break; int y = pt[i]; if (y < 0) break; int ry = rpL[y];
            int kv = f == 0 ? cr[pos] - ry : f == 1 ? cr[pos] + ry : ry - cr[pos]; int x = lk2[M[kv + 52]];
            if (pt[i - Lg] >= 0) { if (pt[i - Lg] != x) { ok = false; break; } } else pt[i - Lg] = x;
          }
        }
        if (!ok) continue; t.cons[cell]++;
        int nq; double sc = Score(pt, j.kn, out nq); if (sc < -90) continue;
        Upd(t, cell, sc, nq, g, a, c, f, kc, j, isK4, tid, Lg, 1);
      }
    }
  }
  static void Main(string[] args) {
    System.Diagnostics.Process.GetCurrentProcess().PriorityClass = System.Diagnostics.ProcessPriorityClass.BelowNormal;
    Dir = AppDomain.CurrentDomain.BaseDirectory; B = Path.GetFullPath(Path.Combine(Dir, "..", ".."));
    tag = args[0]; string tfile = args[1]; string jarg = args[2]; int[] groups = args[3].Split(',').Select(int.Parse).ToArray(); string fams = args[4]; int nf = int.Parse(args[5]);
    for (int i = 0; i < 160; i++) M[i] = ((i - 52) % 26 + 26) % 26;
    alertFile = Path.Combine(Dir, "ALERTE_" + tag + ".txt");
    LoadQuad(Path.Combine(B, "work", "W2-P4", "quadgrams.txt")); LoadJeux(); LoadAlph();
    Console.WriteLine("alphabets groupe 2 : " + NALPH[2]);
    var texts = File.ReadAllLines(tfile.Contains(":") || tfile.StartsWith("\\") ? tfile : Path.Combine(Dir, tfile)).Where(x => x.Trim() != "").Select(x => x.Split('\t')).ToList();
    int t0 = 0, t1 = texts.Count; if (args.Length > 6) { var u = args[6].Split('-'); t0 = int.Parse(u[0]); t1 = Math.Min(texts.Count, int.Parse(u[1]) + 1); }
    var base3 = allJeux.Where(j => j.id == 0 || j.id == 25 || j.id == 26).ToList(); var loo = allJeux.Where(j => j.id >= 1 && j.id <= 24).ToList();
    Func<int, List<Jeu>> jeuxFor = g => {
      List<Jeu> r = new List<Jeu>();
      if (jarg == "base3") r = base3; else if (jarg == "loo") r = g == 2 ? new List<Jeu>() : loo; else if (jarg == "all") { r = new List<Jeu>(base3); if (g != 2) r.AddRange(loo); }
      else { var ids = jarg.Split(',').Select(int.Parse).ToList(); r = allJeux.Where(j => ids.Contains(j.id) && !(g == 2 && j.id >= 1 && j.id <= 24)).ToList(); }
      return r; };
    string fait = Path.Combine(Dir, "avancement_" + tag + "_fait.txt"); string cases = Path.Combine(Dir, "cases_" + tag + ".tsv");
    var done = new HashSet<string>(File.Exists(fait) ? File.ReadAllLines(fait) : new string[0]);
    int total = (t1 - t0) * groups.Length * fams.Length; File.WriteAllText(Path.Combine(Dir, "avancement_" + tag + ".txt"), "@avancement_" + tag + "_fait.txt " + total + " lecture directe " + tag + "\n");
    var cnames = new string[] { "std", "QI", "QII", "QIII" };
    for (int ti = t0; ti < t1; ti++) {
      string tid = texts[ti][0]; int[] ct = texts[ti][1].Trim().Select(ch => ch - 'A').ToArray(); if (ct.Length != 97) throw new Exception("longueur " + tid); bool isK4 = tid == "K4";
      foreach (int g in groups) foreach (char fc in fams) {
        int fam = fc == 'A' ? 0 : 1; string uid = tid + "|g" + g + "|" + fc; if (done.Contains(uid)) continue;
        List<Jeu> jx = jeuxFor(g); if (jx.Count == 0) { File.AppendAllText(fait, uid + "\n"); continue; }
        int[] cons = g == 0 ? new int[] { 0 } : new int[] { 1, 2, 3 }; int na = NALPH[g]; int CH = 2000; int nch = (na + CH - 1) / CH;
        var locals = new List<TL>(); var po = new ParallelOptions(); po.MaxDegreeOfParallelism = nf; string tidc = tid;
        Parallel.For(0, nch, po, () => new TL(), (ch, st, tl) => {
          for (int a = ch * CH; a < Math.Min(na, (ch + 1) * CH); a++) foreach (int c in cons) { if (fam == 0) RunA(tl, g, a, c, ct, jx, isK4, tidc); else RunB(tl, g, a, c, ct, jx, isK4, tidc); }
          return tl; }, tl => { lock (locals) locals.Add(tl); });
        var sb = new StringBuilder();
        for (int cell = 0; cell < TL.NC; cell++) {
          long tested = 0, cc = 0, sc = 0; foreach (TL tl in locals) { tested += tl.tested[cell]; cc += tl.cons[cell]; sc += tl.scored[cell]; }
          if (tested == 0) continue; TL bt = null; foreach (TL tl in locals) if (tl.best[cell] > -1e8 && (bt == null || tl.best[cell] > bt.best[cell])) bt = tl;
          int p = cell % 53, c = (cell / 53) % 4, gg = (cell / 53 / 4) % 3, ff = cell / 53 / 4 / 3;
          sb.Append(tid + "\t" + ff + "\t" + gg + "\t" + cnames[c] + "\t" + p + "\t" + tested + "\t" + cc + "\t" + sc + "\t");
          if (bt == null) sb.Append("-99\t0\t-\t-\t-\t-\t-\t-\n");
          else {
            string pts = new string(bt.bpt[cell].Select(x => x == 0 ? '.' : (char)('A' + x - 1)).ToArray()); string k1 = "", k2 = "";
            if (ff == 0) { sbyte[] k = bt.bkey[cell]; var s1 = new StringBuilder(); var s2 = new StringBuilder(); for (int r = 0; r < p; r++) { if (k[r] < 0) { s1.Append('.'); s2.Append('.'); } else { s1.Append((char)('A' + k[r])); s2.Append((char)('A' + AL[gg][bt.bA[cell] * 26 + k[r]])); } } k1 = s1.ToString(); k2 = s2.ToString(); }
            sb.Append(bt.best[cell].ToString("F3", CultureInfo.InvariantCulture) + "\t" + bt.bN[cell] + "\t" + NAMES[gg][bt.bA[cell]] + "\tf" + bt.bF[cell] + "\tk" + bt.bK[cell] + "\tj" + bt.bJ[cell] + "\t" + pts + "\t" + k1 + "|" + k2 + "\n");
          }
        }
        File.AppendAllText(cases, sb.ToString()); File.AppendAllText(fait, uid + "\n");
        Console.WriteLine(DateTime.Now.ToString("HH:mm:ss") + " " + uid + " fini");
      }
    }
  }
}
