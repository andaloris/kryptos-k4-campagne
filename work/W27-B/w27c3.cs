// COPIE MODIFIEE par work/W27-B/patch27c.js (19/12) : indices de position lus a l'indice VRAI (argument delta=-1|0|1) ; voir plan.md de W27-B. Original : work/W21-C/w21c3.cs.
// W21-C w21c3.cs : suite de w21c.cs (meme classe partielle W) : modes tab (tableau sans texte), brut (force brute), t3a, t3ac, t3k (une cle libre + deux flux, E58 a tableaux differents).
// Modele T3 : trois etages, une cle libre (periode p, 1 a 20, indexee par la position) a la place 'kp' (0 = etage 1, 1 = etage 2, 2 = etage 3), deux etages a flux A (fenetre ou
//   autocle) et B ; formes des flux 0 = Vigenere (e=+1,s=+1), 1 = Variante (+1,-1), 2 = Beaufort (-1,+1) ; la cle a e = +1 ou -1. Coherent si k_j = rang_sortie - e * rang_entree
//   (de l'etage a cle) est constant sur chaque classe j mod p ; v = equations - classes touchees = 24 - classes touchees (24 lettres connues, moins celles que l'autocle n'atteint pas).
// Usage : voir l'en-tete de w21c.cs.
using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Threading; using System.Threading.Tasks; using System.Text; using System.Globalization; using System.Diagnostics;

static partial class W {
  // ---------------- variantes T3 ----------------
  class V3 { public int[] tab = new int[3], e = new int[3], kind = new int[3], sg = new int[3]; public int kp, t, fA, fB, ek; }
  static V3 MakeV3(int t, int kp, int fA, int fB, int ek) {
    var V = new V3 { kp = kp, t = t, fA = fA, fB = fB, ek = ek }; int[] kinds = kp == 0 ? new int[] { 0, 1, 2 } : kp == 1 ? new int[] { 1, 0, 2 } : new int[] { 1, 2, 0 };
    for (int s = 0; s < 3; s++) { V.tab[s] = (t >> (2 - s)) & 1; V.kind[s] = kinds[s]; int f = kinds[s] == 1 ? fA : fB; if (kinds[s] == 0) { V.e[s] = ek; V.sg[s] = 0; } else { V.e[s] = f == 2 ? -1 : 1; V.sg[s] = f == 1 ? -1 : 1; } }
    return V; }
  static string V3Name(V3 V) { string tt = ""; for (int s = 0; s < 3; s++) tt += V.tab[s] == 0 ? "S" : "K"; string fn = "VWB"; return tt + " cle@" + (V.kp + 1) + " A=" + fn[V.fA] + " B=" + fn[V.fB] + " ek" + (V.ek < 0 ? "-" : "+"); }
  static List<V3> V3List(int[] kps) { var L = new List<V3>(); foreach (int kp in kps) for (int t = 1; t <= 6; t++) for (int fA = 0; fA < 3; fA++) for (int fB = 0; fB < 3; fB++) for (int ek = 1; ek >= -1; ek -= 2) L.Add(MakeV3(t, kp, fA, fB, ek)); return L; }
  // cle k_j pour une lettre connue (P, C) et les lettres de flux la (flux A) et lb (flux B) a cette position ; x lu dans le tableau de l'etage
  static int KeyJ(V3 V, int P, int C, int la, int lb) {
    int L = P, s = 0; for (; V.kind[s] != 0; s++) { int x = RK[V.tab[s]][V.kind[s] == 1 ? la : lb]; L = Stage(V.tab[s], V.e[s], V.sg[s] * x, L); }
    int u = L, kp = s, w = C; for (int q = 2; q > kp; q--) { int x = RK[V.tab[q]][V.kind[q] == 1 ? la : lb]; w = StageB(V.tab[q], V.e[q], V.sg[q] * x, w); }
    return M(RK[V.tab[kp]][w] - V.e[kp] * RK[V.tab[kp]][u]); }
  static int DecKey(V3 V, int C, int la, int lb, int k) {
    int L = C; for (int q = 2; q >= 0; q--) { if (V.kind[q] == 0) L = StageB(V.tab[q], V.e[q], k, L); else { int x = RK[V.tab[q]][V.kind[q] == 1 ? la : lb]; L = StageB(V.tab[q], V.e[q], V.sg[q] * x, L); } } return L; }
  // equations d'une periode p sur un sous-ensemble de lettres connues : paires (j', j) consecutives dans chaque classe
  static List<int[]> Eqs(int[] used, int p) { var last = new Dictionary<int, int>(); var L = new List<int[]>(); foreach (int j in used) { int r = IDX[j] % p; int pj; if (last.TryGetValue(r, out pj)) L.Add(new int[] { pj, j }); last[r] = j; } return L; }

