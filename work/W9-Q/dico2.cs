// W9-Q dico2.cs : copie de dico.cs ; alphabets en octets ; variables d environnement W9Q_ALPH (fichier d alphabets, defaut alph.txt),
//   W9Q_MINCHK (verifications minimales pour decoder, defaut 3), W9Q_QIVMIN (QIV : verifications minimales pour decoder, defaut 6), W9Q_SUF (suffixe des sorties et compteurs). Compiler : bash build.sh dico2.
// --- en-tete d origine :
// W9-Q dico.cs : PARTIE 2, Quagmire à alphabet MOT-CLÉ (work/W9-Q/alph.txt), clé périodique p = 1..52, test exact.
// Flux (10) : 0 QIII-D a(C)-a(P) ; 1 QIII-S a(C)+a(P) ; 2 QI-std-D s(C)-a(P) ; 3 QI-std-S s(C)+a(P) ; 4 QI-KRY-D ;
//   5 QI-KRY-S ; 6 QII-std-D a(C)-s(P) ; 7 QII-std-S a(C)+s(P) ; 8 QII-KRY-D ; 9 QII-KRY-S.
// Système cohérent : toutes les lettres connues d'un même rang (idx mod p) donnent la même valeur de clé.
// Vérifications = lettres du jeu - rangs distincts touchés (ne dépend que du jeu et de p).
// Pour les cohérents à >= 3 vérifications : déchiffrement des positions dont le rang est touché (positions 34-62 omises
// pour les jeux 25 et 26), note = moyenne des quadgrammes entièrement fixés contenant au moins une lettre hors lettres
// connues (-99 si moins de 8).
// Mode qiv : deux alphabets mots-clés, A côté clair, B côté chiffré : b(C)-a(P)=k (D) ou b(C)+a(P)=k (S) ; rencontre au
// milieu sur le vecteur des différences intra-rang ; périodes où le jeu a >= 6 vérifications.
// Compiler : bash build.sh dico
// Lancer   : dico.exe simple <c0> <c1> <nfils>   (chiffres c0..c1-1 de chiffres.txt ; 0 = K4)
//            dico.exe qiv <c0> <c1> <nfils> <jeux: liste ex. 0,25,26 ou all>
//            argument 5 (optionnel, les deux modes ; en mode simple mettre un 5e argument quelconque, ex. all) : fichier de chiffres
//            (lignes de témoins de chiffre.js acceptées, colonne 6) ; suffixe ajouté aux sorties.
// Sorties  : dico_cnt_<c0>_<c1>.tsv (flux p jeu chiffre verifs ncoherents), dico_cand_<c0>_<c1>.tsv (verifs>=3),
//            qiv_cnt_*.tsv, qiv_cand_*.tsv ; compteur : avancement_dico_fait.txt / avancement_qiv_fait.txt (1 ligne/chiffre).
using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Threading.Tasks; using System.Text; using System.Globalization;

