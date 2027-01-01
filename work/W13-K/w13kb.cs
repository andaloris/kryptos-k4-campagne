// W13-K lot B : w13kb.cs : "cle, transposition, cle" avec deux cles periodiques LIBRES et deux TABLEAUX DIFFERENTS.
// Hypothese : C[T[i]] = S2( S1( P[i] ) ). S1 : tableau A1, cle k1 de periode p1 indexee par i : s = A1[ e1*u + k1[i mod p1] ],
//             u = rang du clair dans A1. S2 : tableau A2 (l'autre), cle k2 de periode p2 indexee par T[i] : c = A2[ e2*v + k2[T[i] mod p2] ],
//             v = rang de s dans A2 = pi[ rang de s dans A1 ]. (A1,A2) = (std,KRYPTOS) ou (KRYPTOS,std) ; e1,e2 = +-1 : 8 variantes.
//             T = famille W5-C (copie de w12t.cs, comme w13k.cs). Periodes 2 a 26 pour chaque cle.
// Test    : COHERENCE EXACTE par propagation (comme work/W9-E/paires.js : une composante du graphe biparti des rangs de cle a 26 valeurs de
//           depart possibles ; une composante sans cycle est toujours satisfaisable). Verifications effB = somme sur les composantes a
//           cycles de (nombre de cycles independants - 1) (le -1 est la valeur de depart libre, absorbee dans le cas lineaire de w13k).
//           Seules les structures a effB >= EFFMIN (6 par defaut = seuil MORT) sont evaluees. Lecture directe : positions dont les deux
//           rangs sont dans une meme composante a cycles ayant UNE SEULE solution ; note quadgrammes comme w13k (hors mots connus).
// Compiler: csc.exe /nologo /optimize+ /platform:x64 /out:w13kb.exe w13kb.cs
// Usage   : w13kb.exe struct <prefixe>                      histogramme de effB (sans texte)
//           w13kb.exe run <textes.txt> <prefixe> [eff=6] [tout] [nt=3]
// Entrees : ../W2-P4/quadgrams.txt ; le fichier de textes (id<TAB>chiffre).
// Sorties : <prefixe>_cnt.tsv (texte, variante, effB, nb coherents), <prefixe>_struct.tsv (effB, nb structures), <prefixe>_cand.tsv
//           (candidates coherentes : texte, variante, p1, p2, effB, fenetres, note, fixees, groupe, membres(+clairs si tout)),
//           <prefixe>_best.tsv, avancement_<prefixe>.txt, <prefixe>_fait.txt. Priorite BelowNormal, 3 fils.
using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Threading; using System.Threading.Tasks; using System.Text; using System.Globalization; using System.Diagnostics;

