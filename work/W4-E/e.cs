// W4-E : empilement raisonne a partir des procedes de K1-K3 (voir plan.md).
// Transpositions : H1 decimation mod N+1 (procede exact de K3 remis a l'echelle), avec ou sans la case "?" ;
// H2 lecture par colonnes de la grille 14x31 du panneau. Couches : cle periodique inconnue, cle qui repart a chaque
// ligne (inconnue ou connue), cles K1-K3 empilees (1-3 couches), mots-cles cycliques par ligne, cle courante K1-K3.
using System; using System.Collections.Generic; using System.Diagnostics; using System.IO; using System.Text; using System.Threading; using System.Threading.Tasks;
class E {
  const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
  const string CTRL = "INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE";
  const int N = 97;
  static int[] cribPos = new int[24]; static int[] cribLet = new int[24];
  static int[][] A2I = new int[2][]; // lettre -> indice dans l'alphabet
  static string[] ALPH = { STD, KA };
  // entree
  class En { public int[] T, ip, jc; public string lab; public bool ident; }
  static List<En> ENS = new List<En>();
  static HashSet<string> seen = new HashSet<string>();
  static HashSet<string> E6 = new HashSet<string>();
  static Dictionary<string, double> Q = new Dictionary<string, double>(); static double QF;
  static object LK = new object();

  static int Enc(int f, int a, int k, int p) { // f 0 Vig 1 Beau 2 Var ; k,p lettres 0..25 ; renvoie lettre
    int[] I = A2I[a]; string S = ALPH[a]; int x = I[p], kv = I[k];
    int y = f == 0 ? (x + kv) % 26 : f == 1 ? (kv - x + 26) % 26 : (x - kv + 26) % 26; return S[y] - 'A'; }
  static int Dec(int f, int a, int k, int c) {
    int[] I = A2I[a]; string S = ALPH[a]; int y = I[c], kv = I[k];
    int x = f == 0 ? (y - kv + 26) % 26 : f == 1 ? (kv - y + 26) % 26 : (y + kv) % 26; return S[x] - 'A'; }

