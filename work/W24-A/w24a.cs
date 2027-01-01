// W24-A w24a.cs : SOLVEUR de la piste W24-A (cle a retroaction ; trois flux connus sans cle libre). Test de coherence EXACT.
// Positions 0-indexees ; connues K = work/W24-A/connues.txt (24 lettres). Flux d : a (0 std, 1 KRYPTOS) x f (0 c-p, 1 c+p). Voir plan.md pour toutes les definitions.
// Usage (depuis la racine du projet ; priorite basse, 3 fils au plus) :
//   w24a.exe p1tab <formes> <sortie>                          tableau SANS texte, partie 1 (formes : F1,F2,F3,F4,F5,R0 separees par des virgules)
//   w24a.exe p1 <formes> <textes> <prefixe> [fils]            partie 1 sur les textes (lignes id<TAB>texte 97 lettres)
//   w24a.exe p2tab <lots> <sortie>                            tableau SANS texte, partie 2 (lots : AAA,AAR,ARR,RRR,AAG,ARG,RRG,AGG ; regressions AA,AR,RR,AG)
//   w24a.exe p2 <lot> <textes> <prefixe> [fils] [limR limG]   partie 2 ; limR/limG : portee reduite (premieres fenetres / premiers flux Gromark) pour les controles naifs
// Entrees : work/W24-A/connues.txt, fenetres.txt, gr_flux.txt, work/W2-P4/quadgrams.txt, le fichier de textes.
// Sorties : <prefixe>_cnt.tsv (comptes par texte), <prefixe>_hits.tsv (coherents avec lecture), <prefixe>_k4_v4.tsv (partie 2 : coherents de K4 a v >= 4), <prefixe>_avancement.txt
// Compilation : csc.exe -nologo -optimize+ -platform:x64 -out:w24a.exe w24a.cs
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Text;
using System.Threading;

static class W24
{
    const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
    static string[] ALET = { STD, KA };
    static int[][] AR = new int[2][]; // lettre std (0..25) -> rang dans le tableau
    static int[] KPOS; static int[] KLET = new int[97]; static bool[] ISK = new bool[97]; static int NK = 24;
    static int[] SOFL = new int[98]; // nombre de positions connues < L
    static CultureInfo CI = CultureInfo.InvariantCulture;
    static bool LISTALL = Environment.GetEnvironmentVariable("W24_LISTALL") == "1"; // temoins : liste les systemes de tous les textes (comme K4)
    static float[] QT; static float QFLOOR;
    class Txt { public string id; public int[] c = new int[97]; public string s; }