class W {
  const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  const int N = 97, NP = 53, NN = 106, NV = 8;
  static int[] POS = new int[24];
  static float[] quad; static string Dir; static int NT = 3;
  static string[] ids = new string[0], cts = new string[0];
  static int[][][] CIX; // [texte][alphabet 0 std 1 kry][position]
  static int PMIN = 2, PMAX = 26, EFFMIN = 6; static bool TOUT = false;
  static string[] AL = { STD, KRY };
  // variante v : bit0 = e2 negatif, bit1 = e1 negatif, bit2 = ordre (0 : A1 = std, A2 = KRYPTOS ; 1 : A1 = KRYPTOS, A2 = std)
  static string VNAME(int v) { return ((v & 4) == 0 ? "std>kry" : "kry>std") + ((v & 2) == 0 ? " e1+" : " e1-") + ((v & 1) == 0 ? " e2+" : " e2-"); }
  static int[][] PI = new int[2][], PII = new int[2][]; // PI[o][x] : rang dans A2 de la lettre de rang x dans A1 (ordre o) ; PII inverse
  static int M(int x) { x %= 26; return x < 0 ? x + 26 : x; }
  static void Init() {
    Dir = AppDomain.CurrentDomain.BaseDirectory; string B = Path.GetFullPath(Path.Combine(Dir, "..", ".."));
    string cr = "EASTNORTHEAST" + "BERLINCLOCK";
    for (int j = 0; j < 24; j++) POS[j] = (j < 13 ? 21 + j : 63 + (j - 13));
    for (int o = 0; o < 2; o++) { string a1 = AL[o], a2 = AL[1 - o]; PI[o] = new int[26]; PII[o] = new int[26]; for (int x = 0; x < 26; x++) { PI[o][x] = a2.IndexOf(a1[x]); PII[o][PI[o][x]] = x; } }
    quad = new float[26 * 26 * 26 * 26]; double total = 0; var L = new List<KeyValuePair<int, double>>();
    foreach (string line in File.ReadLines(Path.Combine(B, "work", "W2-P4", "quadgrams.txt"))) { string[] f = line.Split(' ', '\t'); if (f.Length < 2 || f[0].Length != 4) continue; int id = 0; bool ok = true;
      for (int i = 0; i < 4; i++) { int ch = f[0][i] - 'A'; if (ch < 0 || ch > 25) { ok = false; break; } id = id * 26 + ch; }
      double cnt; if (!ok || !double.TryParse(f[1], NumberStyles.Float, CultureInfo.InvariantCulture, out cnt)) continue; L.Add(new KeyValuePair<int, double>(id, cnt)); total += cnt; }
    float floor = (float)Math.Log10(0.01 / total); for (int i = 0; i < quad.Length; i++) quad[i] = floor; foreach (var kv in L) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
    try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
  }
  static string CR = "EASTNORTHEAST" + "BERLINCLOCK";
  static void LoadTexts(string file) {
    var lines = File.ReadAllLines(file).Where(x => x.Trim() != "").ToArray(); ids = new string[lines.Length]; cts = new string[lines.Length];
    CIX = new int[lines.Length][][];
    for (int i = 0; i < lines.Length; i++) { string[] f = lines[i].Split('\t'); cts[i] = f[f.Length - 1].Trim(); ids[i] = f.Length > 1 ? f[0] : "T" + i; if (cts[i].Length != N) throw new Exception("longueur " + ids[i]);
      CIX[i] = new int[2][]; CIX[i][0] = new int[N]; CIX[i][1] = new int[N]; for (int q = 0; q < N; q++) { CIX[i][0][q] = STD.IndexOf(cts[i][q]); CIX[i][1][q] = KRY.IndexOf(cts[i][q]); } }
  }

  // ---------- transpositions (COPIE de work/W12-T/w12t.cs, famille de work/W5-C/c3t.js) ----------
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
  static List<byte[]> rr = new List<byte[]>(); static List<int> gcls = new List<int>(); static List<List<int>> gmem = new List<List<int>>();
  static void Group() {
    var seen = new Dictionary<string, int>();
    for (int t = 0; t < fullT.Count; t++) { byte[] r = new byte[24]; for (int j = 0; j < 24; j++) r[j] = fullT[t][POS[j]];
      string k = new string(r.Select(x => (char)x).ToArray()) + (char)('A' + clsT[t]); int g;
      if (!seen.TryGetValue(k, out g)) { g = rr.Count; seen[k] = g; rr.Add(r); gcls.Add(clsT[t]); gmem.Add(new List<int>()); }
      gmem[g].Add(t); }
  }
  // (fin de la copie)

