// W17-B solveur.cs : SOLVEUR. Une cle periodique libre (p rangs) + deux flux enumeres, meme tableau, lettre i en face de lettre i.
//   d_i = k[i mod p] + s1_i + s2_i (mod 26), d = A[c]-A[p] (forme 0 "c-p") ou A[c]+A[p] (forme 1 "c+p"), A = alphabet std (0) ou KRYPTOS (1).
//   Flux : AC(L,sg) s_i = sg*A[c_{i-L}] (i >= L) ; AP(L,sg) s_i = sg*A[p_{i-L}] (p_i et p_{i-L} connus) ; RK(w,sg) s_i = sg*A[R_w[i]].
//   Un systeme est COHERENT si d_i - s1_i - s2_i est constant sur chaque rang de cle ; v (verifications) = equations - rangs touches.
// Lots : B1 {AC,AC}  B2 {AC,RK}  B3 {AC,AP}  B4 {AP,AP}  B5 {AP,RK}  B6 {RK,RK} (rencontre au milieu, hachage des 6 premieres egalites)
//        R0 (aucun flux : E2)  R1 (RK seul)  R2 (AC seul)   [regressions]
// Usage : solveur.exe tableau <lot> <jeux> <prefixe> [pmax]            (SANS texte : portee reelle, systemes par v, attendu hasard)
//         solveur.exe run     <lot> <jeux> <prefixe> <textes> [pmax] [fils]   (textes : lignes id<TAB>texte de 97 lettres)
//   <jeux> : "0" ou "0-24" (jeux de work/W17-B/jeux.tsv). Lance depuis la racine du projet.
// Entrees : work/W17-B/jeux.tsv, work/W17-B/fenetres.txt (17 430 fenetres), work/W2-P4/quadgrams.txt.
// Sorties : <prefixe>_cnt.tsv (par texte et jeu : systemes coherents par v), <prefixe>_hits.tsv (coherents a v >= 6 avec lecture directe),
//           <prefixe>_tableau.txt (mode tableau), avancement_<nom>.txt a cote du prefixe (mode run).
// Compilation : csc.exe -nologo -optimize+ -platform:x64 -out:solveur.exe solveur.cs
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;

static class Program
{
    const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
    static int[][] AIDX = new int[2][], ALET = new int[2][];
    const int OFF = 100;
    static int[] M26 = new int[300];
    static int Md(int x) { return ((x % 26) + 26) % 26; }
    static int NW; static byte[][] WIN; // fenetres (indices std)
    class Plan { public int[] A, B; public int v; }
    class PlanSet { public Plan[] byP; public int[] plist; }
    class SetInfo
    {
        public int id, n; public int[] pos, pl; public int[] pk = new int[97];
        public ConcurrentDictionary<int, PlanSet> plans = new ConcurrentDictionary<int, PlanSet>();
        public byte[][] rk = new byte[2][]; // rk[a][w*n+j] = A[a][fenetre w, position pos_j]
    }
    struct Spec { public int kind, param, sg; } // kind 0 aucun, 1 AC, 2 AP, 3 RK
    class Cand { public int a, f, p, v; public Spec s1, s2; }
    static int PMAX = 20; static int[] BASEPOS;
    static float[] QT; static float QFLOOR;