class D {
  const string AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  static string Dir; static string ALF = Environment.GetEnvironmentVariable("W9Q_ALPH") ?? "alph.txt"; static int MINCHK = int.Parse(Environment.GetEnvironmentVariable("W9Q_MINCHK") ?? "3"); static int QIVMIN = int.Parse(Environment.GetEnvironmentVariable("W9Q_QIVMIN") ?? "6"); static string OSUF = Environment.GetEnvironmentVariable("W9Q_SUF") ?? ""; static string CTF = "chiffres.txt", SUF = ""; static float[] quad; static string[] cts; static List<int[]>[] sets; // set: list of {idx,p,pos}
  static string[] aw; static byte[][] apos, alet; // apos[a][letter]=rang ; alet[a][rang]=lettre
  static int[] sStd = new int[26], sKry = new int[26];
  static void LoadQuad(string file) {
    quad = new float[26 * 26 * 26 * 26]; double total = 0; var L = new List<KeyValuePair<int, double>>();
    foreach (string line in File.ReadLines(file)) { string[] f = line.Split(' ', '\t'); if (f.Length < 2 || f[0].Length != 4) continue; int id = 0; bool ok = true;
      for (int i = 0; i < 4; i++) { int ch = f[0][i] - 'A'; if (ch < 0 || ch > 25) { ok = false; break; } id = id * 26 + ch; }
      double cnt; if (!ok || !double.TryParse(f[1], NumberStyles.Float, CultureInfo.InvariantCulture, out cnt)) continue; L.Add(new KeyValuePair<int, double>(id, cnt)); total += cnt; }
    float floor = (float)Math.Log10(0.01 / total); for (int i = 0; i < quad.Length; i++) quad[i] = floor; foreach (var kv in L) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
  }
  static void Load() {
    Dir = AppDomain.CurrentDomain.BaseDirectory; string B = Path.GetFullPath(Path.Combine(Dir, "..", ".."));
    LoadQuad(Path.Combine(B, "work", "W2-P4", "quadgrams.txt"));
    cts = File.ReadAllLines(Path.Combine(Dir, CTF)).Where(x => x.Trim() != "").Select(x => x.Contains("	") ? x.Split('	')[5] : x).ToArray();
    var js = File.ReadAllLines(Path.Combine(Dir, "jeux.txt")).Where(x => x.Trim() != "").ToArray(); sets = new List<int[]>[js.Length];
    for (int j = 0; j < js.Length; j++) { sets[j] = new List<int[]>(); foreach (string tok in js[j].Split('\t')[2].Split(' ')) { string[] u = tok.Split(':'); sets[j].Add(new int[] { int.Parse(u[0]), u[1][0] - 'A', int.Parse(u[2]) }); } }
    var al = File.ReadAllLines(Path.Combine(Dir, ALF)).Where(x => x.Trim() != "").ToArray();
    aw = new string[al.Length]; apos = new byte[al.Length][]; alet = new byte[al.Length][];
    for (int a = 0; a < al.Length; a++) { string[] t = al[a].Split('\t'); aw[a] = t[0] + "/" + t[1]; apos[a] = new byte[26]; alet[a] = new byte[26];
      for (int i = 0; i < 26; i++) { apos[a][t[2][i] - 'A'] = (byte)i; alet[a][i] = (byte)(t[2][i] - 'A'); } }
    for (int i = 0; i < 26; i++) { sStd[i] = i; sKry[KRY[i] - 'A'] = i; }
    CK = new int[sets.Length, 53]; for (int j = 0; j < sets.Length; j++) for (int p = 1; p <= 52; p++) CK[j, p] = Checks0(j, p);
  }
  static int M(int x) { x %= 26; return x < 0 ? x + 26 : x; }
  // valeur de cle d'un couple pour le flux f
  static int Val(int f, byte[] ap, int c, int p) {
    int[] s = (f == 2 || f == 3 || f == 6 || f == 7) ? sStd : sKry;
    switch (f) {
      case 0: return M(ap[c] - ap[p]); case 1: return M(ap[c] + ap[p]);
      case 2: case 4: return M(s[c] - ap[p]); case 3: case 5: return M(s[c] + ap[p]);
      default: return (f % 2 == 0) ? M(ap[c] - s[p]) : M(ap[c] + s[p]);
    }
  }
  // dechiffre la position de chiffre c avec cle k (flux f, alphabet a)
  static int Dec(int f, int a, int c, int k) {
    byte[] ap = apos[a], al = alet[a]; int[] s = (f == 2 || f == 3 || f == 6 || f == 7) ? sStd : sKry;
    switch (f) {
      case 0: return al[M(ap[c] - k)]; case 1: return al[M(k - ap[c])];
      case 2: case 4: return al[M(s[c] - k)]; case 3: case 5: return al[M(k - s[c])];
      default: { int sp = (f % 2 == 0) ? M(ap[c] - k) : M(k - ap[c]); return (s == sStd) ? sp : (KRY[sp] - 'A'); }
    }
  }
  static double Score(int[] pt, bool[] crib, out int nq, out int nfix) {
    double s = 0; nq = 0; nfix = 0; for (int i = 0; i < 97; i++) if (pt[i] >= 0 && !crib[i]) nfix++;
    for (int i = 0; i + 3 < 97; i++) { if (pt[i] < 0 || pt[i + 1] < 0 || pt[i + 2] < 0 || pt[i + 3] < 0) continue; if (crib[i] && crib[i + 1] && crib[i + 2] && crib[i + 3]) continue;
      s += quad[((pt[i] * 26 + pt[i + 1]) * 26 + pt[i + 2]) * 26 + pt[i + 3]]; nq++; }
    return nq >= 8 ? s / nq : -99;
  }
  static int KeyIdx(int pos, int delta) { if (delta == 0) return pos; if (pos <= 33) return pos; if (pos >= 63) return pos + delta; return -1; }
  static int Delta(int j) { return j == 25 ? -1 : j == 26 ? 1 : 0; }