  // ---------------- tableau sans texte ----------------
  static void Tab() {
    string pre = Arg("out", "tableau_sans_texte.txt"); var sw = new StreamWriter(pre); Action<string> P = s => { sw.WriteLine(s); Console.WriteLine(s); };
    var cp = Couples250(); var full = StructList(cp, true, 0, 0, AllUsed()); int nW = 17430;
    P("W21-C TABLEAU SANS TEXTE (jeu de base, 24 lettres connues aux positions 21-33 et 63-73). Aucun texte, K4 ni melange, n'est lu.");
    P("Couples de periodes : 250 (p1<=p2, 2..26, ppcm>24) ; ordonnes : " + full.Count + " (250 x 2 moins les 2 couples p1=p2). effB = somme sur les composantes a cycles de (cycles - 1).");
    using (var st = new StreamWriter(pre + ".structures.tsv")) { st.WriteLine("pa	pb	cycles	effB"); foreach (Struct S in full) st.WriteLine(S.pa + "	" + S.pb + "	" + S.cyc + "	" + S.eff); }
    var h = new long[26]; var hc = new long[26]; foreach (Struct S in full) { h[Math.Min(S.eff, 25)]++; hc[Math.Min(S.cyc, 25)]++; }
    P("T1 : structures ordonnees par effB : " + string.Join(" ", Enumerable.Range(0, 26).Where(i => h[i] > 0).Select(i => i + ":" + h[i]).ToArray())); P("T1 : structures ordonnees par cycles (E53 verifs) : " + string.Join(" ", Enumerable.Range(0, 26).Where(i => hc[i] > 0).Select(i => i + ":" + hc[i]).ToArray()));
    var test = full.Where(s => s.eff >= 6).ToList(); double chS = test.Sum(s => Math.Pow(26, -s.eff));
    P("T1 : structures testables (effB>=6) : " + test.Count + " ; variantes par fenetre : 216 (6 triples de tableaux x 3 places du flux x 3 formes x 4 signes de cles) ; fenetres : " + nW);
    P("T1 : systemes par texte : " + (test.Count * 216L * nW).ToString("N0", CultureInfo.InvariantCulture) + " ; attendu par hasard par texte (somme 26^-effB) : " + F3(chS * 216 * nW));
    P("T1 : attendu par niveau effB (par texte) : " + string.Join(" ", Enumerable.Range(6, 20).Where(i => h[i] > 0).Select(i => i + ":" + (h[i] * 216.0 * nW * Math.Pow(26, -i)).ToString("G3", CultureInfo.InvariantCulture)).ToArray()));
    // T2 prog
    long nProg = 0; double chProg = 0; foreach (Struct S in test) { int nq = S.pa == S.pb ? 1 : 2; nProg += 25L * nq * 144; chProg += 25.0 * nq * 144 * Math.Pow(26, -S.eff); }
    P("T2a progressive (flux = d*floor(i/q), d 1-25, q = pa ou pb ; formes V et B seulement (W redonne les memes systemes avec 26-d) ; 6 triples x 3 places x 2 formes x 4 signes = 144) : systemes par texte " + nProg.ToString("N0", CultureInfo.InvariantCulture) + " ; attendu par hasard " + chProg.ToString("G3", CultureInfo.InvariantCulture));
    // T2 ac
    long nAc = 0; double chAc = 0; int nL = 0; var cpairs = test.Select(s => new int[] { s.pa, s.pb }).ToList(); var sbl = new StringBuilder();
    for (int L = 1; L <= 96; L++) { var used = Enumerable.Range(0, NK).Where(j => POS[j] >= L).ToArray(); if (used.Length < 7) break; int c = 0; foreach (int[] p in cpairs) { var s = BuildStruct(p[0], p[1], used); if (s.eff >= 6) { c++; nAc += 72; chAc += 72 * Math.Pow(26, -s.eff); } } if (c > 0) { nL++; sbl.Append(L + ":" + c + " "); } }
    P("T2b autocle par le chiffre, DERNIER etage, L 1-96 (72 variantes : 6 triples x 3 formes x 4 signes) : systemes par texte " + nAc.ToString("N0", CultureInfo.InvariantCulture) + " ; attendu par hasard " + chAc.ToString("G3", CultureInfo.InvariantCulture) + " ; L avec au moins une structure testable : " + nL + " ; (L:structures) " + sbl);
    long nGr = 221082L * 216 * test.Count; P("T2c Gromark : 221 082 flux x 216 variantes x " + test.Count + " structures = " + nGr.ToString("N0", CultureInfo.InvariantCulture) + " systemes par texte ; attendu par hasard " + (221082.0 * 216 * chS).ToString("G3", CultureInfo.InvariantCulture));
    // T3
    var all = AllUsed(); long n3 = 0; double c3 = 0; var sb3 = new StringBuilder(); for (int p = 1; p <= 20; p++) { int v = Eqs(all, p).Count; sb3.Append("p" + p + ":v" + v + " "); if (v >= 6) { long s = (long)nW * nW * 108; n3 += s; c3 += s * Math.Pow(26, -v); } }
    P("T3a cle au milieu, deux fenetres (108 variantes : 6 triples x 3 x 3 formes x 2 signes de la cle ; fenetres x fenetres = " + ((long)nW * nW).ToString("N0", CultureInfo.InvariantCulture) + ") : v par periode : " + sb3);
    P("T3a : systemes testables (v>=6) par texte " + n3.ToString("N0", CultureInfo.InvariantCulture) + " ; attendu par hasard " + c3.ToString("G3", CultureInfo.InvariantCulture));
    long n3c = 0; double c3c = 0; int ncell = 0; for (int L = 1; L <= 96; L++) { var used = Enumerable.Range(0, NK).Where(j => POS[j] >= L).ToArray(); if (used.Length < 7) break; for (int p = 1; p <= 20; p++) { int v = Eqs(used, p).Count; if (v >= 6) { ncell++; long s = (long)nW * 108; n3c += s; c3c += s * Math.Pow(26, -v); } } }
    P("T3a' fenetre puis autocle par le chiffre en dernier etage (108 variantes) : cellules (L, p) testables " + ncell + ", systemes par texte " + n3c.ToString("N0", CultureInfo.InvariantCulture) + " ; attendu par hasard " + c3c.ToString("G3", CultureInfo.InvariantCulture));
    long n3k = 0; double c3k = 0; for (int p = 1; p <= 20; p++) { int v = Eqs(all, p).Count; if (v >= 6) { long s = 2070L * 2070L * 216; n3k += s; c3k += s * Math.Pow(26, -v); } }
    P("T3b cle en position 1 ou 3, deux fenetres de K1 a K3 (2 070, 216 variantes : 2 places x 6 triples x 9 formes x 2 signes) : systemes testables par texte " + n3k.ToString("N0", CultureInfo.InvariantCulture) + " ; attendu par hasard " + c3k.ToString("G3", CultureInfo.InvariantCulture));
    sw.Close();
  }

