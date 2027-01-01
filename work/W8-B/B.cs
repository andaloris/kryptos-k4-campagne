// B.cs - W8-B : recherche de cles "arithmetique d'horloge" sur K4 (familles B1..B7), coherence exacte sur 27 jeux.
// But    : pour chaque suite k(i) de la famille et chaque flux (12 : alphabet clair x alphabet chiffre x forme C-P/C+P/P-C),
//          compter les suites coherentes (base, ou une erreur tolerant : jeu sans un couple, bloc 2 indexe i-1 ou i+1) sur K4,
//          sur les 20 premiers melanges de ../W6-F/melanges.txt (ligne 1 = K4) et sur les 2 temoins plantes de temoins.txt.
// Usage  : B.exe FAMILLE   (B1 B2a B2b B3 B4 B5 B6 B7)
// Entrees: ../W6-F/melanges.txt, temoins.txt (produit par T.exe), ../W2-P4/quadgrams.txt
// Sorties: sortie_FAMILLE.txt, avancement_FAMILLE.txt (une ligne par unite finie)
// Date   : 14/12/2026
using System;
using System.IO;
using System.Text;
using System.Threading;
using System.Collections.Generic;

class Hit { public int v, type; public long p0, p1, p2, p3; }
class Acc {
  public int[] best; public long[] exact, tol; public List<Hit> hits = new List<Hit>(); public long suites;
  public Acc(int nv) { best = new int[nv]; for (int i = 0; i < nv; i++) best[i] = 99; exact = new long[nv]; tol = new long[nv]; }
}

class B {
  const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
  const string PK = "EASTNORTHEAST", PB = "BERLINCLOCK";
  static List<string> texts = new List<string>(); static List<string> tname = new List<string>();
  static List<int> wflux = new List<int>();   // flux (ou config) declare des temoins, -1 sinon
  static int NT; static ulong[] R; static int[] vlist; static string fam;
  static byte[] M26 = new byte[256];
  static string[] famLog;

  static ulong[] ToP(byte[] k13, byte[] k11) { return null; }
  static int NZ(ulong x) {
    ulong t = (((x & 0x7F7F7F7F7F7F7F7FUL) + 0x7F7F7F7F7F7F7F7FUL) | x) & 0x8080808080808080UL;
    return (int)(((t >> 7) * 0x0101010101010101UL) >> 56);
  }
  static int md(int x, int m) { x %= m; if (x < 0) x += m; return x; }
  static int ReqK(char p, char c, int flux) {
    int pa = flux / 6, ca = (flux / 3) % 2, form = flux % 3;
    int pi = (pa == 0 ? STD : KA).IndexOf(p), ci = (ca == 0 ? STD : KA).IndexOf(c);
    if (form == 0) return md(ci - pi, 26); if (form == 1) return md(ci + pi, 26); return md(pi - ci, 26);
  }
  static void BuildReq() {
    R = new ulong[NT * 12 * 4];
    for (int t = 0; t < NT; t++) for (int f = 0; f < 12; f++) {
      byte[] b1 = new byte[8], b1b = new byte[8], b2 = new byte[8], b2b = new byte[8];
      for (int j = 0; j < 13; j++) { byte r = (byte)ReqK(PK[j], texts[t][21 + j], f); if (j < 8) b1[j] = r; else b1b[j - 8] = r; }
      for (int j = 0; j < 11; j++) { byte r = (byte)ReqK(PB[j], texts[t][63 + j], f); if (j < 8) b2[j] = r; else b2b[j - 8] = r; }
      int v = (t * 12 + f) * 4;
      R[v] = BitConverter.ToUInt64(b1, 0); R[v + 1] = BitConverter.ToUInt64(b1b, 0);
      R[v + 2] = BitConverter.ToUInt64(b2, 0); R[v + 3] = BitConverter.ToUInt64(b2b, 0);
    }
  }
  static void Test(Acc a, byte[] kk, long p0, long p1, long p2, long p3) {
    ulong k1a = BitConverter.ToUInt64(kk, 21), k1b = BitConverter.ToUInt64(kk, 29) & 0xFFFFFFFFFFUL;
    ulong k2a = BitConverter.ToUInt64(kk, 63), k2b = BitConverter.ToUInt64(kk, 71) & 0xFFFFFFUL;
    int[] vl = vlist; ulong[] r = R; int n = vl.Length;
    for (int q = 0; q < n; q++) {
      int v = vl[q]; int b = v * 4;
      int e1 = NZ(k1a ^ r[b]) + NZ(k1b ^ r[b + 1]);
      int e = e1 + NZ(k2a ^ r[b + 2]) + NZ(k2b ^ r[b + 3]);
      if (e < a.best[v]) a.best[v] = e;
      int type = -1;
      if (e <= 1) type = e;
      else if (e1 == 0) {
        int em = NZ(BitConverter.ToUInt64(kk, 62) ^ r[b + 2]) + NZ((BitConverter.ToUInt64(kk, 70) & 0xFFFFFFUL) ^ r[b + 3]);
        if (em == 0) type = 2;
        else {
          int ep = NZ(BitConverter.ToUInt64(kk, 64) ^ r[b + 2]) + NZ((BitConverter.ToUInt64(kk, 72) & 0xFFFFFFUL) ^ r[b + 3]);
          if (ep == 0) type = 3;
        }
      }
      if (type >= 0) {
        a.tol[v]++; if (type == 0) a.exact[v]++;
        int t = v / 12;
        if ((t == 0 || t >= 21) && a.hits.Count < 4000) { Hit h = new Hit(); h.v = v; h.type = type; h.p0 = p0; h.p1 = p1; h.p2 = p2; h.p3 = p3; a.hits.Add(h); }
      }
    }
  }