  static string Key(int[] T) { char[] ch = new char[T.Length]; for (int i = 0; i < T.Length; i++) ch[i] = (char)(T[i] + 1); return new string(ch); }
  static int[] Inv(int[] P) { int[] U = new int[P.Length]; for (int i = 0; i < P.Length; i++) U[P[i]] = i; return U; }
  // Ps : permutation de n cases (case claire s -> case chiffree Ps[s]) ; q = case chiffree du "?" (-1 si aucune)
  static void AddSlots(int[] Ps, int q, string lab) {
    int n = Ps.Length;
    for (int conv = 0; conv < (q < 0 ? 1 : 2); conv++) {
      int qp = q < 0 ? -1 : Inv(Ps)[q];
      int[] ctIdx = new int[n]; int t = 0; for (int s = 0; s < n; s++) ctIdx[s] = (s == q) ? -1 : t++;
      int[] T = new int[N], ip = new int[N], jc = new int[N]; int i = 0;
      for (int s = 0; s < n; s++) { if (s == qp) continue; T[i] = ctIdx[Ps[s]]; ip[i] = conv == 0 ? i : s; jc[i] = conv == 0 ? T[i] : Ps[s]; i++; }
      string k = Key(T) + "|" + Key(ip) + "|" + Key(jc);
      if (!seen.Add(k)) continue;
      bool id = true; for (int z = 0; z < N; z++) if (T[z] != z) id = false;
      En e = new En(); e.T = T; e.ip = ip; e.jc = jc; e.ident = id;
      e.lab = lab + (q < 0 ? "" : (" ?@" + q + (conv == 0 ? " cle/lettres" : " cle/cases")));
      ENS.Add(e);
    }
  }
  static int Gcd(int a, int b) { while (b != 0) { int t = a % b; a = b; b = t; } return a; }
  static int[] Decim(int n, int m) { // clair[i] = chiffre[(m*i) mod (n+1)], 1-indexe  => Ps[i-1] = (m*i mod (n+1)) - 1
    int[] P = new int[n]; for (int i = 1; i <= n; i++) P[i - 1] = (m * i) % (n + 1) - 1; return P; }
  static int[] RotFull(int n, int w, int cw) { // chiffrement facon K3 : clair en lignes de w, lecture en colonnes
    int h = n / w; int[] P = new int[n]; int k = 0;
    if (cw == 1) { for (int c = 0; c < w; c++) for (int r = h - 1; r >= 0; r--) P[r * w + c] = k++; }
    else { for (int c = w - 1; c >= 0; c--) for (int r = 0; r < h; r++) P[r * w + c] = k++; }
    return P; }
  // H2 avec "?": la case "?" (case claire 0 = cellule 336) : on prend la case chiffree de la cellule 336 comme q
  static void BuildH2Q() {
    int first = 336, n = 98;
    for (int route = 0; route < 8; route++) {
      List<int> order = new List<int>();
      for (int cc = 0; cc < 31; cc++) {
        int c = (route & 1) == 0 ? cc : 30 - cc;
        bool up = (route & 2) != 0; if ((route & 4) != 0 && (cc % 2 == 1)) up = !up;
        for (int rr = 0; rr < 14; rr++) { int r = up ? 13 - rr : rr; int cell = r * 31 + c; if (cell >= first) order.Add(cell - first); }
      }
      int[] P = new int[n]; for (int k = 0; k < n; k++) P[order[k]] = k;
      // modele 1 : le chiffre est lu sur la sculpture (le "?" en case chiffree 0) et le clair suit la route
      AddSlots(Inv(P), 0, "H2 panneau+? route=" + route + " A");
      AddSlots(P, 0, "H2 panneau+? route=" + route + " B");
    }
  }
  static void BuildH2NoQ() {
    int first = 337, n = 97;
    for (int route = 0; route < 8; route++) {
      List<int> order = new List<int>();
      for (int cc = 0; cc < 31; cc++) {
        int c = (route & 1) == 0 ? cc : 30 - cc;
        bool up = (route & 2) != 0; if ((route & 4) != 0 && (cc % 2 == 1)) up = !up;
        for (int rr = 0; rr < 14; rr++) { int r = up ? 13 - rr : rr; int cell = r * 31 + c; if (cell >= first) order.Add(cell - first); }
      }
      int[] P = new int[n]; for (int k = 0; k < n; k++) P[order[k]] = k;
      AddSlots(P, -1, "H2 panneau route=" + route + " T"); AddSlots(Inv(P), -1, "H2 panneau route=" + route + " inv");
    }
  }
  static void BuildAll() {
    int[] id = new int[N]; for (int i = 0; i < N; i++) id[i] = i; AddSlots(id, -1, "identite");
    for (int m = 2; m < 98; m++) if (Gcd(m, 98) == 1) AddSlots(Decim(97, m), -1, "H1a decim mod98 m=" + m);
    foreach (int q in new int[] { 0, 97 }) {
      for (int m = 2; m < 99; m++) if (Gcd(m, 99) == 1) AddSlots(Decim(98, m), q, "H1b decim mod99 m=" + m);
      foreach (int w in new int[] { 2, 7, 14, 49 }) for (int cw = 0; cw < 2; cw++) { int[] P = RotFull(98, w, cw); AddSlots(P, q, "H1b rot98 w=" + w + " cw=" + cw); AddSlots(Inv(P), q, "H1b rot98 w=" + w + " cw=" + cw + " inv"); }
    }
    BuildH2NoQ(); BuildH2Q();
  }
  // ---- ensemble E6/E23 pour mesurer le recouvrement
  static int[] Col(int w, int[] ord, int dir) { int R = (N + w - 1) / w; int[] T = new int[N]; int k = 0;
    for (int q = 0; q < w; q++) { int c = ord[q]; if (dir == 0) { for (int r = 0; r < R; r++) { int i = r * w + c; if (i < N) T[i] = k++; } } else { for (int r = R - 1; r >= 0; r--) { int i = r * w + c; if (i < N) T[i] = k++; } } }
    return T; }
  static void BuildE6() {
    int[] T = new int[N];
    for (int a = 1; a < N; a++) for (int b = 0; b < N; b++) { int[] U = new int[N]; for (int i = 0; i < N; i++) U[i] = (a * i + b) % N; E6.Add(Key(U)); E6.Add(Key(Inv(U))); }
    List<int[]> R = new List<int[]>();
    for (int w = 2; w <= 96; w++) { int[] lr = new int[w], rl = new int[w]; for (int i = 0; i < w; i++) { lr[i] = i; rl[i] = w - 1 - i; }
      for (int m = 0; m < 4; m++) { int[] U = Col(w, (m & 1) == 1 ? rl : lr, m >> 1); E6.Add(Key(U)); E6.Add(Key(Inv(U))); if (w <= 48) R.Add(U); } }
    foreach (int[] a in R) foreach (int[] b in R) { int[] U = new int[N]; for (int i = 0; i < N; i++) U[i] = b[a[i]]; E6.Add(Key(U)); E6.Add(Key(Inv(U))); }
  }