  // ---------------- force brute (regression b) ----------------
  static void Brut() {
    string pre = Arg("out", "brut"); LoadTexts(Arg("texts", "../W13-K/textes_nul.txt"), "all"); var wl = ReadWindows("fenetres.txt"); var ss = WindowSet(wl); var rnd = new Random(2112);
    int[][] PP = { new[] { 1, 1 }, new[] { 1, 2 }, new[] { 2, 1 }, new[] { 1, 3 }, new[] { 3, 1 }, new[] { 2, 2 } }; int ninst = ArgI("n", 600); int agree = 0, dis = 0, cohE = 0, cohB = 0, planted = 0; var sw = new StreamWriter(pre + "_instances.tsv");
    sw.WriteLine("inst\ttexte\tfenetre\tvariante\tpa\tpb\tplante\tmoteur\tbrute"); byte[] F = new byte[TS], G = new byte[TS]; byte[] val = new byte[64]; int[] off = new int[NK]; int[] used = AllUsed();
    for (int inst = 0; inst < ninst; inst++) {
      int ti = rnd.Next(ids.Length), w = rnd.Next(ss.n), v = rnd.Next(NV); int[] pp = PP[rnd.Next(PP.Length)]; int pa = pp[0], pb = pp[1]; bool pl = inst % 2 == 0; int[] ck = (int[])CK[ti].Clone();
      byte[] x24 = ss.x24[VST[v]]; if (pl) { planted++; int[] ka = new int[pa], kb = new int[pb]; for (int i = 0; i < pa; i++) ka[i] = rnd.Next(26); for (int i = 0; i < pb; i++) kb[i] = rnd.Next(26);
        for (int j = 0; j < NK; j++) ck[j] = Enc(v, PL[j], ka[POS[j] % pa], kb[POS[j] % pb], x24[w * NK + j]); if (inst % 6 == 0) ck[rnd.Next(NK)] = rnd.Next(26); }
      BuildTables(ck, new int[] { v }, F, G); for (int j = 0; j < NK; j++) off[j] = FI(v, j, x24[w * NK + j]); Struct S = BuildStruct(pa, pb, used); bool eng = Coherent(S, F, G, off, val);
      int tot = 1; for (int i = 0; i < pa + pb; i++) tot *= 26; bool brute = false; int[] kk = new int[pa + pb];
      for (int code = 0; code < tot && !brute; code++) { int c = code; for (int i = 0; i < pa + pb; i++) { kk[i] = c % 26; c /= 26; } bool ok = true;
        for (int j = 0; j < NK; j++) { if (Enc(v, PL[j], kk[POS[j] % pa], kk[pa + POS[j] % pb], x24[w * NK + j]) != ck[j]) { ok = false; break; } } if (ok) brute = true; }
      if (eng == brute) agree++; else dis++; if (eng) cohE++; if (brute) cohB++; sw.WriteLine(inst + "\t" + ids[ti] + "\t" + w + "\t" + VName(v) + "\t" + pa + "\t" + pb + "\t" + (pl ? 1 : 0) + "\t" + (eng ? 1 : 0) + "\t" + (brute ? 1 : 0)); }
    sw.Close(); string res = "instances " + ninst + " (dont plantees " + planted + ") ; accords " + agree + " ; DESACCORDS " + dis + " ; coherentes selon le moteur " + cohE + " ; selon la force brute " + cohB; File.WriteAllText(pre + "_fait.txt", res + "\r\n"); Console.WriteLine(res);
  }