  // ---------- generateur complet (decodage + verification des familles) ----------
  static byte[] Gen(string f, long p0, long p1, long p2, long p3) {
    byte[] k = new byte[110];
    if (f == "B1") { for (int i = 0; i < 100; i++) k[i] = (byte)((((p0 * i + p1) * i + p2) * i + p3) % 26); }
    else if (f == "B2a") { for (int i = 0; i < 100; i++) k[i] = (byte)(((p1 * i + p2) % p0) % 26); }
    else if (f == "B2b") { for (int i = 0; i < 100; i++) k[i] = (byte)(((p1 * i * i + p2 * i + p3) % p0) % 26); }
    else if (f == "B3") { long g = 1; for (int i = 0; i < 100; i++) { k[i] = (byte)(((p2 * g) % p0) % 26); g = (g * p1) % p0; } }
    else if (f == "B4") { long x = p3; for (int i = 0; i < 100; i++) { k[i] = (byte)(x % 26); x = (p1 * x + p2) % p0; } }
    else if (f == "B5") { long a = p1, b = p2; for (int i = 0; i < 100; i++) { k[i] = (byte)(a % 26); long c = (a + b) % p0; a = b; b = c; } }
    else if (f == "B6") { for (int i = 0; i < 100; i++) k[i] = (byte)(((p1 * i + p2) / p0) % 26); }
    return k;
  }
  static string Decode(string c, int flux, int type, byte[] k) {
    int pa = flux / 6, ca = (flux / 3) % 2, form = flux % 3; string AP = pa == 0 ? STD : KA, AC = ca == 0 ? STD : KA;
    StringBuilder sb = new StringBuilder();
    for (int i = 0; i < 97; i++) {
      int idx = i; if (i >= 49 && type == 2) idx = i - 1; if (i >= 49 && type == 3) idx = i + 1;
      int ci = AC.IndexOf(c[i]), kk = k[idx], pi;
      if (form == 0) pi = ci - kk; else if (form == 1) pi = kk - ci; else pi = kk + ci;
      sb.Append(AP[md(pi, 26)]);
    }
    return sb.ToString();
  }
  static float[] quad; static float qfloor;
  static void LoadQuad() {
    quad = new float[26 * 26 * 26 * 26]; double tot = 0; List<string[]> l = new List<string[]>();
    foreach (string s in File.ReadAllLines("../W2-P4/quadgrams.txt")) { string[] w = s.Split(' '); if (w.Length < 2 || w[0].Length != 4) continue; l.Add(w); tot += double.Parse(w[1]); }
    qfloor = (float)Math.Log10(0.01 / tot);
    for (int i = 0; i < quad.Length; i++) quad[i] = qfloor;
    foreach (string[] w in l) { int ix = 0; foreach (char ch in w[0]) ix = ix * 26 + (ch - 'A'); quad[ix] = (float)Math.Log10(double.Parse(w[1]) / tot); }
  }
  static double Score(string p) {
    double s = 0; for (int i = 0; i + 4 <= p.Length; i++) { int ix = 0; for (int j = 0; j < 4; j++) ix = ix * 26 + (p[i + j] - 'A'); s += quad[ix]; }
    return s / (p.Length - 3);
  }