  // ---- quadgrammes
  static void LoadQ(string path) { double tot = 0; Dictionary<string, double> c = new Dictionary<string, double>();
    foreach (string l in File.ReadAllLines(path)) { string[] f = l.Split(' '); if (f.Length < 2) continue; double v = double.Parse(f[1]); c[f[0]] = v; tot += v; }
    foreach (KeyValuePair<string, double> kv in c) Q[kv.Key] = Math.Log10(kv.Value / tot); QF = Math.Log10(0.01 / tot); }
  static double Score(char[] s) { double t = 0; int n = 0; for (int i = 0; i + 4 <= s.Length; i++) { bool ok = true; for (int k = 0; k < 4; k++) if (s[i + k] == '.') ok = false; if (!ok) continue; string g = new string(s, i, 4); double v; t += Q.TryGetValue(g, out v) ? v : QF; n++; } return n == 0 ? -99 : t / n; }

  // ---- test A : cle inconnue, classes idx -> classe
  // classe(idx) = ((idx + off) mod w) mod p si w>0, sinon idx mod p
  class Res { public long compat; public List<string> lines = new List<string>(); public double best = -99; }
  static int Val(int t, int c, int p) { // t : 0 std C-P,1 std C+P,2 KA C-P,3 KA C+P
    int[] I = A2I[t >> 1]; return (t & 1) == 0 ? (I[c] - I[p] + 26) % 26 : (I[c] + I[p]) % 26; }
  static void TestA(int[] ct, En e, Res res, bool keep) {
    int[] kv = new int[49]; int[] idxs = new int[24];
    for (int side = 0; side < 2; side++) {
      int[] IX = side == 0 ? e.ip : e.jc;
      for (int t = 0; t < 4; t++) {
        int[] v = new int[24]; for (int q = 0; q < 24; q++) v[q] = Val(t, ct[e.T[cribPos[q]]], cribLet[q]);
        // specs : (w, off, p)
        for (int spec = 0; spec < 2; spec++) {
          List<int[]> specs = new List<int[]>();
          if (spec == 0) { if (e.ident) continue; for (int p = 1; p <= 16; p++) specs.Add(new int[] { 0, 0, p }); }
          else { for (int w = 2; w <= 49; w++) for (int p = 2; p <= 16; p++) if (p < w && w % p != 0) specs.Add(new int[] { w, 0, p });
                 foreach (int off in new int[] { 26, 27 }) for (int p = 2; p <= 16; p++) if (31 % p != 0) specs.Add(new int[] { 31, off, p }); }
          foreach (int[] sp in specs) {
            int w = sp[0], off = sp[1], p = sp[2];
            for (int z = 0; z < p; z++) kv[z] = -1; bool ok = true;
            for (int q = 0; q < 24 && ok; q++) { int idx = IX[cribPos[q]]; int cl = w > 0 ? ((idx + off) % w) % p : idx % p; if (kv[cl] < 0) kv[cl] = v[q]; else if (kv[cl] != v[q]) ok = false; }
            if (!ok) continue;
            Interlocked.Increment(ref res.compat);
            if (!keep) continue;
            char[] s = new char[N]; int[] I = A2I[t >> 1]; string S = ALPH[t >> 1];
            for (int i = 0; i < N; i++) { int idx = IX[i]; int cl = w > 0 ? ((idx + off) % w) % p : idx % p; if (kv[cl] < 0) { s[i] = '.'; continue; }
              int c = I[ct[e.T[i]]]; int x = (t & 1) == 0 ? (c - kv[cl] + 26) % 26 : (kv[cl] - c + 26) % 26; s[i] = S[x]; }
            double sc = Score(s);
            lock (LK) { res.lines.Add(sc.ToString("F3") + " " + new string(s) + " | " + e.lab + " | " + (side == 0 ? "avant" : "apres") + " t=" + t + " w=" + w + " off=" + off + " p=" + p); if (sc > res.best) res.best = sc; }
          }
        }
      }
    }
  }