  // ---------------- T3a : cle au milieu, deux fenetres, rencontre au milieu ----------------
  static void T3a() {
    string pre = Arg("out", "t3a"); LoadTexts(Arg("texts", "../W13-K/textes_nul.txt"), Arg("ids", "all")); var wl = ReadWindows("fenetres.txt"); int check = ArgI("check", 0); int vmin = ArgI("vmin", 6); if (check > 0) wl = wl.Take(check).ToList(); int nw = wl.Count;
    int pmax = ArgI("pmax", 20); var allj = AllUsed(); var eqp = new List<int[]>[pmax + 1]; for (int p = 1; p <= pmax; p++) eqp[p] = Eqs(allj, p);
    var vars = V3List(new[] { 1 }); int nV = vars.Count; var wlet = new int[nw][]; for (int w = 0; w < nw; w++) { wlet[w] = new int[NK]; for (int j = 0; j < NK; j++) wlet[w][j] = wl[w][IDX[j]] - 'A'; }
    long[][][] cnt = new long[ids.Length][][]; for (int t = 0; t < ids.Length; t++) { cnt[t] = new long[nV][]; for (int q = 0; q < nV; q++) cnt[t][q] = new long[(pmax + 1) * 26]; } // [texte][variante][p*26+v]
    var hitl = new List<string>(); var sw0 = Stopwatch.StartNew(); long naiveCnt = 0, mitmCnt = 0; object lk = new object();
    for (int ti = 0; ti < ids.Length; ti++) {
      Parallel.For(0, nV, new ParallelOptions { MaxDegreeOfParallelism = NT }, q => {
        V3 V = vars[q]; int a1 = V.tab[0], a2 = V.tab[1], a3 = V.tab[2]; int e1 = V.e[0], s1 = V.sg[0], e3 = V.e[2], s3 = V.sg[2], e2 = V.e[1];
        byte[] U = new byte[nw * NK], Vv = new byte[nw * NK];
        for (int w = 0; w < nw; w++) for (int j = 0; j < NK; j++) { int X = LT[a1][M(e1 * RK[a1][PL[j]] + s1 * RK[a1][wlet[w][j]])]; U[w * NK + j] = (byte)M(e2 * RK[a2][X]);
          int Y = LT[a3][M(e3 * (RK[a3][CK[ti][j]] - s3 * RK[a3][wlet[w][j]]))]; Vv[w * NK + j] = (byte)RK[a2][Y]; }
        long[] keys = new long[nw]; long[] cl = cnt[ti][q]; var lh = new List<string>();
        for (int p = 1; p <= pmax; p++) { var E = eqp[p]; int v = E.Count; if (v < vmin) continue; int ne = Math.Min(6, v);
          for (int w = 0; w < nw; w++) { long key = 0; for (int e = 0; e < ne; e++) key = key * 26 + M(U[w * NK + E[e][1]] - U[w * NK + E[e][0]]); keys[w] = (key << 16) | (long)w; } Array.Sort(keys);
          for (int w2 = 0; w2 < nw; w2++) { long key = 0; for (int e = 0; e < ne; e++) key = key * 26 + M(Vv[w2 * NK + E[e][1]] - Vv[w2 * NK + E[e][0]]);
            int lo = 0, hi = nw; long target = key << 16; while (lo < hi) { int mid = (lo + hi) >> 1; if (keys[mid] < target) lo = mid + 1; else hi = mid; }
            for (int k = lo; k < nw && (keys[k] >> 16) == key; k++) { int w1 = (int)(keys[k] & 0xFFFF); bool ok = true; for (int e = ne; e < v; e++) if (M(U[w1 * NK + E[e][1]] - U[w1 * NK + E[e][0]]) != M(Vv[w2 * NK + E[e][1]] - Vv[w2 * NK + E[e][0]])) { ok = false; break; }
              if (!ok) continue; cl[p * 26 + v]++;
              if (v >= 6 && lh.Count < 3000) lh.Add(T3Read(V, ti, wl, w1, w2, p, v, ids[ti])); } } }
        lock (lk) { hitl.AddRange(lh); } });
      if (check > 0) { // comptage naif independant (generique KeyJ) sur les memes fenetres
        long nv = 0, mm = 0; for (int q = 0; q < nV; q++) { V3 V = vars[q]; for (int p = 1; p <= pmax; p++) { var E = eqp[p]; int v = E.Count; if (v < vmin) continue; mm += cnt[ti][q][p * 26 + v];
            for (int w1 = 0; w1 < nw; w1++) for (int w2 = 0; w2 < nw; w2++) { int[] k = new int[NK]; bool ok = true; foreach (int[] e in E) { int ka = KeyJ(V, PL[e[0]], CK[ti][e[0]], wlet[w1][e[0]], wlet[w2][e[0]]), kb = KeyJ(V, PL[e[1]], CK[ti][e[1]], wlet[w1][e[1]], wlet[w2][e[1]]); if (ka != kb) { ok = false; break; } } if (ok) nv++; } } }
        naiveCnt += nv; mitmCnt += mm; }
      G_El(pre, "texte " + ids[ti] + " fini t=" + (sw0.ElapsedMilliseconds / 1000) + " s"); }
    var sc = new StreamWriter(pre + "_cnt.tsv"); sc.WriteLine("texte\tvariante\teffB\tnb_coherents"); var sp = new StreamWriter(pre + "_pairs.tsv"); sp.WriteLine("texte\tp\tv\tnb_coherents"); var tp = new long[ids.Length][];
    for (int t = 0; t < ids.Length; t++) { tp[t] = new long[(pmax + 1) * 26]; for (int q = 0; q < nV; q++) for (int p = 1; p <= pmax; p++) for (int v = 0; v < 26; v++) { long n = cnt[t][q][p * 26 + v]; if (n > 0) { tp[t][p * 26 + v] += n; } }
      for (int q = 0; q < nV; q++) { long[] byv = new long[26]; for (int p = 1; p <= pmax; p++) for (int v = 0; v < 26; v++) byv[v] += cnt[t][q][p * 26 + v]; for (int v = 0; v < 26; v++) if (byv[v] > 0) sc.WriteLine(ids[t] + "\t" + V3Name(vars[q]) + "\t" + v + "\t" + byv[v]); }
      for (int p = 1; p <= pmax; p++) for (int v = 0; v < 26; v++) if (tp[t][p * 26 + v] > 0) sp.WriteLine(ids[t] + "\t" + p + "\t" + v + "\t" + tp[t][p * 26 + v]); }
    sc.Close(); sp.Close(); WriteHits(pre, hitl); string msg = "t3a textes " + ids.Length + " variantes " + nV + " fenetres " + nw + " vmin " + vmin + " t=" + (sw0.ElapsedMilliseconds / 1000) + " s" + (check > 0 ? " ; CONTROLE naif " + naiveCnt + " contre rencontre au milieu " + mitmCnt : ""); File.WriteAllText(pre + "_fait.txt", msg + "\r\n"); Console.WriteLine(msg);
  }
  static void G_El(string pre, string m) { Elapsed(pre, m); }
  static void WriteHits(string pre, List<string> hl) { var sh = new StreamWriter(pre + "_hits.tsv"); sh.WriteLine("texte\tvariante\tp\tv\tflux\tfixees\tnq\tnote_hors_connus\tclair"); foreach (string l in hl) sh.WriteLine(l); sh.Close(); }
  // lecture directe d'un systeme T3a (cle au milieu) ; fenetres wl, indices w1 (flux A), w2 (flux B)
  static string T3Read(V3 V, int ti, List<string> wl, int w1, int w2, int p, int v, string tid) {
    int[] kc = new int[p]; bool[] kn = new bool[p]; for (int j = 0; j < NK; j++) { int r = IDX[j] % p; if (!kn[r]) { kn[r] = true; kc[r] = KeyJ(V, PL[j], CK[ti][j], wl[w1][IDX[j]] - 'A', wl[w2][IDX[j]] - 'A'); } }
    int[] pl = new int[N]; int nf = 0; for (int i = 0; i < N; i++) { pl[i] = -1; int r = i % p; int ep = EP(i); if (!kn[r] || ep < 0) continue; pl[i] = DecKey(V, CT[ti][ep], wl[w1][i] - 'A', wl[w2][i] - 'A', kc[r]); nf++; }
    double sc; int nq = G_Score(pl, out sc); var sb = new StringBuilder(); for (int i = 0; i < N; i++) sb.Append(pl[i] < 0 ? '.' : (char)('A' + pl[i]));
    return tid + "\t" + V3Name(V) + "\t" + p + "\t" + v + "\t" + w1 + "/" + w2 + "\t" + nf + "\t" + nq + "\t" + F3(sc) + "\t" + sb; }
  static int G_Score(int[] pl, out double sc) { int nq; sc = Score(pl, out nq); return nq; }

