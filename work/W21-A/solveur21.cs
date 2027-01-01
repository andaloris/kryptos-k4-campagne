// W21-A solveur21.cs : copie de work/W21-A/solveur18.cs etendue au modele D1 (lettre perdue ou ajoutee dans la gravure) pour les lots B6, G3, G4 (rencontre au milieu) et R3.
//   jeux.tsv a 4 colonnes : id, description, pos:lettre..., delta. Indice vrai ix[j] = pos + delta (pos >= 63), = pos sinon : rang de cle (ix mod p), fenetre R_w[ix], chiffre Gromark g[ix]
//   et lecture directe lisent ix ; le chiffre c[pos] est lu a la position gravee. delta = 0 : comptes identiques a solveur18 (regression). Lots G1, G2 (autocles) : conserves tels quels, HORS portee de W21-A.
//   Entrees : work/W21-A/jeux.tsv, fenetres.txt, gr_flux.txt (copies de W18-B), work/W2-P4/quadgrams.txt. Usage et sorties : comme solveur18 (ci-dessous). Compilation : csc.exe -nologo -optimize+ -platform:x64 -out:solveur21.exe solveur21.cs
// (en-tete d'origine) W18-B solveur18.cs : SOLVEUR. Une cle periodique libre (p rangs) + deux flux enumerees dont au moins un flux Gromark (GR), meme tableau, lettre i en face de lettre i.
//   d_i = k[i mod p] + s1_i + s2_i (mod 26), d = A[c]-A[p] (forme 0 "c-p") ou A[c]+A[p] (forme 1 "c+p"), A = alphabet std (0) ou KRYPTOS (1).
//   Flux : AC(L,sg) s_i = sg*A[c_{i-L}] (i >= L) ; AP(L,sg) s_i = sg*A[p_{i-L}] (p_i et p_{i-L} connus) ; RK(w,sg) s_i = sg*A[R_w[i]] ; GR(g,sg) s_i = sg*g[i] (chiffre 0-9).
//   Un systeme est COHERENT si d_i - s1_i - s2_i est constant sur chaque rang de cle ; v (verifications) = equations - rangs touches.
// Lots : G1 {AC,GR} et G2 {AP,GR} (force brute exacte, tous v) ; G3 {GR,RK} et G4 {GR,GR} (rencontre au milieu, v >= 6) ;
//        B6 {RK,RK} (rencontre au milieu generique : regression a de W17-B) ; R3 (GR seul + cle periodique : regression b).
// Usage : solveur18.exe tableau <lot> <jeux> <prefixe> [pmax]            (SANS texte : portee reelle, systemes par v, attendu hasard)
//         solveur18.exe run     <lot> <jeux> <prefixe> <textes> [pmax] [fils]   (textes : lignes id<TAB>texte de 97 lettres)
//   <jeux> : "0" ou "0-24" (jeux de work/W21-A/jeux.tsv). Lance depuis la racine du projet. Variables d'environnement W18_NGMAX, W18_NWMAX : limitent aux N premiers flux GR / fenetres (tests de validation).
// Entrees : work/W21-A/jeux.tsv, fenetres.txt, gr_flux.txt (prep18.js), work/W2-P4/quadgrams.txt.
// Sorties : <prefixe>_cnt.tsv (par texte et jeu : id, jeu, lot, essais, comptes v=1..24), <prefixe>_hits.tsv (coherents a v >= 6 avec lecture directe), <prefixe>_tableau.txt (mode tableau),
//           avancement_<nom>.txt a cote du prefixe (mode run). Index GR : numero de ligne (0-based) de gr_flux.txt.
// Compilation : csc.exe -nologo -optimize+ -platform:x64 -out:solveur18.exe solveur18.cs
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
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
    const int NGFULL = 221082, NWFULL = 17430;
    static int NW, NG; static byte[][] WIN; static byte[] GRF; // GRF[g*97+i]
    class Plan { public int[] A, B; public int v; }
    class PlanSet { public Plan[] byP; public int[] plist; }
    class SetInfo
    {
        public int id, n, delta; public int[] pos, pl, ix; public int[] pk = new int[97];
        public ConcurrentDictionary<int, PlanSet> plans = new ConcurrentDictionary<int, PlanSet>();
        public byte[][] rk = new byte[2][]; // rk[a][w*n+j] = A[a][fenetre w, position pos_j]
        public byte[] grs; // grs[g*n+j] = chiffre du flux g a la position pos_j
    }
    struct Spec { public int kind, param, sg; } // kind 0 aucun, 1 AC, 2 AP, 3 RK, 4 GR
    class Cand { public int a, f, p, v; public Spec s1, s2; }
    static int PMAX = 20; static int[] BASEPOS;
    static float[] QT; static float QFLOOR;

    static void LoadQuad()
    {
        QT = new float[26 * 26 * 26 * 26]; double tot = 0; var rows = new List<KeyValuePair<string, double>>();
        foreach (var l in File.ReadLines("work/W2-P4/quadgrams.txt")) { var f = l.Trim().Split(new[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries); if (f.Length < 2 || f[0].Length != 4) continue; double n = double.Parse(f[1], CultureInfo.InvariantCulture); tot += n; rows.Add(new KeyValuePair<string, double>(f[0], n)); }
        QFLOOR = (float)Math.Log10(0.01 / tot); for (int i = 0; i < QT.Length; i++) QT[i] = QFLOOR;
        foreach (var kv in rows) { string q = kv.Key; int i = (((q[0] - 'A') * 26 + q[1] - 'A') * 26 + q[2] - 'A') * 26 + q[3] - 'A'; QT[i] = (float)Math.Log10(kv.Value / tot); }
    }
    static List<SetInfo> LoadSets(string spec)
    {
        int lo, hi; var pr = spec.Split('-'); lo = int.Parse(pr[0]); hi = pr.Length > 1 ? int.Parse(pr[1]) : lo;
        var res = new List<SetInfo>();
        foreach (var l in File.ReadLines("work/W21-A/jeux.tsv"))
        {
            var f = l.Split('\t'); int id = int.Parse(f[0]); if (id < lo || id > hi) continue;
            var s = new SetInfo { id = id }; var ps = new List<int>(); var ls = new List<int>();
            foreach (var x in f[2].Split(',')) { var q = x.Split(':'); ps.Add(int.Parse(q[0])); ls.Add(q[1][0] - 'A'); }
            s.n = ps.Count; s.pos = ps.ToArray(); s.pl = ls.ToArray(); s.delta = f.Length > 3 ? int.Parse(f[3]) : 0; s.ix = s.pos.Select(x => x >= 63 ? x + s.delta : x).ToArray(); for (int i = 0; i < 97; i++) s.pk[i] = -1; for (int j = 0; j < s.n; j++) s.pk[s.pos[j]] = s.pl[j];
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
                for (int j = 0; j < S.n; j++) { if ((m >> j & 1) == 0) continue; int c = S.ix[j] % p; if (last[c] >= 0) { A.Add(last[c]); B.Add(j); } last[c] = j; }
                if (A.Count > 0) { ps.byP[p] = new Plan { A = A.ToArray(), B = B.ToArray(), v = A.Count }; lst.Add(p); }
            }
            ps.plist = lst.ToArray(); return ps;
        });
    }
    // rend un masque binaire des p coherents ; r doit etre reduit mod 26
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
    static string SpecStr(Spec s) { return s.kind == 0 ? "-" : (s.kind == 1 ? "AC" : s.kind == 2 ? "AP" : s.kind == 3 ? "RK" : "GR") + (s.sg > 0 ? "+" : "-") + s.param; }

    // ---------- lecture directe d'un systeme coherent
    static int SVal(Spec s, int i, int a, int[] c, int[] Pc)
    {
        switch (s.kind)
        {
            case 0: return 0;
            case 1: return i >= s.param ? Md(s.sg * AIDX[a][c[i - s.param]]) : -1;
            case 2: return (i >= s.param && Pc[i - s.param] >= 0) ? Md(s.sg * AIDX[a][Pc[i - s.param]]) : -1;
            case 3: return Md(s.sg * AIDX[a][WIN[s.param][i]]);
            default: return Md(s.sg * GRF[s.param * 97 + i]);
        }
    }
    static string Reading(SetInfo S, TextInfo T, Cand cd, out int nfix, out int nknownok, out int nknownfix, out int n, out double m, out int ns, out double ms)
    {
        int p = cd.p, a = cd.a, f = cd.f; var key = new int[p]; for (int i = 0; i < p; i++) key[i] = -1;
        for (int j = 0; j < S.n; j++)
        {
            int pos = S.pos[j], ixj = S.ix[j]; int v1 = SVal(cd.s1, ixj, a, T.c, S.pk), v2 = SVal(cd.s2, ixj, a, T.c, S.pk); if (v1 < 0 || v2 < 0) continue;
            int d = f == 0 ? Md(AIDX[a][T.c[pos]] - AIDX[a][S.pl[j]]) : Md(AIDX[a][T.c[pos]] + AIDX[a][S.pl[j]]);
            key[ixj % p] = Md(d - v1 - v2);
        }
        var Pc = new int[97]; var comp = new int[97]; for (int i = 0; i < 97; i++) { Pc[i] = S.pk[i]; comp[i] = -1; } // les lettres connues amorcent les chaines AP
        for (int i = 0; i < 97; i++)
        {
            if (S.delta != 0 && i > 33 && i < 63) continue; int xi = i >= 63 ? i + S.delta : i; if (xi < 0 || xi >= 97) continue;
            int k = key[xi % p]; if (k < 0) continue; int v1 = SVal(cd.s1, xi, a, T.c, Pc), v2 = SVal(cd.s2, xi, a, T.c, Pc); if (v1 < 0 || v2 < 0) continue;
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
    static string F3(double x) { return x.ToString("F3", CultureInfo.InvariantCulture); }
    static void Report(Task tk, long[] cnt, List<Cand> cands, long tested)
    {
        lock (LK)
        {
            CNT.WriteLine(tk.T.id + "\t" + tk.S.id + "\t" + LOT + "\t" + tested + "\t" + string.Join("\t", cnt.Skip(1).Take(24)));
            foreach (var cd in cands)
            {
                int nfix, nko, nkf, n, ns; double m, ms; string pl = Reading(tk.S, tk.T, cd, out nfix, out nko, out nkf, out n, out m, out ns, out ms);
                HITS.WriteLine(string.Join("\t", new object[] { tk.T.id, tk.S.id, LOT, cd.a == 0 ? "std" : "KA", cd.f == 0 ? "c-p" : "c+p", SpecStr(cd.s1), SpecStr(cd.s2), cd.p, cd.v, nfix, nkf, nko, n, double.IsNaN(m) ? "" : F3(m), ns, double.IsNaN(ms) ? "" : F3(ms), pl }));
            }
            HITS.Flush(); CNT.Flush(); DONE++;
            File.WriteAllText(Path.Combine(Path.GetDirectoryName(PRE) ?? ".", "avancement_" + NAME + ".txt"), DONE + " " + TOTAL + " " + (LOT + " " + NAME).PadRight(30).Substring(0, 30) + "\n");
        }
    }

    // ---------- tableau sans texte
    static void Tableau(string lot, List<SetInfo> sets, string pre)
    {
        var sw = new StreamWriter(pre + "_tableau.txt"); sw.WriteLine("# lot " + lot + " pmax " + PMAX + " ; systemes = (alphabet, forme, flux, signes, p) avec v >= 1 ; v = verifications ; v0 = plus petit v tel que la somme des N_v' 26^-v' pour v' >= v soit < 0,1 par texte");
        foreach (var S in sets)
        {
            var N = new double[25]; var acm = new int[97]; var apm = new int[97];
            for (int L = 1; L <= 96; L++) for (int j = 0; j < S.n; j++)
                {
                    if (S.pos[j] >= L) acm[L] |= 1 << j;
                    if (S.pos[j] - L >= 0 && S.pk[S.pos[j] - L] >= 0) apm[L] |= 1 << j;
                }
            int all = (1 << S.n) - 1;
            Action<int, double> acc = (mask, mult) => { var ps = GetPlans(S, mask); foreach (int p in ps.plist) N[ps.byP[p].v] += mult; };
            double G = NGFULL, W = NWFULL;
            switch (lot)
            {
                case "G1": for (int L = 1; L <= 96; L++) acc(acm[L], 2 * G * 2 * 4); break;
                case "G2": for (int L = 1; L <= 96; L++) acc(apm[L], 2 * G * 2 * 4); break;
                case "G3": acc(all, G * W * 4 * 4); break;
                case "G4": acc(all, G * (G - 1) * 2 * 4); break;
                case "B6": acc(all, W * (W - 1) * 2 * 4); break;
                case "R3": acc(all, G * 2 * 4); break;
            }
            double tot = 0, t6 = 0, e6 = 0; for (int v = 1; v <= 24; v++) { tot += N[v]; if (v >= 6) { t6 += N[v]; e6 += N[v] * Math.Pow(26, -v); } }
            int v0 = 25; double acc2 = 0; var ege = new double[26]; for (int v = 24; v >= 1; v--) { acc2 += N[v] * Math.Pow(26, -v); ege[v] = acc2; }
            for (int v = 24; v >= 1; v--) if (ege[v] < 0.1) v0 = v; else break;
            sw.WriteLine("jeu " + S.id + "\tsystemes(v>=1) " + tot.ToString("E4", CultureInfo.InvariantCulture) + "\tsystemes(v>=6) " + t6.ToString("E4", CultureInfo.InvariantCulture) + "\tattendu hasard par texte (v>=6) " + e6.ToString("E3", CultureInfo.InvariantCulture) + "\tv0 " + (v0 == 25 ? ">24" : v0.ToString()) + "\thistogramme v:nb " + string.Join(" ", Enumerable.Range(1, 24).Where(v => N[v] > 0).Select(v => v + ":" + N[v].ToString("E2", CultureInfo.InvariantCulture))));
            sw.WriteLine("#  attendu par v (N_v*26^-v) : " + string.Join(" ", Enumerable.Range(1, 24).Where(v => N[v] > 0).Select(v => v + ":" + (N[v] * Math.Pow(26, -v)).ToString("E2", CultureInfo.InvariantCulture))));
        }
        sw.Close();
    }

    // ---------- force brute : G1 {AC,GR}, G2 {AP,GR}, R3 {GR seul}
    static void RunBrute(Task tk, string lot)
    {
        var S = tk.S; var T = tk.T; int n = S.n; long[] cnt = new long[26]; var cands = new List<Cand>(); long tested = 0;
        var r = new int[24]; var x = new int[24]; var gs = S.grs; int all = (1 << n) - 1;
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
                if (lot == "R3")
                {
                    var ps = GetPlans(S, all);
                    for (int sg = -1; sg <= 1; sg += 2)
                        for (int g = 0; g < NG; g++)
                        {
                            for (int j = 0; j < n; j++) r[j] = M26[OFF + d[j] - sg * gs[g * n + j]];
                            long ok = Test(r, ps); tested += ps.plist.Length;
                            if (ok != 0) for (int p = 1; p <= PMAX; p++) if ((ok >> p & 1) != 0) { int v = ps.byP[p].v; cnt[v]++; if (v >= 6 && cands.Count < 20000) cands.Add(new Cand { a = a, f = f, p = p, v = v, s1 = new Spec { kind = 4, param = g, sg = sg } }); }
                        }
                    continue;
                }
                int kd = lot == "G1" ? 1 : 2; int[][] vals = lot == "G1" ? acv : apv; int[] mk = lot == "G1" ? acm : apm;
                for (int L = 1; L <= 96; L++)
                {
                    var ps = GetPlans(S, mk[L]); int np = ps.plist.Length; if (np == 0) continue;
                    var off = new int[np + 1]; var pp = new int[np]; var vv = new int[np]; int ne = 0;
                    for (int q = 0; q < np; q++) { var P = ps.byP[ps.plist[q]]; pp[q] = ps.plist[q]; vv[q] = P.v; off[q] = ne; ne += P.v; }
                    off[np] = ne; var fa = new int[ne]; var fb = new int[ne]; var tx = new int[ne];
                    for (int q = 0; q < np; q++) { var P = ps.byP[ps.plist[q]]; for (int e = 0; e < P.v; e++) { fa[off[q] + e] = P.A[e]; fb[off[q] + e] = P.B[e]; } }
                    for (int g1 = -1; g1 <= 1; g1 += 2)
                    {
                        for (int j = 0; j < n; j++) x[j] = d[j] - g1 * vals[L][j];
                        for (int e = 0; e < ne; e++) tx[e] = x[fa[e]] - x[fb[e]];
                        for (int g = 0; g < NG; g++)
                        {
                            int bb = g * n;
                            for (int g2 = -1; g2 <= 1; g2 += 2)
                            {
                                for (int q = 0; q < np; q++)
                                {
                                    int e = off[q], e1 = off[q + 1];
                                    for (; e < e1; e++) { int diff = tx[e] - g2 * (gs[bb + fa[e]] - gs[bb + fb[e]]); if (M26[OFF + diff] != 0) break; }
                                    if (e == e1) { int v = vv[q]; cnt[v]++; if (v >= 6 && cands.Count < 20000) cands.Add(new Cand { a = a, f = f, p = pp[q], v = v, s1 = new Spec { kind = kd, param = L, sg = g1 }, s2 = new Spec { kind = 4, param = g, sg = g2 } }); }
                                }
                            }
                        }
                        tested += (long)np * NG * 2;
                    }
                }
            }
        }
        Report(tk, cnt, cands, tested);
    }

    // ---------- rencontre au milieu generique : B6 (RK,RK), G3 (GR,RK), G4 (GR,GR)
    class Table { public long[] keys; public int[] widx; }
    static Table[][] TAB; // TAB[a][p]
    static byte[][] FV, TV; static int NF, NTB; static bool HOMO; static int KF, KT; // genres des flux (3 RK, 4 GR)
    const int KMAX = 8;
    static long KeyOf(byte[] vals, int b, Plan pl, int keyn)
    {
        long key = 0, mul = 1;
        for (int e = 0; e < keyn; e++) { int g = Md(vals[b + pl.A[e]] - vals[b + pl.B[e]]); key += g * mul; mul *= 26; }
        return key;
    }
    static void SetupMeet(SetInfo S, string lot)
    {
        if (lot == "B6") { FV = S.rk; TV = S.rk; NF = NTB = NW; HOMO = true; KF = KT = 3; }
        else if (lot == "G4") { FV = new[] { S.grs, S.grs }; TV = FV; NF = NTB = NG; HOMO = true; KF = KT = 4; }
        else { FV = new[] { S.grs, S.grs }; TV = S.rk; NF = NG; NTB = NW; HOMO = false; KF = 4; KT = 3; }
        int all = (1 << S.n) - 1; var ps = GetPlans(S, all); TAB = new Table[2][];
        for (int a = 0; a < 2; a++)
        {
            TAB[a] = new Table[PMAX + 1];
            for (int p = 1; p <= PMAX; p++)
            {
                var pl = ps.byP[p]; if (pl == null || pl.v < 6) continue;
                if (a == 1 && KT == 4) { TAB[1][p] = TAB[0][p]; continue; } // flux GR : table independante de l'alphabet
                int keyn = Math.Min(pl.v, KMAX); var ks = new long[NTB]; var ix = new int[NTB];
                for (int w = 0; w < NTB; w++) { ks[w] = KeyOf(TV[a], w * S.n, pl, keyn); ix[w] = w; }
                Array.Sort(ks, ix); TAB[a][p] = new Table { keys = ks, widx = ix };
            }
        }
    }
    static int Lower(long[] ks, long key) { int lo = 0, hi = ks.Length; while (lo < hi) { int mid = (lo + hi) >> 1; if (ks[mid] < key) lo = mid + 1; else hi = mid; } return lo; }
    static void RunMeet(Task tk)
    {
        var S = tk.S; var T = tk.T; int n = S.n; long[] cnt = new long[26]; var cands = new List<Cand>(); long tested = 0; var r = new int[24];
        int all = (1 << n) - 1; var ps = GetPlans(S, all);
        int[][] combos = HOMO ? new[] { new[] { 1, 1 }, new[] { -1, -1 }, new[] { 1, -1 } } : new[] { new[] { 1, 1 }, new[] { 1, -1 }, new[] { -1, 1 }, new[] { -1, -1 } };
        for (int a = 0; a < 2; a++)
        {
            var Aa = AIDX[a]; var fv = FV[a]; var tv = TV[a];
            for (int f = 0; f < 2; f++)
            {
                var d = new int[24]; for (int j = 0; j < n; j++) d[j] = f == 0 ? Md(Aa[T.c[S.pos[j]]] - Aa[S.pl[j]]) : Md(Aa[T.c[S.pos[j]]] + Aa[S.pl[j]]);
                for (int p = 1; p <= PMAX; p++)
                {
                    var pl = ps.byP[p]; if (pl == null || pl.v < 6) continue; var tb = TAB[a][p]; var one = new PlanSet { byP = new Plan[PMAX + 1], plist = new[] { p } }; one.byP[p] = pl;
                    int keyn = Math.Min(pl.v, KMAX); var D = new int[KMAX]; for (int e = 0; e < keyn; e++) D[e] = Md(d[pl.A[e]] - d[pl.B[e]]);
                    foreach (var cb in combos)
                    {
                        int g1 = cb[0], g2 = cb[1]; bool unord = HOMO && g1 == g2;
                        for (int w1 = 0; w1 < NF; w1++)
                        {
                            long key = 0, mul = 1; int b1 = w1 * n;
                            for (int e = 0; e < keyn; e++)
                            {
                                int ge = Md(fv[b1 + pl.A[e]] - fv[b1 + pl.B[e]]);
                                int t = Md(D[e] - g1 * ge); if (g2 < 0) t = Md(-t);
                                key += t * mul; mul *= 26;
                            }
                            int i0 = Lower(tb.keys, key);
                            for (int i = i0; i < tb.keys.Length && tb.keys[i] == key; i++)
                            {
                                int w2 = tb.widx[i]; if (HOMO && w2 == w1) continue; if (unord && w2 < w1) continue;
                                int b2 = w2 * n;
                                for (int j = 0; j < n; j++) r[j] = M26[OFF + d[j] - g1 * fv[b1 + j] - g2 * tv[b2 + j]];
                                long ok = Test(r, one);
                                if (ok != 0) { cnt[pl.v]++; if (pl.v >= 6 && cands.Count < 20000) cands.Add(new Cand { a = a, f = f, p = p, v = pl.v, s1 = new Spec { kind = KF, param = w1, sg = g1 }, s2 = new Spec { kind = KT, param = w2, sg = g2 } }); }
                            }
                        }
                        tested += NF;
                    }
                }
            }
        }
        Report(tk, cnt, cands, tested);
    }

    static void Main(string[] args)
    {
        Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
        CultureInfo.DefaultThreadCurrentCulture = CultureInfo.InvariantCulture; Thread.CurrentThread.CurrentCulture = CultureInfo.InvariantCulture;
        for (int i = 0; i < M26.Length; i++) M26[i] = Md(i - OFF);
        for (int a = 0; a < 2; a++) { string s = a == 0 ? STD : KA; AIDX[a] = new int[26]; ALET[a] = new int[26]; for (int i = 0; i < 26; i++) { AIDX[a][s[i] - 'A'] = i; ALET[a][i] = s[i] - 'A'; } }
        string mode = args[0]; LOT = args[1]; string jeux = args[2]; PRE = args[3];
        var sets = LoadSets(jeux); BASEPOS = LoadSets("0")[0].pos;
        if (mode == "tableau") { if (args.Length > 4) PMAX = int.Parse(args[4]); Tableau(LOT, sets, PRE); return; }
        string tfile = args[4]; if (args.Length > 5) PMAX = int.Parse(args[5]); int threads = args.Length > 6 ? int.Parse(args[6]) : 3;
        LoadQuad();
        var texts = new List<TextInfo>();
        foreach (var l in File.ReadLines(tfile)) { var f = l.Split('\t'); if (f.Length < 2 || f[1].Trim().Length != 97) continue; var t = new TextInfo { id = f[0] }; for (int i = 0; i < 97; i++) t.c[i] = f[1].Trim()[i] - 'A'; texts.Add(t); }
        var wl = File.ReadAllLines("work/W21-A/fenetres.txt").Where(x => x.Length == 97).ToArray(); var mx = Environment.GetEnvironmentVariable("W18_NWMAX"); NW = mx != null ? Math.Min(wl.Length, int.Parse(mx)) : wl.Length; WIN = new byte[NW][];
        for (int w = 0; w < NW; w++) { WIN[w] = new byte[97]; for (int i = 0; i < 97; i++) WIN[w][i] = (byte)(wl[w][i] - 'A'); }
        var gl = File.ReadAllLines("work/W21-A/gr_flux.txt").Where(x => x.Length > 97).ToArray(); var mg = Environment.GetEnvironmentVariable("W18_NGMAX"); NG = mg != null ? Math.Min(gl.Length, int.Parse(mg)) : gl.Length;
        GRF = new byte[NG * 97]; for (int g = 0; g < NG; g++) { string s = gl[g].Split('\t')[1]; for (int i = 0; i < 97; i++) GRF[g * 97 + i] = (byte)(s[i] - '0'); }
        NAME = Path.GetFileName(PRE); HITS = new StreamWriter(PRE + "_hits.tsv", true); CNT = new StreamWriter(PRE + "_cnt.tsv", true);
        TOTAL = texts.Count * sets.Count; DONE = 0;
        foreach (var S in sets)
        {
            bool needRk = LOT == "G3" || LOT == "B6";
            if (needRk) for (int a = 0; a < 2; a++) { S.rk[a] = new byte[NW * S.n]; for (int w = 0; w < NW; w++) for (int j = 0; j < S.n; j++) S.rk[a][w * S.n + j] = (byte)AIDX[a][WIN[w][S.ix[j]]]; }
            S.grs = new byte[NG * S.n]; for (int g = 0; g < NG; g++) for (int j = 0; j < S.n; j++) S.grs[g * S.n + j] = GRF[g * 97 + S.ix[j]];
            bool meet = LOT == "G3" || LOT == "G4" || LOT == "B6";
            if (meet) SetupMeet(S, LOT);
            var q = new ConcurrentQueue<Task>(); foreach (var t in texts) q.Enqueue(new Task { T = t, S = S });
            var ths = new List<Thread>();
            for (int k = 0; k < threads; k++) { var th = new Thread(() => { Task tk; while (q.TryDequeue(out tk)) { if (meet) RunMeet(tk); else RunBrute(tk, LOT); } }, 64 * 1024 * 1024); ths.Add(th); th.Start(); }
            foreach (var th in ths) th.Join();
        }
        HITS.Close(); CNT.Close();
    }
}
