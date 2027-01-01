// W23-B gen23.cs = COPIE de work/W15-R/gen15.cs ; SEUL changement : export ecrit aussi <famille>_deja.txt (permutations dont la ligne de 24 valeurs est deja dans W5-C, necessaires pour h4a dont la signature compte 28 positions). Usage : gen23.exe export (ecrit w5c.txt route.txt rail.txt rot.txt + *_deja.txt dans le repertoire courant)
// W15-R gen15.cs : GENERATEUR des familles de transpositions de W15-R (routes de grille, rail fence, rotations de grille) et du temoin de validation K3.
// Hypothese : voir plan.md. Ce fichier est une COPIE de work/W3-R/r.cs (generateur des routes de E22, GenC, Route, Rot, BuildE6) auquel on a ajoute :
//   curDesc/collecte (descriptions), GenRail (deux sens de lecture), GenRot1/GenRot2 (rotations de grille, 2 masques), commandes export et k3test.
// Usage   : gen15.exe export   -> ecrit w5c.txt, route.txt, rail.txt, rot.txt (+ comptes dans export_log.txt via redirection)
//           gen15.exe k3test   -> cherche les rotations (w1,w2) qui transforment le clair de K3 en son chiffre (textes : ../W6-R/textes.txt)
// Entrees : ../W6-R/textes.txt (K3), ../W2-P4/quadgrams.txt (charge, inutilise ici). Sorties : fichiers de permutations : description TAB classe TAB 97 valeurs T[i].
// Convention T[i] = position DANS LE CHIFFRE de la lettre claire i. Memes commandes historiques de r.cs (sweep, witness, baseline) conservees mais non utilisees.
// ----- (en-tete d origine de r.cs) -----
// W3-R : cle periodique (p<=16) x UNE transposition structuree (decimation, palissade, routes, double rotation,
// Myszkowski, AMSCO). Semantique de work/W2-P1/p1.cs : T[i] = position dans le chiffre de la lettre claire i.
// On teste l'ensemble clos par inversion, chaque element en mode T (equivaut a T et inverse).
// Commandes : sweep [shuf=graine] | witness | baseline n
// Options globales (avant la commande) : quad=fichier
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Text;

static class R {
    const int N = 97;
    const string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
    static string CT = K4;
    const int NC = 24;
    static int[] pos = new int[NC];
    static char[] pl = new char[NC];
    static readonly string[] ALPH = { "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KRYPTOSABCDEFGHIJLMNQUVWXZ" };
    static readonly string[] AN = { "std", "KRYPTOS" };
    static readonly string[] FN = { "C-P", "C+P" };
    static readonly string[] MN = { "subst-puis-transpo", "transpo-puis-subst" };
    static readonly string[] FAMN = { "a-decimation", "b-palissade", "c-routes", "d-double-rotation", "e-Myszkowski", "f-AMSCO" };
    static int[][] IDX = new int[2][];
    static int[][] cidx = new int[2][];
    static int[][] pidx = new int[2][];

    static void Setup() {
        string[] words = { "EAST", "NORTHEAST", "BERLIN", "CLOCK" };
        int[] starts = { 22, 26, 64, 70 };
        int n = 0;
        for (int q = 0; q < 4; q++)
            for (int i = 0; i < words[q].Length; i++) { pos[n] = starts[q] - 1 + i; pl[n] = words[q][i]; n++; }
        for (int a = 0; a < 2; a++) {
            IDX[a] = new int[26];
            for (int i = 0; i < 26; i++) IDX[a][ALPH[a][i] - 'A'] = i;
            pidx[a] = new int[NC];
            for (int k = 0; k < NC; k++) pidx[a][k] = IDX[a][pl[k] - 'A'];
            cidx[a] = new int[N];
        }
        SetCT(K4);
    }
    static void SetCT(string ct) {
        CT = ct;
        for (int a = 0; a < 2; a++) for (int j = 0; j < N; j++) cidx[a][j] = IDX[a][CT[j] - 'A'];
    }

    // ---------- utilitaires ----------
    static ulong Hash(int[] T) {
        unchecked {
            ulong h = 1469598103934665603UL;
            for (int i = 0; i < N; i++) h = (h ^ (ulong)T[i]) * 1099511628211UL;
            h ^= h >> 29; h *= 0xBF58476D1CE4E5B9UL; h ^= h >> 32;
            return h;
        }
    }
    static bool NextPerm(int[] a, int n) {
        int i = n - 2;
        while (i >= 0 && a[i] >= a[i + 1]) i--;
        if (i < 0) return false;
        int j = n - 1;
        while (a[j] <= a[i]) j--;
        int t = a[i]; a[i] = a[j]; a[j] = t;
        for (int l = i + 1, r = n - 1; l < r; l++, r--) { t = a[l]; a[l] = a[r]; a[r] = t; }
        return true;
    }
    static int[] Inverse(int[] T) { int[] v = new int[N]; for (int i = 0; i < N; i++) v[T[i]] = i; return v; }

    // ---------- generateurs ----------
    static Action<int[]> emit;
    static bool abort;
    static int[] Tb = new int[N];
    static void FromReading(int[] Rd) { for (int j = 0; j < N; j++) Tb[Rd[j]] = j; emit(Tb); }