  // ---- couches a cle connue
  static string[] KW = { "PALIMPSEST", "PALIMPCEST", "ABSCISSA", "KRYPTOS" };
  class Lay { public int f, a, kw, ph; }
  static List<Lay> LAYS = new List<Lay>();
  static void BuildLays() { for (int f = 0; f < 3; f++) for (int a = 0; a < 2; a++) for (int k = 0; k < KW.Length; k++) for (int ph = 0; ph < KW[k].Length; ph++) { Lay l = new Lay(); l.f = f; l.a = a; l.kw = k; l.ph = ph; LAYS.Add(l); } }
  // lettre de cle de la couche l a l'indice idx, avec reprise par ligne (w>0) et decalage off
  static int KL(Lay l, int idx, int w, int off) { string k = KW[l.kw]; int j = w > 0 ? (idx + off) % w : idx; return k[(j + l.ph) % k.Length] - 'A'; }
  static long passB = 0; static List<string> hitsB = new List<string>();
  // B1 : 1-3 couches continues, transposition au rang m (couches t<m avant, indexees ip ; t>=m apres, jc)
  // B2 : 1-2 couches qui repartent a chaque ligne (meme w), rang m
  static void TestB(int[] ct, En e, int[] ws, int[] offs, int maxLay, ref long cnt) {
    int nl = LAYS.Count; long c = 0;
    int[] cc = new int[24]; for (int q = 0; q < 24; q++) cc[q] = ct[e.T[cribPos[q]]];
    for (int wi = 0; wi < ws.Length; wi++) {
      int w = ws[wi], off = offs[wi];
      int kmax = w == 0 ? maxLay : Math.Min(maxLay, 2);
      if (w == 0 && e.ident) continue; // deja E23
      for (int k = 1; k <= kmax; k++) for (int m = 0; m <= k; m++) {
        // couches l[0..k-1] appliquees au chiffrement dans l'ordre ; dechiffrement : l[k-1] d'abord
        int tot = 1; for (int z = 0; z < k; z++) tot *= nl;
        for (int code = 0; code < tot; code++) {
          int r = code; Lay L0 = LAYS[r % nl]; r /= nl; Lay L1 = k > 1 ? LAYS[r % nl] : null; r /= nl; Lay L2 = k > 2 ? LAYS[r % nl] : null;
          c++;
          int q = 0;
          for (; q < 24; q++) {
            int i = cribPos[q]; int x = cc[q];
            for (int t = k - 1; t >= 0; t--) { Lay L = t == 0 ? L0 : t == 1 ? L1 : L2; int idx = t < m ? e.ip[i] : e.jc[i]; x = Dec(L.f, L.a, KL(L, idx, w, off), x); }
            if (x != cribLet[q]) break;
          }
          if (q == 24) lock (LK) { hitsB.Add(e.lab + " w=" + w + " k=" + k + " m=" + m + " code=" + code); }
        }
      }
    }
    cnt += c;
  }
  // B3 : mots-cles differents par ligne (cycle des 3 cles de K1-K3), reprise a chaque ligne, 1 couche
  static int[][] ORD3 = { new int[]{0,2,3}, new int[]{0,3,2}, new int[]{2,0,3}, new int[]{2,3,0}, new int[]{3,0,2}, new int[]{3,2,0} };
  static void TestB3(int[] ct, En e, ref long cnt) {
    for (int w = 2; w <= 49; w++) for (int oi = 0; oi < 6; oi++) for (int f = 0; f < 3; f++) for (int a = 0; a < 2; a++) for (int side = 0; side < 2; side++) {
      cnt++; int q = 0; int[] IX = side == 0 ? e.ip : e.jc;
      for (; q < 24; q++) { int i = cribPos[q]; int idx = IX[i]; int row = idx / w, col = idx % w; string kw = KW[ORD3[oi][row % 3]]; int kl = kw[col % kw.Length] - 'A';
        if (Dec(f, a, kl, ct[e.T[i]]) != cribLet[q]) break; }
      if (q == 24) lock (LK) { hitsB.Add("B3 " + e.lab + " w=" + w + " ordre=" + oi + " f=" + f + " a=" + a + " side=" + side); }
    }
  }
  // C : cle courante (textes K1-K3)
  static List<string> TXN = new List<string>(); static List<int[]> TXT = new List<int[]>();
  static void TestC(int[] ct, En e, ref long cnt) {
    if (e.ident) return;
    for (int ti = 0; ti < TXT.Count; ti++) { int[] X = TXT[ti];
      for (int side = 0; side < 2; side++) { int[] IX = side == 0 ? e.ip : e.jc; int mx = 0; for (int i = 0; i < N; i++) if (IX[i] > mx) mx = IX[i];
        for (int st = 0; st + mx < X.Length; st++) for (int f = 0; f < 3; f++) for (int a = 0; a < 2; a++) {
          cnt++; int q = 0;
          for (; q < 24; q++) { int i = cribPos[q]; if (Dec(f, a, X[st + IX[i]], ct[e.T[i]]) != cribLet[q]) break; }
          if (q == 24) lock (LK) { hitsB.Add("C " + e.lab + " texte=" + TXN[ti] + " st=" + st + " f=" + f + " a=" + a + " side=" + side); }
        } } }
  }