  // ---------------- T3a' : fenetre (etage 1), cle (etage 2), autocle par le chiffre (etage 3) ----------------
  static void T3ac() { if (DELTA != 0) throw new Exception("t3ac : delta != 0 hors portee");
    string pre = Arg("out", "t3ac"); LoadTexts(Arg("texts", "../W13-K/textes_nul.txt"), Arg("ids", "all")); var wl = ReadWindows("fenetres.txt"); int nw = wl.Count; int pmax = ArgI("pmax", 20);
    var vars = V3List(new[] { 1 }); int nV = vars.Count; var wlet = new int[nw][]; for (int w = 0; w < nw; w++) { wlet[w] = new int[NK]; for (int j = 0; j < NK; j++) wlet[w][j] = wl[w][IDX[j]] - 'A'; }
    // cellules (L, p) testables et leurs equations
    var cells = new List<object[]>(); for (int L = 1; L <= 96; L++) { var used = Enumerable.Range(0, NK).Where(j => POS[j] >= L).ToArray(); if (used.Length < 7) break; for (int p = 1; p <= pmax; p++) { var E = Eqs(used, p); if (E.Count >= 6) cells.Add(new object[] { L, p, E }); } }
    long[][][] cnt = new long[ids.Length][][]; for (int t = 0; t < ids.Length; t++) { cnt[t] = new long[nV][]; for (int q = 0; q < nV; q++) cnt[t][q] = new long[26]; } var hitl = new List<string>(); object lk = new object(); var sw0 = Stopwatch.StartNew();
    for (int ti = 0; ti < ids.Length; ti++) {
      Parallel.For(0, nV, new ParallelOptions { MaxDegreeOfParallelism = NT }, q => {
        V3 V = vars[q]; int a1 = V.tab[0], a2 = V.tab[1], a3 = V.tab[2]; int e1 = V.e[0], s1 = V.sg[0], e3 = V.e[2], s3 = V.sg[2], e2 = V.e[1]; byte[] U = new byte[nw * NK]; var lh = new List<string>();
        for (int w = 0; w < nw; w++) for (int j = 0; j < NK; j++) { int X = LT[a1][M(e1 * RK[a1][PL[j]] + s1 * RK[a1][wlet[w][j]])]; U[w * NK + j] = (byte)M(e2 * RK[a2][X]); }
        foreach (object[] cell in cells) { int L = (int)cell[0], p = (int)cell[1]; var E = (List<int[]>)cell[2]; int v = E.Count; int[] Vv = new int[NK]; bool[] need = new bool[NK]; foreach (int[] e in E) { need[e[0]] = true; need[e[1]] = true; }
          for (int j = 0; j < NK; j++) if (need[j]) { int Y = LT[a3][M(e3 * (RK[a3][CK[ti][j]] - s3 * RK[a3][CT[ti][POS[j] - L]]))]; Vv[j] = RK[a2][Y]; }
          int[] dv = new int[E.Count]; for (int e = 0; e < E.Count; e++) dv[e] = M(Vv[E[e][1]] - Vv[E[e][0]]);
          for (int w = 0; w < nw; w++) { bool ok = true; int bw = w * NK; for (int e = 0; e < dv.Length; e++) if (M(U[bw + E[e][1]] - U[bw + E[e][0]]) != dv[e]) { ok = false; break; }
            if (!ok) continue; cnt[ti][q][v]++; if (lh.Count < 3000) lh.Add(T3acRead(V, ti, wl, w, L, p)); } }
        lock (lk) { hitl.AddRange(lh); } });
      G_El(pre, "texte " + ids[ti] + " fini t=" + (sw0.ElapsedMilliseconds / 1000) + " s"); }
    var sc = new StreamWriter(pre + "_cnt.tsv"); sc.WriteLine("texte\tvariante\teffB\tnb_coherents"); for (int t = 0; t < ids.Length; t++) for (int q = 0; q < nV; q++) for (int v = 0; v < 26; v++) if (cnt[t][q][v] > 0) sc.WriteLine(ids[t] + "\t" + V3Name(vars[q]) + "\t" + v + "\t" + cnt[t][q][v]); sc.Close();
    WriteHits(pre, hitl); string msg = "t3ac textes " + ids.Length + " variantes " + nV + " cellules(L,p) " + cells.Count + " t=" + (sw0.ElapsedMilliseconds / 1000) + " s"; File.WriteAllText(pre + "_fait.txt", msg + "\r\n"); Console.WriteLine(msg);
  }
  static string T3acRead(V3 V, int ti, List<string> wl, int w, int L, int p) {
    int a2 = V.tab[1], a3 = V.tab[2], a1 = V.tab[0]; int[] kc = new int[p]; bool[] kn = new bool[p]; int v = 0;
    for (int j = 0; j < NK; j++) { if (POS[j] < L) continue; int r = POS[j] % p; if (kn[r]) { v++; continue; } kn[r] = true;
      int X = LT[a1][M(V.e[0] * RK[a1][PL[j]] + V.sg[0] * RK[a1][wl[w][POS[j]] - 'A'])]; int Y = LT[a3][M(V.e[2] * (RK[a3][CK[ti][j]] - V.sg[2] * RK[a3][CT[ti][POS[j] - L]]))]; kc[r] = M(RK[a2][Y] - V.e[1] * RK[a2][X]); }
    int[] pl = new int[N]; int nf = 0; for (int i = 0; i < N; i++) { pl[i] = -1; int r = i % p; if (!kn[r] || i < L) continue; int Y = LT[a3][M(V.e[2] * (RK[a3][CT[ti][i]] - V.sg[2] * RK[a3][CT[ti][i - L]]))];
      int X = LT[a2][M(V.e[1] * (RK[a2][Y] - kc[r]))]; pl[i] = LT[a1][M(V.e[0] * (RK[a1][X] - V.sg[0] * RK[a1][wl[w][i] - 'A']))]; nf++; }
    double sc; int nq = G_Score(pl, out sc); var sb = new StringBuilder(); for (int i = 0; i < N; i++) sb.Append(pl[i] < 0 ? '.' : (char)('A' + pl[i]));
    return ids[ti] + "\t" + V3Name(V) + "\t" + p + "\t" + v + "\tfen" + w + "+AC" + L + "\t" + nf + "\t" + nq + "\t" + F3(sc) + "\t" + sb; }

