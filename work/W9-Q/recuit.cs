// W9-Q recuit.cs : PARTIE 3, recuit simulé sur l'alphabet LIBRE d'un Quagmire à clé périodique (jeu de base).
// Types : 0 QI-std, 1 QI-KRY (clair dans A, chiffré dans s : a(P) = s(C) - k), 2 QII-std, 3 QII-KRY (chiffré dans A :
//   s(P) = a(C) - k), 4 QIII-D (a(P) = a(C) - k), 5 QIII-S (a(P) = k - a(C)). (QI/QII : D et S équivalents.)
// État : A (permutation) + clés des rangs non touchés par les lettres connues. Clé des rangs touchés = valeur majoritaire
// aux lettres connues. Note = somme des 94 quadgrammes - LAMBDA x (lettres connues incohérentes).
// Mouvements : échange de deux lettres de A (80 %), déplacement d'une lettre (12 %), clé libre (8 %, s'il y en a).
// Compiler : bash build.sh recuit
// Lancer   : recuit.exe <jobs.tsv> <sortie.tsv> <reprises> <iterations> <nfils> [graine] [lambda]
//   jobs.tsv : label<TAB>type<TAB>p<TAB>chiffre<TAB>clair vrai (ou -)
//   sortie   : une ligne par job (reprise : les labels déjà présents sont sautés) :
//   label type p note incoherents quad_moyen lettres_justes(-1 si inconnu) clair alphabet cle secondes
using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Threading.Tasks; using System.Globalization;