  static void Main(string[] args) {
    System.Diagnostics.Process.GetCurrentProcess().PriorityClass = System.Diagnostics.ProcessPriorityClass.BelowNormal;
    if (args.Length > 5) { CTF = args[5]; SUF = "_" + Path.GetFileNameWithoutExtension(CTF); }
    Load(); string mode = args[0]; int c0 = int.Parse(args[1]), c1 = int.Parse(args[2]), nf = int.Parse(args[3]);
    if (mode == "simple") Simple(c0, c1, nf); else Qiv(c0, c1, nf, args[4]);
  }

  static void Simple(int c0, int c1, int nf) {
    string fc = Path.Combine(Dir, "dico_cnt_" + c0 + "_" + c1 + SUF + OSUF + ".tsv"), fd = Path.Combine(Dir, "dico_cand_" + c0 + "_" + c1 + SUF + OSUF + ".tsv"), fa = Path.Combine(Dir, "avancement_dico" + OSUF + "_fait.txt");
    for (int ci = c0; ci < c1; ci++) {
      string ct = cts[ci]; int[] C = ct.Select(ch => ch - 'A').ToArray();
      int nS = sets.Length; long[, ,] cnt = new long[10, 53, nS]; object lk = new object(); var cand = new List<string>();
      // base couples (24) ; positions
      List<int[]> basep = sets[0];
      int n0 = basep.Count;
      ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = nf;
      Parallel.For(0, aw.Length, po, () => new long[10, 53, nS], (a, st, loc) => {
        byte[] ap = apos[a]; int[] v = new int[n0];
        for (int f = 0; f < 10; f++) {
          for (int q = 0; q < n0; q++) v[q] = Val(f, ap, C[basep[q][2]], basep[q][1]);
          for (int p = 1; p <= 52; p++) for (int dset = 0; dset < 3; dset++) {
            int delta = dset == 0 ? 0 : dset == 1 ? -1 : 1; int jset = dset == 0 ? 0 : dset == 1 ? 25 : 26;
            // groupes
            int[] kv = new int[p]; int[] kn = new int[p]; for (int r = 0; r < p; r++) kn[r] = 0;
            int nbad = 0; int badr = -1; bool[] badg = new bool[p];
            for (int q = 0; q < n0; q++) { int r = (basep[q][0] + (basep[q][2] >= 63 ? delta : 0)) % p; if (kn[r] == 0) kv[r] = v[q]; else if (kv[r] != v[q] && !badg[r]) { badg[r] = true; nbad++; badr = r; } kn[r]++; }
            if (nbad == 0) { loc[f, p, jset]++; Emit(f, p, jset, a, C, ci, null, lk, cand); }
            if (dset == 0) {
              if (nbad == 0) { for (int e = 0; e < n0; e++) { loc[f, p, 1 + e]++; Emit(f, p, 1 + e, a, C, ci, null, lk, cand); } }
              else if (nbad == 1) {
                // retrait d'un element du groupe badr qui le rend uniforme
                for (int e = 0; e < n0; e++) { if (basep[e][0] % p != badr) continue; int ref0 = -1; bool ok = true;
                  for (int q = 0; q < n0; q++) { if (q == e || basep[q][0] % p != badr) continue; if (ref0 < 0) ref0 = v[q]; else if (v[q] != ref0) { ok = false; break; } }
                  if (ok) { loc[f, p, 1 + e]++; Emit(f, p, 1 + e, a, C, ci, null, lk, cand); } }
              }
            }
          }
        }
        return loc;
      }, loc => { lock (lk) { for (int f = 0; f < 10; f++) for (int p = 1; p <= 52; p++) for (int j = 0; j < nS; j++) cnt[f, p, j] += loc[f, p, j]; } });
      var sb = new StringBuilder();
      for (int f = 0; f < 10; f++) for (int p = 1; p <= 52; p++) for (int j = 0; j < nS; j++) sb.Append(f + "\t" + p + "\t" + j + "\t" + ci + "\t" + Checks(j, p) + "\t" + cnt[f, p, j] + "\n");
      File.AppendAllText(fc, sb.ToString()); File.AppendAllText(fd, string.Join("", cand)); File.AppendAllText(fa, ci + "\n");
    }
  }
  static int[,] CK; static int Checks(int j, int p) { return CK[j, p]; }
  static int Checks0(int j, int p) { var hs = new HashSet<int>(); foreach (int[] q in sets[j]) hs.Add(q[0] % p); return sets[j].Count - hs.Count; }
  static int[][] chk = null;
  static void Emit(int f, int p, int j, int a, int[] C, int ci, int[] dummy, object lk, List<string> cand) {
    if (Checks(j, p) < MINCHK) return;
    int delta = Delta(j); int[] key = new int[p]; for (int r = 0; r < p; r++) key[r] = -1; bool[] crib = new bool[97];
    foreach (int[] q in sets[j]) { int r = q[0] % p; key[r] = Val(f, apos[a], C[q[2]], q[1]); crib[q[2]] = true; }
    int[] pt = new int[97]; for (int i = 0; i < 97; i++) { int ki = KeyIdx(i, delta); pt[i] = (ki < 0 || key[ki % p] < 0) ? -1 : Dec(f, a, C[i], key[ki % p]); }
    int nq, nfix; double sc = Score(pt, crib, out nq, out nfix);
    string s = new string(pt.Select(x => x < 0 ? '.' : (char)('A' + x)).ToArray());
    string line = f + "\t" + p + "\t" + j + "\t" + ci + "\t" + Checks(j, p) + "\t" + aw[a] + "\t" + sc.ToString("F3", CultureInfo.InvariantCulture) + "\t" + nq + "\t" + nfix + "\t" + s + "\n";
    lock (lk) cand.Add(line);
  }