    static void LoadQuad()
    {
        QT = new float[26 * 26 * 26 * 26]; double tot = 0; var rows = new List<KeyValuePair<string, double>>();
        foreach (var l in File.ReadLines("work/W2-P4/quadgrams.txt")) { var f = l.Trim().Split(new[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries); if (f.Length < 2 || f[0].Length != 4) continue; double n = double.Parse(f[1]); tot += n; rows.Add(new KeyValuePair<string, double>(f[0], n)); }
        QFLOOR = (float)Math.Log10(0.01 / tot); for (int i = 0; i < QT.Length; i++) QT[i] = QFLOOR;
        foreach (var kv in rows) { string q = kv.Key; int i = (((q[0] - 'A') * 26 + q[1] - 'A') * 26 + q[2] - 'A') * 26 + q[3] - 'A'; QT[i] = (float)Math.Log10(kv.Value / tot); }
    }
    static List<SetInfo> LoadSets(string spec)
    {
        int lo, hi; var pr = spec.Split('-'); lo = int.Parse(pr[0]); hi = pr.Length > 1 ? int.Parse(pr[1]) : lo;
        var res = new List<SetInfo>();
        foreach (var l in File.ReadLines("work/W17-B/jeux.tsv"))
        {
            var f = l.Split('\t'); int id = int.Parse(f[0]); if (id < lo || id > hi) continue;
            var s = new SetInfo { id = id }; var ps = new List<int>(); var ls = new List<int>();
            foreach (var x in f[2].Split(',')) { var q = x.Split(':'); ps.Add(int.Parse(q[0])); ls.Add(q[1][0] - 'A'); }
            s.n = ps.Count; s.pos = ps.ToArray(); s.pl = ls.ToArray(); for (int i = 0; i < 97; i++) s.pk[i] = -1; for (int j = 0; j < s.n; j++) s.pk[s.pos[j]] = s.pl[j];
            res.Add(s);
        }
        return res;
    }
    static PlanSet GetPlans(SetInfo S, int mask)
    {
        return S.plans.GetOrAdd(mask, m =>
        {
            var ps = new PlanSet { byP = new Plan[PMAX + 1] }; var lst = new List<int>();
            for (int p = 1; p <= PMAX; p++)
            {
                var last = new int[p]; for (int i = 0; i < p; i++) last[i] = -1; var A = new List<int>(); var B = new List<int>();
                for (int j = 0; j < S.n; j++) { if ((m >> j & 1) == 0) continue; int c = S.pos[j] % p; if (last[c] >= 0) { A.Add(last[c]); B.Add(j); } last[c] = j; }
                if (A.Count > 0) { ps.byP[p] = new Plan { A = A.ToArray(), B = B.ToArray(), v = A.Count }; lst.Add(p); }
            }
            ps.plist = lst.ToArray(); return ps;
        });
    }
    // rend un masque binaire des p coherents
    static long Test(int[] r, PlanSet ps)
    {
        long ok = 0; var byP = ps.byP; var pl = ps.plist;
        for (int q = 0; q < pl.Length; q++)
        {
            int p = pl[q]; var P = byP[p]; var A = P.A; var B = P.B; bool good = true;
            for (int e = 0; e < A.Length; e++) if (r[A[e]] != r[B[e]]) { good = false; break; }
            if (good) ok |= 1L << p;
        }
        return ok;
    }
    class TextInfo { public string id; public int[] c = new int[97]; }
    class Task { public TextInfo T; public SetInfo S; }
    static string SpecStr(Spec s) { return s.kind == 0 ? "-" : (s.kind == 1 ? "AC" : s.kind == 2 ? "AP" : "RK") + (s.sg > 0 ? "+" : "-") + s.param; }

    // ---------- lecture directe d'un systeme coherent
    static int SVal(Spec s, int i, int a, int[] c, int[] Pc)
    {
        switch (s.kind)
        {
            case 0: return 0;
            case 1: return i >= s.param ? Md(s.sg * AIDX[a][c[i - s.param]]) : -1;
            case 2: return (i >= s.param && Pc[i - s.param] >= 0) ? Md(s.sg * AIDX[a][Pc[i - s.param]]) : -1;
            default: return Md(s.sg * AIDX[a][WIN[s.param][i]]);
        }
    }
    static string Reading(SetInfo S, TextInfo T, Cand cd, out int nfix, out int nknownok, out int nknownfix, out int n, out double m, out int ns, out double ms)
    {
        int p = cd.p, a = cd.a, f = cd.f; var key = new int[p]; for (int i = 0; i < p; i++) key[i] = -1;
        for (int j = 0; j < S.n; j++)
        {
            int pos = S.pos[j]; int v1 = SVal(cd.s1, pos, a, T.c, S.pk), v2 = SVal(cd.s2, pos, a, T.c, S.pk); if (v1 < 0 || v2 < 0) continue;
            int d = f == 0 ? Md(AIDX[a][T.c[pos]] - AIDX[a][S.pl[j]]) : Md(AIDX[a][T.c[pos]] + AIDX[a][S.pl[j]]);
            key[pos % p] = Md(d - v1 - v2);
        }
        var Pc = new int[97]; var comp = new int[97]; for (int i = 0; i < 97; i++) { Pc[i] = S.pk[i]; comp[i] = -1; } // les lettres connues amorcent les chaines AP
        for (int i = 0; i < 97; i++)
        {
            int k = key[i % p]; if (k < 0) continue; int v1 = SVal(cd.s1, i, a, T.c, Pc), v2 = SVal(cd.s2, i, a, T.c, Pc); if (v1 < 0 || v2 < 0) continue;
            int val = k + v1 + v2; int idx = f == 0 ? Md(AIDX[a][T.c[i]] - val) : Md(val - AIDX[a][T.c[i]]); comp[i] = ALET[a][idx]; if (Pc[i] < 0) Pc[i] = comp[i];
        }
        nfix = 0; nknownok = 0; nknownfix = 0; var sb = new StringBuilder();
        for (int i = 0; i < 97; i++) { if (Pc[i] >= 0) { nfix++; sb.Append((char)('A' + Pc[i])); } else sb.Append('?'); }
        var isK = new bool[97]; foreach (int ps in BASEPOS) isK[ps] = true;
        for (int j = 0; j < S.n; j++) { int pos = S.pos[j]; if (comp[pos] >= 0) { nknownfix++; if (comp[pos] == S.pl[j]) nknownok++; } }
        double sm = 0, sms = 0; n = 0; ns = 0;
        for (int i = 0; i + 4 <= 97; i++)
        {
            if (Pc[i] < 0 || Pc[i + 1] < 0 || Pc[i + 2] < 0 || Pc[i + 3] < 0) continue;
            bool anyK = isK[i] || isK[i + 1] || isK[i + 2] || isK[i + 3], allK = isK[i] && isK[i + 1] && isK[i + 2] && isK[i + 3];
            double q = QT[(((Pc[i] * 26) + Pc[i + 1]) * 26 + Pc[i + 2]) * 26 + Pc[i + 3]];
            if (!allK) { n++; sm += q; }
            if (!anyK) { ns++; sms += q; }
        }
        m = n >= 30 ? sm / n : double.NaN; ms = ns >= 30 ? sms / ns : double.NaN;
        return sb.ToString();
    }

    // ---------- sorties
    static object LK = new object(); static StreamWriter HITS, CNT; static string PRE, NAME; static int DONE, TOTAL;
    static string LOT;
    static void Report(Task tk, long[] cnt, List<Cand> cands, long tested)
    {
        lock (LK)
        {
            CNT.WriteLine(tk.T.id + "\t" + tk.S.id + "\t" + LOT + "\t" + tested + "\t" + string.Join("\t", cnt.Skip(1).Take(24)));
            foreach (var cd in cands)
            {
                int nfix, nko, nkf, n, ns; double m, ms; string pl = Reading(tk.S, tk.T, cd, out nfix, out nko, out nkf, out n, out m, out ns, out ms);
                HITS.WriteLine(string.Join("\t", new object[] { tk.T.id, tk.S.id, LOT, cd.a == 0 ? "std" : "KA", cd.f == 0 ? "c-p" : "c+p", SpecStr(cd.s1), SpecStr(cd.s2), cd.p, cd.v, nfix, nkf, nko, n, double.IsNaN(m) ? "" : m.ToString("F3"), ns, double.IsNaN(ms) ? "" : ms.ToString("F3"), pl }));
            }
            HITS.Flush(); CNT.Flush(); DONE++;
            File.WriteAllText(Path.Combine(Path.GetDirectoryName(PRE) ?? ".", "avancement_" + NAME + ".txt"), DONE + " " + TOTAL + " " + (LOT + " " + NAME).PadRight(30).Substring(0, 30) + "\n");
        }
    }
    static void Add(long[] cnt, List<Cand> cands, long ok, PlanSet ps, int a, int f, Spec s1, Spec s2)
    {
        for (int p = 1; p <= PMAX; p++) if ((ok >> p & 1) != 0)
            {
                int v = ps.byP[p].v; cnt[v]++;
                if (v >= 6 && cands.Count < 20000) cands.Add(new Cand { a = a, f = f, p = p, v = v, s1 = s1, s2 = s2 });
            }
    }

    // ---------- tableau sans texte
    static void Tableau(string lot, List<SetInfo> sets, string pre)
    {
        var sw = new StreamWriter(pre + "_tableau.txt"); sw.WriteLine("# lot " + lot + " pmax " + PMAX + " ; systemes = (alphabet, forme, flux, signes, p) avec v >= 1 ; v = verifications");
        foreach (var S in sets)
        {
            var N = new double[25]; int nAC = 97, nAP = 97; var acm = new int[97]; var apm = new int[97];
            for (int L = 1; L <= 96; L++) for (int j = 0; j < S.n; j++)
                {
                    if (S.pos[j] >= L) acm[L] |= 1 << j;
                    if (S.pos[j] - L >= 0 && S.pk[S.pos[j] - L] >= 0) apm[L] |= 1 << j;
                }
            int all = (1 << S.n) - 1;
            Action<int, double> acc = (mask, mult) => { var ps = GetPlans(S, mask); foreach (int p in ps.plist) N[ps.byP[p].v] += mult; };
            double W = 17430;
            switch (lot)
            {
                case "B1": for (int L1 = 1; L1 <= 96; L1++) for (int L2 = L1 + 1; L2 <= 96; L2++) acc(acm[L1] & acm[L2], 16); break;
                case "B2": for (int L = 1; L <= 96; L++) acc(acm[L], 2 * W * 2 * 4); break;
                case "B3": for (int L1 = 1; L1 <= 96; L1++) for (int L2 = 1; L2 <= 96; L2++) acc(acm[L1] & apm[L2], 16); break;
                case "B4": for (int L1 = 1; L1 <= 96; L1++) for (int L2 = L1 + 1; L2 <= 96; L2++) acc(apm[L1] & apm[L2], 16); break;
                case "B5": for (int L = 1; L <= 96; L++) acc(apm[L], 2 * W * 2 * 4); break;
                case "B6": acc(all, W * (W - 1) * 2 * 4); break;
                case "R0": acc(all, 4); break;
                case "R1": acc(all, W * 2 * 4); break;
                case "R2": for (int L = 1; L <= 96; L++) acc(acm[L], 2 * 4); break;
            }
            double tot = 0, t6 = 0, e6 = 0; for (int v = 1; v <= 24; v++) { tot += N[v]; if (v >= 6) { t6 += N[v]; e6 += N[v] * Math.Pow(26, -v); } }
            sw.WriteLine("jeu " + S.id + "\tsystemes(v>=1) " + tot.ToString("E4") + "\tsystemes(v>=6) " + t6.ToString("E4") + "\tattendu hasard par texte (v>=6) " + e6.ToString("E3") + "\thistogramme v:nb " + string.Join(" ", Enumerable.Range(1, 24).Where(v => N[v] > 0).Select(v => v + ":" + N[v].ToString("E2"))));
        }
        sw.Close();
    }

    // ---------- lots de force brute (flux a une ou deux familles enumerees a la main)
    static void RunBrute(Task tk, string lot)
    {
        var S = tk.S; var T = tk.T; int n = S.n; long[] cnt = new long[26]; var cands = new List<Cand>(); long tested = 0;
        var r = new int[24]; var x = new int[24];
        for (int a = 0; a < 2; a++)
        {
            var Aa = AIDX[a]; int[][] acv = new int[97][], apv = new int[97][]; var acm = new int[97]; var apm = new int[97];
            for (int L = 1; L <= 96; L++)
            {
                acv[L] = new int[24]; apv[L] = new int[24];
                for (int j = 0; j < n; j++)
                {
                    int ps = S.pos[j];
                    if (ps >= L) { acm[L] |= 1 << j; acv[L][j] = Aa[T.c[ps - L]]; }
                    if (ps - L >= 0 && S.pk[ps - L] >= 0) { apm[L] |= 1 << j; apv[L][j] = Aa[S.pk[ps - L]]; }
                }
            }
            for (int f = 0; f < 2; f++)
            {
                var d = new int[24]; for (int j = 0; j < n; j++) d[j] = f == 0 ? Md(Aa[T.c[S.pos[j]]] - Aa[S.pl[j]]) : Md(Aa[T.c[S.pos[j]]] + Aa[S.pl[j]]);
                int all = (1 << n) - 1;
                if (lot == "R0")
                {
                    var ps = GetPlans(S, all); for (int j = 0; j < n; j++) r[j] = d[j]; long ok = Test(r, ps); tested += ps.plist.Length; Add(cnt, cands, ok, ps, a, f, default(Spec), default(Spec));
                }
                else if (lot == "R2")
                {
                    for (int L = 1; L <= 96; L++) { var ps = GetPlans(S, acm[L]); if (ps.plist.Length == 0) continue; for (int sg = -1; sg <= 1; sg += 2) { for (int j = 0; j < n; j++) r[j] = M26[OFF + d[j] - sg * acv[L][j]]; tested += ps.plist.Length; long ok = Test(r, ps); if (ok != 0) Add(cnt, cands, ok, ps, a, f, new Spec { kind = 1, param = L, sg = sg }, default(Spec)); } }
                }
                else if (lot == "R1")
                {
                    var ps = GetPlans(S, all); var rk = S.rk[a];
                    for (int w = 0; w < NW; w++) for (int sg = -1; sg <= 1; sg += 2) { int b = w * n; for (int j = 0; j < n; j++) r[j] = M26[OFF + d[j] - sg * rk[b + j]]; tested += ps.plist.Length; long ok = Test(r, ps); if (ok != 0) Add(cnt, cands, ok, ps, a, f, new Spec { kind = 3, param = w, sg = sg }, default(Spec)); }
                }
                else if (lot == "B1" || lot == "B4")
                {
                    int[][] v = lot == "B1" ? acv : apv; int[] mk = lot == "B1" ? acm : apm; int kd = lot == "B1" ? 1 : 2;
                    for (int L1 = 1; L1 <= 96; L1++) for (int L2 = L1 + 1; L2 <= 96; L2++)
                        {
                            var ps = GetPlans(S, mk[L1] & mk[L2]); if (ps.plist.Length == 0) continue;
                            for (int g1 = -1; g1 <= 1; g1 += 2) for (int g2 = -1; g2 <= 1; g2 += 2)
                                {
                                    for (int j = 0; j < n; j++) r[j] = M26[OFF + d[j] - g1 * v[L1][j] - g2 * v[L2][j]];
                                    tested += ps.plist.Length; long ok = Test(r, ps);
                                    if (ok != 0) Add(cnt, cands, ok, ps, a, f, new Spec { kind = kd, param = L1, sg = g1 }, new Spec { kind = kd, param = L2, sg = g2 });
                                }
                        }
                }
                else if (lot == "B3")
                {
                    for (int L1 = 1; L1 <= 96; L1++) for (int L2 = 1; L2 <= 96; L2++)
                        {
                            var ps = GetPlans(S, acm[L1] & apm[L2]); if (ps.plist.Length == 0) continue;
                            for (int g1 = -1; g1 <= 1; g1 += 2) for (int g2 = -1; g2 <= 1; g2 += 2)
                                {
                                    for (int j = 0; j < n; j++) r[j] = M26[OFF + d[j] - g1 * acv[L1][j] - g2 * apv[L2][j]];
                                    tested += ps.plist.Length; long ok = Test(r, ps);
                                    if (ok != 0) Add(cnt, cands, ok, ps, a, f, new Spec { kind = 1, param = L1, sg = g1 }, new Spec { kind = 2, param = L2, sg = g2 });
                                }
                        }
                }
                else if (lot == "B2" || lot == "B5")
                {
                    int[][] v = lot == "B2" ? acv : apv; int[] mk = lot == "B2" ? acm : apm; int kd = lot == "B2" ? 1 : 2; var rk = S.rk[a];
                    for (int L = 1; L <= 96; L++)
                    {
                        var ps = GetPlans(S, mk[L]); if (ps.plist.Length == 0) continue; int np = ps.plist.Length;
                        for (int g1 = -1; g1 <= 1; g1 += 2)
                        {
                            for (int j = 0; j < n; j++) x[j] = d[j] + 52 - g1 * v[L][j]; // in [0, 104]
                            for (int w = 0; w < NW; w++)
                            {
                                int b = w * n;
                                for (int g2 = -1; g2 <= 1; g2 += 2)
                                {
                                    if (g2 > 0) for (int j = 0; j < n; j++) r[j] = M26[OFF + x[j] - rk[b + j]]; else for (int j = 0; j < n; j++) r[j] = M26[OFF + x[j] + rk[b + j]];
                                    long ok = Test(r, ps);
                                    if (ok != 0) Add(cnt, cands, ok, ps, a, f, new Spec { kind = kd, param = L, sg = g1 }, new Spec { kind = 3, param = w, sg = g2 });
                                }
                            }
                            tested += (long)np * NW * 2;
                        }
                    }
                }
            }
        }
        Report(tk, cnt, cands, tested);
    }

    // ---------- B6 : rencontre au milieu
    class Table { public int[] keys, widx; }
    static Table[][] TAB; // TAB[a][p] pour le jeu courant
    static int KEYN = 6;
    static void BuildTables(SetInfo S)
    {
        int all = (1 << S.n) - 1; var ps = GetPlans(S, all); TAB = new Table[2][];
        for (int a = 0; a < 2; a++)
        {
            TAB[a] = new Table[PMAX + 1]; var Aa = AIDX[a];
            for (int p = 1; p <= PMAX; p++)
            {
                var pl = ps.byP[p]; if (pl == null || pl.v < 6) continue;
                var ks = new int[NW]; var ix = new int[NW];
                for (int w = 0; w < NW; w++)
                {
                    int key = 0, mul = 1;
                    for (int e = 0; e < KEYN; e++) { int g = Md(Aa[WIN[w][S.pos[pl.A[e]]]] - Aa[WIN[w][S.pos[pl.B[e]]]]); key += g * mul; mul *= 26; }
                    ks[w] = key; ix[w] = w;
                }
                Array.Sort(ks, ix); TAB[a][p] = new Table { keys = ks, widx = ix };
            }
        }
    }
    static int Lower(int[] ks, int key) { int lo = 0, hi = ks.Length; while (lo < hi) { int mid = (lo + hi) >> 1; if (ks[mid] < key) lo = mid + 1; else hi = mid; } return lo; }
    static void RunB6(Task tk)
    {
        var S = tk.S; var T = tk.T; int n = S.n; long[] cnt = new long[26]; var cands = new List<Cand>(); long tested = 0; var r = new int[24];
        int all = (1 << n) - 1; var ps = GetPlans(S, all);
        for (int a = 0; a < 2; a++)
        {
            var Aa = AIDX[a]; var rk = S.rk[a];
            for (int f = 0; f < 2; f++)
            {
                var d = new int[24]; for (int j = 0; j < n; j++) d[j] = f == 0 ? Md(Aa[T.c[S.pos[j]]] - Aa[S.pl[j]]) : Md(Aa[T.c[S.pos[j]]] + Aa[S.pl[j]]);
                for (int p = 1; p <= PMAX; p++)
                {
                    var pl = ps.byP[p]; if (pl == null || pl.v < 6) continue; var tb = TAB[a][p]; var one = new PlanSet { byP = new Plan[PMAX + 1], plist = new[] { p } }; one.byP[p] = pl;
                    var D = new int[KEYN]; for (int e = 0; e < KEYN; e++) D[e] = Md(d[pl.A[e]] - d[pl.B[e]]);
                    var g = new int[KEYN];
                    for (int cs = 0; cs < 3; cs++) // 0 : ++ , 1 : -- , 2 : (w1 +, w2 -)
                    {
                        int g1 = cs == 1 ? -1 : 1, g2 = cs == 0 ? 1 : -1;
                        for (int w1 = 0; w1 < NW; w1++)
                        {
                            int key = 0, mul = 1;
                            for (int e = 0; e < KEYN; e++)
                            {
                                int ge = Md(Aa[WIN[w1][S.pos[pl.A[e]]]] - Aa[WIN[w1][S.pos[pl.B[e]]]]);
                                int t = cs == 0 ? Md(D[e] - ge) : cs == 1 ? Md(-D[e] - ge) : Md(ge - D[e]);
                                key += t * mul; mul *= 26;
                            }
                            tested++;
                            int i0 = Lower(tb.keys, key);
                            for (int i = i0; i < tb.keys.Length && tb.keys[i] == key; i++)
                            {
                                int w2 = tb.widx[i]; if (w2 == w1) continue; if (cs < 2 && w2 < w1) continue;
                                int b1 = w1 * n, b2 = w2 * n;
                                for (int j = 0; j < n; j++) r[j] = M26[OFF + d[j] - g1 * rk[b1 + j] - g2 * rk[b2 + j]];
                                long ok = Test(r, one);
                                if (ok != 0) Add(cnt, cands, ok, one, a, f, new Spec { kind = 3, param = w1, sg = g1 }, new Spec { kind = 3, param = w2, sg = g2 });
                            }
                        }
                    }
                }
            }
        }
        Report(tk, cnt, cands, tested);
    }

    static void Main(string[] args)
    {
        Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
        System.Globalization.CultureInfo.DefaultThreadCurrentCulture = System.Globalization.CultureInfo.InvariantCulture; System.Threading.Thread.CurrentThread.CurrentCulture = System.Globalization.CultureInfo.InvariantCulture;
        for (int i = 0; i < M26.Length; i++) M26[i] = Md(i - OFF);
        for (int a = 0; a < 2; a++) { string s = a == 0 ? STD : KA; AIDX[a] = new int[26]; ALET[a] = new int[26]; for (int i = 0; i < 26; i++) { AIDX[a][s[i] - 'A'] = i; ALET[a][i] = s[i] - 'A'; } }
        string mode = args[0]; LOT = args[1]; string jeux = args[2]; PRE = args[3];
        var sets = LoadSets(jeux); BASEPOS = LoadSets("0")[0].pos;
        if (mode == "tableau") { if (args.Length > 4) PMAX = int.Parse(args[4]); Tableau(LOT, sets, PRE); return; }
        string tfile = args[4]; if (args.Length > 5) PMAX = int.Parse(args[5]); int threads = args.Length > 6 ? int.Parse(args[6]) : 3;
        LoadQuad();
        var texts = new List<TextInfo>();
        foreach (var l in File.ReadLines(tfile)) { var f = l.Split('\t'); if (f.Length < 2 || f[1].Trim().Length != 97) continue; var t = new TextInfo { id = f[0] }; for (int i = 0; i < 97; i++) t.c[i] = f[1].Trim()[i] - 'A'; texts.Add(t); }
        var wl = File.ReadAllLines("work/W17-B/fenetres.txt").Where(x => x.Length == 97).ToArray(); var mx = Environment.GetEnvironmentVariable("W17_NWMAX"); NW = mx != null ? Math.Min(wl.Length, int.Parse(mx)) : wl.Length; WIN = new byte[NW][];
        for (int w = 0; w < NW; w++) { WIN[w] = new byte[97]; for (int i = 0; i < 97; i++) WIN[w][i] = (byte)(wl[w][i] - 'A'); }
        NAME = Path.GetFileName(PRE); HITS = new StreamWriter(PRE + "_hits.tsv", true); CNT = new StreamWriter(PRE + "_cnt.tsv", true);
        TOTAL = texts.Count * sets.Count; DONE = 0;
        foreach (var S in sets)
        {
            bool needRk = LOT == "B2" || LOT == "B5" || LOT == "B6" || LOT == "R1";
            if (needRk) for (int a = 0; a < 2; a++) { S.rk[a] = new byte[NW * S.n]; for (int w = 0; w < NW; w++) for (int j = 0; j < S.n; j++) S.rk[a][w * S.n + j] = (byte)AIDX[a][WIN[w][S.pos[j]]]; }
            if (LOT == "B6") BuildTables(S);
            var q = new ConcurrentQueue<Task>(); foreach (var t in texts) q.Enqueue(new Task { T = t, S = S });
            var ths = new List<Thread>();
            for (int k = 0; k < threads; k++) { var th = new Thread(() => { Task tk; while (q.TryDequeue(out tk)) { if (LOT == "B6") RunB6(tk); else RunBrute(tk, LOT); } }, 64 * 1024 * 1024); ths.Add(th); th.Start(); }
            foreach (var th in ths) th.Join();
        }
        HITS.Close(); CNT.Close();
    }
}