  static int[][] AJ = new int[NP][];
  class TS {
    public int[] ea = new int[24], eb = new int[24], ej = new int[24];
    public int[] head = new int[NN], nx = new int[48], to = new int[48], comp = new int[NN], par = new int[NN], pe = new int[NN], dep = new int[NN], qn = new int[NN], pos = new int[NN];
    public bool[] tree = new bool[24];
    public int m, qc, ncomp; public int[] ccyc = new int[NN], cstart = new int[NN + 1];
    // operations
    public int[] opK = new int[400], opJ = new int[400], opD = new int[400], opS = new int[400]; public int[] ciOps = new int[NN + 1], ciRoot = new int[NN], ciLo = new int[NN], ciHi = new int[NN]; public int nci, nop;
    public byte[] val = new byte[NN]; public byte[] sol = new byte[NN]; public bool[] solved = new bool[NN];
    public byte[] FT, GT; public int[] BJ = new int[24]; public int[] TB;
    public long[] cnt, hst = new long[26], cov; public long nsys = 0, nstructEval = 0; public long dropped = 0;
    public List<string> lines = new List<string>(); public double[] bestP; public string[] bestPd;
    public int[] pl = new int[N]; public bool[] kn = new bool[N];
    public TS() { for (int i = 0; i < NN; i++) { head[i] = -1; comp[i] = -1; } }
  }
  static void Build(TS s, int[] A, int[] B) {
    int m = 0; for (int j = 0; j < 24; j++) { s.ea[m] = A[j]; s.eb[m] = NP + B[j]; s.ej[m] = j; m++; }
    s.m = m;
    for (int e = 0; e < m; e++) { s.tree[e] = false; int u = s.ea[e], v = s.eb[e]; s.to[2 * e] = v; s.nx[2 * e] = s.head[u]; s.head[u] = 2 * e; s.to[2 * e + 1] = u; s.nx[2 * e + 1] = s.head[v]; s.head[v] = 2 * e + 1; }
    int qc = 0, nc = 0;
    for (int e = 0; e < m; e++) { int st = s.ea[e]; if (s.comp[st] >= 0) continue;
      s.comp[st] = nc; s.par[st] = -1; s.pe[st] = -1; s.dep[st] = 0; int qh = qc; s.cstart[nc] = qc; s.qn[qc++] = st;
      while (qh < qc) { int u = s.qn[qh++]; for (int hh = s.head[u]; hh >= 0; hh = s.nx[hh]) { int v = s.to[hh]; if (s.comp[v] < 0) { s.comp[v] = nc; s.par[v] = u; s.pe[v] = hh >> 1; s.dep[v] = s.dep[u] + 1; s.tree[hh >> 1] = true; s.qn[qc++] = v; } } }
      nc++; }
    s.qc = qc; s.ncomp = nc; s.cstart[nc] = qc;
  }
  static void Clear(TS s) { for (int k = 0; k < s.qc; k++) { int v = s.qn[k]; s.head[v] = -1; s.comp[v] = -1; } }
  // nombre de cycles par composante et verifications effB
  static int Eff(TS s) {
    for (int c = 0; c < s.ncomp; c++) s.ccyc[c] = 0;
    for (int e = 0; e < s.m; e++) if (!s.tree[e]) s.ccyc[s.comp[s.ea[e]]]++;
    int eff = 0; for (int c = 0; c < s.ncomp; c++) if (s.ccyc[c] > 0) eff += s.ccyc[c] - 1;
    return eff;
  }
  // operations de propagation par composante a cycles (composantes triees par nombre de cycles decroissant)
  static void BuildOps(TS s) {
    for (int k = 0; k < s.qc; k++) s.pos[s.qn[k]] = k;
    int[] order = new int[s.ncomp]; int no = 0; for (int c = 0; c < s.ncomp; c++) if (s.ccyc[c] > 0) order[no++] = c;
    for (int a = 1; a < no; a++) { int x = order[a]; int b = a - 1; while (b >= 0 && s.ccyc[order[b]] < s.ccyc[x]) { order[b + 1] = order[b]; b--; } order[b + 1] = x; }
    int n = 0; s.nci = no;
    for (int q = 0; q < no; q++) { int c = order[q]; int lo = s.cstart[c], hi = s.cstart[c + 1]; s.ciLo[q] = lo; s.ciHi[q] = hi; s.ciRoot[q] = lo; s.ciOps[q] = n;
      for (int k = lo; k < hi; k++) { int v = s.qn[k];
        if (k > lo) { s.opK[n] = v >= NP ? 0 : 1; s.opJ[n] = s.ej[s.pe[v]]; s.opD[n] = k; s.opS[n] = s.pos[s.par[v]]; n++; }
        for (int hh = s.head[v]; hh >= 0; hh = s.nx[hh]) { int e = hh >> 1; if (s.tree[e]) continue; int w = s.to[hh]; if (s.pos[w] < k) { s.opK[n] = 2; s.opJ[n] = s.ej[e]; s.opS[n] = s.pos[s.ea[e]]; s.opD[n] = s.pos[s.eb[e]]; n++; } } } }
    s.ciOps[no] = n; s.nop = n;
  }
  static bool RunComp(TS s, int ci, int g, int off) {
    byte[] FT = s.FT, GT = s.GT, val = s.val; val[s.ciRoot[ci]] = (byte)g; int e = s.ciOps[ci + 1];
    for (int k = s.ciOps[ci]; k < e; k++) { int kind = s.opK[k]; int j = s.opJ[k] * 26;
      if (kind == 0) val[s.opD[k]] = FT[off + j + val[s.opS[k]]];
      else if (kind == 1) val[s.opD[k]] = GT[off + j + val[s.opS[k]]];
      else { if (FT[off + j + val[s.opS[k]]] != val[s.opD[k]]) return false; } }
    return true;
  }
  static bool LaneB(TS s, int off) {
    for (int ci = 0; ci < s.nci; ci++) { bool ok = false; for (int g = 0; g < 26 && !ok; g++) ok = RunComp(s, ci, g, off); if (!ok) return false; }
    return true;
  }
  static string PlainString(TS s) { var sb = new StringBuilder(); for (int i = 0; i < N; i++) sb.Append(s.pl[i] < 0 ? '.' : (char)('A' + s.pl[i])); return sb.ToString(); }
  // solutions uniques par composante (pour la lecture)
  static void Solve(TS s, int off) {
    for (int k = 0; k < s.qc; k++) s.solved[k] = false;
    for (int ci = 0; ci < s.nci; ci++) { int found = 0, gsol = -1; for (int g = 0; g < 26; g++) if (RunComp(s, ci, g, off)) { found++; gsol = g; if (found > 1) break; }
      if (found == 1) { RunComp(s, ci, gsol, off); for (int k = s.ciLo[ci]; k < s.ciHi[ci]; k++) { s.sol[k] = s.val[k]; s.solved[k] = true; } } }
  }
  static void Readout(TS s, int ti, int v, int p1, int p2, int tbOff, byte[] T, out int nq, out double sc, out int nfix) {
    int o = v >> 2, e1 = (v & 2) != 0 ? -1 : 1, e2 = (v & 1) != 0 ? -1 : 1; string al = AL[o]; int[] cix = CIX[ti][1 - o]; nfix = 0;
    for (int i = 0; i < N; i++) { s.pl[i] = -1; int a = i % p1; int ca = s.comp[a]; int bn = NP + s.TB[tbOff + i]; if (ca < 0 || ca != s.comp[bn]) continue;
      int pa = s.pos[a], pb = s.pos[bn]; if (!s.solved[pa] || !s.solved[pb]) continue;
      int k1 = s.sol[pa], k2 = s.sol[pb]; int s1 = PII[o][M(e2 * (cix[T[i]] - k2))]; int u = M(e1 * (s1 - k1)); s.pl[i] = al[u] - 'A'; nfix++; }
    for (int i = 0; i < N; i++) s.kn[i] = false; for (int j = 0; j < 24; j++) s.kn[POS[j]] = true;
    double sum = 0; nq = 0;
    for (int i = 0; i + 3 < N; i++) { int a = s.pl[i], b = s.pl[i + 1], c = s.pl[i + 2], d = s.pl[i + 3]; if ((a | b | c | d) < 0) continue; if (s.kn[i] && s.kn[i + 1] && s.kn[i + 2] && s.kn[i + 3]) continue; sum += quad[((a * 26 + b) * 26 + c) * 26 + d]; nq++; }
    sc = nq >= 30 ? sum / nq : -99.0;
  }
  static string F3(double x) { return x.ToString("F3", CultureInfo.InvariantCulture); }