  // ---------------- QIV
  static void Qiv(int c0, int c1, int nf, string jl) {
    int[] js = jl == "all" ? Enumerable.Range(0, sets.Length).ToArray() : jl.Split(',').Select(int.Parse).ToArray();
    string fc = Path.Combine(Dir, "qiv_cnt_" + c0 + "_" + c1 + SUF + OSUF + ".tsv"), fd = Path.Combine(Dir, "qiv_cand_" + c0 + "_" + c1 + SUF + OSUF + ".tsv"), fa = Path.Combine(Dir, "avancement_qiv" + OSUF + "_fait.txt");
    int NA = aw.Length;
    for (int ci = c0; ci < c1; ci++) {
      int[] C = cts[ci].Select(ch => ch - 'A').ToArray(); var cntL = new List<string>(); var candL = new List<string>(); object lk = new object();
      var jobs = new List<int[]>(); foreach (int j in js) for (int p = 1; p <= 52; p++) if (Checks(j, p) >= 6) jobs.Add(new int[] { j, p });
      ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = nf;
      Parallel.ForEach(jobs, po, jb => {
        int j = jb[0], p = jb[1]; List<int[]> S = sets[j]; int delta = Delta(j);
        // paires (q0, q) : q0 = premier du rang
        var first = new Dictionary<int, int>(); var pr = new List<int[]>();
        for (int q = 0; q < S.Count; q++) { int r = S[q][0] % p; int f0; if (first.TryGetValue(r, out f0)) pr.Add(new int[] { f0, q }); else first[r] = q; }
        int m = pr.Count; int mh = Math.Min(m, 13);
        for (int form = 0; form < 2; form++) {
          // cote A (clair) : d = a(P_q) - a(P_q0) ; D : besoin b(Cq)-b(Cq0) = d ; S : = -d
          var dict = new Dictionary<ulong, List<int>>();
          for (int a = 0; a < NA; a++) { ulong h = 0; for (int t = 0; t < mh; t++) { int d = M(apos[a][S[pr[t][1]][1]] - apos[a][S[pr[t][0]][1]]); if (form == 1) d = M(-d); h = h * 26 + (ulong)d; }
            List<int> l; if (!dict.TryGetValue(h, out l)) { l = new List<int>(); dict[h] = l; } l.Add(a); }
          long nmatch = 0;
          for (int b = 0; b < NA; b++) { ulong h = 0; for (int t = 0; t < mh; t++) { int d = M(apos[b][C[S[pr[t][1]][2]]] - apos[b][C[S[pr[t][0]][2]]]); h = h * 26 + (ulong)d; }
            List<int> l; if (!dict.TryGetValue(h, out l)) continue;
            foreach (int a in l) { bool ok = true; for (int t = mh; t < m && ok; t++) { int da = M(apos[a][S[pr[t][1]][1]] - apos[a][S[pr[t][0]][1]]); if (form == 1) da = M(-da); int db = M(apos[b][C[S[pr[t][1]][2]]] - apos[b][C[S[pr[t][0]][2]]]); if (da != db) ok = false; }
              if (!ok) continue; nmatch++;
              // decodage
              int[] key = new int[p]; for (int r = 0; r < p; r++) key[r] = -1; bool[] crib = new bool[97];
              foreach (int[] q in S) { int bc = apos[b][C[q[2]]], aP = apos[a][q[1]]; key[q[0] % p] = form == 0 ? M(bc - aP) : M(bc + aP); crib[q[2]] = true; }
              int[] pt = new int[97]; for (int i = 0; i < 97; i++) { int ki = KeyIdx(i, delta); if (ki < 0 || key[ki % p] < 0) { pt[i] = -1; continue; } int bc = apos[b][C[i]]; pt[i] = alet[a][form == 0 ? M(bc - key[ki % p]) : M(key[ki % p] - bc)]; }
              int nq, nfix; double sc = Score(pt, crib, out nq, out nfix);
              if (m >= QIVMIN) lock (lk) candL.Add(form + "\t" + p + "\t" + j + "\t" + ci + "\t" + m + "\t" + aw[a] + "\t" + aw[b] + "\t" + sc.ToString("F3", CultureInfo.InvariantCulture) + "\t" + nq + "\t" + nfix + "\t" + new string(pt.Select(x => x < 0 ? '.' : (char)('A' + x)).ToArray()) + "\n");
            }
          }
          lock (lk) cntL.Add(form + "\t" + p + "\t" + j + "\t" + ci + "\t" + m + "\t" + nmatch + "\n");
        }
      });
      File.AppendAllText(fc, string.Join("", cntL)); File.AppendAllText(fd, string.Join("", candL)); File.AppendAllText(fa, ci + "\n");
    }
  }
}