  // ---------------- T3b : cle en position 1 ou 3, deux fenetres de K1 a K3 ----------------
  static void T3k() { if (DELTA != 0) throw new Exception("t3k : delta != 0 hors portee");
    string pre = Arg("out", "t3k"); LoadTexts(Arg("texts", "../W13-K/textes_nul.txt"), Arg("ids", "all")); var wl = ReadWindows("fenetres_k123.txt"); int nw = wl.Count; int pmax = ArgI("pmax", 20);
    var vars = V3List(new[] { 0, 2 }); int nV = vars.Count; var wlet = new int[nw][]; for (int w = 0; w < nw; w++) { wlet[w] = new int[NK]; for (int j = 0; j < NK; j++) wlet[w][j] = wl[w][IDX[j]] - 'A'; }
    var allj = AllUsed(); var plist = new List<int>(); var eqp = new List<int[]>[pmax + 1]; for (int p = 1; p <= pmax; p++) { eqp[p] = Eqs(allj, p); if (eqp[p].Count >= 6) plist.Add(p); } int[] ps = plist.ToArray();
    int wlo = ArgI("wlo", 0), whi = Math.Min(nw, ArgI("whi", nw));
    long[][][] cnt = new long[ids.Length][][]; for (int t = 0; t < ids.Length; t++) { cnt[t] = new long[nV][]; for (int q = 0; q < nV; q++) cnt[t][q] = new long[(pmax + 1) * 26]; } var hitl = new List<string>(); object lk = new object(); var sw0 = Stopwatch.StartNew();
    for (int ti = 0; ti < ids.Length; ti++) {
      Parallel.For(0, nV, new ParallelOptions { MaxDegreeOfParallelism = NT }, q => {
        V3 V = vars[q]; long[] cl = cnt[ti][q]; var lh = new List<string>(); int[] kv = new int[NK]; bool[] have = new bool[NK];
        for (int wa = wlo; wa < whi; wa++) for (int wb = 0; wb < nw; wb++) {
          Array.Clear(have, 0, NK); int[] la = wlet[wa], lb = wlet[wb];
          foreach (int p in ps) { var E = eqp[p]; bool ok = true;
            for (int e = 0; e < E.Count && ok; e++) { int j0 = E[e][0], j1 = E[e][1]; if (!have[j0]) { kv[j0] = KeyJ(V, PL[j0], CK[ti][j0], la[j0], lb[j0]); have[j0] = true; } if (!have[j1]) { kv[j1] = KeyJ(V, PL[j1], CK[ti][j1], la[j1], lb[j1]); have[j1] = true; } if (kv[j0] != kv[j1]) ok = false; }
            if (!ok) continue; cl[p * 26 + E.Count]++; if (lh.Count < 3000) lh.Add(T3Read(V, ti, wl, wa, wb, p, E.Count, ids[ti])); } }
        lock (lk) { hitl.AddRange(lh); } });
      G_El(pre, "texte " + ids[ti] + " fini t=" + (sw0.ElapsedMilliseconds / 1000) + " s fenetres " + wlo + "-" + whi); }
    var sc = new StreamWriter(pre + "_cnt.tsv"); sc.WriteLine("texte\tvariante\teffB\tnb_coherents"); for (int t = 0; t < ids.Length; t++) for (int q = 0; q < nV; q++) { long[] byv = new long[26]; for (int p = 1; p <= pmax; p++) for (int v = 0; v < 26; v++) byv[v] += cnt[t][q][p * 26 + v]; for (int v = 0; v < 26; v++) if (byv[v] > 0) sc.WriteLine(ids[t] + "\t" + V3Name(vars[q]) + "\t" + v + "\t" + byv[v]); } sc.Close();
    WriteHits(pre, hitl); string msg = "t3k textes " + ids.Length + " variantes " + nV + " fenetres " + wlo + "-" + whi + " sur " + nw + " t=" + (sw0.ElapsedMilliseconds / 1000) + " s"; File.WriteAllText(pre + "_fait.txt", msg + "\r\n"); Console.WriteLine(msg);
  }
}