    static int Md(int x) { x %= 26; return x < 0 ? x + 26 : x; }
    static void Init()
    {
        for (int a = 0; a < 2; a++) { AR[a] = new int[26]; for (int r = 0; r < 26; r++) AR[a][ALET[a][r] - 'A'] = r; }
        for (int i = 0; i < 97; i++) KLET[i] = -1;
        var pos = new List<int>();
        foreach (var x in File.ReadAllText("work/W24-A/connues.txt").Trim().Split(',')) { var q = x.Split(':'); int p = int.Parse(q[0]); KLET[p] = q[1][0] - 'A'; ISK[p] = true; pos.Add(p); }
        pos.Sort(); KPOS = pos.ToArray(); NK = KPOS.Length;
        for (int L = 0; L <= 97; L++) { int c = 0; foreach (int p in KPOS) if (p < L) c++; SOFL[L] = c; }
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
    // note de lecture : p[i] = lettre std (0..25) ou -1 ; fenetres de 4 positions toutes lues, au moins une hors K (strict : aucune dans K)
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

    // ======================= PARTIE 1 =======================
    class Cell { public int form, L1, L2, mm, N, u; public int[] eq; }
    // form : 1 F1, 2 F2, 3 F3, 4 F4, 5 F5 ; N : 0 chiffre, 1 clair
    static bool Xok(int i, int L, int N) { return i - L >= 0 && (N == 0 || ISK[i - L]); }
    static List<Cell> BuildCells(int form)
    {
        var res = new List<Cell>(); var eq = new List<int>();
        Action<Cell> add = c => { if (eq.Count >= 4) { c.eq = eq.ToArray(); res.Add(c); } };
        if (form == 1 || form == 5)
            for (int N = 0; N < 2; N++) for (int L = 1; L <= 96; L++) { eq.Clear(); for (int i = 1; i < 97; i++) if (ISK[i] && ISK[i - 1] && Xok(i, L, N)) eq.Add(i); add(new Cell { form = form, L1 = L, N = N, u = form == 1 ? 3 : 4 }); }
        else if (form == 2)
            for (int N = 0; N < 2; N++) for (int L = 1; L <= 96; L++) { eq.Clear(); for (int i = 2; i < 97; i++) if (ISK[i] && ISK[i - 1] && ISK[i - 2] && Xok(i, L, N)) eq.Add(i); add(new Cell { form = 2, L1 = L, N = N, u = 4 }); }
        else if (form == 3)
        {
            var ms = new List<int>(); for (int m = 2; m <= 12; m++) ms.Add(m); for (int m = 30; m <= 52; m++) ms.Add(m);
            foreach (int m in ms) for (int N = 0; N < 2; N++) for (int L = 1; L <= 96; L++) { eq.Clear(); for (int i = m; i < 97; i++) if (ISK[i] && ISK[i - m] && Xok(i, L, N)) eq.Add(i); add(new Cell { form = 3, mm = m, L1 = L, N = N, u = 3 }); }
        }
        else if (form == 4)
            for (int L1 = 1; L1 <= 96; L1++) for (int L2 = 1; L2 <= 12; L2++) { eq.Clear(); for (int i = 1; i < 97; i++) if (ISK[i] && ISK[i - 1] && i - L1 >= 0 && i - L2 >= 0 && ISK[i - L2]) eq.Add(i); add(new Cell { form = 4, L1 = L1, L2 = L2, u = 4 }); }
        return res;
    }
    static string CellName(Cell c)
    {
        string nm = "F" + c.form + "(";
        if (c.form == 3) nm += "m" + c.mm + ",";
        if (c.form == 4) nm += "L1=" + c.L1 + ",L2=" + c.L2 + ")"; else nm += "L" + c.L1 + "," + (c.N == 0 ? "C" : "P") + ")";
        return nm;
    }
    class FD { public int a, f; public int[] k = new int[97], Ca = new int[97], Pa = new int[97]; }
    static FD MakeFD(Txt t, int a, int f)
    {
        var d = new FD { a = a, f = f };
        for (int i = 0; i < 97; i++)
        {
            d.Ca[i] = AR[a][t.c[i]]; d.Pa[i] = KLET[i] < 0 ? -1 : AR[a][KLET[i]];
            d.k[i] = KLET[i] < 0 ? -1 : (f == 0 ? Md(d.Ca[i] - d.Pa[i]) : Md(d.Ca[i] + d.Pa[i]));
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
    // lecture directe : propagation en avant de la recurrence
    static string ReadP1(FD d, Cell c, int[] sol, bool a0, out int nw, out double mean, out int nws, out double means)
    {
        var kk = (int[])d.k.Clone(); var PP = (int[])d.Pa.Clone();
        for (int i = 0; i < 97; i++)
        {
            if (kk[i] >= 0) continue;
            int a = a0 ? 0 : sol[0]; int val = -1; bool ok = true;
            Func<int, int> K = j => { if (j < 0 || kk[j] < 0) { ok = false; return 0; } return kk[j]; };
            Func<int, int, int> X = (L, N) => { int j = i - L; if (j < 0) { ok = false; return 0; } if (N == 0) return d.Ca[j]; if (PP[j] < 0) { ok = false; return 0; } return PP[j]; };
            switch (c.form)
            {
                case 1: if (a0) val = sol[0] * X(c.L1, c.N) + sol[1]; else val = a * K(i - 1) + sol[1] * X(c.L1, c.N) + sol[2]; break;
                case 2: val = sol[0] * K(i - 1) + sol[1] * K(i - 2) + sol[2] * X(c.L1, c.N) + sol[3]; break;
                case 3: val = sol[0] * K(i - c.mm) + sol[1] * X(c.L1, c.N) + sol[2]; break;
                case 4: { int j1 = i - c.L1, j2 = i - c.L2; if (j1 < 0 || j2 < 0 || PP[j2] < 0) { ok = false; break; } val = sol[0] * K(i - 1) + sol[1] * d.Ca[j1] + sol[2] * PP[j2] + sol[3]; break; }
                case 5: val = sol[0] * K(i - 1) + sol[1] * X(c.L1, c.N) + sol[2] * (i % 26) + sol[3]; break;
            }
            if (!ok) continue;
            kk[i] = Md(val); PP[i] = d.f == 0 ? Md(d.Ca[i] - kk[i]) : Md(kk[i] - d.Ca[i]);
        }
        var sb = new StringBuilder(); var st = new int[97];
        for (int i = 0; i < 97; i++) { if (PP[i] < 0) { st[i] = -1; sb.Append('.'); } else { st[i] = ALET[d.a][PP[i]] - 'A'; sb.Append(ALET[d.a][PP[i]]); } }
        Score(st, 0, out nw, out mean, out nws, out means);
        return sb.ToString();
    }
    static string[] FNAMES = { "F1", "F2", "F3", "F4", "F5", "R0" };
    static void P1Tab(string formes, string outf)
    {
        var sb = new StringBuilder();
        sb.AppendLine("# W24-A tableau SANS texte, partie 1 : par forme, cellules par flux (structure des equations seule), v generique = m - u ; 4 flux ; attendu hasard generique = somme 26^-(m-u) sur v >= 6");
        sb.AppendLine("forme\tcellules_structure\tcellules_x4_flux\tcellules_x4_testables(v>=6)\tattendu_hasard_generique_x4(v>=6)\tm_max\tv_gen_max\tinconnues");
        foreach (var fm in formes.Split(','))
        {
            bool a0 = fm == "R0"; int form = a0 ? 1 : int.Parse(fm.Substring(1)); var cells = BuildCells(form);
            int u = a0 ? 2 : cells.Count > 0 ? cells[0].u : 0; int n6 = 0; double ex = 0; int mmax = 0;
            foreach (var c in cells) { int v = c.eq.Length - u; if (c.eq.Length > mmax) mmax = c.eq.Length; if (v >= 6) { n6++; ex += Math.Pow(26, -v); } }
            sb.AppendLine(fm + "\t" + cells.Count + "\t" + cells.Count * 4 + "\t" + n6 * 4 + "\t" + (ex * 4).ToString("0.00e+00", CI) + "\t" + mmax + "\t" + (mmax - u) + "\t" + u);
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
            bool a0 = fm == "R0"; int form = a0 ? 1 : int.Parse(fm.Substring(1)); var cells = BuildCells(form);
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
                            var d = MakeFD(t, a, f);
                            foreach (var c in cells)
                            {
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
            for (int a = 0; a < 2; a++) { RKRAW[a] = new byte[NR * NK]; for (int q = 0; q < NR; q++) for (int j = 0; j < NK; j++) RKRAW[a][q * NK + j] = (byte)AR[a][WIN[q][KPOS[j]]]; }
        }
        if (needG)
        {
            var g = new List<byte[]>(); var ids = new List<string>();
            foreach (var l in File.ReadLines("work/W24-A/gr_flux.txt")) { var q = l.Split('\t'); if (q.Length < 2 || q[1].Length != 97) continue; var b = new byte[97]; for (int i = 0; i < 97; i++) b[i] = (byte)(q[1][i] - '0'); g.Add(b); ids.Add(q[0]); }
            if (LIMG > 0 && LIMG < g.Count) { g.RemoveRange(LIMG, g.Count - LIMG); ids.RemoveRange(LIMG, ids.Count - LIMG); }
            GRD = g.ToArray(); GRID = ids.ToArray(); NG = GRD.Length; GRRAW = new byte[NG * NK];
            for (int q = 0; q < NG; q++) for (int j = 0; j < NK; j++) GRRAW[q * NK + j] = GRD[q][KPOS[j]];
        }
    }
    // cle d'un vecteur (valeurs 0..25 pour j = s..NK-1, deja signees) : 8 premieres differences a la premiere position utilisable
    static ulong Pack(int[] w, int s)
    {
        ulong k = 0; int ne = Math.Min(8, NK - 1 - s);
        for (int t = 1; t <= ne; t++) k |= (ulong)Md(w[s + t] - w[s]) << (8 * (t - 1));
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
    // une reference de flux : type 0 AC (idx = L), 1 RK (idx = fenetre), 2 GR (idx = flux) ; sg +1/-1
    struct Ref { public int type, idx, sg; }
    class TextCtx
    {
        public Txt t; public int a; public byte[] acraw = new byte[97 * 24]; // [L*NK + j], valide si KPOS[j] >= L
        public int[] d = new int[24]; // flux d aux positions connues, pour f = 0 et 1 (rempli par SetF)
        public int f;
    }
    static void SetCtx(TextCtx x, Txt t, int a, int f)
    {
        x.t = t; x.a = a; x.f = f;
        for (int L = 1; L <= 96; L++) for (int j = 0; j < NK; j++) x.acraw[L * NK + j] = KPOS[j] >= L ? (byte)AR[a][t.c[KPOS[j] - L]] : (byte)0;
        for (int j = 0; j < NK; j++) { int Ca = AR[a][t.c[KPOS[j]]], Pa = AR[a][KLET[KPOS[j]]]; x.d[j] = f == 0 ? Md(Ca - Pa) : Md(Ca + Pa); }
    }
    static int Val(TextCtx x, Ref r, int j)
    {
        int v = r.type == 0 ? x.acraw[r.idx * NK + j] : r.type == 1 ? RKRAW[x.a][r.idx * NK + j] : GRRAW[r.idx * NK + j];
        return r.sg > 0 ? v : (26 - v) % 26;
    }
    // verifie un systeme sur U(s) ; rend v = n-1 si coherent (c dans cOut), sinon -1
    static int Verify(TextCtx x, Ref[] refs, int nref, int s, out int cOut)
    {
        cOut = 0; int c0 = 0;
        for (int j = s; j < NK; j++)
        {
            int y = x.d[j]; for (int q = 0; q < nref; q++) y -= Val(x, refs[q], j); y = Md(y);
            if (j == s) c0 = y; else if (y != c0) return -1;
        }
        cOut = c0; return NK - s - 1;
    }
    static string RefName(Ref r)
    {
        string s = r.type == 0 ? "AC" + r.idx : r.type == 1 ? "RK" + r.idx : GRID[r.idx];
        return s + (r.sg > 0 ? "+" : "-");
    }
    class Rec { public string text; public int a, f, c, v, s; public Ref[] refs; }
    // lecture directe d'un systeme coherent (v >= 6)
    static string ReadP2(TextCtx x, Ref[] refs, int nref, int c, int lmax, out int nw, out double mean, out int nws, out double means, out bool knownOk)
    {
        var st = new int[97]; var sb = new StringBuilder(); knownOk = true;
        for (int i = 0; i < 97; i++)
        {
            if (i < lmax) { st[i] = -1; sb.Append('.'); continue; }
            int dv = c;
            for (int qq = 0; qq < nref; qq++)
            {
                var r = refs[qq];
                int v; if (r.type == 0) v = AR[x.a][x.t.c[i - r.idx]]; else if (r.type == 1) v = AR[x.a][WIN[r.idx][i]]; else v = GRD[r.idx][i];
                dv += r.sg > 0 ? v : -v;
            }
            dv = Md(dv); int Ci = AR[x.a][x.t.c[i]]; int Pr = x.f == 0 ? Md(Ci - dv) : Md(dv - Ci);
            int L = ALET[x.a][Pr] - 'A'; st[i] = L; sb.Append((char)('A' + L));
            if (ISK[i] && KLET[i] != L) knownOk = false;
        }
        Score(st, 0, out nw, out mean, out nws, out means);
        return sb.ToString();
    }
    static Ref[] SliceRefs(Ref[] r, int n) { var o = new Ref[n]; Array.Copy(r, o, n); return o; }

    class LotState
    {
        public string lot; public int nAC, nR, nG; public int nt; public long[,] hist; // [texte, v]
        public List<string> k4lines = new List<string>(); public int k4cap = 200000; public long k4v4over = 0;
        public List<string> hitlines = new List<string>(); public long hitover = 0;
        public List<Txt> texts; public long probes = 0; public long degcount = 0;
    }
    static LotState LS;
    static void Record(TextCtx x, int ti, Ref[] refs, int nref, int s, int v, int c)
    {
        bool deg = false; for (int q = 0; q < nref; q++) if (refs[q].type == 2 && refs[q].idx == 0) deg = true;
        int lmax = 0; for (int q = 0; q < nref; q++) if (refs[q].type == 0 && refs[q].idx > lmax) lmax = refs[q].idx;
        bool isK4 = x.t.id == "K4" || LISTALL;
        string name = null;
        if (isK4 || v >= 6)
        {
            var sb = new StringBuilder(); for (int q = 0; q < nref; q++) { if (q > 0) sb.Append('|'); sb.Append(RefName(refs[q])); } name = sb.ToString();
        }
        lock (LS)
        {
            LS.hist[ti, Math.Min(v, 23)]++;
            if (deg) LS.degcount++;
            if (isK4)
            {
                if (v >= 5 || LS.k4lines.Count < LS.k4cap) LS.k4lines.Add(x.t.id + "\ta" + x.a + (x.f == 0 ? "c-p" : "c+p") + "\tc=" + c + "\tv=" + v + "\tn=" + (NK - s) + "\t" + name + (deg ? "\tDEG" : ""));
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
    static int[] TmpVec(TextCtx x, Ref r, int s) { var w = new int[NK]; for (int j = s; j < NK; j++) w[j] = Val(x, r, j); return w; }

    class GroupData
    {
        public int a, s; public ulong[] keyR, keyG; public Tab tabR, tabG; public bool[] validG; public int nitemR, nitemG;
    }
    static GroupData BuildGroup(int a, int s, LotState L)
    {
        var g = new GroupData { a = a, s = s };
        if (L.nR > 0)
        {
            g.nitemR = NR * 2; g.keyR = new ulong[g.nitemR]; var w = new int[NK];
            for (int q = 0; q < NR; q++) for (int sg = 0; sg < 2; sg++) { for (int j = s; j < NK; j++) { int v = RKRAW[a][q * NK + j]; w[j] = sg == 0 ? v : (26 - v) % 26; } g.keyR[q * 2 + sg] = Pack(w, s); }
            g.tabR = new Tab(g.keyR, null);
        }
        if (L.nG > 0)
        {
            g.nitemG = NG * 2; g.keyG = new ulong[g.nitemG]; g.validG = new bool[g.nitemG]; var w = new int[NK];
            for (int q = 0; q < NG; q++) for (int sg = 0; sg < 2; sg++) { for (int j = s; j < NK; j++) { int v = GRRAW[q * NK + j]; w[j] = sg == 0 ? v : (26 - v) % 26; } g.keyG[q * 2 + sg] = Pack(w, s); g.validG[q * 2 + sg] = !(q == 0 && sg == 1); }
            g.tabG = new Tab(g.keyG, g.validG);
        }
        return g;
    }
    static ulong DKey(TextCtx x, int s) { return Pack(x.d, s); }
    static ulong ACKey(TextCtx x, int L, int sg, int s) { var w = new int[NK]; for (int j = s; j < NK; j++) { int v = x.acraw[L * NK + j]; w[j] = sg > 0 ? v : (26 - v) % 26; } return Pack(w, s); }

    // execute une tache (texte, f) pour un groupe (a, s)
    static void RunTask(LotState L, GroupData g, TextCtx x, int ti)
    {
        int s = g.s; int v = NK - 1 - s; long probes = 0;
        var refs = new Ref[3]; int c;
        ulong Td = DKey(x, s);
        var Ls = new List<int>(); for (int l = 1; l <= 96; l++) if (SOFL[l] == s) Ls.Add(l);
        string comp = L.lot;
        // ---- lots avec AC
        if (L.nAC == 3)
        {
            foreach (int L3 in Ls) for (int L2 = 2; L2 < L3; L2++) for (int L1 = 1; L1 < L2; L1++) for (int sm = 0; sm < 8; sm++)
            {
                refs[0] = new Ref { type = 0, idx = L1, sg = (sm & 1) == 0 ? 1 : -1 }; refs[1] = new Ref { type = 0, idx = L2, sg = (sm & 2) == 0 ? 1 : -1 }; refs[2] = new Ref { type = 0, idx = L3, sg = (sm & 4) == 0 ? 1 : -1 };
                probes++; int vv = Verify(x, refs, 3, s, out c); if (vv >= 0) Record(x, ti, refs, 3, s, vv, c);
            }
        }
        else if (L.nAC == 2 && L.nR + L.nG == 0)
        {
            foreach (int L2 in Ls) for (int L1 = 1; L1 < L2; L1++) for (int sm = 0; sm < 4; sm++)
            {
                refs[0] = new Ref { type = 0, idx = L1, sg = (sm & 1) == 0 ? 1 : -1 }; refs[1] = new Ref { type = 0, idx = L2, sg = (sm & 2) == 0 ? 1 : -1 };
                probes++; int vv = Verify(x, refs, 2, s, out c); if (vv >= 0) Record(x, ti, refs, 2, s, vv, c);
            }
        }
        else if (L.nAC == 2)
        {
            bool tr = L.nR == 1; Tab tab = tr ? g.tabR : g.tabG; int ztype = tr ? 1 : 2;
            foreach (int L2 in Ls) for (int L1 = 1; L1 < L2; L1++) for (int sm = 0; sm < 4; sm++)
            {
                int s1 = (sm & 1) == 0 ? 1 : -1, s2 = (sm & 2) == 0 ? 1 : -1;
                ulong key = Sub(Sub(Td, ACKey(x, L1, s1, s)), ACKey(x, L2, s2, s)); probes++;
                if (!tab.Maybe(key)) continue;
                for (int it = tab.Head(key); it >= 0; it = tab.next[it])
                {
                    if (!tr && !g.validG[it]) continue;
                    refs[0] = new Ref { type = 0, idx = L1, sg = s1 }; refs[1] = new Ref { type = 0, idx = L2, sg = s2 }; refs[2] = new Ref { type = ztype, idx = it >> 1, sg = (it & 1) == 0 ? 1 : -1 };
                    int vv = Verify(x, refs, 3, s, out c); if (vv >= 0) Record(x, ti, refs, 3, s, vv, c);
                }
            }
        }
        else if (L.nAC == 1)
        {
            string rem = (L.nR == 2 ? "RR" : L.nR == 1 && L.nG == 1 ? "RG" : L.nG == 2 ? "GG" : L.nR == 1 ? "R" : "G");
            foreach (int L1 in Ls) for (int sgn = 0; sgn < 2; sgn++)
            {
                int s1 = sgn == 0 ? 1 : -1; ulong k0 = Sub(Td, ACKey(x, L1, s1, s));
                if (rem.Length == 1)
                {
                    bool tr = rem == "R"; Tab tab = tr ? g.tabR : g.tabG; probes++;
                    if (!tab.Maybe(k0)) continue;
                    for (int it = tab.Head(k0); it >= 0; it = tab.next[it])
                    {
                        if (!tr && !g.validG[it]) continue;
                        refs[0] = new Ref { type = 0, idx = L1, sg = s1 }; refs[1] = new Ref { type = tr ? 1 : 2, idx = it >> 1, sg = (it & 1) == 0 ? 1 : -1 };
                        int vv = Verify(x, refs, 2, s, out c); if (vv >= 0) Record(x, ti, refs, 2, s, vv, c);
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
                            refs[0] = new Ref { type = 0, idx = L1, sg = s1 }; refs[1] = new Ref { type = yR ? 1 : 2, idx = j >> 1, sg = (j & 1) == 0 ? 1 : -1 }; refs[2] = new Ref { type = zR ? 1 : 2, idx = it >> 1, sg = (it & 1) == 0 ? 1 : -1 };
                            int vv = Verify(x, refs, 3, s, out c); if (vv >= 0) Record(x, ti, refs, 3, s, vv, c);
                        }
                    }
                }
            }
        }
        else
        {
            // pas d'AC : RR (2 flux), RRR, RRG, RGG
            ulong[] rk = g.keyR; int n = rk.Length;
            if (L.nR == 1 && L.nG == 2)
            {
                ulong[] gk = g.keyG; int ng2 = gk.Length;
                for (int i = 0; i < n; i++)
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
                            int vv = Verify(x, refs, 3, s, out c); if (vv >= 0) Record(x, ti, refs, 3, s, vv, c);
                        }
                    }
                }
            }
            else if (L.nR == 2 && L.nG == 0)
            {
                for (int i = 0; i < n; i++)
                {
                    ulong k0 = Sub(Td, rk[i]); probes++;
                    if (!g.tabR.Maybe(k0)) continue;
                    for (int it = g.tabR.Head(k0); it >= 0; it = g.tabR.next[it])
                    {
                        if (it <= i || (it >> 1) == (i >> 1)) continue;
                        refs[0] = new Ref { type = 1, idx = i >> 1, sg = (i & 1) == 0 ? 1 : -1 }; refs[1] = new Ref { type = 1, idx = it >> 1, sg = (it & 1) == 0 ? 1 : -1 };
                        int vv = Verify(x, refs, 2, s, out c); if (vv >= 0) Record(x, ti, refs, 2, s, vv, c);
                    }
                }
            }
            else
            {
                bool zR = L.nG == 0; Tab tab = zR ? g.tabR : g.tabG;
                for (int i = 0; i < n; i++)
                {
                    ulong k0 = Sub(Td, rk[i]);
                    for (int j = i + 1; j < n; j++)
                    {
                        if ((j >> 1) == (i >> 1)) continue; ulong key = Sub(k0, rk[j]); probes++;
                        if (!tab.Maybe(key)) continue;
                        for (int it = tab.Head(key); it >= 0; it = tab.next[it])
                        {
                            if (zR) { if (it <= j || (it >> 1) == (j >> 1) || (it >> 1) == (i >> 1)) continue; }
                            else if (!g.validG[it]) continue;
                            refs[0] = new Ref { type = 1, idx = i >> 1, sg = (i & 1) == 0 ? 1 : -1 }; refs[1] = new Ref { type = 1, idx = j >> 1, sg = (j & 1) == 0 ? 1 : -1 }; refs[2] = new Ref { type = zR ? 1 : 2, idx = it >> 1, sg = (it & 1) == 0 ? 1 : -1 };
                            int vv = Verify(x, refs, 3, s, out c); if (vv >= 0) Record(x, ti, refs, 3, s, vv, c);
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
        LS = L; L.hist = new long[texts.Count, 24];
        LoadStreams(L.nR > 0, L.nG > 0);
        var sw = Stopwatch.StartNew();
        var slist = new List<int>(); if (L.nAC == 0) slist.Add(0); else for (int s = 0; s <= 19; s++) slist.Add(s);
        for (int a = 0; a < 2; a++)
            foreach (int s in slist)
            {
                bool any = false; for (int l = 1; l <= 96; l++) if (SOFL[l] == s) any = true; if (L.nAC > 0 && !any) continue;
                var g = BuildGroup(a, s, L);
                int ntask = texts.Count * 2; int next = 0; var thr = new List<Thread>();
                for (int th = 0; th < threads; th++)
                {
                    var T = new Thread(() =>
                    {
                        var x = new TextCtx();
                        while (true) { int q; lock (thr) { q = next++; } if (q >= ntask) break; int ti = q / 2, f = q % 2; SetCtx(x, texts[ti], a, f); RunTask(L, g, x, ti); }
                    });
                    T.Priority = ThreadPriority.BelowNormal; T.Start(); thr.Add(T);
                }
                foreach (var T in thr) T.Join();
                File.AppendAllText(prefix + "_avancement.txt", DateTime.Now.ToString("HH:mm:ss") + " lot " + lot + " a" + a + " s" + s + " fini, " + sw.Elapsed.TotalSeconds.ToString("0.0", CI) + " s, recherches " + L.probes + "\n");
            }
        var cnt = new StringBuilder(); cnt.AppendLine("texte\tv\tsystemes_coherents");
        for (int ti = 0; ti < texts.Count; ti++) for (int v = 4; v < 24; v++) if (L.hist[ti, v] > 0) cnt.AppendLine(texts[ti].id + "\t" + v + "\t" + L.hist[ti, v]);
        for (int ti = 0; ti < texts.Count; ti++) cnt.AppendLine(texts[ti].id + "\ttotal_v>=4\t" + SumFrom(L.hist, ti, 4));
        File.WriteAllText(prefix + "_cnt.tsv", cnt.ToString());
        File.WriteAllText(prefix + "_k4_v4.tsv", "# K4 coherents v>=4 (v=4 limite a " + L.k4cap + " lignes, depassement " + L.k4v4over + ")\n" + string.Join("\n", L.k4lines.ToArray()) + "\n");
        File.WriteAllText(prefix + "_hits.tsv", "texte\tflux\tc\tv\tsysteme\tfen\tnote\tfen_strict\tnote_strict\tconnues\t[DEG]\tlecture (hits non listes au-dela de 300000 : " + L.hitover + ")\n" + string.Join("\n", L.hitlines.ToArray()) + "\n");
        File.AppendAllText(prefix + "_avancement.txt", DateTime.Now.ToString("HH:mm:ss") + " FINI lot " + lot + ", " + sw.Elapsed.TotalSeconds.ToString("0.0", CI) + " s, recherches " + L.probes + ", systemes DEG " + L.degcount + "\n");
    }
    static long SumFrom(long[,] h, int ti, int v0) { long s = 0; for (int v = v0; v < 24; v++) s += h[ti, v]; return s; }

    static double Choose(double n, int k) { double r = 1; for (int i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; }
    static void P2Tab(string lots, string outf)
    {
        var sb = new StringBuilder();
        sb.AppendLine("# W24-A tableau SANS texte, partie 2 : par lot, systemes par texte (4 flux), repartition par v (v = n-1, n = positions connues >= Lmax), testables (v>=6), attendu hasard = somme N_v * 26^-v");
        sb.AppendLine("lot\tsystemes_total_par_texte\tsystemes_utilisables(v>=4)\tsystemes_testables(v>=6)\tattendu_hasard(v>=6)\tattendu_hasard(v=4,5)\tN_par_v (v:N)");
        double nr = 17430.0, ng = 221082.0;
        foreach (var lot in lots.Split(','))
        {
            int nA = 0, nR = 0, nG = 0; foreach (char ch in lot) { if (ch == 'A') nA++; else if (ch == 'R') nR++; else nG++; }
            // nombre de combinaisons des flux non AC (signes inclus)
            double other = 1; if (nR > 0) other *= Choose(nr, nR) * Math.Pow(2, nR); if (nG > 0) other *= (nG == 1 ? ng * 2 - 1 : Choose(ng, nG) * 4 - 2 * (ng - 1)); // GR nul : signe - ecarte (approximation exacte pour nG=1 ; nG=2 : on retire les paires (g+,g-))
            double tot = 0, tot4 = 0, tot6 = 0, ex6 = 0, ex45 = 0; var byV = new SortedDictionary<int, double>();
            for (int s = 0; s <= (nA == 0 ? 0 : 23); s++)
            {
                double acn;
                if (nA == 0) acn = 1; else { acn = 0; for (int l = 1; l <= 96; l++) if (SOFL[l] == s) acn += (nA == 1 ? 1 : Choose(l - 1, nA - 1)); acn *= Math.Pow(2, nA); }
                double N = acn * other * 4; int v = NK - 1 - s; if (nA > 0 && s > 22) continue;
                tot += N; if (v >= 4) { tot4 += N; byV[v] = N; if (v >= 6) { tot6 += N; ex6 += N * Math.Pow(26, -v); } else ex45 += N * Math.Pow(26, -v); }
            }
            var vs = new StringBuilder(); foreach (var kv in byV) vs.Append(kv.Key + ":" + kv.Value.ToString("0.00e+00", CI) + " ");
            sb.AppendLine(lot + "\t" + tot.ToString("0.00e+00", CI) + "\t" + tot4.ToString("0.00e+00", CI) + "\t" + tot6.ToString("0.00e+00", CI) + "\t" + ex6.ToString("0.00e+00", CI) + "\t" + ex45.ToString("0.00e+00", CI) + "\t" + vs.ToString().Trim());
        }
        File.WriteAllText(outf, sb.ToString()); Console.Write(sb.ToString());
    }

    static void Main(string[] args)
    {
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch { }
        Init();
        string mode = args[0];
        if (mode == "p1tab") P1Tab(args[1], args[2]);
        else if (mode == "p1") P1Run(args[1], args[2], args[3], args.Length > 4 ? Math.Min(3, int.Parse(args[4])) : 3);
        else if (mode == "p2tab") P2Tab(args[1], args[2]);
        else if (mode == "p2") { if (args.Length > 6) { LIMR = int.Parse(args[5]); LIMG = int.Parse(args[6]); } P2Run(args[1], args[2], args[3], args.Length > 4 ? Math.Min(3, int.Parse(args[4])) : 3); }
        else Console.WriteLine("mode inconnu");
    }
}