  // ---------- executeur ----------
  static int counter; static object plock = new object(); static List<Acc> accs = new List<Acc>();
  static void RunFam(int nOuter, Action<int, Acc> body) {
    int nth = 8; Thread[] th = new Thread[nth]; counter = 0; string pf = "avancement_" + fam + ".txt";
    File.WriteAllText(pf, "");
    for (int ti = 0; ti < nth; ti++) {
      Acc acc = new Acc(NT * 12); lock (accs) accs.Add(acc);
      th[ti] = new Thread(delegate () {
        while (true) {
          int o = Interlocked.Increment(ref counter) - 1; if (o >= nOuter) break;
          body(o, acc);
          lock (plock) File.AppendAllText(pf, "unite " + o + "\n");
        }
      });
      th[ti].Start();
    }
    foreach (Thread t in th) t.Join();
  }

  static void LoadTexts() {
    string[] ml = File.ReadAllLines("../W6-F/melanges.txt");
    if (ml[0].Trim() != K4) throw new Exception("ligne 1 != K4");
    for (int i = 0; i < 21; i++) { texts.Add(ml[i].Trim()); tname.Add(i == 0 ? "K4" : "M" + i); wflux.Add(-1); }
    foreach (string l in File.ReadAllLines("temoins.txt")) {
      string[] w = l.Split(';'); if (w[0] != fam) continue;
      texts.Add(w[3]); tname.Add("W-" + w[1]); wflux.Add(int.Parse(w[4]));
    }
    NT = texts.Count;
  }