    static void GenA() {
        for (int k = 2; k <= 96; k++)
            for (int s = 0; s < N; s++) {
                if (abort) return;
                for (int i = 0; i < N; i++) Tb[i] = (s + k * i) % N;
                emit(Tb);
            }
    }
    static void GenB() {
        for (int r = 2; r <= 48; r++) {
            int cyc = 2 * (r - 1);
            for (int off = 0; off < cyc; off++) {
                if (abort) return;
                int o = 0;
                for (int row = 0; row < r; row++)
                    for (int i = 0; i < N; i++) { int x = (i + off) % cyc; if ((x < r ? x : cyc - x) == row) Tb[i] = o++; }
                emit(Tb);
            }
        }
    }
    static int[] dr = { 0, 1, 0, -1 }, dc = { 1, 0, -1, 0 };
    static int[] cwStart = { 0, 3, 1, 2 }, ccwStart = { 1, 0, 2, 3 };   // indice = coin q (bit0 bas, bit1 droite)
    static void Route(int id, int h, int w, int[] rr, int[] cc) {
        int n = 0;
        if (id < 16) {
            bool byRows = id < 8; int q = id & 3; bool bous = ((id >> 2) & 1) != 0;
            bool bottom = (q & 1) != 0, right = (q & 2) != 0;
            if (byRows) {
                for (int a = 0; a < h; a++) {
                    int r = bottom ? h - 1 - a : a; bool rev = right ^ (bous && (a & 1) == 1);
                    for (int b = 0; b < w; b++) { rr[n] = r; cc[n] = rev ? w - 1 - b : b; n++; }
                }
            } else {
                for (int a = 0; a < w; a++) {
                    int c = right ? w - 1 - a : a; bool rev = bottom ^ (bous && (a & 1) == 1);
                    for (int b = 0; b < h; b++) { rr[n] = rev ? h - 1 - b : b; cc[n] = c; n++; }
                }
            }
        } else if (id < 32) {
            int s = id - 16, q = s & 3, rot = (s >> 2) & 1, outward = (s >> 3) & 1;
            bool[] vis = new bool[h * w];
            int r = (q & 1) != 0 ? h - 1 : 0, c = (q & 2) != 0 ? w - 1 : 0;
            int d = rot == 0 ? cwStart[q] : ccwStart[q];
            for (int step = 0; step < h * w; step++) {
                rr[n] = r; cc[n] = c; n++; vis[r * w + c] = true;
                if (step == h * w - 1) break;
                for (int tr = 0; tr < 4; tr++) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr >= 0 && nr < h && nc >= 0 && nc < w && !vis[nr * w + nc]) { r = nr; c = nc; break; }
                    d = rot == 0 ? (d + 1) & 3 : (d + 3) & 3;
                }
            }
            if (n != h * w) throw new Exception("spirale incomplete");
            if (outward == 1) {
                for (int i = 0, j = n - 1; i < j; i++, j--) {
                    int t = rr[i]; rr[i] = rr[j]; rr[j] = t; t = cc[i]; cc[i] = cc[j]; cc[j] = t;
                }
            }
        } else {
            int s = id - 32, q = s & 3, zig = (s >> 2) & 1, o = (s >> 3) & 1;
            bool bottom = (q & 1) != 0, right = (q & 2) != 0;
            for (int d = 0; d <= h + w - 2; d++) {
                int lo = Math.Max(0, d - (w - 1)), hi = Math.Min(d, h - 1);
                bool asc = ((o + (zig == 1 ? d : 0)) & 1) == 0;
                for (int b = 0; b <= hi - lo; b++) {
                    int r2 = asc ? lo + b : hi - b, c2 = d - r2;
                    rr[n] = bottom ? h - 1 - r2 : r2; cc[n] = right ? w - 1 - c2 : c2; n++;
                }
            }
            if (n != h * w) throw new Exception("diagonale incomplete");
        }
    }
    static void GenC() {
        int[] Rd = new int[N];
        for (int w = 2; w <= 48; w++) {
            int h = (N + w - 1) / w, holes = h * w - N;
            int[] rr = new int[h * w], cc = new int[h * w];
            for (int mk = 0; mk < 2; mk++) {
                if (mk == 1 && holes == 0) continue;
                int[] rowRank = new int[h * w], colRank = new int[h * w];
                for (int k = 0; k < h * w; k++) rowRank[k] = -1;
                for (int k = 0; k < h * w; k++) {
                    bool ex = mk == 0 ? k < N : k >= holes;
                    if (ex) rowRank[k] = mk == 0 ? k : k - holes;
                }
                int cnt = 0;
                for (int c = 0; c < w; c++) for (int r = 0; r < h; r++) { int k = r * w + c; colRank[k] = rowRank[k] < 0 ? -1 : cnt++; }
                for (int id = 0; id < 48; id++) {
                    Route(id, h, w, rr, cc);
                    for (int idx = 0; idx < 2; idx++) {
                        if (abort) return;
                        int[] rk = idx == 0 ? rowRank : colRank; int j = 0; curDesc = "route w=" + w + " mk=" + mk + " id=" + id + " idx=" + idx;
                        for (int t = 0; t < h * w; t++) { int v = rk[rr[t] * w + cc[t]]; if (v >= 0) Rd[j++] = v; }
                        FromReading(Rd);
                    }
                }
            }
        }
    }
    // rotation d'un quart de tour d'une liste ecrite en lignes de largeur w (cases vides en fin), lecture par lignes
    static int[] Rot(int[] src, int w, bool ccw) {
        int h = (N + w - 1) / w;
        int nh = w, nw = h;
        int[] g = new int[nh * nw];
        for (int k = 0; k < g.Length; k++) g[k] = -1;
        for (int k = 0; k < N; k++) {
            int r = k / w, c = k % w, r2, c2;
            if (!ccw) { r2 = c; c2 = h - 1 - r; } else { r2 = w - 1 - c; c2 = r; }
            g[r2 * nw + c2] = src[k];
        }
        int[] dst = new int[N]; int j = 0;
        for (int k = 0; k < g.Length; k++) if (g[k] >= 0) dst[j++] = g[k];
        return dst;
    }
    static void GenD() {
        int[] id = new int[N]; for (int i = 0; i < N; i++) id[i] = i;
        for (int w1 = 2; w1 <= 48; w1++)
            for (int m1 = 0; m1 < 2; m1++) {
                int[] L1 = Rot(id, w1, m1 == 1);
                for (int w2 = 2; w2 <= 48; w2++)
                    for (int m2 = 0; m2 < 2; m2++) {
                        if (abort) return;
                        int[] L2 = Rot(L1, w2, m2 == 1);
                        FromReading(L2);
                    }
            }
    }
    static int mysMax = 8, amMax = 8;
    static long mysPatterns;
    static void GenE() {
        int[] Rd = new int[N];
        for (int w = 2; w <= mysMax; w++) {
            int h = (N + w - 1) / w;
            int[] k = new int[w];
            GenMys(w, h, 0, 0, k, Rd);
            if (abort) return;
        }
    }
    static void GenMys(int w, int h, int i, int mask, int[] k, int[] Rd) {
        if (abort) return;
        if (i == w) {
            if (((mask + 1) & mask) != 0) return;        // les rangs utilises doivent etre 1..m
            int m = 0; while ((mask >> m & 1) != 0) m++;
            if (m == w) return;                           // pas d'egalite : colonnes simples, exclues
            mysPatterns++;
            for (int dirv = 0; dirv < 2; dirv++) {
                int j = 0;
                for (int rank = 1; rank <= m; rank++)
                    for (int a = 0; a < h; a++) {
                        int r = dirv == 1 ? h - 1 - a : a;
                        for (int c = 0; c < w; c++) if (k[c] == rank && r * w + c < N) Rd[j++] = r * w + c;
                    }
                FromReading(Rd);
            }
            return;
        }
        for (int v = 1; v <= w; v++) { k[i] = v; GenMys(w, h, i + 1, mask | (1 << (v - 1)), k, Rd); }
    }
    static void GenF() {
        int[] Rd = new int[N];
        for (int w = 2; w <= amMax; w++)
            for (int s = 1; s <= 2; s++) {
                int[] cs = new int[N + 2], cl = new int[N + 2]; int nc = 0, tot = 0;
                while (tot < N) { int len = (nc % 2 == 0) ? s : 3 - s; if (len > N - tot) len = N - tot; cs[nc] = tot; cl[nc] = len; tot += len; nc++; }
                int h = (nc + w - 1) / w;
                int[] ord = new int[w]; for (int i = 0; i < w; i++) ord[i] = i;
                do {
                    for (int dirv = 0; dirv < 2; dirv++) {
                        if (abort) return;
                        int j = 0;
                        for (int kk = 0; kk < w; kk++) {
                            int c = ord[kk];
                            for (int a = 0; a < h; a++) {
                                int r = dirv == 1 ? h - 1 - a : a, t = r * w + c;
                                if (t < nc) for (int u = 0; u < cl[t]; u++) Rd[j++] = cs[t] + u;
                            }
                        }
                        if (j != N) throw new Exception("AMSCO longueur " + j);
                        FromReading(Rd);
                    }
                } while (NextPerm(ord, w));
            }
    }
    static void GenFam(int f) {
        if (f == 0) GenA(); else if (f == 1) GenB(); else if (f == 2) GenC(); else if (f == 3) GenD(); else if (f == 4) GenE(); else GenF();
    }

    // ---------- ensemble E6 (code/k4.c) ----------
    static HashSet<ulong> E6 = new HashSet<ulong>();
    static void AddE6(int[] T) { E6.Add(Hash(T)); E6.Add(Hash(Inverse(T))); }
    static void Columnar(int w, int[] ord, int dir, int[] T) {
        int o = 0, rows = (N + w - 1) / w;
        for (int k = 0; k < w; k++) {
            int c = ord[k];
            if (dir == 0) { for (int r = 0; r < rows; r++) { int i = r * w + c; if (i < N) T[i] = o++; } }
            else { for (int r = rows - 1; r >= 0; r--) { int i = r * w + c; if (i < N) T[i] = o++; } }
        }
    }
    static void BuildE6() {
        int[] T = new int[N];
        for (int a = 1; a < N; a++) for (int b = 0; b < N; b++) { for (int i = 0; i < N; i++) T[i] = (a * i + b) % N; AddE6(T); }
        int[][][] Rr = new int[49][][];
        for (int w = 2; w <= 96; w++) {
            int[] lr = new int[w], rl = new int[w];
            for (int i = 0; i < w; i++) { lr[i] = i; rl[i] = w - 1 - i; }
            if (w <= 48) Rr[w] = new int[4][];
            for (int m = 0; m < 4; m++) {
                int[] Tm = new int[N];
                Columnar(w, (m & 1) != 0 ? rl : lr, m >> 1, Tm);
                if (w <= 48) Rr[w][m] = Tm;
                AddE6(Tm);
            }
        }
        for (int w1 = 2; w1 <= 48; w1++) for (int m1 = 0; m1 < 4; m1++)
            for (int w2 = 2; w2 <= 48; w2++) for (int m2 = 0; m2 < 4; m2++) {
                for (int i = 0; i < N; i++) T[i] = Rr[w2][m2][Rr[w1][m1][i]];
                AddE6(T);
            }
        for (int r = 2; r <= 48; r++) {
            int cyc = 2 * (r - 1);
            for (int off = 0; off < cyc; off++) {
                int o = 0;
                for (int row = 0; row < r; row++)
                    for (int i = 0; i < N; i++) { int x = (i + off) % cyc; if ((x < r ? x : cyc - x) == row) T[i] = o++; }
                AddE6(T);
            }
        }
        for (int w = 2; w <= 97; w++) {
            for (int ph = 0; ph < 2; ph++) {
                for (int i = 0; i < N; i++) {
                    int row = i / w, col = i % w, len = (row * w + w <= N) ? w : N - row * w;
                    T[i] = ((row & 1) == ph) ? i : row * w + (len - 1 - col);
                }
                AddE6(T);
            }
            for (int i = 0; i < N; i++) {
                int row = i / w, col = i % w, len = (row * w + w <= N) ? w : N - row * w;
                T[i] = row * w + (len - 1 - col);
            }
            AddE6(T);
            if (w > 96) continue;
            int rows = (N + w - 1) / w;
            for (int lr = 0; lr < 2; lr++) for (int ph = 0; ph < 2; ph++) {
                int o = 0;
                for (int k = 0; k < w; k++) {
                    int c = lr != 0 ? w - 1 - k : k;
                    if ((k & 1) == ph) { for (int r = 0; r < rows; r++) { int i = r * w + c; if (i < N) T[i] = o++; } }
                    else { for (int r = rows - 1; r >= 0; r--) { int i = r * w + c; if (i < N) T[i] = o++; } }
                }
                AddE6(T);
            }
        }
    }

    // ---------- test de compatibilite ----------
    sealed class Hit { public int[] T; public int c4, model, p, fam; public bool covered; }
    static List<Hit> hits = new List<Hit>();
    const int HITCAP = 200000;
    static long[] cntRaw = new long[6], cntDistinct = new long[6], cntCov = new long[6], cntNew = new long[6];
    static long[] compNew = new long[6], compCov = new long[6];
    static long[] compByP = new long[17];
    static HashSet<ulong> seen = new HashSet<ulong>();
    static int curFam;
    static int[] ks = new int[NC], tp = new int[NC], key = new int[16];

    static void TestPerm(int[] T, int fam, bool covered) {
        for (int n = 0; n < NC; n++) tp[n] = T[pos[n]];
        for (int c4 = 0; c4 < 4; c4++) {
            int a = c4 >> 1, f = c4 & 1;
            for (int n = 0; n < NC; n++) {
                int c = cidx[a][tp[n]], p = pidx[a][n];
                ks[n] = f == 0 ? (c - p + 26) % 26 : (c + p) % 26;
            }
            for (int model = 0; model < 2; model++)
                for (int p = 1; p <= 16; p++) {
                    for (int r = 0; r < p; r++) key[r] = -1;
                    bool ok = true;
                    for (int n = 0; n < NC; n++) {
                        int r = (model == 0 ? pos[n] : tp[n]) % p;
                        if (key[r] < 0) key[r] = ks[n]; else if (key[r] != ks[n]) { ok = false; break; }
                    }
                    if (!ok) continue;
                    if (covered) compCov[fam]++; else compNew[fam]++;
                    compByP[p]++;
                    if (hits.Count < HITCAP) { Hit h = new Hit(); h.T = (int[])T.Clone(); h.c4 = c4; h.model = model; h.p = p; h.fam = fam; h.covered = covered; hits.Add(h); }
                }
        }
    }
    static List<int[]> cT = null; static List<string> cD = null; static string curDesc = "", sfx = "";
    static void ProcPerm(int[] T, ulong h) {
        if (cT != null) { cT.Add(T); cD.Add(curDesc + sfx); }
        bool cov = E6.Contains(h);
        cntDistinct[curFam]++;
        if (cov) cntCov[curFam]++; else cntNew[curFam]++;
        TestPerm(T, curFam, cov);
    }
    static void OnEmit(int[] T) {
        cntRaw[curFam]++;
        ulong h = Hash(T);
        if (!seen.Add(h)) return;
        int[] Tc = (int[])T.Clone();
        sfx = " direct"; ProcPerm(Tc, h);
        int[] inv = Inverse(Tc); ulong hi = Hash(inv);
        sfx = " inverse"; if (seen.Add(hi)) ProcPerm(inv, hi);
    }
    static void Reset() {
        hits.Clear(); seen.Clear();
        for (int i = 0; i < 6; i++) { cntRaw[i] = cntDistinct[i] = cntCov[i] = cntNew[i] = compNew[i] = compCov[i] = 0; }
        for (int i = 0; i < 17; i++) compByP[i] = 0;
        mysPatterns = 0; abort = false;
    }
    static void Sweep(string famFilter) {
        Reset();
        emit = OnEmit;
        for (int f = 0; f < 6; f++) {
            if (famFilter != null && famFilter.IndexOf((char)('a' + f)) < 0) continue;
            curFam = f; GenFam(f);
        }
    }
    static string Summary() {
        StringBuilder sb = new StringBuilder();
        long tr = 0, td = 0, tc = 0, tn = 0, cn = 0, cc = 0;
        for (int f = 0; f < 6; f++) {
            sb.AppendFormat("  {0,-18} brut {1,9}  distinctes(avec inverses) {2,9}  dont E6 {3,8}  nouvelles {4,9}  compat nouvelles {5}  compat E6 {6}\n",
                FAMN[f], cntRaw[f], cntDistinct[f], cntCov[f], cntNew[f], compNew[f], compCov[f]);
            tr += cntRaw[f]; td += cntDistinct[f]; tc += cntCov[f]; tn += cntNew[f]; cn += compNew[f]; cc += compCov[f];
        }
        sb.AppendFormat("  TOTAL              brut {0,9}  distinctes {1,9}  dont E6 {2,8}  nouvelles {3,9}  compat nouvelles {4}  compat E6 {5}\n", tr, td, tc, tn, cn, cc);
        sb.AppendFormat("  configurations testees (nouvelles) = {0} x 128 = {1}\n", tn, tn * 128);
        sb.Append("  compat par p : "); for (int p = 1; p <= 16; p++) sb.Append(p + ":" + compByP[p] + " "); sb.Append("\n");
        return sb.ToString();
    }

    // ---------- dechiffrement et note (de p1.cs) ----------
    static float[] quad; static bool haveQuad = false; static float quadFloor;
    static void LoadQuad(string file) {
        quad = new float[26 * 26 * 26 * 26];
        double total = 0; List<KeyValuePair<int, double>> L = new List<KeyValuePair<int, double>>();
        foreach (string line in File.ReadLines(file)) {
            string[] f = line.Split(' ', '\t');
            if (f.Length < 2 || f[0].Length != 4) continue;
            int id = 0; bool ok = true;
            for (int i = 0; i < 4; i++) { int ch = f[0][i] - 'A'; if (ch < 0 || ch > 25) { ok = false; break; } id = id * 26 + ch; }
            double cnt;
            if (!ok || !double.TryParse(f[1], NumberStyles.Float, CultureInfo.InvariantCulture, out cnt)) continue;
            L.Add(new KeyValuePair<int, double>(id, cnt)); total += cnt;
        }
        quadFloor = (float)Math.Log10(0.01 / total);
        for (int i = 0; i < quad.Length; i++) quad[i] = quadFloor;
        foreach (KeyValuePair<int, double> kv in L) quad[kv.Key] = (float)Math.Log10(kv.Value / total);
        haveQuad = true;
    }
    static double Score(int[] p) {
        double s = 0; int n = 0;
        for (int i = 0; i + 3 < N; i++) {
            if (p[i] < 0 || p[i + 1] < 0 || p[i + 2] < 0 || p[i + 3] < 0) continue;
            s += quad[((p[i] * 26 + p[i + 1]) * 26 + p[i + 2]) * 26 + p[i + 3]]; n++;
        }
        return n == 0 ? -99 : s / n;
    }
    static double Decrypt(int[] Tx, int c4, int model, int p, out string plain, out string keyStr, out bool cribsOk, out int unknown) {
        int a = c4 / 2, f = c4 % 2;
        int[] ky = new int[16]; bool[] known = new bool[16];
        for (int r = 0; r < p; r++) ky[r] = -1;
        cribsOk = true;
        for (int n = 0; n < NC; n++) {
            int c = IDX[a][CT[Tx[pos[n]]] - 'A'], pp = IDX[a][pl[n] - 'A'];
            int k = f == 0 ? (c - pp + 26) % 26 : (c + pp) % 26;
            int r = (model == 0 ? pos[n] : Tx[pos[n]]) % p;
            if (ky[r] < 0) { ky[r] = k; known[r] = true; } else if (ky[r] != k) cribsOk = false;
        }
        int[] res = new int[N], cc = new int[N], pt = new int[N];
        for (int i = 0; i < N; i++) { res[i] = (model == 0 ? i : Tx[i]) % p; cc[i] = IDX[a][CT[Tx[i]] - 'A']; }
        unknown = 0; for (int r = 0; r < p; r++) if (!known[r]) unknown++;
        for (int pass = 0; pass < 3; pass++) {
            for (int i = 0; i < N; i++) { int k = ky[res[i]]; pt[i] = k < 0 ? -1 : (f == 0 ? (cc[i] - k + 26) % 26 : (k - cc[i] + 26) % 26); }
            bool any = false;
            for (int r = 0; r < p; r++) {
                if (known[r]) continue;
                any = true;
                int bestK = ky[r]; double best = -1e9;
                for (int k = 0; k < 26; k++) {
                    for (int i = 0; i < N; i++) if (res[i] == r) pt[i] = f == 0 ? (cc[i] - k + 26) % 26 : (k - cc[i] + 26) % 26;
                    double sc = Score(pt);
                    if (sc > best) { best = sc; bestK = k; }
                }
                ky[r] = bestK;
                for (int i = 0; i < N; i++) if (res[i] == r) pt[i] = f == 0 ? (cc[i] - bestK + 26) % 26 : (bestK - cc[i] + 26) % 26;
            }
            if (!any) break;
        }
        for (int i = 0; i < N; i++) { int k = ky[res[i]]; pt[i] = k < 0 ? -1 : (f == 0 ? (cc[i] - k + 26) % 26 : (k - cc[i] + 26) % 26); }
        StringBuilder sb = new StringBuilder(), kb = new StringBuilder();
        for (int i = 0; i < N; i++) sb.Append(pt[i] < 0 ? '?' : ALPH[a][pt[i]]);
        for (int r = 0; r < p; r++) kb.Append(ky[r] < 0 ? '?' : (known[r] ? ALPH[a][ky[r]] : char.ToLower(ALPH[a][ky[r]])));
        plain = sb.ToString(); keyStr = kb.ToString();
        int[] std = new int[N];
        for (int i = 0; i < N; i++) std[i] = pt[i] < 0 ? -1 : ALPH[a][pt[i]] - 'A';
        return Score(std);
    }
    static int KnownLetters(string plain) {
        string[] words = { "EAST", "NORTHEAST", "BERLIN", "CLOCK" }; int[] starts = { 22, 26, 64, 70 }; int ok = 0;
        for (int q = 0; q < 4; q++) for (int i = 0; i < words[q].Length; i++) if (plain[starts[q] - 1 + i] == words[q][i]) ok++;
        return ok;
    }
    sealed class Dec { public double score; public string text; public bool covered; }
    static List<Dec> DecodeAll(out double bestNew, out double bestCov, out int candidates) {
        List<Dec> all = new List<Dec>(); bestNew = -99; bestCov = -99; candidates = 0;
        foreach (Hit h in hits) {
            string plain, k; bool ok; int unk;
            double sc = Decrypt(h.T, h.c4, h.model, h.p, out plain, out k, out ok, out unk);
            int kl = KnownLetters(plain);
            if (h.covered) { if (sc > bestCov) bestCov = sc; } else { if (sc > bestNew) bestNew = sc; }
            if (kl == 24 && sc > -5.2) candidates++;
            Dec d = new Dec(); d.score = sc; d.covered = h.covered;
            d.text = string.Format(CultureInfo.InvariantCulture, "{0:F3} {1} fam={2} {3} {4} {5} p={6} cle={7} inconnus={8} connues={9}/24 clair={10}",
                sc, h.covered ? "[E6]" : "[nouv]", FAMN[h.fam], AN[h.c4 / 2], FN[h.c4 % 2], MN[h.model], h.p, k, unk, kl, plain);
            all.Add(d);
        }
        all.Sort(delegate(Dec x, Dec y) { return y.score.CompareTo(x.score); });
        return all;
    }

    // ---------- temoins plantes ----------
    static string ControlPlain() {
        string s = File.ReadAllText(Path.Combine(Path.GetDirectoryName(Path.GetDirectoryName(Path.GetDirectoryName(System.Reflection.Assembly.GetExecutingAssembly().Location))), "data\\candidats_clair.json"));
        int i = s.IndexOf("\"plaintext\": \"") + 14; int j = s.IndexOf('"', i);
        return s.Substring(i, j - i);
    }
    static int[] captured; static int capN, capTarget;
    static void OnCapture(int[] T) { if (capN == capTarget) { captured = (int[])T.Clone(); abort = true; } capN++; }
    static int CountFam(int f) { emit = delegate(int[] T) { capN++; }; capN = 0; abort = false; GenFam(f); return capN; }
    static int[] Capture(int f, int nth) { capN = 0; capTarget = nth; captured = null; abort = false; emit = OnCapture; GenFam(f); abort = false; return captured; }
    static string Plant(string plain, int[] Tx, int c4, int model, int p, int[] keyIdx) {
        int a = c4 / 2, f = c4 % 2; char[] ct = new char[N];
        for (int i = 0; i < N; i++) {
            int r = (model == 0 ? i : Tx[i]) % p;
            int k = keyIdx[r], pp = IDX[a][plain[i] - 'A'];
            int c = f == 0 ? (pp + k) % 26 : (k - pp + 26) % 26;
            ct[Tx[i]] = ALPH[a][c];
        }
        return new string(ct);
    }
    static bool SameArr(int[] x, int[] y) { for (int i = 0; i < N; i++) if (x[i] != y[i]) return false; return true; }
    static int Witness(string plain) {
        Random rng = new Random(2026);
        int fails = 0;
        for (int f = 0; f < 6; f++) {
            int cnt = CountFam(f);
            for (int v = 0; v < 2; v++) {
                int nth = v == 0 ? cnt / 3 : (int)((long)cnt * 5 / 7);
                int[] T = Capture(f, nth);
                int[] Tx = v == 0 ? T : Inverse(T);
                int c4 = (f + v) % 4, model = v, p = v == 0 ? 11 : 5;
                int[] kidx = new int[16]; for (int r = 0; r < 16; r++) kidx[r] = rng.Next(26);
                // model 1 : verifier que tous les residus sont couverts par les cribs
                while (model == 1) {
                    bool[] cov = new bool[16]; for (int n = 0; n < NC; n++) cov[Tx[pos[n]] % p] = true;
                    bool all = true; for (int r = 0; r < p; r++) if (!cov[r]) all = false;
                    if (all) break; p++;
                }
                string ct = Plant(plain, Tx, c4, model, p, kidx);
                SetCT(ct);
                Sweep(null);
                List<Dec> dummy; double bn, bc; int cand;
                dummy = DecodeAll(out bn, out bc, out cand);
                // retrouver le temoin
                bool found = false, exact = false; string foundTxt = ""; int rank = 0; string keyShown = "";
                for (int q = 0; q < hits.Count; q++) { }
                int hi = -1;
                for (int q = 0; q < hits.Count; q++) {
                    Hit h = hits[q];
                    if (h.c4 == c4 && h.model == model && h.p == p && SameArr(h.T, Tx)) { hi = q; break; }
                }
                if (hi >= 0) {
                    found = true;
                    string pln, k; bool ok; int unk;
                    double sc = Decrypt(hits[hi].T, c4, model, p, out pln, out k, out ok, out unk);
                    exact = pln == plain; keyShown = k + " inconnus=" + unk;
                    for (int q = 0; q < dummy.Count; q++) if (dummy[q].text.Contains(pln) && dummy[q].score <= sc + 1e-9) { rank = q + 1; break; }
                    foundTxt = string.Format(CultureInfo.InvariantCulture, "note {0:F3}", sc);
                }
                bool pass = found && exact;
                if (!pass) fails++;
                Console.WriteLine("TEMOIN famille {0} v{1} (perm n.{2}/{3}, {4}, {5} {6}, {7}, p={8}) : {9} ; retrouve={10} clair-exact={11} {12} cle={13} rang-par-note={14}/{15} compat-total={16}",
                    FAMN[f], v, nth, cnt, v == 0 ? "T" : "inverse", AN[c4 / 2], FN[c4 % 2], MN[model], p, pass ? "PASS" : "FAIL", found, exact, foundTxt, keyShown, rank, hits.Count, hits.Count);
            }
        }
        return fails;
    }

    // ======================= W15-R : AJOUTS =======================
    // Rotation d'un quart de tour d'une liste de n elements ecrite en lignes de largeur w, lecture par lignes, cases vides sautees.
    // mask 0 : cases vides en FIN de derniere ligne ; mask 1 : cases vides en DEBUT de premiere ligne. ccw : sens anti-horaire.
    static int[] RotN(int[] src, int n, int w, bool ccw, int mask) {
        int h = (n + w - 1) / w, holes = h * w - n; int nh = w, nw = h;
        int[] g = new int[nh * nw]; for (int k = 0; k < g.Length; k++) g[k] = -1;
        for (int k = 0; k < n; k++) {
            int kk = mask == 0 ? k : k + holes; int r = kk / w, c = kk % w, r2, c2;
            if (!ccw) { r2 = c; c2 = h - 1 - r; } else { r2 = w - 1 - c; c2 = r; }
            g[r2 * nw + c2] = src[k];
        }
        int[] dst = new int[n]; int j = 0; for (int k = 0; k < g.Length; k++) if (g[k] >= 0) dst[j++] = g[k];
        return dst;
    }
    static void GenRail() {
        int[] Rd = new int[N];
        for (int r = 2; r <= 48; r++) {
            int cyc = 2 * (r - 1);
            for (int off = 0; off < cyc; off++) for (int sens = 0; sens < 2; sens++) {
                int j = 0;
                for (int a = 0; a < r; a++) { int row = sens == 0 ? a : r - 1 - a;
                    for (int i = 0; i < N; i++) { int x = (i + off) % cyc; if ((x < r ? x : cyc - x) == row) Rd[j++] = i; } }
                curDesc = "rail r=" + r + " off=" + off + " sens=" + sens; FromReading(Rd);
            }
        }
    }
    static void GenRot1() {
        int[] id = new int[N]; for (int i = 0; i < N; i++) id[i] = i;
        for (int w = 2; w <= 48; w++) for (int s = 0; s < 2; s++) for (int mk = 0; mk < 2; mk++) {
            curDesc = "rot1 w=" + w + " s=" + s + " mk=" + mk; FromReading(RotN(id, N, w, s == 1, mk)); }
    }
    static void GenRot2() {
        int[] id = new int[N]; for (int i = 0; i < N; i++) id[i] = i;
        for (int mk = 0; mk < 2; mk++) for (int w1 = 2; w1 <= 48; w1++) for (int s1 = 0; s1 < 2; s1++) {
            int[] L1 = RotN(id, N, w1, s1 == 1, mk);
            for (int w2 = 2; w2 <= 48; w2++) for (int s2 = 0; s2 < 2; s2++) {
                curDesc = "rot2 w1=" + w1 + " s1=" + s1 + " w2=" + w2 + " s2=" + s2 + " mk=" + mk; FromReading(RotN(L1, N, w2, s2 == 1, mk)); } }
    }
    static string RowKey(int[] T) { char[] c = new char[NC]; for (int j = 0; j < NC; j++) c[j] = (char)(T[pos[j]] + 1); return new string(c); }
    static void WritePerms(string file, List<int[]> L, List<string> D, List<int> C) {
        using (StreamWriter w = new StreamWriter(file, false, new UTF8Encoding(false))) {
            for (int k = 0; k < L.Count; k++) { StringBuilder sb = new StringBuilder(); sb.Append(D[k].Replace(' ', '_') + "#" + k).Append('\t').Append(C[k]).Append('\t');
                for (int i = 0; i < N; i++) { if (i > 0) sb.Append(' '); sb.Append(L[k][i]); } w.WriteLine(sb.ToString()); }
        }
    }
    static void Export() {
        // famille W5-C (decimations a*i+b mod 97 ; colonnes de largeur 2 a 8, tous les ordres, 2 sens de lecture, T et inverse)
        List<int[]> wT = new List<int[]>(); List<string> wD = new List<string>(); List<int> wC = new List<int>(); long gen = 0;
        for (int a = 1; a < N; a++) for (int b = 0; b < N; b++) { int[] T = new int[N]; for (int i = 0; i < N; i++) T[i] = (a * i + b) % N; gen++; wT.Add(T); wD.Add("decimation a=" + a + " b=" + b); wC.Add((a == 19 || a == 38 || a == 59 || a == 78) ? 2 : 0); }
        for (int w = 2; w <= 8; w++) {
            int[] ord = new int[w]; for (int i = 0; i < w; i++) ord[i] = i;
            do { for (int dir = 0; dir < 2; dir++) { int[] T = new int[N]; Columnar(w, ord, dir, T); string d = "colonnes w=" + w + " ordre=" + string.Join("", ord) + " sens=" + dir;
                gen += 2; wT.Add(T); wD.Add(d + " direct"); wC.Add(w == 7 ? 1 : 0); wT.Add(Inverse(T)); wD.Add(d + " inverse"); wC.Add(w == 7 ? 1 : 0); } } while (NextPerm(ord, w));
        }
        HashSet<string> w5rows = new HashSet<string>(), w5grp = new HashSet<string>(); HashSet<ulong> w5full = new HashSet<ulong>();
        for (int k = 0; k < wT.Count; k++) { string rk = RowKey(wT[k]); w5rows.Add(rk); w5grp.Add(rk + (char)('A' + wC[k])); w5full.Add(Hash(wT[k])); }
        WritePerms("w5c.txt", wT, wD, wC);
        Console.WriteLine("W5-C : " + gen + " engendrees, " + w5grp.Count + " groupes (ligne x classe), " + w5rows.Count + " lignes distinctes, " + w5full.Count + " permutations distinctes");
        string[] names = { "route", "rail", "rot" };
        for (int f = 0; f < 3; f++) {
            Reset(); emit = OnEmit; cT = new List<int[]>(); cD = new List<string>(); curFam = f == 0 ? 2 : f == 1 ? 1 : 3;
            if (f == 0) GenC(); else if (f == 1) GenRail(); else { GenRot1(); GenRot2(); }
            long raw = cntRaw[curFam], dist = cntDistinct[curFam], e6 = cntCov[curFam];
            Dictionary<string, int> grp = new Dictionary<string, int>(); long inW5full = 0, inW5rows = 0;
            List<int[]> dT = new List<int[]>(); List<string> dD = new List<string>(); List<int> dC = new List<int>(); List<int[]> kT = new List<int[]>(); List<string> kD = new List<string>(); List<int> kC = new List<int>(); HashSet<string> newGrp = new HashSet<string>();
            for (int k = 0; k < cT.Count; k++) { string rk = RowKey(cT[k]); if (!grp.ContainsKey(rk)) grp[rk] = 0; grp[rk]++;
                if (w5full.Contains(Hash(cT[k]))) inW5full++;
                if (w5rows.Contains(rk)) { inW5rows++; dT.Add(cT[k]); dD.Add(cD[k]); dC.Add(0); continue; }
                newGrp.Add(rk); kT.Add(cT[k]); kD.Add(cD[k]); kC.Add(0); }
            int covGroups = 0; foreach (string rk in grp.Keys) if (w5rows.Contains(rk)) covGroups++;
            WritePerms(names[f] + ".txt", kT, kD, kC); WritePerms(names[f] + "_deja.txt", dT, dD, dC);
            Console.WriteLine(names[f] + " : engendrees (avant inverses) " + raw + " ; distinctes (avec inverses) " + dist + " ; dont deja dans E6 " + e6 +
                " ; groupes distincts sur les 24 positions " + grp.Count + " ; groupes deja dans W5-C (ligne identique) " + covGroups + " (" + inW5rows + " permutations, dont " + inW5full + " identiques en entier a une W5-C) ; groupes NOUVEAUX " + newGrp.Count + " (" + kT.Count + " permutations ecrites)");
            cT = null; cD = null;
        }
    }
    static void K3Test() {
        string pt = null, ct = null; string tf = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "..", "W6-R", "textes.txt");
        foreach (string l in File.ReadLines(tf)) { string[] f = l.Split('\t'); if (f[0] == "pt:K3") pt = f[1]; if (f[0] == "ct:K3") ct = f[1]; }
        int n = pt.Length; Console.WriteLine("K3 : clair " + pt.Length + " lettres, chiffre " + ct.Length + " lettres");
        if (ct.Length != n) throw new Exception("longueurs differentes");
        int[] id = new int[n]; for (int i = 0; i < n; i++) id[i] = i; int found = 0;
        for (int mk = 0; mk < 2; mk++) for (int w1 = 2; w1 <= 48; w1++) for (int s1 = 0; s1 < 2; s1++) {
            int[] L1 = RotN(id, n, w1, s1 == 1, mk); found += K3Check(L1, pt, ct, "rot1 w=" + w1 + " s=" + s1 + " mk=" + mk);
            for (int w2 = 2; w2 <= 48; w2++) for (int s2 = 0; s2 < 2; s2++) { int[] L2 = RotN(L1, n, w2, s2 == 1, mk); found += K3Check(L2, pt, ct, "rot2 w1=" + w1 + " s1=" + s1 + " w2=" + w2 + " s2=" + s2 + " mk=" + mk); } }
        Console.WriteLine("K3 : " + found + " rotations trouvees (s=0 horaire, s=1 anti-horaire ; lecture = out[j] = in[L[j]])");
    }
    static int K3Check(int[] L, string pt, string ct, string d) {
        int n = pt.Length; bool a = true, b = true;
        for (int j = 0; j < n && (a || b); j++) { if (ct[j] != pt[L[j]]) a = false; if (pt[j] != ct[L[j]]) b = false; }
        if (a) Console.WriteLine("  TROUVE clair->chiffre : " + d); if (b) Console.WriteLine("  TROUVE chiffre->clair : " + d);
        return (a ? 1 : 0) + (b ? 1 : 0);
    }

    static int Main(string[] args) {
        List<string> A = new List<string>(args);
        string quadFile = "C:\\Users\\utilisateur\\Desktop\\k4-campagne\\work\\W2-P4\\quadgrams.txt";
        while (A.Count > 0 && A[0].Contains("=")) {
            string[] kv = A[0].Split('=');
            if (kv[0] == "quad") quadFile = kv[1];
            A.RemoveAt(0);
        }
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.Idle; } catch (Exception) { }
        Setup(); LoadQuad(quadFile);
        Stopwatch sw = Stopwatch.StartNew();
        Console.Write("construction de l'ensemble E6 ... "); BuildE6(); Console.WriteLine("{0} permutations (avec inverses), {1:F1} s", E6.Count, sw.Elapsed.TotalSeconds);
        string cmd = A.Count > 0 ? A[0] : "sweep";
        if (cmd == "export") { Export(); Console.WriteLine("fini {0:F0} s", sw.Elapsed.TotalSeconds); return 0; }
        if (cmd == "k3test") { K3Test(); return 0; }
        if (cmd == "witness") {
            string plain = ControlPlain();
            Console.WriteLine("clair de controle ({0} lettres) : {1}, cribs {2}/24", plain.Length, plain, KnownLetters(plain));
            int fails = Witness(plain);
            Console.WriteLine("TEMOINS : {0} echecs sur 12 ; {1:F0} s", fails, sw.Elapsed.TotalSeconds);
            return fails;
        }
        if (cmd == "sweep") {
            string fam = A.Count > 1 ? A[1] : null;
            Sweep(fam);
            Console.WriteLine("K4 : balayage termine en {0:F0} s, mysz. motifs={1}", sw.Elapsed.TotalSeconds, mysPatterns);
            Console.Write(Summary());
            double bn, bc; int cand;
            List<Dec> all = DecodeAll(out bn, out bc, out cand);
            Console.WriteLine("  compatibles decodes : {0} ; meilleure note nouvelles = {1:F3} ; meilleure note E6 = {2:F3} ; CANDIDATS (24/24 et > -5.2) = {3}", all.Count, bn, bc, cand);
            int shown = 0;
            foreach (Dec d in all) { if (shown++ >= 15) break; Console.WriteLine("  " + d.text); }
            // meilleures nouvelles seulement
            shown = 0; Console.WriteLine("  -- meilleures parmi les nouvelles :");
            foreach (Dec d in all) { if (d.covered) continue; if (shown++ >= 10) break; Console.WriteLine("  " + d.text); }
            return 0;
        }
        if (cmd == "baseline") {
            int nrep = int.Parse(A[1]); string fam = A.Count > 2 ? A[2] : null;
            Random rng = new Random(777);
            long sumNew = 0, sumCov = 0, sumTot = 0; int maxNew = 0; double bestAny = -99;
            for (int rep = 0; rep < nrep; rep++) {
                char[] c = K4.ToCharArray();
                for (int i = N - 1; i > 0; i--) { int j = rng.Next(i + 1); char t = c[i]; c[i] = c[j]; c[j] = t; }
                SetCT(new string(c));
                Sweep(fam);
                long cn = 0, cc = 0; for (int f = 0; f < 6; f++) { cn += compNew[f]; cc += compCov[f]; }
                double bn, bc; int cand;
                DecodeAll(out bn, out bc, out cand);
                sumNew += cn; sumCov += cc; if (cn > maxNew) maxNew = (int)cn; if (bn > bestAny) bestAny = bn;
                Console.WriteLine("melange {0} : compat nouvelles={1} E6={2} ; meilleure note nouvelles={3:F3} ; candidats={4} ; {5:F0} s", rep, cn, cc, bn, cand, sw.Elapsed.TotalSeconds);
                Console.Out.Flush();
            }
            Console.WriteLine("BASELINE {0} melanges : compat nouvelles moyenne={1:F2} (max {2}) ; compat E6 moyenne={3:F2} ; meilleure note nouvelles tous melanges={4:F3}",
                nrep, (double)sumNew / nrep, maxNew, (double)sumCov / nrep, bestAny);
            return 0;
        }
        return 1;
    }
}