  // ---- temoins
  static int[] Plant(En e, Func<int, int, int> before, Func<int, int, int> after) { // before(i, x) -> x' ; after(j,y)
    int[] C = new int[N];
    for (int i = 0; i < N; i++) { int x = CTRL[i] - 'A'; x = before(i, x); C[e.T[i]] = after(i, x); }
    return C; }
  static En Find(string lab) { foreach (En e in ENS) if (e.lab == lab) return e; throw new Exception("absent " + lab); }

  static void Main(string[] args) {
    Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
    for (int a = 0; a < 2; a++) { A2I[a] = new int[26]; for (int i = 0; i < 26; i++) A2I[a][ALPH[a][i] - 'A'] = i; }
    string w1 = "EASTNORTHEAST", w2 = "BERLINCLOCK"; int n0 = 0;
    for (int j = 0; j < 13; j++) { cribPos[n0] = 21 + j; cribLet[n0] = w1[j] - 'A'; n0++; }
    for (int j = 0; j < 11; j++) { cribPos[n0] = 63 + j; cribLet[n0] = w2[j] - 'A'; n0++; }
    string root = args.Length > 1 ? args[1] : "../../";
    LoadQ(root + "work/W2-P4/quadgrams.txt");
    foreach (string l in File.ReadAllLines(root + "data/sources.txt")) { string[] f = l.Split('\t'); if (f.Length < 2) continue;
      string nm = f[0]; string bare = nm.Replace("_rev", "");
      if (Array.IndexOf(new string[] { "ct:K1", "ct:K2", "ct:K3", "ct:K123", "pt:K1", "pt:K2eng", "pt:K2cor", "pt:K3", "pt:K123eng", "pt:K123cor" }, bare) >= 0) {
        int[] X = new int[f[1].Length]; for (int i = 0; i < X.Length; i++) X[i] = f[1][i] - 'A'; TXN.Add(nm); TXT.Add(X); } }
    BuildAll(); BuildLays(); BuildE6();
    int ov = 0, ovLetters = 0; foreach (En e in ENS) { if (E6.Contains(Key(e.T))) { ov++; bool same = true; for (int i = 0; i < N; i++) if (e.ip[i] != i || e.jc[i] != e.T[i]) same = false; if (same) ovLetters++; } }
    Console.WriteLine("entrees : " + ENS.Count + " ; T deja dans E6/E23 : " + ov + " (dont " + ovLetters + " avec la meme indexation de cle) ; textes cle courante : " + TXT.Count);
    string mode = args.Length > 0 ? args[0] : "temoin";
    int[] wsB = new int[52], offB = new int[52]; wsB[0] = 0; for (int w = 2; w <= 49; w++) { wsB[w - 1] = w; } wsB[49] = 31; offB[49] = 26; wsB[50] = 31; offB[50] = 27; wsB[51] = 0;
    // wsB : 0 (continu), 2..49, (31,26), (31,27) ; dernier doublon 0 retire :
    int[] WS = new int[51], OF = new int[51]; Array.Copy(wsB, WS, 51); Array.Copy(offB, OF, 51);
    int[] k4 = new int[N]; for (int i = 0; i < N; i++) k4[i] = K4[i] - 'A';
    if (mode == "temoin") {
      bool allok = true;
      // T1 : H1b decim mod99 m=5, "?" en tete, cle/cases, KA C-P p=11 APRES
      { En e = Find("H1b decim mod99 m=5 ?@0 cle/cases"); string key = "QWERTYUIOPA";
        int[] C = Plant(e, (i, x) => x, (i, x) => Enc(0, 1, key[e.jc[i] % 11] - 'A', x));
        Res r = new Res(); TestA(C, e, r, true); bool ok = false; foreach (string s in r.lines) if (s.Contains("apres t=2 w=0 off=0 p=11") && s.Contains(e.lab)) ok = Check(s);
        Console.WriteLine("T1 (H1b + cle periodique p=11) : " + (ok ? "RETROUVE" : "ECHEC") + " ; compatibles " + r.compat); allok &= ok; }
      // T2 : H2 route 3 inv + cle inconnue qui repart a chaque ligne 31 (off 27), std Beau p=5, AVANT
      { En e = Find("H2 panneau route=3 inv"); int[] key = { 3, 17, 8, 0, 22 };
        int[] C = Plant(e, (i, x) => (key[((e.ip[i] + 27) % 31) % 5] - x + 26) % 26, (i, x) => x);
        Res r = new Res(); TestA(C, e, r, true); bool ok = false; foreach (string s in r.lines) if (s.Contains(e.lab + " | avant t=1 w=31 off=27 p=5")) ok = Check(s);
        Console.WriteLine("T2 (H2 + cle par ligne p=5) : " + (ok ? "RETROUVE" : "ECHEC") + " ; compatibles " + r.compat); allok &= ok; }
      // T3 : H1a m=11, 2 couches continues : Vig/KA/PALIMPCEST+4 AVANT, Beau/std/ABSCISSA+2 APRES
      { En e = Find("H1a decim mod98 m=11"); Lay a = Lk(0, 1, 1, 4), b = Lk(1, 0, 2, 2);
        int[] C = Plant(e, (i, x) => Enc(a.f, a.a, KL(a, e.ip[i], 0, 0), x), (i, x) => Enc(b.f, b.a, KL(b, e.jc[i], 0, 0), x));
        hitsB.Clear(); long cnt = 0; TestB(C, e, new int[] { 0 }, new int[] { 0 }, 3, ref cnt); bool ok = hitsB.Count > 0;
        Console.WriteLine("T3 (H1a + 2 couches connues) : " + (ok ? "RETROUVE" : "ECHEC") + " ; " + hitsB.Count + " passages / " + cnt); allok &= ok; }
      // T4 : H2 route 6 T, cle connue ABSCISSA+3 Var/KA qui repart toutes les 13 lettres, APRES
      { En e = Find("H2 panneau route=6 T"); Lay a = Lk(2, 1, 2, 3);
        int[] C = Plant(e, (i, x) => x, (i, x) => Enc(a.f, a.a, KL(a, e.jc[i], 13, 0), x));
        hitsB.Clear(); long cnt = 0; TestB(C, e, new int[] { 13 }, new int[] { 0 }, 2, ref cnt); bool ok = hitsB.Count > 0;
        Console.WriteLine("T4 (H2 + cle connue par ligne) : " + (ok ? "RETROUVE" : "ECHEC") + " ; " + hitsB.Count + " passages / " + cnt); allok &= ok; }
      // T5 : H1a m=37, cle courante pt:K3 depart 40, Beau/KA, APRES
      { En e = Find("H1a decim mod98 m=37"); int[] X = TXT[TXN.IndexOf("pt:K3")];
        int[] C = Plant(e, (i, x) => x, (i, x) => Enc(1, 1, X[40 + e.jc[i]], x));
        hitsB.Clear(); long cnt = 0; TestC(C, e, ref cnt); bool ok = false; foreach (string h in hitsB) if (h.Contains("texte=pt:K3 st=40")) ok = true;
        Console.WriteLine("T5 (H1a + cle courante K3) : " + (ok ? "RETROUVE" : "ECHEC") + " ; " + hitsB.Count + " passages / " + cnt); allok &= ok; }
      // T6 : H1b rot98 w=14, "?" en fin, mots-cles par ligne w=7 ordre 4, Vig std AVANT
      { En e = Find("H1b decim mod99 m=7 ?@97 cle/lettres");
        int[] C = Plant(e, (i, x) => { int idx = e.ip[i]; string kw = KW[ORD3[4][(idx / 7) % 3]]; return Enc(0, 0, kw[(idx % 7) % kw.Length] - 'A', x); }, (i, x) => x);
        hitsB.Clear(); long cnt = 0; TestB3(C, e, ref cnt); bool ok = hitsB.Count > 0;
        Console.WriteLine("T6 (H1b + mots-cles par ligne) : " + (ok ? "RETROUVE" : "ECHEC") + " ; " + hitsB.Count + " passages / " + cnt); allok &= ok; }
      Console.WriteLine(allok ? "TEMOINS : tous retrouves" : "TEMOINS : ECHEC");
      return;
    }
    // ---- K4 (et chiffres melanges pour le test A)
    int th = 3; ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = th; Stopwatch sw = Stopwatch.StartNew();
    Res RA = new Res(); Parallel.ForEach(ENS, po, e => TestA(k4, e, RA, true));
    Console.WriteLine("A (cle inconnue periodique / par ligne) : compatibles " + RA.compat + " ; meilleure note " + RA.best.ToString("F3") + " ; " + (int)sw.Elapsed.TotalSeconds + " s");
    RA.lines.Sort(); RA.lines.Reverse(); for (int i = 0; i < Math.Min(15, RA.lines.Count); i++) Console.WriteLine("  " + RA.lines[i]);
    File.WriteAllLines("A_k4.txt", RA.lines.ToArray());
    // bruit : 20 melanges
    Random rnd = new Random(12345); long[] sh = new long[20]; double[] shb = new double[20];
    for (int s = 0; s < 20; s++) { int[] c2 = (int[])k4.Clone(); for (int i = N - 1; i > 0; i--) { int j = rnd.Next(i + 1); int t = c2[i]; c2[i] = c2[j]; c2[j] = t; }
      Res r = new Res(); Parallel.ForEach(ENS, po, e => TestA(c2, e, r, true)); sh[s] = r.compat; shb[s] = r.best; }
    Array.Sort(sh); Console.WriteLine("  bruit (20 melanges) : compatibles min " + sh[0] + " mediane " + sh[10] + " max " + sh[19] + " ; meilleures notes max " + Max(shb).ToString("F3"));
    hitsB.Clear(); long cB = 0; sw.Restart();
    Parallel.ForEach(ENS, po, () => 0L, (e, st, loc) => { TestB(k4, e, WS, OF, 3, ref loc); TestB3(k4, e, ref loc); TestC(k4, e, ref loc); return loc; }, loc => { lock (LK) cB += loc; });
    Console.WriteLine("B/C (cles connues, cle courante) : " + cB.ToString("E3") + " configurations, passages 24/24 : " + hitsB.Count + " (attendu par hasard " + (cB * Math.Pow(26, -24)).ToString("E1") + ") ; " + (int)sw.Elapsed.TotalSeconds + " s");
    foreach (string h in hitsB) Console.WriteLine("  PASSAGE " + h);
  }
  static double Max(double[] a) { double m = -99; foreach (double x in a) if (x > m) m = x; return m; }
  static Lay Lk(int f, int a, int kw, int ph) { foreach (Lay l in LAYS) if (l.f == f && l.a == a && l.kw == kw && l.ph == ph) return l; return null; }
  static bool Check(string line) { // le clair decode doit coller au clair de controle partout ou il est defini
    string s = line.Split(' ')[1]; for (int i = 0; i < N; i++) if (s[i] != '.' && s[i] != CTRL[i]) return false; return true; }
}

