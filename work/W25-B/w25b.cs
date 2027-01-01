// W25-B w25b.cs : SOLVEUR de la piste W25-B = work/W24-A/w24a.cs ETENDU a la lettre perdue ou ajoutee (delta = +1 / -1, g enumere, configurations dedoublonnees sur g). Test de coherence EXACT.
// A delta = 0 le comportement est celui de w24a.cs (regression : memes comptes). Definitions : work/W25-B/plan.md (indice vrai, source grave d'une lecture AC, retrait d'equation, dedoublonnage).
// Positions gravees 0-indexees ; connues = work/W24-A/connues.txt (24 lettres) ; INDICE VRAI x = pos (pos <= 33), pos + delta (pos >= 63). Flux d : a (0 std, 1 KRYPTOS) x f (0 c-p, 1 c+p).
// Usage (depuis la racine du projet ; priorite basse, 3 fils au plus ; delta=N est optionnel, defaut 0, a placer n'importe ou) :
//   w25b.exe p1tab <formes> <sortie> [delta=N]                         tableau SANS texte, partie 1 (formes F1..F5,R0)
//   w25b.exe p1 <formes> <textes> <prefixe> [fils] [delta=N]          cle a retroaction sur les textes (lignes id<TAB>texte 97 lettres)
//   w25b.exe p2tab <lots> <sortie> [delta=N]                           tableau SANS texte, partie 2 (lots AAA,AAR,AAG,ARR,ARG,AGG,RRR,RRG,RGG ; AA,AR,RR,AG)
//   w25b.exe p2 <lot> <textes> <prefixe> [fils] [limR limG] [delta=N]  trois (ou deux) flux connus ; limR/limG : portee reduite (premieres fenetres / premiers flux Gromark) pour les controles naifs
// Entrees : work/W24-A/connues.txt, fenetres.txt, gr_flux.txt (LUS en place), work/W2-P4/quadgrams.txt, le fichier de textes.
// Sorties : <prefixe>_cnt.tsv (comptes par texte), <prefixe>_hits.tsv (coherents avec lecture), <prefixe>_k4_v4.tsv (coherents de K4 a v >= 4 ; tous les textes si W24_LISTALL=1), <prefixe>_avancement.txt
// Compilation : csc.exe -nologo -optimize+ -platform:x64 -out:w25b.exe w25b.cs
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Text;
using System.Threading;

static class W25
{
    const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
    static string[] ALET = { STD, KA };
    static int[][] AR = new int[2][]; // lettre std (0..25) -> rang dans le tableau
    static int[] KPOS; static int[] KIDX; static int[] KLET = new int[97]; static bool[] ISK = new bool[97]; static int NK = 24; // gravees
    static bool[] ISKT = new bool[100]; static int[] KLETT = new int[100]; // indices vrais
    static int[] SOFL = new int[100]; // nombre de positions connues d'indice vrai < L
    static int DELTA = 0, NTRUE = 97, NGI = 1; static int[] GS = new int[] { 0 };
    static CultureInfo CI = CultureInfo.InvariantCulture;
    static bool LISTALL = Environment.GetEnvironmentVariable("W24_LISTALL") == "1"; // temoins : liste les systemes de tous les textes (comme K4)
    static float[] QT; static float QFLOOR;
    class Txt { public string id; public int[] c = new int[97]; public string s; }