class R {
  const string AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  static float[] quad; static float LAMBDA = 12f;
  static int[] cribPos = { 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73 };
  static string cribTxt = "EASTNORTHEASTBERLINCLOCK";
  static void LoadQuad(string file) {
    quad = new float[26 * 26 * 26 * 26]; double total = 0; var L = new List<KeyValuePair<int, double>>();
    foreach (string line in File.ReadLines(file)) { string[] f = line.Split(' ', '\t'); if (f.Length < 2 || f[0].Length != 4) continue; int id = 0; bool ok = true;
      for (int i = 0; i < 4; i++) { int ch = f[0][i] - 'A'; if (ch < 0 || ch > 25) { ok = false; break; } id = id * 26 + ch; }
      double cnt; if (!ok || !double.TryParse(f[1], NumberStyles.Float, CultureInfo.InvariantCulture, out cnt)) continue; L.Add(new KeyValuePair<int, double>(id, cnt)); total += cnt; }
    float floor = (float)Math.Log10(0.01 / total); for (int i = 0; i < quad.Length; i++) quad[i] = floor; foreach (var kv in L) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
  }
  class Job { public string label, ct, truth; public int type, p; }
  class Ctx {
    public int type, p; public int[] C = new int[97], sC = new int[97], res = new int[97]; public int[] sIdx = new int[26], sLet = new int[26];
    public int[] cp = new int[24], cP = new int[24], cr = new int[24]; public bool[] touched; public int[] freeR;
  }
  static Ctx Make(Job jb) {
    Ctx c = new Ctx(); c.type = jb.type; c.p = jb.p; string S = (jb.type == 1 || jb.type == 3) ? KRY : AZ;
    for (int i = 0; i < 26; i++) { c.sIdx[S[i] - 'A'] = i; c.sLet[i] = S[i] - 'A'; }
    for (int i = 0; i < 97; i++) { c.C[i] = jb.ct[i] - 'A'; c.sC[i] = c.sIdx[c.C[i]]; c.res[i] = i % jb.p; }
    c.touched = new bool[jb.p];
    for (int n = 0; n < 24; n++) { c.cp[n] = cribPos[n]; c.cP[n] = cribTxt[n] - 'A'; c.cr[n] = cribPos[n] % jb.p; c.touched[c.cr[n]] = true; }
    c.freeR = Enumerable.Range(0, jb.p).Where(r => !c.touched[r]).ToArray(); return c;
  }
  static int M(int x) { x %= 26; return x < 0 ? x + 26 : x; }
  // evalue ; remplit key (cles des rangs touches recalculees), pt ; rend note, mism
  static float Eval(Ctx c, int[] apos, int[] alet, int[] key, int[] pt, int[] votes, out int mism) {
    int p = c.p; int t = c.type;
    // votes[r*26+v]
    for (int n = 0; n < 24; n++) { int r = c.cr[n]; for (int v = 0; v < 26; v++) votes[r * 26 + v] = 0; }
    for (int n = 0; n < 24; n++) {
      int Cl = c.C[c.cp[n]], Pl = c.cP[n], v;
      if (t == 4) v = M(apos[Cl] - apos[Pl]); else if (t == 5) v = M(apos[Cl] + apos[Pl]); else if (t < 2) v = M(c.sIdx[Cl] - apos[Pl]); else v = M(apos[Cl] - c.sIdx[Pl]);
      votes[c.cr[n] * 26 + v]++;
    }
    mism = 0;
    for (int r = 0; r < p; r++) if (c.touched[r]) { int bv = 0, bc = -1, tot = 0; for (int v = 0; v < 26; v++) { int x = votes[r * 26 + v]; tot += x; if (x > bc) { bc = x; bv = v; } } key[r] = bv; mism += tot - bc; }
    for (int i = 0; i < 97; i++) {
      int k = key[c.res[i]];
      if (t == 4) pt[i] = alet[M(apos[c.C[i]] - k)]; else if (t == 5) pt[i] = alet[M(k - apos[c.C[i]])];
      else if (t < 2) pt[i] = alet[M(c.sC[i] - k)]; else pt[i] = c.sLet[M(apos[c.C[i]] - k)];
    }
    float s = 0; int q = (pt[0] * 26 + pt[1]) * 26 + pt[2];
    for (int i = 3; i < 97; i++) { q = (q % 17576) * 26 + pt[i]; s += quad[q]; }
    return s - LAMBDA * mism;
  }
  class Res { public float sc = float.MinValue; public int mism; public int[] pt, alet, key; }
  static Res Anneal(Ctx c, int iters, int seed) {
    Random rnd = new Random(seed); int p = c.p;
    int[] alet = Enumerable.Range(0, 26).OrderBy(x => rnd.Next()).ToArray(); int[] apos = new int[26]; for (int i = 0; i < 26; i++) apos[alet[i]] = i;
    int[] key = new int[p]; for (int r = 0; r < p; r++) key[r] = rnd.Next(26);
    int[] pt = new int[97], votes = new int[p * 26]; int mism;
    float cur = Eval(c, apos, alet, key, pt, votes, out mism);
    Res best = new Res(); best.sc = cur; best.mism = mism; best.pt = (int[])pt.Clone(); best.alet = (int[])alet.Clone(); best.key = (int[])key.Clone();
    double T0 = 12.0, T1 = 0.4; double lr = Math.Log(T1 / T0);
    int[] bak = new int[26];
    for (int it = 0; it < iters; it++) {
      double T = T0 * Math.Exp(lr * it / iters); int mv = rnd.Next(100); int kr = -1, kold = 0; int i1 = 0, i2 = 0;
      if (mv < 8 && c.freeR.Length > 0) { kr = c.freeR[rnd.Next(c.freeR.Length)]; kold = key[kr]; key[kr] = (kold + 1 + rnd.Next(25)) % 26; }
      else if (mv < 20) { Array.Copy(alet, bak, 26); i1 = rnd.Next(26); i2 = rnd.Next(26); int x = alet[i1];
        if (i1 < i2) { for (int j = i1; j < i2; j++) alet[j] = alet[j + 1]; } else { for (int j = i1; j > i2; j--) alet[j] = alet[j - 1]; } alet[i2] = x;
        for (int j = 0; j < 26; j++) apos[alet[j]] = j; mv = 50; }
      else { i1 = rnd.Next(26); i2 = rnd.Next(25); if (i2 >= i1) i2++; int x = alet[i1]; alet[i1] = alet[i2]; alet[i2] = x; apos[alet[i1]] = i1; apos[alet[i2]] = i2; mv = 99; }
      int nm;
      float sc = Eval(c, apos, alet, key, pt, votes, out nm);
      float d = sc - cur;
      if (d >= 0 || rnd.NextDouble() < Math.Exp(d / T)) { cur = sc; mism = nm; if (sc > best.sc) { best.sc = sc; best.mism = nm; best.pt = (int[])pt.Clone(); best.alet = (int[])alet.Clone(); best.key = (int[])key.Clone(); } }
      else {
        if (kr >= 0) key[kr] = kold;
        else { if (mv == 50) { Array.Copy(bak, alet, 26); for (int j = 0; j < 26; j++) apos[alet[j]] = j; } else { int x = alet[i1]; alet[i1] = alet[i2]; alet[i2] = x; apos[alet[i1]] = i1; apos[alet[i2]] = i2; } }
      }
    }
    return best;
  }
  static void Main(string[] args) {
    System.Diagnostics.Process.GetCurrentProcess().PriorityClass = System.Diagnostics.ProcessPriorityClass.BelowNormal;
    string dir = AppDomain.CurrentDomain.BaseDirectory; LoadQuad(Path.GetFullPath(Path.Combine(dir, "..", "W2-P4", "quadgrams.txt")));
    string jf = args[0], of = args[1]; int restarts = int.Parse(args[2]), iters = int.Parse(args[3]), nf = int.Parse(args[4]);
    int seed0 = args.Length > 5 ? int.Parse(args[5]) : 1; if (args.Length > 6) LAMBDA = float.Parse(args[6], CultureInfo.InvariantCulture);
    var done = new HashSet<string>(); if (File.Exists(of)) foreach (string l in File.ReadAllLines(of)) if (l.Trim() != "") done.Add(l.Split('\t')[0]);
    foreach (string line in File.ReadAllLines(jf)) {
      if (line.Trim() == "") continue; string[] t = line.Split('\t'); if (done.Contains(t[0])) continue;
      Job jb = new Job(); jb.label = t[0]; jb.type = int.Parse(t[1]); jb.p = int.Parse(t[2]); jb.ct = t[3]; jb.truth = t.Length > 4 ? t[4] : "-";
      Ctx c = Make(jb); var sw = System.Diagnostics.Stopwatch.StartNew();
      Res[] rs = new Res[restarts]; ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = nf;
      int hs = jb.label.GetHashCode() & 0xffff;
      Parallel.For(0, restarts, po, k => { rs[k] = Anneal(c, iters, seed0 * 1000003 + hs * 7919 + k); });
      Res b = rs.OrderByDescending(x => x.sc).First();
      float qs = 0; for (int i = 3; i < 97; i++) qs += quad[((b.pt[i - 3] * 26 + b.pt[i - 2]) * 26 + b.pt[i - 1]) * 26 + b.pt[i]];
      string pts = new string(b.pt.Select(x => (char)('A' + x)).ToArray()); int ok = -1;
      if (jb.truth != "-") { ok = 0; for (int i = 0; i < 97; i++) if (pts[i] == jb.truth[i]) ok++; }
      int nbest = rs.Count(x => x.sc >= b.sc - 0.01f);
      string o = jb.label + "\t" + jb.type + "\t" + jb.p + "\t" + b.sc.ToString("F2", CultureInfo.InvariantCulture) + "\t" + b.mism + "\t" + (qs / 94).ToString("F3", CultureInfo.InvariantCulture) + "\t" + ok + "\t" + pts + "\t" + new string(b.alet.Select(x => (char)('A' + x)).ToArray()) + "\t" + string.Join(",", b.key) + "\t" + (sw.ElapsedMilliseconds / 1000.0).ToString("F1", CultureInfo.InvariantCulture) + "\t" + nbest + "\n";
      File.AppendAllText(of, o);
      if (jb.truth == "-" && b.mism == 0 && qs / 94 > -5.2) File.AppendAllText(Path.Combine(dir, "ALERTE_recuit.txt"), o);
    }
  }
}