  static void Main(string[] args) {
    fam = args[0]; for (int i = 0; i < 256; i++) M26[i] = (byte)(i % 26);
    LoadTexts(); DateTime t0 = DateTime.Now;
    if (fam == "B7") { RunB7(); return; }
    BuildReq();
    List<int> vl = new List<int>();
    for (int t = 0; t < NT; t++) for (int f = 0; f < 12; f++) { if (fam == "B1" && f % 3 == 2) continue; vl.Add(t * 12 + f); }
    vlist = vl.ToArray();
    int nfl = fam == "B1" ? 8 : 12; long suites = 0;
    if (fam == "B1") RunFam(26, delegate (int a3, Acc a) {
      byte[] kk = new byte[110];
      for (int a2 = 0; a2 < 26; a2++) { if (a3 == 0 && a2 == 0) continue;
        for (int a1 = 0; a1 < 26; a1++) for (int a0 = 0; a0 < 26; a0++) {
          for (int i = 0; i < 75; i++) kk[i] = M26[(((a3 * i + a2) * i + a1) * i + a0) % 26];
          a.suites++; Test(a, kk, a3, a2, a1, a0); } }
    });
    else if (fam == "B2a") RunFam(94, delegate (int o, Acc a) {
      int m = 27 + o; byte[] kk = new byte[110];
      for (int aa = 0; aa < m; aa++) for (int bb = 0; bb < m; bb++) {
        for (int i = 0; i < 75; i++) kk[i] = M26[(aa * i + bb) % m];
        a.suites++; Test(a, kk, m, aa, bb, 0); }
    });
    else if (fam == "B2b") RunFam(59, delegate (int o, Acc a) {
      int m = 2 + o; byte[] kk = new byte[110];
      for (int aa = 0; aa < m; aa++) for (int bb = 0; bb < m; bb++) for (int cc = 0; cc < m; cc++) {
        for (int i = 0; i < 75; i++) kk[i] = M26[(aa * i * i + bb * i + cc) % m];
        a.suites++; Test(a, kk, m, aa, bb, cc); }
    });
    else if (fam == "B3") RunFam(102, delegate (int o, Acc a) {
      int m = 27 + o; byte[] kk = new byte[110]; int[] gp = new int[75];
      for (int g = 1; g < m; g++) { int x = 1; for (int i = 0; i < 75; i++) { gp[i] = x; x = (x * g) % m; }
        for (int s = 1; s < m; s++) {
          for (int i = 0; i < 75; i++) kk[i] = M26[(s * gp[i]) % m];
          a.suites++; Test(a, kk, m, g, s, 0); } }
    });
    else if (fam == "B4") RunFam(103, delegate (int o, Acc a) {
      int m = 26 + o; byte[] kk = new byte[110];
      for (int aa = 0; aa < m; aa++) for (int cc = 0; cc < m; cc++) for (int x0 = 0; x0 < m; x0++) {
        int x = x0;
        for (int i = 0; i < 75; i++) { kk[i] = M26[x]; x = (aa * x + cc) % m; }
        a.suites++; Test(a, kk, m, aa, cc, x0); }
    });
    else if (fam == "B5") RunFam(102, delegate (int o, Acc a) {
      int m = 27 + o; byte[] kk = new byte[110];
      for (int x0 = 0; x0 < m; x0++) for (int x1 = 0; x1 < m; x1++) {
        int p = x0, q = x1;
        for (int i = 0; i < 75; i++) { kk[i] = M26[p]; int c = p + q; if (c >= m) c -= m; p = q; q = c; }
        a.suites++; Test(a, kk, m, x0, x1, 0); }
    });
    else if (fam == "B6") RunFam(59, delegate (int o, Acc a) {
      int c = 2 + o; byte[] kk = new byte[110];
      for (int aa = 1; aa <= 26 * c; aa++) for (int bb = 0; bb < c; bb++) {
        for (int i = 0; i < 75; i++) kk[i] = M26[((aa * i + bb) / c) % 26];
        a.suites++; Test(a, kk, c, aa, bb, 0); }
    });
    else throw new Exception("famille inconnue");
    foreach (Acc a in accs) suites += a.suites;
    Report(suites, nfl, t0);
  }