    static int Md(int x) { x %= 26; return x < 0 ? x + 26 : x; }
    static int Pop(uint u) { int c = 0; while (u != 0) { u &= u - 1; c++; } return c; }
    static void Init()
    {
        for (int a = 0; a < 2; a++) { AR[a] = new int[26]; for (int r = 0; r < 26; r++) AR[a][ALET[a][r] - 'A'] = r; }
        for (int i = 0; i < 97; i++) KLET[i] = -1;
        for (int i = 0; i < 100; i++) KLETT[i] = -1;
        var pos = new List<int>();
        foreach (var x in File.ReadAllText("work/W24-A/connues.txt").Trim().Split(',')) { var q = x.Split(':'); int p = int.Parse(q[0]); KLET[p] = q[1][0] - 'A'; ISK[p] = true; pos.Add(p); }
        pos.Sort(); KPOS = pos.ToArray(); NK = KPOS.Length;
    }
    // appele apres lecture de delta : indices vrais, g, masques d'autocle, classes
    static void InitDelta(int delta)
    {
        DELTA = delta; NTRUE = 97 + (delta == 1 ? 1 : delta == -1 ? -1 : 0);
        if (delta == 0) GS = new int[] { 0 }; else { var l = new List<int>(); int hi = delta == 1 ? 63 : 62; for (int g = 34; g <= hi; g++) l.Add(g); GS = l.ToArray(); }
        NGI = GS.Length;
        KIDX = new int[NK]; for (int j = 0; j < NK; j++) { KIDX[j] = KPOS[j] <= 33 ? KPOS[j] : KPOS[j] + delta; ISKT[KIDX[j]] = true; KLETT[KIDX[j]] = KLET[KPOS[j]]; }
        for (int L = 0; L < 100; L++) { int c = 0; foreach (int x in KIDX) if (x < L) c++; SOFL[L] = c; }
        BuildAc();
    }
    // source grave du chiffre VRAI d'indice z pour le g d'indice gi : >= 0 indice grave, -1 = equation retiree (lettre omise), -2 = inexistant
    static int GSrc(int z, int gi)
    {
        if (z < 0) return -2; int s;
        if (DELTA == 0) s = z;
        else { int g = GS[gi]; if (DELTA == 1) { if (z < g) s = z; else if (z == g) return -1; else s = z - 1; } else { if (z < g) s = z; else s = z + 1; } }
        return (s >= 0 && s < 97) ? s : -2;
    }
    static uint[] ACMASK; static byte[][][] CLS; // ACMASK[L*NGI+gi] : bit j si x_j >= L et source existante ; CLS[L][M][gi] : classe du vecteur des sources restreint aux j avec x_j >= M
    static void BuildAc()
    {
        ACMASK = new uint[97 * NGI]; CLS = new byte[97][][];
        for (int L = 1; L <= 96; L++)
        {
            for (int gi = 0; gi < NGI; gi++) { uint m = 0; for (int j = 0; j < NK; j++) if (KIDX[j] >= L && GSrc(KIDX[j] - L, gi) >= 0) m |= 1u << j; ACMASK[L * NGI + gi] = m; }
            CLS[L] = new byte[97][];
            for (int M = L; M <= 96; M++)
            {
                var dict = new Dictionary<string, int>(); var arr = new byte[NGI];
                for (int gi = 0; gi < NGI; gi++)
                {
                    var sb = new StringBuilder(); for (int j = 0; j < NK; j++) if (KIDX[j] >= M) sb.Append(GSrc(KIDX[j] - L, gi)).Append(',');
                    string key = sb.ToString(); int id; if (!dict.TryGetValue(key, out id)) { id = dict.Count; dict[key] = id; } arr[gi] = (byte)id;
                }
                CLS[L][M] = arr;
            }
        }
    }
    // g representatifs des configurations distinctes d'un ensemble de lags (croissants) : dedoublonnage sur les equations de U(Lmax)
    static int RepsFor(int[] lags, int n, int[] reps, int[] seen)
    {
        int M = lags[n - 1], nr = 0;
        for (int gi = 0; gi < NGI; gi++)
        {
            int key = 0; for (int q = 0; q < n; q++) key = key * 64 + CLS[lags[q]][M][gi];
            bool dup = false; for (int r = 0; r < nr; r++) if (seen[r] == key) { dup = true; break; }
            if (!dup) { seen[nr] = key; reps[nr] = gi; nr++; }
        }
        return nr;
    }
    static uint UMask(int[] lags, int n, int gi) { uint u = (uint)((1L << NK) - 1); for (int q = 0; q < n; q++) u &= ACMASK[lags[q] * NGI + gi]; return u; }
    // fenetre de jointure : 9 premieres positions de U ; renvoie le nombre de positions
    static int Window(uint u, int[] wp, out uint wm)
    {
        int nw = 0; wm = 0; for (int j = 0; j < NK && nw < 9; j++) if (((u >> j) & 1) != 0) { wp[nw++] = j; wm |= 1u << j; }
        return nw;
    }
    static void LoadQuad()
    {
        QT = new float[26 * 26 * 26 * 26]; double tot = 0; var rows = new List<KeyValuePair<string, double>>();
        foreach (var l in File.ReadLines("work/W2-P4/quadgrams.txt")) { var f = l.Trim().Split(new[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries); if (f.Length < 2 || f[0].Length != 4) continue; double n = double.Parse(f[1], CI); tot += n; rows.Add(new KeyValuePair<string, double>(f[0], n)); }
        QFLOOR = (float)Math.Log10(0.01 / tot); for (int i = 0; i < QT.Length; i++) QT[i] = QFLOOR;
        foreach (var kv in rows) { string q = kv.Key; int i = (((q[0] - 'A') * 26 + q[1] - 'A') * 26 + q[2] - 'A') * 26 + q[3] - 'A'; QT[i] = (float)Math.Log10(kv.Value / tot); }
    }
    static List<Txt> LoadTexts(string f)
    {
        var res = new List<Txt>();
        foreach (var l in File.ReadLines(f)) { var q = l.Split('\t'); if (q.Length < 2) continue; var s = q[1].Trim(); if (s.Length != 97) continue; var t = new Txt { id = q[0], s = s }; for (int i = 0; i < 97; i++) t.c[i] = s[i] - 'A'; res.Add(t); }
        return res;
    }
    // note de lecture : p[i] = lettre std (0..25) ou -1 (positions GRAVEES) ; fenetres de 4 positions toutes lues, au moins une hors K (strict : aucune dans K)
    static void Score(int[] p, int lo, out int nw, out double mean, out int nws, out double means)
    {
        nw = 0; nws = 0; double s = 0, ss = 0;
        for (int i = lo; i + 3 < 97; i++)
        {
            if (p[i] < 0 || p[i + 1] < 0 || p[i + 2] < 0 || p[i + 3] < 0) continue;
            bool anyK = ISK[i] || ISK[i + 1] || ISK[i + 2] || ISK[i + 3], allK = ISK[i] && ISK[i + 1] && ISK[i + 2] && ISK[i + 3];
            double q = QT[(((p[i] * 26) + p[i + 1]) * 26 + p[i + 2]) * 26 + p[i + 3]];
            if (!allK) { nw++; s += q; }
            if (!anyK) { nws++; ss += q; }
        }
        mean = nw >= 30 ? s / nw : double.NaN; means = nws >= 30 ? ss / nws : double.NaN;
    }
    static string F2(double x) { return double.IsNaN(x) ? "" : x.ToString("0.00", CI); }
    // indice vrai d'une position gravee pour la lecture ; -1 = non lue (positions 34..62 si delta != 0)
    static int TrueOf(int p) { if (DELTA == 0) return p; if (p <= 33) return p; if (p >= 63) return p + DELTA; return -1; }

    // ======================= PARTIE 1 =======================
    class Cell { public int form, L1, L2, mm, N, u, gi, nconf = 1; public int[] eq; }
    // form : 1 F1, 2 F2, 3 F3, 4 F4, 5 F5 ; N : 0 chiffre, 1 clair ; i = indice VRAI
    static bool Xok(int i, int L, int N) { return i - L >= 0 && (N == 0 || ISKT[i - L]); }
    static List<Cell> BuildCells(int form)
    {
        var res = new List<Cell>(); var eq = new List<int>();
        Action<Cell> add = c => { if (eq.Count >= 4) { c.eq = eq.ToArray(); res.Add(c); } };
        if (form == 1 || form == 5)
            for (int N = 0; N < 2; N++) for (int L = 1; L <= 96; L++) { eq.Clear(); for (int i = 1; i < 97; i++) if (ISKT[i] && ISKT[i - 1] && Xok(i, L, N)) eq.Add(i); add(new Cell { form = form, L1 = L, N = N, u = form == 1 ? 3 : 4 }); }
        else if (form == 2)
            for (int N = 0; N < 2; N++) for (int L = 1; L <= 96; L++) { eq.Clear(); for (int i = 2; i < 97; i++) if (ISKT[i] && ISKT[i - 1] && ISKT[i - 2] && Xok(i, L, N)) eq.Add(i); add(new Cell { form = 2, L1 = L, N = N, u = 4 }); }
        else if (form == 3)
        {
            var ms = new List<int>(); for (int m = 2; m <= 12; m++) ms.Add(m); for (int m = 30; m <= 52; m++) ms.Add(m);
            foreach (int m in ms) for (int N = 0; N < 2; N++) for (int L = 1; L <= 96; L++) { eq.Clear(); for (int i = m; i < 97; i++) if (ISKT[i] && ISKT[i - m] && Xok(i, L, N)) eq.Add(i); add(new Cell { form = 3, mm = m, L1 = L, N = N, u = 3 }); }
        }
        else if (form == 4)
            for (int L1 = 1; L1 <= 96; L1++) for (int L2 = 1; L2 <= 12; L2++) { eq.Clear(); for (int i = 1; i < 97; i++) if (ISKT[i] && ISKT[i - 1] && i - L1 >= 0 && i - L2 >= 0 && ISKT[i - L2]) eq.Add(i); add(new Cell { form = 4, L1 = L1, L2 = L2, u = 4 }); }
        return res;
    }
    static bool UsesC(Cell c) { return c.form == 4 || c.N == 0; }
    // configurations : une cellule qui lit le chiffre grave (nature C, ou F4) est repliquee par classe de g (vecteur des sources lues aux equations, -1 = retiree) ; classes a moins de 4 equations ecartees
    static List<Cell> Expand(List<Cell> cells)
    {
        var res = new List<Cell>();
        foreach (var c in cells)
        {
            if (!UsesC(c)) { c.gi = 0; c.nconf = 1; res.Add(c); continue; }
            var seen = new HashSet<string>(); var grp = new List<Cell>();
            for (int gi = 0; gi < NGI; gi++)
            {
                var eqs = new List<int>(); var sb = new StringBuilder();
                foreach (int i in c.eq) { int s = GSrc(i - c.L1, gi); sb.Append(s).Append(','); if (s >= 0) eqs.Add(i); }
                if (!seen.Add(sb.ToString())) continue; if (eqs.Count < 4) continue;
                grp.Add(new Cell { form = c.form, L1 = c.L1, L2 = c.L2, mm = c.mm, N = c.N, u = c.u, gi = gi, eq = eqs.ToArray() });
            }
            foreach (var nc in grp) { nc.nconf = grp.Count; res.Add(nc); }
        }
        return res;
    }
    static string CellName(Cell c)
    {
        string nm = "F" + c.form + "(";
        if (c.form == 3) nm += "m" + c.mm + ",";
        if (c.form == 4) nm += "L1=" + c.L1 + ",L2=" + c.L2 + ")"; else nm += "L" + c.L1 + "," + (c.N == 0 ? "C" : "P") + ")";
        if (DELTA != 0 && UsesC(c)) nm += "@g" + GS[c.gi];
        return nm;
    }
    class FD { public int a, f; public int[] k = new int[100], Ca = new int[100], Pa = new int[100]; }
    static FD MakeFD(Txt t, int a, int f, int gi)
    {
        var d = new FD { a = a, f = f };
        for (int i = 0; i < 100; i++)
        {
            int s = GSrc(i, gi); d.Ca[i] = s >= 0 ? AR[a][t.c[s]] : -1; d.Pa[i] = KLETT[i] < 0 ? -1 : AR[a][KLETT[i]];
            d.k[i] = (KLETT[i] < 0 || d.Ca[i] < 0) ? -1 : (f == 0 ? Md(d.Ca[i] - d.Pa[i]) : Md(d.Ca[i] + d.Pa[i]));
        }
        return d;
    }
    // colonnes : e toujours en derniere colonne (coefficient 1)
    static int Xval(FD d, int i, int L, int N) { return N == 0 ? d.Ca[i - L] : d.Pa[i - L]; }
    static void Row(FD d, Cell c, int i, bool a0, int[] row, out int rhs)
    {
        rhs = d.k[i]; int x = 0;
        switch (c.form)
        {
            case 1: x = Xval(d, i, c.L1, c.N); if (a0) { row[0] = x; row[1] = 1; } else { row[0] = d.k[i - 1]; row[1] = x; row[2] = 1; } break;
            case 2: row[0] = d.k[i - 1]; row[1] = d.k[i - 2]; row[2] = Xval(d, i, c.L1, c.N); row[3] = 1; break;
            case 3: row[0] = d.k[i - c.mm]; row[1] = Xval(d, i, c.L1, c.N); row[2] = 1; break;
            case 4: row[0] = d.k[i - 1]; row[1] = d.Ca[i - c.L1]; row[2] = d.Pa[i - c.L2]; row[3] = 1; break;
            case 5: row[0] = d.k[i - 1]; row[1] = Xval(d, i, c.L1, c.N); row[2] = i % 26; row[3] = 1; break;
        }
    }
    static int RankMod(int[,] M, int m, int u, int p)
    {
        var A = new int[m, u]; for (int i = 0; i < m; i++) for (int j = 0; j < u; j++) A[i, j] = ((M[i, j] % p) + p) % p;
        int r = 0;
        for (int col = 0; col < u && r < m; col++)
        {
            int piv = -1; for (int i = r; i < m; i++) if (A[i, col] != 0) { piv = i; break; }
            if (piv < 0) continue;
            for (int j = 0; j < u; j++) { int t = A[r, j]; A[r, j] = A[piv, j]; A[piv, j] = t; }
            int inv = 1; if (p == 13) { for (int z = 1; z < 13; z++) if (A[r, col] * z % 13 == 1) inv = z; }
            for (int i = r + 1; i < m; i++) if (A[i, col] != 0) { int fct = p == 2 ? 1 : (A[i, col] * inv) % 13; for (int j = 0; j < u; j++) A[i, j] = (((A[i, j] - fct * A[r, j]) % p) + p) % p; }
            r++;
        }
        return r;
    }
    class CellRes { public Cell c; public int a, f, m, r2, r13, v, nsol, nnd; public List<int[]> sols = new List<int[]>(); public bool deg(int[] s, int form, bool a0)
        {
            // retour vrai si la solution est degeneree (pas de retroaction ou pas de texte)
            int fbz, txz;
            if (a0) { return s[0] == 0; } // R0 : seulement "pas de texte" (b = 0) est degenere ; a = 0 est l'hypothese
            switch (form)
            {
                case 1: fbz = s[0] == 0 ? 1 : 0; txz = s[1] == 0 ? 1 : 0; break;
                case 2: fbz = (s[0] == 0 && s[1] == 0) ? 1 : 0; txz = s[2] == 0 ? 1 : 0; break;
                case 3: fbz = s[0] == 0 ? 1 : 0; txz = s[1] == 0 ? 1 : 0; break;
                case 4: fbz = s[0] == 0 ? 1 : 0; txz = (s[1] == 0 && s[2] == 0) ? 1 : 0; break;
                default: fbz = s[0] == 0 ? 1 : 0; txz = s[1] == 0 ? 1 : 0; break;
            }
            return fbz == 1 || txz == 1;
        }
        public string cellInfo; public int[] free; }
    static CellRes SolveCell(FD d, Cell c, bool a0)
    {
        int m = c.eq.Length, u = a0 ? 2 : c.u;
        var M = new int[m, u]; var rhs = new int[m]; var row = new int[4];
        for (int r = 0; r < m; r++) { int rh; Row(d, c, c.eq[r], a0, row, out rh); rhs[r] = rh; for (int j = 0; j < u; j++) M[r, j] = row[j]; }
        int r2 = RankMod(M, m, u, 2), r13 = RankMod(M, m, u, 13); int v = m - Math.Max(r2, r13);
        var res = new CellRes { c = c, a = d.a, f = d.f, m = m, r2 = r2, r13 = r13, v = v };
        if (v < 4) return res;
        int nf = u - 1; long total = 1; for (int j = 0; j < nf; j++) total *= 26;
        var x = new int[nf];
        for (long q = 0; q < total; q++)
        {
            long qq = q; for (int j = 0; j < nf; j++) { x[j] = (int)(qq % 26); qq /= 26; }
            int e = rhs[0]; for (int j = 0; j < nf; j++) e -= M[0, j] * x[j]; e = Md(e);
            bool ok = true;
            for (int r = 1; r < m && ok; r++) { int s = e; for (int j = 0; j < nf; j++) s += M[r, j] * x[j]; if (Md(s - rhs[r]) != 0) ok = false; }
            if (!ok) continue;
            var sol = new int[u]; for (int j = 0; j < nf; j++) sol[j] = x[j]; sol[u - 1] = e;
            res.nsol++;
            // pour R0 la solution est (b,e) : degeneree si b = 0
            bool dg = res.deg(a0 ? new int[] { sol[0] } : sol, c.form, a0);
            if (!dg) res.nnd++;
            if (res.sols.Count < 12) res.sols.Add(sol);
        }
        return res;
    }
    // lecture directe : propagation en avant de la recurrence en indices VRAIS (g representatif), lecture en positions gravees
    static string ReadP1(FD d, Cell c, int[] sol, bool a0, out int nw, out double mean, out int nws, out double means)
    {
        var kk = (int[])d.k.Clone(); var PP = (int[])d.Pa.Clone();
        for (int i = 0; i < NTRUE; i++)
        {
            if (kk[i] >= 0) continue;
            int a = a0 ? 0 : sol[0]; int val = -1; bool ok = true;
            Func<int, int> K = j => { if (j < 0 || kk[j] < 0) { ok = false; return 0; } return kk[j]; };
            Func<int, int, int> X = (L, N) => { int j = i - L; if (j < 0) { ok = false; return 0; } if (N == 0) { if (d.Ca[j] < 0) { ok = false; return 0; } return d.Ca[j]; } if (PP[j] < 0) { ok = false; return 0; } return PP[j]; };
            switch (c.form)
            {
                case 1: if (a0) val = sol[0] * X(c.L1, c.N) + sol[1]; else val = a * K(i - 1) + sol[1] * X(c.L1, c.N) + sol[2]; break;
                case 2: val = sol[0] * K(i - 1) + sol[1] * K(i - 2) + sol[2] * X(c.L1, c.N) + sol[3]; break;
                case 3: val = sol[0] * K(i - c.mm) + sol[1] * X(c.L1, c.N) + sol[2]; break;
                case 4: { int j1 = i - c.L1, j2 = i - c.L2; if (j1 < 0 || j2 < 0 || PP[j2] < 0 || d.Ca[j1] < 0) { ok = false; break; } val = sol[0] * K(i - 1) + sol[1] * d.Ca[j1] + sol[2] * PP[j2] + sol[3]; break; }
                case 5: val = sol[0] * K(i - 1) + sol[1] * X(c.L1, c.N) + sol[2] * (i % 26) + sol[3]; break;
            }
            if (!ok) continue;
            kk[i] = Md(val); if (d.Ca[i] >= 0) PP[i] = d.f == 0 ? Md(d.Ca[i] - kk[i]) : Md(kk[i] - d.Ca[i]);
        }
        var sb = new StringBuilder(); var st = new int[97];
        for (int p = 0; p < 97; p++) { int i = TrueOf(p); if (i < 0 || i >= NTRUE || PP[i] < 0) { st[p] = -1; sb.Append('.'); } else { st[p] = ALET[d.a][PP[i]] - 'A'; sb.Append(ALET[d.a][PP[i]]); } }
        Score(st, 0, out nw, out mean, out nws, out means);
        return sb.ToString();
    }
    static string[] FNAMES = { "F1", "F2", "F3", "F4", "F5", "R0" };
    static void P1Tab(string formes, string outf)
    {
        var sb = new StringBuilder();
        sb.AppendLine("# W25-B tableau SANS texte, partie 1, delta " + DELTA + " : par forme, cellules par flux (structure + configurations de g), v generique = m - u ; 4 flux ; attendu hasard generique = somme 26^-(m-u) sur v >= 6");
        sb.AppendLine("forme\tcellules_structure\tcellules_avec_configurations\tcellules_x4_flux\tcellules_x4_testables(v>=6)\tattendu_hasard_generique_x4(v>=6)\tm_max\tv_gen_max\tinconnues");
        foreach (var fm in formes.Split(','))
        {
            bool a0 = fm == "R0"; int form = a0 ? 1 : int.Parse(fm.Substring(1)); var st = BuildCells(form); var cells = Expand(st);
            int u = a0 ? 2 : st.Count > 0 ? st[0].u : 0; int n6 = 0; double ex = 0; int mmax = 0;
            foreach (var c in cells) { int v = c.eq.Length - u; if (c.eq.Length > mmax) mmax = c.eq.Length; if (v >= 6) { n6++; ex += Math.Pow(26, -v); } }
            sb.AppendLine(fm + "\t" + st.Count + "\t" + cells.Count + "\t" + cells.Count * 4 + "\t" + n6 * 4 + "\t" + (ex * 4).ToString("0.00e+00", CI) + "\t" + mmax + "\t" + (mmax - u) + "\t" + u);
        }
        File.WriteAllText(outf, sb.ToString()); Console.Write(sb.ToString());
    }
    static void P1Run(string formes, string textsf, string prefix, int threads)
    {
        var texts = LoadTexts(textsf); LoadQuad();
        var fl = formes.Split(',');
        var cnt = new StringBuilder(); var hits = new StringBuilder();
        cnt.AppendLine("texte\tforme\tcellules_enumerees(v>=4)\tcellules_testables(v>=6)\tattendu_hasard(v>=6,approx)\tcoherentes_nondeg_v4..v23 (20 valeurs)\tcoherentes_deg_seules_v4..v23");
        hits.AppendLine("texte\tforme\tcellule\tflux\tm\tr2\tr13\tv\tnsol\tnondeg\tlibre\tsolutions(a,b,..,e)\tfen\tnote\tfen_strict\tnote_strict\tlecture");
        var sw = Stopwatch.StartNew(); long ncellstotal = 0;
        foreach (var fm in fl)
        {
            bool a0 = fm == "R0"; int form = a0 ? 1 : int.Parse(fm.Substring(1)); var cells = Expand(BuildCells(form));
            var lines = new string[texts.Count]; var hl = new List<string>[texts.Count]; long[] ncell = new long[texts.Count];
            int next = 0; var thr = new List<Thread>();
            for (int th = 0; th < threads; th++)
            {
                var T = new Thread(() =>
                {
                    while (true)
                    {
                        int ti; lock (lines) { ti = next++; } if (ti >= texts.Count) break;
                        var t = texts[ti]; var cons = new int[24]; var dgo = new int[24]; int n4 = 0, n6 = 0; double ex = 0; var hh = new List<string>();
                        for (int a = 0; a < 2; a++) for (int f = 0; f < 2; f++)
                        {
                            var fds = new FD[NGI];
                            foreach (var c in cells)
                            {
                                if (fds[c.gi] == null) fds[c.gi] = MakeFD(t, a, f, c.gi); var d = fds[c.gi];
                                var r = SolveCell(d, c, a0); ncell[ti]++;
                                if (r.v < 4) continue; n4++;
                                if (r.v >= 6) { n6++; ex += Math.Pow(2, -(r.m - r.r2)) * Math.Pow(13, -(r.m - r.r13)); }
                                if (r.nsol == 0) continue;
                                int vv = Math.Min(r.v, 23);
                                if (r.nnd > 0) cons[vv]++; else dgo[vv]++;
                                bool isK4 = t.id == "K4" || LISTALL;
                                if ((r.v >= 6 && r.nnd > 0) || (isK4 && r.v >= 4) || r.v >= 6)
                                {
                                    bool libre = Math.Max(r.r2, r.r13) == (a0 ? 2 : c.u) && r.r2 == r.r13 && r.nsol == 1;
                                    var ss = new StringBuilder(); foreach (var s in r.sols) ss.Append("(" + string.Join(",", s) + ")");
                                    string lect = ""; int nw = 0, nws = 0; double mean = double.NaN, means = double.NaN;
                                    if (r.v >= 6 && r.nnd > 0)
                                    {
                                        double bm = -99; string bl = "";
                                        foreach (var s in r.sols) { bool dg = r.deg(a0 ? new int[] { s[0] } : s, c.form, a0); if (dg) continue; int w1, w2; double m1, m2; string rd = ReadP1(d, c, s, a0, out w1, out m1, out w2, out m2); if (bl == "" || (!double.IsNaN(m1) && m1 > bm)) { bm = double.IsNaN(m1) ? -99 : m1; bl = rd; nw = w1; mean = m1; nws = w2; means = m2; } }
                                        lect = bl;
                                    }
                                    hh.Add(t.id + "\t" + fm + "\t" + CellName(c) + "\ta" + a + (f == 0 ? "c-p" : "c+p") + "\t" + r.m + "\t" + r.r2 + "\t" + r.r13 + "\t" + r.v + "\t" + r.nsol + "\t" + r.nnd + "\t" + (libre ? "LIBRE" : "FORCEE") + "\t" + ss + "\t" + nw + "\t" + F2(mean) + "\t" + nws + "\t" + F2(means) + "\t" + lect);
                                }
                            }
                        }
                        var sb2 = new StringBuilder(); sb2.Append(t.id + "\t" + fm + "\t" + n4 + "\t" + n6 + "\t" + ex.ToString("0.00e+00", CI) + "\t");
                        for (int v = 4; v < 24; v++) sb2.Append(cons[v] + (v < 23 ? " " : "")); sb2.Append("\t"); for (int v = 4; v < 24; v++) sb2.Append(dgo[v] + (v < 23 ? " " : ""));
                        lines[ti] = sb2.ToString(); hl[ti] = hh;
                    }
                });
                T.Priority = ThreadPriority.BelowNormal; T.Start(); thr.Add(T);
            }
            foreach (var T in thr) T.Join();
            for (int ti = 0; ti < texts.Count; ti++) { cnt.AppendLine(lines[ti]); foreach (var h in hl[ti]) hits.AppendLine(h); ncellstotal += ncell[ti]; }
            File.AppendAllText(prefix + "_avancement.txt", DateTime.Now.ToString("HH:mm:ss") + " forme " + fm + " finie, " + sw.Elapsed.TotalSeconds.ToString("0.0", CI) + " s, cellules resolues (tous textes) " + ncellstotal + "\n");
        }
        File.WriteAllText(prefix + "_cnt.tsv", cnt.ToString()); File.WriteAllText(prefix + "_hits.tsv", hits.ToString());
    }

    // ======================= PARTIE 2 =======================
    static int NR, NG; static byte[][] WIN; static byte[][] GRD; static string[] GRID;
    static byte[][] RKRAW = new byte[2][]; static byte[] GRRAW; static int LIMR = -1, LIMG = -1;
    const ulong C26 = 0x1A1A1A1A1A1A1A1AUL, C66 = 0x6666666666666666UL, C80 = 0x8080808080808080UL;
    static ulong Sub(ulong x, ulong y) { ulong t = x + C26 - y; ulong ge = ((t + C66) & C80) >> 7; return t - ge * 26; }
    static void LoadStreams(bool needR, bool needG)
    {
        if (needR)
        {
            var w = new List<byte[]>();
            foreach (var l in File.ReadLines("work/W24-A/fenetres.txt")) { if (l.Length != 97) continue; var b = new byte[97]; for (int i = 0; i < 97; i++) b[i] = (byte)(l[i] - 'A'); w.Add(b); }
            if (LIMR > 0 && LIMR < w.Count) w.RemoveRange(LIMR, w.Count - LIMR);
            WIN = w.ToArray(); NR = WIN.Length;
            for (int a = 0; a < 2; a++) { RKRAW[a] = new byte[NR * NK]; for (int q = 0; q < NR; q++) for (int j = 0; j < NK; j++) RKRAW[a][q * NK + j] = (byte)AR[a][WIN[q][KIDX[j]]]; }
        }
        if (needG)
        {
            var g = new List<byte[]>(); var ids = new List<string>();
            foreach (var l in File.ReadLines("work/W24-A/gr_flux.txt")) { var q = l.Split('\t'); if (q.Length < 2 || q[1].Length != 97) continue; var b = new byte[97]; for (int i = 0; i < 97; i++) b[i] = (byte)(q[1][i] - '0'); g.Add(b); ids.Add(q[0]); }
            if (LIMG > 0 && LIMG < g.Count) { g.RemoveRange(LIMG, g.Count - LIMG); ids.RemoveRange(LIMG, ids.Count - LIMG); }
            GRD = g.ToArray(); GRID = ids.ToArray(); NG = GRD.Length; GRRAW = new byte[NG * NK];
            for (int q = 0; q < NG; q++) for (int j = 0; j < NK; j++) GRRAW[q * NK + j] = GRD[q][KIDX[j]];
        }
    }
    // cle d'un vecteur (valeurs 0..25 pour j dans la fenetre, deja signees) : differences a la premiere position de la fenetre (au plus 8)
    static ulong Pack(int[] w, int[] wp, int nw)
    {
        ulong k = 0; for (int t = 1; t < nw; t++) k |= (ulong)Md(w[wp[t]] - w[wp[0]]) << (8 * (t - 1));
        return k;
    }
    class Tab
    {
        public ulong[] hk; public int[] hv; public int mask; public int[] next; public ulong[] bits;
        public Tab(ulong[] keys, bool[] valid)
        {
            int n = keys.Length; int sz = 1; while (sz < 2 * n + 2) sz <<= 1; hk = new ulong[sz]; hv = new int[sz]; mask = sz - 1; next = new int[n]; bits = new ulong[1 << 18];
            for (int i = 0; i < n; i++)
            {
                if (valid != null && !valid[i]) continue; ulong key = keys[i]; int h = (int)((key * 0x9E3779B97F4A7C15UL) >> 20) & mask;
                while (hv[h] != 0 && hk[h] != key) h = (h + 1) & mask;
                if (hv[h] == 0) { hk[h] = key; next[i] = -1; } else next[i] = hv[h] - 1; hv[h] = i + 1;
                ulong hb = ((key & 0xFFFFFFFFFFUL) * 0x9E3779B97F4A7C15UL) >> 40; bits[hb >> 6] |= 1UL << (int)(hb & 63);
            }
        }
        public bool Maybe(ulong key) { ulong hb = ((key & 0xFFFFFFFFFFUL) * 0x9E3779B97F4A7C15UL) >> 40; return (bits[hb >> 6] >> (int)(hb & 63) & 1) != 0; }
        public int Head(ulong key) { int h = (int)((key * 0x9E3779B97F4A7C15UL) >> 20) & mask; while (hv[h] != 0) { if (hk[h] == key) return hv[h] - 1; h = (h + 1) & mask; } return -1; }
    }
    // une reference de flux : type 0 AC (idx = L, gi = configuration), 1 RK (idx = fenetre), 2 GR (idx = flux) ; sg +1/-1
    struct Ref { public int type, idx, sg, gi; }
    class TextCtx
    {
        public Txt t; public int a; public byte[] acval; // [(L*NGI+gi)*NK + j], valide si le bit j de ACMASK[L*NGI+gi] est positionne
        public int[] d = new int[24]; // flux d aux positions connues
        public int f;
    }
    static void SetCtx(TextCtx x, Txt t, int a, int f)
    {
        x.t = t; x.a = a; x.f = f; if (x.acval == null) x.acval = new byte[97 * NGI * NK];
        for (int L = 1; L <= 96; L++) for (int gi = 0; gi < NGI; gi++) for (int j = 0; j < NK; j++)
        {
            int s = ((ACMASK[L * NGI + gi] >> j) & 1) != 0 ? GSrc(KIDX[j] - L, gi) : -1;
            x.acval[(L * NGI + gi) * NK + j] = s >= 0 ? (byte)AR[a][t.c[s]] : (byte)0;
        }
        for (int j = 0; j < NK; j++) { int Ca = AR[a][t.c[KPOS[j]]], Pa = AR[a][KLET[KPOS[j]]]; x.d[j] = f == 0 ? Md(Ca - Pa) : Md(Ca + Pa); }
    }
    static int Val(TextCtx x, Ref r, int j)
    {
        int v = r.type == 0 ? x.acval[(r.idx * NGI + r.gi) * NK + j] : r.type == 1 ? RKRAW[x.a][r.idx * NK + j] : GRRAW[r.idx * NK + j];
        return r.sg > 0 ? v : (26 - v) % 26;
    }
    // verifie un systeme sur U ; rend v = n-1 si coherent (c dans cOut), sinon -1
    static int Verify(TextCtx x, Ref[] refs, int nref, uint u, int n, out int cOut)
    {
        cOut = 0; int c0 = 0; bool first = true;
        for (int j = 0; j < NK; j++)
        {
            if (((u >> j) & 1) == 0) continue;
            int y = x.d[j]; for (int q = 0; q < nref; q++) y -= Val(x, refs[q], j); y = Md(y);
            if (first) { c0 = y; first = false; } else if (y != c0) return -1;
        }
        cOut = c0; return n - 1;
    }
    static string RefName(Ref r)
    {
        string s = r.type == 0 ? "AC" + r.idx : r.type == 1 ? "RK" + r.idx : GRID[r.idx];
        return s + (r.sg > 0 ? "+" : "-");
    }
    // lecture directe d'un systeme coherent (v >= 6) : positions gravees lues (0-33, 63-96 si delta != 0), indice vrai, g representatif
    static string ReadP2(TextCtx x, Ref[] refs, int nref, int c, int lmax, out int nw, out double mean, out int nws, out double means, out bool knownOk)
    {
        var st = new int[97]; var sb = new StringBuilder(); knownOk = true;
        for (int p = 0; p < 97; p++)
        {
            int i = TrueOf(p); bool rd = i >= lmax && i >= 0;
            int dv = c;
            for (int qq = 0; qq < nref && rd; qq++)
            {
                var r = refs[qq]; int v = 0;
                if (r.type == 0) { int s = GSrc(i - r.idx, r.gi); if (s < 0) rd = false; else v = AR[x.a][x.t.c[s]]; }
                else if (i >= 97) rd = false;
                else if (r.type == 1) v = AR[x.a][WIN[r.idx][i]]; else v = GRD[r.idx][i];
                dv += r.sg > 0 ? v : -v;
            }
            if (!rd) { st[p] = -1; sb.Append('.'); continue; }
            dv = Md(dv); int Ci = AR[x.a][x.t.c[p]]; int Pr = x.f == 0 ? Md(Ci - dv) : Md(dv - Ci);
            int L = ALET[x.a][Pr] - 'A'; st[p] = L; sb.Append((char)('A' + L));
            if (ISK[p] && KLET[p] != L) knownOk = false;
        }
        Score(st, 0, out nw, out mean, out nws, out means);
        return sb.ToString();
    }

    class LotState
    {
        public string lot; public int nAC, nR, nG; public int nt; public long[,] hist; // [texte, v]
        public List<string> k4lines = new List<string>(); public int k4cap = 200000; public long k4v4over = 0;
        public List<string> hitlines = new List<string>(); public long hitover = 0;
        public List<Txt> texts; public long probes = 0; public long degcount = 0; public bool hasTab;
    }
    static LotState LS;
    static void Record(TextCtx x, int ti, Ref[] refs, int nref, uint u, int v, int c)
    {
        bool deg = false; for (int q = 0; q < nref; q++) if (refs[q].type == 2 && refs[q].idx == 0) deg = true;
        int lmax = 0; bool anyAC = false; for (int q = 0; q < nref; q++) if (refs[q].type == 0) { anyAC = true; if (refs[q].idx > lmax) lmax = refs[q].idx; }
        bool isK4 = x.t.id == "K4" || LISTALL;
        string name = null;
        if (isK4 || v >= 6)
        {
            var sb = new StringBuilder(); for (int q = 0; q < nref; q++) { if (q > 0) sb.Append('|'); sb.Append(RefName(refs[q])); } if (DELTA != 0 && anyAC) { int gi = 0; for (int q = 0; q < nref; q++) if (refs[q].type == 0) gi = refs[q].gi; sb.Append("@g" + GS[gi]); } name = sb.ToString();
        }
        lock (LS)
        {
            LS.hist[ti, Math.Min(v, 23)]++;
            if (deg) LS.degcount++;
            if (isK4)
            {
                if (v >= 5 || LS.k4lines.Count < LS.k4cap) LS.k4lines.Add(x.t.id + "\ta" + x.a + (x.f == 0 ? "c-p" : "c+p") + "\tc=" + c + "\tv=" + v + "\tn=" + (v + 1) + "\t" + name + (deg ? "\tDEG" : ""));
                else LS.k4v4over++;
            }
        }
        if (v >= 6)
        {
            int nw, nws; double mean, means; bool kok;
            string rd = ReadP2(x, refs, nref, c, lmax, out nw, out mean, out nws, out means, out kok);
            string line = x.t.id + "\ta" + x.a + (x.f == 0 ? "c-p" : "c+p") + "\tc=" + c + "\tv=" + v + "\t" + name + "\t" + nw + "\t" + F2(mean) + "\t" + nws + "\t" + F2(means) + "\t" + (kok ? "connues_ok" : "connues_non") + (deg ? "\tDEG" : "") + "\t" + rd;
            lock (LS) { if (LS.hitlines.Count < 300000) LS.hitlines.Add(line); else LS.hitover++; }
        }
    }

    class GroupData
    {
        public int a; public ulong[] keyR, keyG; public Tab tabR, tabG; public bool[] validG; public int nitemR, nitemG; public int[] wp; public int nw;
    }
    static GroupData BuildGroup(int a, uint wmask, LotState L)
    {
        var g = new GroupData { a = a }; g.wp = new int[9]; g.nw = 0; for (int j = 0; j < NK && g.nw < 9; j++) if (((wmask >> j) & 1) != 0) g.wp[g.nw++] = j;
        if (L.nR > 0)
        {
            g.nitemR = NR * 2; g.keyR = new ulong[g.nitemR]; var w = new int[NK];
            for (int q = 0; q < NR; q++) for (int sg = 0; sg < 2; sg++) { for (int t = 0; t < g.nw; t++) { int j = g.wp[t]; int v = RKRAW[a][q * NK + j]; w[j] = sg == 0 ? v : (26 - v) % 26; } g.keyR[q * 2 + sg] = Pack(w, g.wp, g.nw); }
            g.tabR = new Tab(g.keyR, null);
        }
        if (L.nG > 0)
        {
            g.nitemG = NG * 2; g.keyG = new ulong[g.nitemG]; g.validG = new bool[g.nitemG]; var w = new int[NK];
            for (int q = 0; q < NG; q++) for (int sg = 0; sg < 2; sg++) { for (int t = 0; t < g.nw; t++) { int j = g.wp[t]; int v = GRRAW[q * NK + j]; w[j] = sg == 0 ? v : (26 - v) % 26; } g.keyG[q * 2 + sg] = Pack(w, g.wp, g.nw); g.validG[q * 2 + sg] = !(q == 0 && sg == 1); }
            g.tabG = new Tab(g.keyG, g.validG);
        }
        return g;
    }
    static ulong ACKey(TextCtx x, int L, int gi, int sg, int[] wp, int nw) { var w = new int[NK]; for (int t = 0; t < nw; t++) { int j = wp[t]; int v = x.acval[(L * NGI + gi) * NK + j]; w[j] = sg > 0 ? v : (26 - v) % 26; } return Pack(w, wp, nw); }

    // lags du groupe s
    static List<int> LagsOf(int s) { var l = new List<int>(); for (int k = 1; k <= 96; k++) if (SOFL[k] == s) l.Add(k); return l; }
    // masques de fenetre (variantes) des systemes a autocle d'un groupe s, pour les lots a table : texte-independant
    static List<uint> VariantsOf(LotState L, int s)
    {
        var set = new SortedDictionary<uint, int>(); var reps = new int[40]; var seen = new int[40]; var lags = new int[3]; var wp = new int[9]; uint wm;
        var Ls = LagsOf(s);
        if (L.nAC == 1) foreach (int L1 in Ls) { lags[0] = L1; int nr = RepsFor(lags, 1, reps, seen); for (int ri = 0; ri < nr; ri++) { uint u = UMask(lags, 1, reps[ri]); if (Pop(u) - 1 < 4) continue; Window(u, wp, out wm); set[wm] = 1; } }
        else if (L.nAC == 2) foreach (int L2 in Ls) for (int L1 = 1; L1 < L2; L1++) { lags[0] = L1; lags[1] = L2; int nr = RepsFor(lags, 2, reps, seen); for (int ri = 0; ri < nr; ri++) { uint u = UMask(lags, 2, reps[ri]); if (Pop(u) - 1 < 4) continue; Window(u, wp, out wm); set[wm] = 1; } }
        var res = new List<uint>(); foreach (var kv in set) res.Add(kv.Key); return res;
    }

    // execute une tache (texte, f) pour un groupe (a, s) et une variante de fenetre
    static void RunTask(LotState L, GroupData g, TextCtx x, int ti, int s, uint variant)
    {
        long probes = 0;
        var refs = new Ref[3]; int c; var reps = new int[40]; var seen = new int[40]; var lags = new int[3]; var wp = new int[9]; uint wm;
        var Ls = LagsOf(s);
        // ---- lots avec AC
        if (L.nAC == 3)
        {
            foreach (int L3 in Ls) for (int L2 = 2; L2 < L3; L2++) for (int L1 = 1; L1 < L2; L1++)
            {
                lags[0] = L1; lags[1] = L2; lags[2] = L3; int nr = RepsFor(lags, 3, reps, seen);
                for (int ri = 0; ri < nr; ri++)
                {
                    int gi = reps[ri]; uint u = UMask(lags, 3, gi); int n = Pop(u); if (n - 1 < 4) continue;
                    for (int sm = 0; sm < 8; sm++)
                    {
                        refs[0] = new Ref { type = 0, idx = L1, gi = gi, sg = (sm & 1) == 0 ? 1 : -1 }; refs[1] = new Ref { type = 0, idx = L2, gi = gi, sg = (sm & 2) == 0 ? 1 : -1 }; refs[2] = new Ref { type = 0, idx = L3, gi = gi, sg = (sm & 4) == 0 ? 1 : -1 };
                        probes++; int vv = Verify(x, refs, 3, u, n, out c); if (vv >= 0) Record(x, ti, refs, 3, u, vv, c);
                    }
                }
            }
        }
        else if (L.nAC == 2 && L.nR + L.nG == 0)
        {
            foreach (int L2 in Ls) for (int L1 = 1; L1 < L2; L1++)
            {
                lags[0] = L1; lags[1] = L2; int nr = RepsFor(lags, 2, reps, seen);
                for (int ri = 0; ri < nr; ri++)
                {
                    int gi = reps[ri]; uint u = UMask(lags, 2, gi); int n = Pop(u); if (n - 1 < 4) continue;
                    for (int sm = 0; sm < 4; sm++)
                    {
                        refs[0] = new Ref { type = 0, idx = L1, gi = gi, sg = (sm & 1) == 0 ? 1 : -1 }; refs[1] = new Ref { type = 0, idx = L2, gi = gi, sg = (sm & 2) == 0 ? 1 : -1 };
                        probes++; int vv = Verify(x, refs, 2, u, n, out c); if (vv >= 0) Record(x, ti, refs, 2, u, vv, c);
                    }
                }
            }
        }
        else if (L.nAC == 2)
        {
            bool tr = L.nR == 1; Tab tab = tr ? g.tabR : g.tabG; int ztype = tr ? 1 : 2;
            foreach (int L2 in Ls) for (int L1 = 1; L1 < L2; L1++)
            {
                lags[0] = L1; lags[1] = L2; int nr = RepsFor(lags, 2, reps, seen);
                for (int ri = 0; ri < nr; ri++)
                {
                    int gi = reps[ri]; uint u = UMask(lags, 2, gi); int n = Pop(u); if (n - 1 < 4) continue; Window(u, wp, out wm); if (wm != variant) continue;
                    ulong Td = Pack(x.d, wp, g.nw);
                    for (int sm = 0; sm < 4; sm++)
                    {
                        int s1 = (sm & 1) == 0 ? 1 : -1, s2 = (sm & 2) == 0 ? 1 : -1;
                        ulong key = Sub(Sub(Td, ACKey(x, L1, gi, s1, g.wp, g.nw)), ACKey(x, L2, gi, s2, g.wp, g.nw)); probes++;
                        if (!tab.Maybe(key)) continue;
                        for (int it = tab.Head(key); it >= 0; it = tab.next[it])
                        {
                            if (!tr && !g.validG[it]) continue;
                            refs[0] = new Ref { type = 0, idx = L1, gi = gi, sg = s1 }; refs[1] = new Ref { type = 0, idx = L2, gi = gi, sg = s2 }; refs[2] = new Ref { type = ztype, idx = it >> 1, sg = (it & 1) == 0 ? 1 : -1 };
                            int vv = Verify(x, refs, 3, u, n, out c); if (vv >= 0) Record(x, ti, refs, 3, u, vv, c);
                        }
                    }
                }
            }
        }
        else if (L.nAC == 1)
        {
            string rem = (L.nR == 2 ? "RR" : L.nR == 1 && L.nG == 1 ? "RG" : L.nG == 2 ? "GG" : L.nR == 1 ? "R" : "G");
            foreach (int L1 in Ls)
            {
                lags[0] = L1; int nr = RepsFor(lags, 1, reps, seen);
                for (int ri = 0; ri < nr; ri++)
                {
                    int gi = reps[ri]; uint u = UMask(lags, 1, gi); int n = Pop(u); if (n - 1 < 4) continue; Window(u, wp, out wm); if (wm != variant) continue;
                    ulong Td = Pack(x.d, wp, g.nw);
                    for (int sgn = 0; sgn < 2; sgn++)
                    {
                        int s1 = sgn == 0 ? 1 : -1; ulong k0 = Sub(Td, ACKey(x, L1, gi, s1, g.wp, g.nw));
                        if (rem.Length == 1)
                        {
                            bool tr = rem == "R"; Tab tab = tr ? g.tabR : g.tabG; probes++;
                            if (!tab.Maybe(k0)) continue;
                            for (int it = tab.Head(k0); it >= 0; it = tab.next[it])
                            {
                                if (!tr && !g.validG[it]) continue;
                                refs[0] = new Ref { type = 0, idx = L1, gi = gi, sg = s1 }; refs[1] = new Ref { type = tr ? 1 : 2, idx = it >> 1, sg = (it & 1) == 0 ? 1 : -1 };
                                int vv = Verify(x, refs, 2, u, n, out c); if (vv >= 0) Record(x, ti, refs, 2, u, vv, c);
                            }
                        }
                        else
                        {
                            bool yR = rem[0] == 'R', zR = rem[1] == 'R'; ulong[] ykeys = yR ? g.keyR : g.keyG; Tab tab = zR ? g.tabR : g.tabG; bool ordered = yR == zR; int ny = ykeys.Length;
                            for (int j = 0; j < ny; j++)
                            {
                                if (!yR && !g.validG[j]) continue; ulong key = Sub(k0, ykeys[j]); probes++;
                                if (!tab.Maybe(key)) continue;
                                for (int it = tab.Head(key); it >= 0; it = tab.next[it])
                                {
                                    if (!zR && !g.validG[it]) continue;
                                    if (ordered) { if (it <= j || (it >> 1) == (j >> 1)) continue; }
                                    refs[0] = new Ref { type = 0, idx = L1, gi = gi, sg = s1 }; refs[1] = new Ref { type = yR ? 1 : 2, idx = j >> 1, sg = (j & 1) == 0 ? 1 : -1 }; refs[2] = new Ref { type = zR ? 1 : 2, idx = it >> 1, sg = (it & 1) == 0 ? 1 : -1 };
                                    int vv = Verify(x, refs, 3, u, n, out c); if (vv >= 0) Record(x, ti, refs, 3, u, vv, c);
                                }
                            }
                        }
                    }
                }
            }
        }
        else
        {
            // pas d'AC : RR (2 flux), RRR, RRG, RGG ; U = les 24 positions
            uint u = (uint)((1L << NK) - 1); int n = NK; ulong Td = Pack(x.d, g.wp, g.nw);
            ulong[] rk = g.keyR; int nn = rk == null ? 0 : rk.Length;
            if (L.nR == 1 && L.nG == 2)
            {
                ulong[] gk = g.keyG; int ng2 = gk.Length;
                for (int i = 0; i < nn; i++)
                {
                    ulong k0 = Sub(Td, rk[i]);
                    for (int j = 0; j < ng2; j++)
                    {
                        if (!g.validG[j]) continue; ulong key = Sub(k0, gk[j]); probes++;
                        if (!g.tabG.Maybe(key)) continue;
                        for (int it = g.tabG.Head(key); it >= 0; it = g.tabG.next[it])
                        {
                            if (!g.validG[it] || it <= j || (it >> 1) == (j >> 1)) continue;
                            refs[0] = new Ref { type = 1, idx = i >> 1, sg = (i & 1) == 0 ? 1 : -1 }; refs[1] = new Ref { type = 2, idx = j >> 1, sg = (j & 1) == 0 ? 1 : -1 }; refs[2] = new Ref { type = 2, idx = it >> 1, sg = (it & 1) == 0 ? 1 : -1 };
                            int vv = Verify(x, refs, 3, u, n, out c); if (vv >= 0) Record(x, ti, refs, 3, u, vv, c);
                        }
                    }
                }
            }
            else if (L.nR == 2 && L.nG == 0)
            {
                for (int i = 0; i < nn; i++)
                {
                    ulong k0 = Sub(Td, rk[i]); probes++;
                    if (!g.tabR.Maybe(k0)) continue;
                    for (int it = g.tabR.Head(k0); it >= 0; it = g.tabR.next[it])
                    {
                        if (it <= i || (it >> 1) == (i >> 1)) continue;
                        refs[0] = new Ref { type = 1, idx = i >> 1, sg = (i & 1) == 0 ? 1 : -1 }; refs[1] = new Ref { type = 1, idx = it >> 1, sg = (it & 1) == 0 ? 1 : -1 };
                        int vv = Verify(x, refs, 2, u, n, out c); if (vv >= 0) Record(x, ti, refs, 2, u, vv, c);
                    }
                }
            }
            else
            {
                bool zR = L.nG == 0; Tab tab = zR ? g.tabR : g.tabG;
                for (int i = 0; i < nn; i++)
                {
                    ulong k0 = Sub(Td, rk[i]);
                    for (int j = i + 1; j < nn; j++)
                    {
                        if ((j >> 1) == (i >> 1)) continue; ulong key = Sub(k0, rk[j]); probes++;
                        if (!tab.Maybe(key)) continue;
                        for (int it = tab.Head(key); it >= 0; it = tab.next[it])
                        {
                            if (zR) { if (it <= j || (it >> 1) == (j >> 1) || (it >> 1) == (i >> 1)) continue; }
                            else if (!g.validG[it]) continue;
                            refs[0] = new Ref { type = 1, idx = i >> 1, sg = (i & 1) == 0 ? 1 : -1 }; refs[1] = new Ref { type = 1, idx = j >> 1, sg = (j & 1) == 0 ? 1 : -1 }; refs[2] = new Ref { type = zR ? 1 : 2, idx = it >> 1, sg = (it & 1) == 0 ? 1 : -1 };
                            int vv = Verify(x, refs, 3, u, n, out c); if (vv >= 0) Record(x, ti, refs, 3, u, vv, c);
                        }
                    }
                }
            }
        }
        Interlocked.Add(ref LS.probes, probes);
    }
    static void P2Run(string lot, string textsf, string prefix, int threads)
    {
        LoadQuad(); var texts = LoadTexts(textsf);
        var L = new LotState { lot = lot, texts = texts }; foreach (char ch in lot) { if (ch == 'A') L.nAC++; else if (ch == 'R') L.nR++; else if (ch == 'G') L.nG++; }
        L.hasTab = (L.nR + L.nG) > 0 && !(L.nAC == 2 && L.nR + L.nG == 0);
        LS = L; L.hist = new long[texts.Count, 24];
        LoadStreams(L.nR > 0, L.nG > 0);
        var sw = Stopwatch.StartNew();
        var slist = new List<int>(); if (L.nAC == 0) slist.Add(0); else for (int s = 0; s <= 19; s++) slist.Add(s);
        for (int a = 0; a < 2; a++)
            foreach (int s in slist)
            {
                if (L.nAC > 0 && LagsOf(s).Count == 0) continue;
                var variants = new List<uint>();
                if (L.nAC == 0) variants.Add(0x1FFu); else if (L.nAC == 3 || (L.nAC == 2 && L.nR + L.nG == 0)) variants.Add(uint.MaxValue); else variants = VariantsOf(L, s);
                foreach (uint variant in variants)
                {
                    GroupData g = (variant == uint.MaxValue) ? new GroupData { a = a, wp = new int[9] } : BuildGroup(a, variant, L);
                    int ntask = texts.Count * 2; int next = 0; var thr = new List<Thread>(); int aa = a, ss = s;
                    for (int th = 0; th < threads; th++)
                    {
                        var T = new Thread(() =>
                        {
                            var x = new TextCtx();
                            while (true) { int q; lock (thr) { q = next++; } if (q >= ntask) break; int ti = q / 2, f = q % 2; SetCtx(x, texts[ti], aa, f); RunTask(L, g, x, ti, ss, variant); }
                        });
                        T.Priority = ThreadPriority.BelowNormal; T.Start(); thr.Add(T);
                    }
                    foreach (var T in thr) T.Join();
                }
                File.AppendAllText(prefix + "_avancement.txt", DateTime.Now.ToString("HH:mm:ss") + " lot " + lot + " a" + a + " s" + s + " fini (" + variants.Count + " variantes), " + sw.Elapsed.TotalSeconds.ToString("0.0", CI) + " s, recherches " + L.probes + "\n");
            }
        var cnt = new StringBuilder(); cnt.AppendLine("texte\tv\tsystemes_coherents");
        for (int ti = 0; ti < texts.Count; ti++) for (int v = 4; v < 24; v++) if (L.hist[ti, v] > 0) cnt.AppendLine(texts[ti].id + "\t" + v + "\t" + L.hist[ti, v]);
        for (int ti = 0; ti < texts.Count; ti++) cnt.AppendLine(texts[ti].id + "\ttotal_v>=4\t" + SumFrom(L.hist, ti, 4));
        File.WriteAllText(prefix + "_cnt.tsv", cnt.ToString());
        File.WriteAllText(prefix + "_k4_v4.tsv", "# K4 coherents v>=4 (v=4 limite a " + L.k4cap + " lignes, depassement " + L.k4v4over + ")\n" + string.Join("\n", L.k4lines.ToArray()) + "\n");
        File.WriteAllText(prefix + "_hits.tsv", "texte\tflux\tc\tv\tsysteme\tfen\tnote\tfen_strict\tnote_strict\tconnues\t[DEG]\tlecture (hits non listes au-dela de 300000 : " + L.hitover + ")\n" + string.Join("\n", L.hitlines.ToArray()) + "\n");
        File.AppendAllText(prefix + "_avancement.txt", DateTime.Now.ToString("HH:mm:ss") + " FINI lot " + lot + " delta " + DELTA + ", " + sw.Elapsed.TotalSeconds.ToString("0.0", CI) + " s, recherches " + L.probes + ", systemes DEG " + L.degcount + "\n");
    }
    static long SumFrom(long[,] h, int ti, int v0) { long s = 0; for (int v = v0; v < 24; v++) s += h[ti, v]; return s; }

    static double Choose(double n, int k) { double r = 1; for (int i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; }
    // tableau SANS texte : systemes par texte (4 flux), par v (v = n - 1), testables, attendu par hasard ; configurations d'autocle comptees
    static void P2Tab(string lots, string outf)
    {
        var sb = new StringBuilder();
        sb.AppendLine("# W25-B tableau SANS texte, partie 2, delta " + DELTA + " : par lot, systemes par texte (4 flux, configurations de g dedoublonnees), repartition par v (v = n-1, n = positions utilisables), testables (v>=6), attendu hasard = somme N_v * 26^-v");
        sb.AppendLine("lot\tconfigs_AC(ensembles de lags x classes)\tsystemes_total_par_texte\tsystemes_utilisables(v>=4)\tsystemes_testables(v>=6)\tattendu_hasard(v>=6)\tattendu_hasard(v=4,5)\tN_par_v (v:N)");
        double nr = 17430.0, ng = 221082.0;
        var reps = new int[40]; var seen = new int[40]; var lags = new int[3];
        foreach (var lot in lots.Split(','))
        {
            int nA = 0, nR = 0, nG = 0; foreach (char ch in lot) { if (ch == 'A') nA++; else if (ch == 'R') nR++; else nG++; }
            double other = 1; if (nR > 0) other *= Choose(nr, nR) * Math.Pow(2, nR); if (nG > 0) other *= (nG == 1 ? ng * 2 - 1 : Choose(ng, nG) * 4 - 2 * (ng - 1));
            var byV = new SortedDictionary<int, double>(); double nconf = 0;
            if (nA == 0) { int v = NK - 1; byV[v] = 1; nconf = 1; }
            else if (nA == 1) { for (int L1 = 1; L1 <= 96; L1++) { lags[0] = L1; int k = RepsFor(lags, 1, reps, seen); for (int r = 0; r < k; r++) { int v = Pop(UMask(lags, 1, reps[r])) - 1; if (v < 4) continue; nconf++; double c; byV.TryGetValue(v, out c); byV[v] = c + 2; } } }
            else if (nA == 2) { for (int L2 = 2; L2 <= 96; L2++) for (int L1 = 1; L1 < L2; L1++) { lags[0] = L1; lags[1] = L2; int k = RepsFor(lags, 2, reps, seen); for (int r = 0; r < k; r++) { int v = Pop(UMask(lags, 2, reps[r])) - 1; if (v < 4) continue; nconf++; double c; byV.TryGetValue(v, out c); byV[v] = c + 4; } } }
            else { for (int L3 = 3; L3 <= 96; L3++) for (int L2 = 2; L2 < L3; L2++) for (int L1 = 1; L1 < L2; L1++) { lags[0] = L1; lags[1] = L2; lags[2] = L3; int k = RepsFor(lags, 3, reps, seen); for (int r = 0; r < k; r++) { int v = Pop(UMask(lags, 3, reps[r])) - 1; if (v < 4) continue; nconf++; double c; byV.TryGetValue(v, out c); byV[v] = c + 8; } } }
            double tot4 = 0, tot6 = 0, ex6 = 0, ex45 = 0; var vs = new StringBuilder(); var keys = new List<int>(byV.Keys);
            foreach (int v in keys) { double N = byV[v] * other * 4; byV[v] = N; tot4 += N; if (v >= 6) { tot6 += N; ex6 += N * Math.Pow(26, -v); } else ex45 += N * Math.Pow(26, -v); vs.Append(v + ":" + N.ToString("0.00e+00", CI) + " "); }
            sb.AppendLine(lot + "\t" + nconf.ToString("0", CI) + "\t" + tot4.ToString("0.00e+00", CI) + "\t" + tot4.ToString("0.00e+00", CI) + "\t" + tot6.ToString("0.00e+00", CI) + "\t" + ex6.ToString("0.00e+00", CI) + "\t" + ex45.ToString("0.00e+00", CI) + "\t" + vs.ToString().Trim());
        }
        File.WriteAllText(outf, sb.ToString()); Console.Write(sb.ToString());
    }

    static void Main(string[] argv)
    {
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch { }
        int delta = 0; var al = new List<string>(); foreach (var s in argv) { if (s.StartsWith("delta=")) delta = int.Parse(s.Substring(6)); else al.Add(s); }
        var args = al.ToArray();
        Init(); InitDelta(delta);
        string mode = args[0];
        if (mode == "p1tab") P1Tab(args[1], args[2]);
        else if (mode == "p1") P1Run(args[1], args[2], args[3], args.Length > 4 ? Math.Min(3, int.Parse(args[4])) : 3);
        else if (mode == "p2tab") P2Tab(args[1], args[2]);
        else if (mode == "p2") { if (args.Length > 6) { LIMR = int.Parse(args[5]); LIMG = int.Parse(args[6]); } P2Run(args[1], args[2], args[3], args.Length > 4 ? Math.Min(3, int.Parse(args[4])) : 3); }
        else Console.WriteLine("mode inconnu");
    }
}