  static void Run(string pre, bool structOnly) {
    int nT = ids.Length, lanes = nT * NV; int G = rr.Count; int NPR = PMAX + 1;
    for (int p = 1; p < NP; p++) { AJ[p] = new int[24]; for (int j = 0; j < 24; j++) AJ[p][j] = POS[j] % p; }
    var swc = new StreamWriter(pre + "_cnt.tsv", false); var sws = new StreamWriter(pre + "_struct.tsv", false); var swd = new StreamWriter(pre + "_cand.tsv", false); var swb = new StreamWriter(pre + "_best.tsv", false);
    swc.WriteLine("texte\tvariante\teffB\tnb_coherents"); sws.WriteLine("effB\tnb_structures"); swd.WriteLine("texte\tvariante\tp1\tp2\teffB\tfenetres\tnote_hors_connus\tfixees\tgroupe\tnmembres\tmembre\tclair\tmembres_clairs(tout)"); swb.WriteLine("texte\tmeilleure_note_hors_connus\tdescription");
    int maxMem = 0; for (int g = 0; g < G; g++) maxMem = Math.Max(maxMem, gmem[g].Count);
    File.WriteAllText("avancement_" + pre + ".txt", "0 " + G + " W13-K lot B " + pre + "\r\n");
    var all = new List<TS>(); object lk = new object(); long dset = 0; var sw0 = Stopwatch.StartNew();
    Parallel.For(0, G, new ParallelOptions { MaxDegreeOfParallelism = NT }, () => { TS s = new TS(); s.FT = new byte[Math.Max(1, lanes) * 24 * 26]; s.GT = new byte[Math.Max(1, lanes) * 24 * 26]; s.cnt = new long[Math.Max(1, lanes) * 26]; s.cov = new long[NPR * NPR * 26]; s.TB = new int[maxMem * N];
        s.bestP = new double[nT]; s.bestPd = new string[nT]; for (int q = 0; q < nT; q++) { s.bestP[q] = -99; s.bestPd[q] = ""; } lock (lk) { all.Add(s); } return s; },
      (g, st, s) => {
        byte[] r = rr[g]; List<int> mem = gmem[g]; int nm = mem.Count;
        for (int ti = 0; ti < nT; ti++) for (int v = 0; v < NV; v++) { int o = v >> 2, e1 = (v & 2) != 0 ? -1 : 1, e2 = (v & 1) != 0 ? -1 : 1; int lane = ti * NV + v;
          for (int j = 0; j < 24; j++) { int u = AL[o].IndexOf(CR[j]); int cidx = CIX[ti][1 - o][r[j]];
            for (int x = 0; x < 26; x++) { s.FT[(lane * 24 + j) * 26 + x] = (byte)M(cidx - e2 * PI[o][M(e1 * u + x)]); s.GT[(lane * 24 + j) * 26 + x] = (byte)M(PII[o][M(e2 * (cidx - x))] - e1 * u); } } }
        for (int p2 = PMIN; p2 <= PMAX; p2++) {
          for (int j = 0; j < 24; j++) s.BJ[j] = r[j] % p2;
          for (int p1 = PMIN; p1 <= PMAX; p1++) {
            Build(s, AJ[p1], s.BJ); s.nsys++; int eff = Eff(s); s.hst[eff]++; s.cov[(p1 * NPR + p2) * 26 + eff]++;
            if (eff < EFFMIN || lanes == 0) { Clear(s); continue; }
            BuildOps(s); s.nstructEval++; bool tbOk = false;
            for (int lane = 0; lane < lanes; lane++) {
              int off = lane * 24 * 26; if (!LaneB(s, off)) continue;
              s.cnt[lane * 26 + eff]++; int ti = lane / NV, v = lane % NV;
              if (!tbOk) { for (int k = 0; k < nm; k++) { byte[] T = fullT[mem[k]]; for (int i = 0; i < N; i++) s.TB[k * N + i] = T[i] % p2; } tbOk = true; }
              Solve(s, off); double bp = -99; int bnq = 0, bnf = 0, bk = 0; string bpl = "", allpl = "";
              for (int k = 0; k < nm; k++) { int nq, nf; double sc; Readout(s, ti, v, p1, p2, k * N, fullT[mem[k]], out nq, out sc, out nf);
                if (TOUT) allpl += descT[mem[k]] + "|" + PlainString(s) + " ; ";
                if (k == 0 || sc > bp || (sc == bp && nf > bnf)) { bp = sc; bnq = nq; bnf = nf; bk = k; bpl = PlainString(s); }
                if (sc > s.bestP[ti]) { s.bestP[ti] = sc; s.bestPd[ti] = VNAME(v) + " p1=" + p1 + " p2=" + p2 + " effB=" + eff + " " + descT[mem[k]]; } }
              if (s.lines.Count >= 200000) s.dropped++; else s.lines.Add(ids[ti] + "\t" + VNAME(v) + "\t" + p1 + "\t" + p2 + "\t" + eff + "\t" + bnq + "\t" + F3(bp) + "\t" + bnf + "\t" + g + "\t" + nm + "\t" + descT[mem[bk]] + "\t" + bpl + (TOUT ? "\t" + allpl : ""));
            }
            Clear(s);
          }
        }
        long dn = Interlocked.Increment(ref dset); if (dn % 2000 == 0) File.WriteAllText("avancement_" + pre + ".txt", dn + " " + G + " W13-K lot B " + pre + "\r\n");
        return s; }, s => { });
    long[] cntAll = new long[Math.Max(1, lanes) * 26]; long[] hs = new long[26]; long[] cov = new long[NPR * NPR * 26]; long nsys = 0, nev = 0, ndrop = 0; double[] bp2 = new double[nT]; string[] bpd = new string[nT]; for (int q = 0; q < nT; q++) { bp2[q] = -99; bpd[q] = ""; }
    foreach (TS s in all) { for (int q = 0; q < cntAll.Length; q++) cntAll[q] += s.cnt[q]; for (int q = 0; q < 26; q++) hs[q] += s.hst[q]; for (int q = 0; q < cov.Length; q++) cov[q] += s.cov[q]; nsys += s.nsys; nev += s.nstructEval; ndrop += s.dropped;
      for (int q = 0; q < nT; q++) if (s.bestP[q] > bp2[q]) { bp2[q] = s.bestP[q]; bpd[q] = s.bestPd[q]; }
      foreach (string l in s.lines) swd.WriteLine(l); }
    for (int lane = 0; lane < lanes; lane++) for (int h = 0; h < 26; h++) { long n = cntAll[lane * 26 + h]; if (n > 0) swc.WriteLine(ids[lane / NV] + "\t" + VNAME(lane % NV) + "\t" + h + "\t" + n); }
    for (int h = 0; h < 26; h++) if (hs[h] > 0) sws.WriteLine(h + "\t" + hs[h]);
    for (int q = 0; q < nT; q++) swb.WriteLine(ids[q] + "\t" + F3(bp2[q]) + "\t" + bpd[q]);
    using (var wc = new StreamWriter(pre + "_couv.tsv")) { wc.WriteLine("p1\tp2\tstructures\teffB>=3\teffB>=6\teffB>=8"); for (int a = PMIN; a <= PMAX; a++) for (int b = PMIN; b <= PMAX; b++) { long t = 0, h3 = 0, h6 = 0, h8 = 0; for (int h = 0; h < 26; h++) { long n = cov[(a * NPR + b) * 26 + h]; t += n; if (h >= 3) h3 += n; if (h >= 6) h6 += n; if (h >= 8) h8 += n; } wc.WriteLine(a + "\t" + b + "\t" + t + "\t" + h3 + "\t" + h6 + "\t" + h8); } }
    swc.Close(); sws.Close(); swd.Close(); swb.Close();
    File.WriteAllText(pre + "_fait.txt", "structures " + nsys + ", evaluees (effB >= " + EFFMIN + ") " + nev + ", lignes non ecrites (plafond) " + ndrop + ", t=" + (sw0.ElapsedMilliseconds / 1000) + " s\r\n");
    File.WriteAllText("avancement_" + pre + ".txt", G + " " + G + " W13-K lot B " + pre + " termine\r\n");
    Console.WriteLine("fini, structures " + nsys + ", evaluees " + nev + ", t=" + (sw0.ElapsedMilliseconds / 1000) + " s");
  }

  static void Main(string[] a) {
    Init(); string mode = a[0]; string pre; string tfile = null; int oi;
    if (mode == "run") { tfile = a[1]; pre = a[2]; oi = 3; } else { pre = a[1]; oi = 2; }
    for (int i = oi; i < a.Length; i++) { string o = a[i]; if (o.StartsWith("eff=")) EFFMIN = int.Parse(o.Substring(4)); else if (o == "tout") TOUT = true; else if (o.StartsWith("nt=")) NT = int.Parse(o.Substring(3)); }
    if (tfile != null) LoadTexts(tfile);
    GenAll(false); Group();
    Console.WriteLine(generated + " transpositions engendrees, " + rr.Count + " groupes, textes " + ids.Length + ", effB min " + EFFMIN);
    Run(pre, mode == "struct");
  }
}