  static void Report(long suites, int nfl, DateTime t0) {
    LoadQuad(); int NV = NT * 12;
    int[] best = new int[NV]; long[] ex = new long[NV], tl = new long[NV]; for (int v = 0; v < NV; v++) best[v] = 99;
    List<Hit> hits = new List<Hit>();
    foreach (Acc a in accs) { for (int v = 0; v < NV; v++) { if (a.best[v] < best[v]) best[v] = a.best[v]; ex[v] += a.exact[v]; tl[v] += a.tol[v]; } hits.AddRange(a.hits); }
    StringBuilder o = new StringBuilder();
    o.AppendLine("# " + fam + " suites=" + suites + " flux=" + nfl + " essais K4 (suites x flux)=" + suites * nfl + " duree=" + (DateTime.Now - t0).TotalSeconds.ToString("F0") + "s");
    o.AppendLine("# par texte : max lettres justes /24 (flux), suites exactes (somme flux), suites coherentes sur >=1 jeu (somme flux)");
    int maxK4 = 0; List<int> shMax = new List<int>();
    for (int t = 0; t < NT; t++) {
      int bm = 99, bf = -1; long se = 0, st = 0;
      for (int f = 0; f < 12; f++) { int v = t * 12 + f; if (Array.IndexOf(vlist, v) < 0) continue; if (best[v] < bm) { bm = best[v]; bf = f; } se += ex[v]; st += tl[v]; }
      o.AppendLine(tname[t] + " max=" + (24 - bm) + " (flux " + bf + ") exact=" + se + " coherent=" + st);
      if (t == 0) maxK4 = 24 - bm; else if (t < 21) shMax.Add(24 - bm);
    }
    shMax.Sort(); o.AppendLine("melanges max lettres justes : min " + shMax[0] + " mediane " + shMax[shMax.Count / 2] + " max " + shMax[shMax.Count - 1] + " ; K4 " + maxK4);
    o.AppendLine("# K4 par flux : max lettres justes, exact, coherent");
    for (int f = 0; f < 12; f++) { int v = f; if (Array.IndexOf(vlist, v) < 0) continue; o.AppendLine("flux " + f + " : " + (24 - best[v]) + " " + ex[v] + " " + tl[v]); }
    for (int t = 21; t < NT; t++) {
      int f = wflux[t]; int v = t * 12 + f;
      o.AppendLine("TEMOIN " + tname[t] + " flux " + f + " : exact=" + ex[v] + " coherent=" + tl[v] + " max=" + (24 - best[v]) + " -> " + (tl[v] > 0 ? "RETROUVE" : "NON retrouve"));
    }
    // verification Gen + decodage des coherents K4 et temoins
    int bad = 0, shown = 0; List<string> dl = new List<string>(); double bestSc = -99; string bestStr = "";
    foreach (Hit h in hits) {
      byte[] k = Gen(fam, h.p0, h.p1, h.p2, h.p3); int t = h.v / 12, f = h.v % 12;
      string c = texts[t]; string pl = Decode(c, f, h.type, k);
      bool ok24 = true; for (int j = 0; j < 13; j++) if (pl[21 + j] != PK[j]) ok24 = false; for (int j = 0; j < 11; j++) if (pl[63 + j] != PB[j]) ok24 = false;
      if (h.type >= 2) ok24 = true;  // decalage : positions du bloc 2 non comparables telles quelles
      if (h.type == 0 && !ok24) bad++;
      double sc = Score(pl);
      if (t == 0 && sc > bestSc) { bestSc = sc; bestStr = "type " + h.type + " flux " + f + " p=" + h.p0 + "," + h.p1 + "," + h.p2 + "," + h.p3 + " : " + pl; }
      if (t >= 21 && shown < 6 && wflux[t] == f) { shown++; dl.Add("temoin " + tname[t] + " type " + h.type + " score " + sc.ToString("F2") + " " + pl); }
    }
    o.AppendLine("incoherences Gen/Test : " + bad + " ; hits K4+temoins enregistres : " + hits.Count);
    int nK4 = 0; foreach (Hit h in hits) if (h.v / 12 == 0) nK4++;
    o.AppendLine("hits K4 : " + nK4 + (nK4 > 0 ? " ; meilleur score quadgramme " + bestSc.ToString("F2") + " : " + bestStr : ""));
    foreach (string s in dl) o.AppendLine(s);
    File.WriteAllText("sortie_" + fam + ".txt", o.ToString());
    Console.WriteLine(o.ToString());
  }

  // ---------- B7 : polynome degre<=2 + masque libre ----------
  static void RunB7() {
    LoadQuad();
    int[] pos = new int[24]; char[] pl = new char[24];
    for (int j = 0; j < 13; j++) { pos[j] = 21 + j; pl[j] = PK[j]; } for (int j = 0; j < 11; j++) { pos[13 + j] = 63 + j; pl[13 + j] = PB[j]; }
    StringBuilder o = new StringBuilder(); DateTime t0 = DateTime.Now;
    int NS = 27; int NP = 17576;
    long[,] ex = new long[NT, 4], tl = new long[NT, 4]; int[,] bestG = new int[NT, 4];
    List<string> hl = new List<string>();
    int[] k = new int[80];
    int[] gi = new int[24]; int[] bi = new int[24]; int[] map = new int[26], inv = new int[26]; int[] cnt = new int[26 * 26];
    File.WriteAllText("avancement_B7.txt", "");
    for (int a2 = 0; a2 < 26; a2++) {
      for (int a1 = 0; a1 < 26; a1++) for (int a0 = 0; a0 < 26; a0++) {
        for (int i = 0; i < 80; i++) k[i] = (a2 * i * i + a1 * i + a0) % 26;
        for (int t = 0; t < NT; t++) for (int c = 0; c < 4; c++) {
          string tx = texts[t];
          for (int j = 0; j < 24; j++) {
            if (c < 2) { gi[j] = STD.IndexOf(pl[j]); bi[j] = (c == 0 ? STD : KA).IndexOf(tx[pos[j]]); }   // groupe = lettre claire ; valeur = Cidx - k
            else { gi[j] = STD.IndexOf(tx[pos[j]]); bi[j] = (c == 2 ? STD : KA).IndexOf(pl[j]); }          // groupe = lettre chiffree ; valeur = Pidx + k
          }
          bool anyTol = false;
          for (int s = 0; s < NS; s++) {
            int d = s == 25 ? -1 : (s == 26 ? 1 : 0); int rem = (s >= 1 && s <= 24) ? s - 1 : -1;
            for (int g = 0; g < 26; g++) { map[g] = -1; inv[g] = -1; }
            bool ok = true;
            for (int j = 0; j < 24 && ok; j++) {
              if (j == rem) continue;
              int idx = pos[j] + (j >= 13 ? d : 0); int val = c < 2 ? md(bi[j] - k[idx], 26) : md(bi[j] + k[idx], 26);
              int g = gi[j];
              if (map[g] < 0) { if (inv[val] >= 0) ok = false; else { map[g] = val; inv[val] = g; } }
              else if (map[g] != val) ok = false;
            }
            if (ok) { anyTol = true; if (s == 0) ex[t, c]++;
              if ((t == 0 || t >= 21) && hl.Count < 300) hl.Add(tname[t] + " config " + c + " poly " + a2 + " " + a1 + " " + a0 + " jeu " + s); }
          }
          if (anyTol) tl[t, c]++;
          // meilleur "lettres justes" sur le jeu de base : somme des plus gros groupes de valeurs egales par groupe (sans injectivite)
          Array.Clear(cnt, 0, cnt.Length); int[] gm = new int[26];
          for (int j = 0; j < 24; j++) { int val = c < 2 ? md(bi[j] - k[pos[j]], 26) : md(bi[j] + k[pos[j]], 26); int n = ++cnt[gi[j] * 26 + val]; if (n > gm[gi[j]]) gm[gi[j]] = n; }
          int sum = 0; for (int g = 0; g < 26; g++) sum += gm[g];
          if (sum > bestG[t, c]) bestG[t, c] = sum;
        }
      }
      File.AppendAllText("avancement_B7.txt", "unite " + a2 + "\n");
    }
    o.AppendLine("# B7 polynomes=" + NP + " configs=4 (0 avant/chiffre std, 1 avant/chiffre KA, 2 apres/clair std, 3 apres/clair KA) jeux=27 duree=" + (DateTime.Now - t0).TotalSeconds.ToString("F0") + "s");
    o.AppendLine("# par texte et config : systemes exacts(base) / coherents sur >=1 jeu / meilleur 'groupes' (sans injectivite)");
    double fpMax = 0; long fpTot = 0; int fpN = 0;
    for (int t = 0; t < NT; t++) {
      StringBuilder l = new StringBuilder(tname[t] + " :");
      for (int c = 0; c < 4; c++) { l.Append(" c" + c + "=" + ex[t, c] + "/" + tl[t, c] + "/" + bestG[t, c]); if (t >= 1 && t < 21) { fpTot += tl[t, c]; fpN++; double fr = tl[t, c] / (double)NP; if (fr > fpMax) fpMax = fr; } }
      o.AppendLine(l.ToString());
    }
    o.AppendLine("faux positifs sur melanges (coherent>=1 jeu) : total " + fpTot + " sur " + fpN + " (melange x config) ; max par config " + (fpMax * 100).ToString("F4") + " % ; moyenne " + (fpTot / (double)fpN / NP * 100).ToString("F5") + " %");
    for (int t = 21; t < NT; t++) {
      int c = wflux[t];
      o.AppendLine("TEMOIN " + tname[t] + " config " + c + " : exact=" + ex[t, c] + " coherent=" + tl[t, c] + " -> " + (tl[t, c] > 0 ? "RETROUVE" : "NON retrouve"));
    }
    o.AppendLine("hits (K4 et temoins, 300 max) :"); foreach (string s in hl) o.AppendLine(s);
    File.WriteAllText("sortie_B7.txt", o.ToString()); Console.WriteLine(o.ToString());
  }
}
