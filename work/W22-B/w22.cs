// W22-B w22.cs : SOLVEUR. Une cle periodique libre (p rangs, p 1-20) + deux flux enumeres, meme tableau, lettre i en face de lettre i, AVEC autocle,
//   dans le modele D1 (une lettre perdue ou ajoutee dans la gravure, delta = +1 omise, delta = -1 en trop ; delta = 0 : modele d'origine).
//   d_i = k[x mod p] + s1_x + s2_x (mod 26), d = A[c]-A[p] (forme 0 "c-p") ou A[c]+A[p] (forme 1 "c+p"), A = std (0) ou KRYPTOS (1) ; x = indice VRAI (pos si pos <= 33, pos + delta si pos >= 63).
//   Flux : AC(L,sg) s_x = sg*A[c_{x-L}], c = VRAI chiffre (depend de g) ; AP(L,sg) s_x = sg*A[p_{x-L}] (p_x et p_{x-L} connus, lus par indice vrai) ; RK(w,sg) s_x = sg*A[R_w[x]] ; GR(g,sg) s_x = sg*g[x] (chiffre 0-9).
//   Vrai chiffre : delta=+1 (g = 34..63, lettre manquante) : c[z]=e[z] (z<g), inconnue (z=g), e[z-1] (z>g) ; delta=-1 (g = 34..62, lettre en trop) : c[z]=e[z] (z<g), e[z+1] (z>=g) ; delta=0 : c=e.
//   CONFIGURATION d'un flux AC (L fixe) = vecteur des 24 indices graves lus (ou -1 si la source est la lettre manquante ou x-L < 0) ; on enumere g et on ne garde que les configurations distinctes (par flux, ou jointes pour {AC,AC} et {AC,AP}).
//   Un systeme est COHERENT si d_x - s1_x - s2_x est constant sur chaque rang de cle ; v (verifications) = equations utilisables - rangs touches.
// Lots : B1 {AC,AC}  B2 {AC,RK}  B3 {AC,AP}  B4 {AP,AP}  B5 {AP,RK}  G1 {AC,GR}  G2 {AP,GR}   (force brute exacte, tous v >= 1)
// Usage : w22.exe tableau <lot> <jeux> <prefixe> [pmax]            (SANS texte : portee reelle, configurations, systemes par v, attendu hasard)
//         w22.exe run     <lot> <jeux> <prefixe> <textes> [pmax] [fils]   (textes : lignes id<TAB>texte de 97 lettres)
//   <jeux> : "0", "25", "26" ou plage (jeux de work/W22-B/jeux.tsv ; 25 = delta -1, 26 = delta +1). Lance depuis la racine du projet.
//   Variables d'environnement : W22_MINV (v minimum pour ecrire un hit, defaut 6 ; 1 pour les temoins), W22_NGMAX, W22_NWMAX (limitent les flux GR / fenetres : tests de validation seulement).
// Entrees : work/W22-B/jeux.tsv, fenetres.txt, gr_flux.txt, work/W2-P4/quadgrams.txt.
// Sorties : <prefixe>_cnt.tsv (texte, jeu, lot, essais, comptes v=1..24 : meme format que les passes d'origine), <prefixe>_hits.tsv (coherents a v >= W22_MINV, lecture directe ; derniere colonne = ensemble des g de la configuration),
//           <prefixe>_tableau.txt (mode tableau), avancement_<nom>.txt a cote du prefixe (mode run).
// Compilation : csc.exe -nologo -optimize+ -platform:x64 -out:w22.exe w22.cs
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
        public int id, n, delta; public int[] pos, pl, ix; public int[] pkT = new int[100]; // pkT[x] = lettre claire connue a l'indice VRAI x
        public ConcurrentDictionary<int, PlanSet> plans = new ConcurrentDictionary<int, PlanSet>();
        public byte[][] rk = new byte[2][]; // rk[a][w*n+j] = A[a][fenetre w, indice vrai ix_j]
        public byte[] grs; // grs[g*n+j] = chiffre du flux g a l'indice vrai ix_j
        // ---- configurations de g (autocle par le chiffre)
        public int[] gvals; // valeurs de g enumerees (delta=0 : {0} fictif)
        public int[][] cls; // cls[L][gi] = numero de classe (configuration) de AC(L) pour g = gvals[gi]
        public List<int[]>[] csrc; // csrc[L][c] = vecteur des 24 indices graves lus (-1 : inutilisable)
        public int[] ncls; // nombre de configurations de AC(L)
        public int[] apmask; public int[][] apsrc; // AP : masque et indice VRAI source (indice x-L) par L
        public ConcurrentDictionary<int, int[]> pairc = new ConcurrentDictionary<int, int[]>(); // paires jointes (L1,L2) -> classes (c1<<8|c2) distinctes
    }
    struct Spec { public int kind, param, sg, cls; } // kind 0 aucun, 1 AC, 2 AP, 3 RK, 4 GR
    class Cand { public int a, f, p, v; public Spec s1, s2; }
    static int PMAX = 20; static int[] BASEPOS; static int MINV = 6;
    static float[] QT; static float QFLOOR;

    static void LoadQuad()
    {
        QT = new float[26 * 26 * 26 * 26]; double tot = 0; var rows = new List<KeyValuePair<string, double>>();
        foreach (var l in File.ReadLines("work/W2-P4/quadgrams.txt")) { var f = l.Trim().Split(new[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries); if (f.Length < 2 || f[0].Length != 4) continue; double n = double.Parse(f[1], CultureInfo.InvariantCulture); tot += n; rows.Add(new KeyValuePair<string, double>(f[0], n)); }
        QFLOOR = (float)Math.Log10(0.01 / tot); for (int i = 0; i < QT.Length; i++) QT[i] = QFLOOR;
        foreach (var kv in rows) { string q = kv.Key; int i = (((q[0] - 'A') * 26 + q[1] - 'A') * 26 + q[2] - 'A') * 26 + q[3] - 'A'; QT[i] = (float)Math.Log10(kv.Value / tot); }
    }
    // indice grave lu pour la source vraie z, selon delta et g ; -1 si la source est la lettre manquante ou z < 0
    static int SrcIdx(int delta, int g, int z)
    {
        if (z < 0) return -1;
        if (delta == 0) return z;
        if (delta == 1) { if (z < g) return z; if (z == g) return -1; return z - 1; }
        return z < g ? z : z + 1;
    }
    static List<SetInfo> LoadSets(string spec)
    {
        int lo, hi; var pr = spec.Split('-'); lo = int.Parse(pr[0]); hi = pr.Length > 1 ? int.Parse(pr[1]) : lo;
        var res = new List<SetInfo>();
        foreach (var l in File.ReadLines("work/W22-B/jeux.tsv"))
        {
            var f = l.Split('\t'); int id = int.Parse(f[0]); if (id < lo || id > hi) continue;
            var s = new SetInfo { id = id }; var ps = new List<int>(); var ls = new List<int>();
            foreach (var x in f[2].Split(',')) { var q = x.Split(':'); ps.Add(int.Parse(q[0])); ls.Add(q[1][0] - 'A'); }
            s.n = ps.Count; s.pos = ps.ToArray(); s.pl = ls.ToArray(); s.delta = f.Length > 3 ? int.Parse(f[3]) : 0; s.ix = s.pos.Select(x => x >= 63 ? x + s.delta : x).ToArray();
            for (int i = 0; i < 100; i++) s.pkT[i] = -1; for (int j = 0; j < s.n; j++) s.pkT[s.ix[j]] = s.pl[j];
            // configurations
            if (s.delta == 0) s.gvals = new[] { 0 }; else s.gvals = Enumerable.Range(34, s.delta == 1 ? 30 : 29).ToArray();
            int NGv = s.gvals.Length; s.cls = new int[97][]; s.csrc = new List<int[]>[97]; s.ncls = new int[97]; s.apmask = new int[97]; s.apsrc = new int[97][];
            for (int L = 1; L <= 96; L++)
            {
                s.cls[L] = new int[NGv]; s.csrc[L] = new List<int[]>();
                for (int gi = 0; gi < NGv; gi++)
                {
                    var src = new int[s.n]; for (int j = 0; j < s.n; j++) src[j] = SrcIdx(s.delta, s.gvals[gi], s.ix[j] - L);
                    int found = -1; for (int c = 0; c < s.csrc[L].Count && found < 0; c++) { bool eq = true; var o = s.csrc[L][c]; for (int j = 0; j < s.n; j++) if (o[j] != src[j]) { eq = false; break; } if (eq) found = c; }
                    if (found < 0) { found = s.csrc[L].Count; s.csrc[L].Add(src); }
                    s.cls[L][gi] = found;
                }
                s.ncls[L] = s.csrc[L].Count;
                s.apsrc[L] = new int[s.n];
                for (int j = 0; j < s.n; j++) { int z = s.ix[j] - L; if (z >= 0 && s.pkT[z] >= 0) { s.apmask[L] |= 1 << j; s.apsrc[L][j] = z; } else s.apsrc[L][j] = -1; }
            }
            res.Add(s);
        }
        return res;
    }
    // classes jointes de AC(L1) et AC(L2) (ou AC(L1) seul si L2 = 0) : codes (c1<<8|c2) distincts dans l'ordre de g
    static int[] PairClasses(SetInfo S, int L1, int L2)
    {
        return S.pairc.GetOrAdd(L1 * 100 + L2, k =>
        {
            var lst = new List<int>(); int NGv = S.gvals.Length;
            for (int gi = 0; gi < NGv; gi++) { int code = (S.cls[L1][gi] << 8) | (L2 > 0 ? S.cls[L2][gi] : 0); if (!lst.Contains(code)) lst.Add(code); }
            return lst.ToArray();
        });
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
    // ensemble des g d'une configuration (liste de plages)
    static string GDesc(SetInfo S, Cand cd)
    {
        if (S.delta == 0) return "-";
        var gs = new List<int>();
        for (int gi = 0; gi < S.gvals.Length; gi++)
        {
            bool ok = true;
            if (cd.s1.kind == 1 && S.cls[cd.s1.param][gi] != cd.s1.cls) ok = false;
            if (cd.s2.kind == 1 && S.cls[cd.s2.param][gi] != cd.s2.cls) ok = false;
            if (ok) gs.Add(S.gvals[gi]);
        }
        if (cd.s1.kind != 1 && cd.s2.kind != 1) return "sans effet";
        var sb = new StringBuilder(); int i = 0;
        while (i < gs.Count) { int j = i; while (j + 1 < gs.Count && gs[j + 1] == gs[j] + 1) j++; if (sb.Length > 0) sb.Append(','); sb.Append(gs[i] == gs[j] ? gs[i].ToString() : gs[i] + "-" + gs[j]); i = j + 1; }
        return sb.ToString();
    }
    static int GRep(SetInfo S, Cand cd)
    {
        for (int gi = 0; gi < S.gvals.Length; gi++)
        {
            bool ok = true;
            if (cd.s1.kind == 1 && S.cls[cd.s1.param][gi] != cd.s1.cls) ok = false;
            if (cd.s2.kind == 1 && S.cls[cd.s2.param][gi] != cd.s2.cls) ok = false;
            if (ok) return S.gvals[gi];
        }
        return S.gvals[0];
    }
    // vrai chiffre (indices vrais), -1 = inconnu ; longueur 100
    static int[] TrueC(SetInfo S, TextInfo T, int g)
    {
        var c = new int[100]; for (int z = 0; z < 100; z++) { int s = SrcIdx(S.delta, g, z); c[z] = (s >= 0 && s < 97) ? T.c[s] : -1; }
        return c;
    }

    // ---------- lecture directe d'un systeme coherent (indices vrais ; delta != 0 : les indices 34 a Bstart-1 ne sont pas lus)
    static int SVal(Spec s, int x, int a, int[] Ct, int[] Pc)
    {
        switch (s.kind)
        {
            case 0: return 0;
            case 1: return (x >= s.param && Ct[x - s.param] >= 0) ? Md(s.sg * AIDX[a][Ct[x - s.param]]) : -1;
            case 2: return (x >= s.param && Pc[x - s.param] >= 0) ? Md(s.sg * AIDX[a][Pc[x - s.param]]) : -1;
            case 3: return x < 97 ? Md(s.sg * AIDX[a][WIN[s.param][x]]) : -1;
            default: return x < 97 ? Md(s.sg * GRF[s.param * 97 + x]) : -1;
        }
    }
    static string Reading(SetInfo S, TextInfo T, Cand cd, out int nfix, out int nknownok, out int nknownfix, out int n, out double m, out int ns, out double ms)
    {
        int p = cd.p, a = cd.a, f = cd.f; int[] Ct = TrueC(S, T, GRep(S, cd)); int N = 97 - 0 + S.delta; int bstart = S.delta == 0 ? 0 : (S.delta == 1 ? 64 : 62);
        var key = new int[p]; for (int i = 0; i < p; i++) key[i] = -1;
        var Pc = new int[100]; for (int z = 0; z < 100; z++) Pc[z] = S.pkT[z];
        for (int j = 0; j < S.n; j++)
        {
            int x = S.ix[j]; int v1 = SVal(cd.s1, x, a, Ct, Pc), v2 = SVal(cd.s2, x, a, Ct, Pc); if (v1 < 0 || v2 < 0) continue;
            int d = f == 0 ? Md(AIDX[a][T.c[S.pos[j]]] - AIDX[a][S.pl[j]]) : Md(AIDX[a][T.c[S.pos[j]]] + AIDX[a][S.pl[j]]);
            key[x % p] = Md(d - v1 - v2);
        }
        var comp = new int[100]; for (int z = 0; z < 100; z++) comp[z] = -1;
        for (int z = 0; z < N; z++)
        {
            if (S.delta != 0 && z >= 34 && z < bstart) continue; if (Ct[z] < 0) continue;
            int k = key[z % p]; if (k < 0) continue; int v1 = SVal(cd.s1, z, a, Ct, Pc), v2 = SVal(cd.s2, z, a, Ct, Pc); if (v1 < 0 || v2 < 0) continue;
            int val = k + v1 + v2; int idx = f == 0 ? Md(AIDX[a][Ct[z]] - val) : Md(val - AIDX[a][Ct[z]]); comp[z] = ALET[a][idx]; if (Pc[z] < 0) Pc[z] = comp[z];
        }
        nfix = 0; nknownok = 0; nknownfix = 0; var sb = new StringBuilder();
        for (int z = 0; z < N; z++) { if (Pc[z] >= 0) { nfix++; sb.Append((char)('A' + Pc[z])); } else sb.Append('?'); }
        var isK = new bool[100]; for (int j = 0; j < S.n; j++) isK[S.ix[j]] = true;
        for (int j = 0; j < S.n; j++) { int x = S.ix[j]; if (comp[x] >= 0) { nknownfix++; if (comp[x] == S.pl[j]) nknownok++; } }
        double sm = 0, sms = 0; n = 0; ns = 0;
        for (int i = 0; i + 4 <= N; i++)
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
                HITS.WriteLine(string.Join("\t", new object[] { tk.T.id, tk.S.id, LOT, cd.a == 0 ? "std" : "KA", cd.f == 0 ? "c-p" : "c+p", SpecStr(cd.s1), SpecStr(cd.s2), cd.p, cd.v, nfix, nkf, nko, n, double.IsNaN(m) ? "" : F3(m), ns, double.IsNaN(ms) ? "" : F3(ms), pl, GDesc(tk.S, cd) }));
            }
            HITS.Flush(); CNT.Flush(); DONE++;
            File.WriteAllText(Path.Combine(Path.GetDirectoryName(PRE) ?? ".", "avancement_" + NAME + ".txt"), DONE + " " + TOTAL + " " + (LOT + " " + NAME).PadRight(30).Substring(0, 30) + "\n");
        }
    }

    // ---------- tableau sans texte
    static void Tableau(string lot, List<SetInfo> sets, string pre)
    {
        var sw = new StreamWriter(pre + "_tableau.txt"); sw.WriteLine("# lot " + lot + " pmax " + PMAX + " ; systemes = (alphabet, forme, flux, signes, p, configuration de g) avec v >= 1 ; v = verifications ; v0 = plus petit v tel que la somme des N_v' 26^-v' pour v' >= v soit < 0,1 par texte");
        foreach (var S in sets)
        {
            var N = new double[25]; double ncfg = 0, nunits = 0; int maxcfg = 0;
            int all = (1 << S.n) - 1;
            Action<int, double> acc = (mask, mult) => { var ps = GetPlans(S, mask); foreach (int p in ps.plist) N[ps.byP[p].v] += mult; };
            double G = NGFULL, W = NWFULL;
            Action<int> cfgmax = (c) => { if (c > maxcfg) maxcfg = c; };
            switch (lot)
            {
                case "B1": for (int L1 = 1; L1 <= 96; L1++) for (int L2 = L1 + 1; L2 <= 96; L2++) { foreach (int code in PairClasses(S, L1, L2)) { acc(S.csrc[L1][code >> 8].Select((s, j) => s >= 0 ? 1 << j : 0).Sum() & S.csrc[L2][code & 255].Select((s, j) => s >= 0 ? 1 << j : 0).Sum(), 16); ncfg++; } nunits++; } break;
                case "B2": for (int L = 1; L <= 96; L++) { for (int c = 0; c < S.ncls[L]; c++) { acc(S.csrc[L][c].Select((s, j) => s >= 0 ? 1 << j : 0).Sum(), 2 * W * 2 * 4); ncfg++; } cfgmax(S.ncls[L]); nunits++; } break;
                case "B3": for (int L1 = 1; L1 <= 96; L1++) for (int L2 = 1; L2 <= 96; L2++) { foreach (int code in PairClasses(S, L1, 0)) { acc(S.csrc[L1][code >> 8].Select((s, j) => s >= 0 ? 1 << j : 0).Sum() & S.apmask[L2], 16); ncfg++; } nunits++; } break;
                case "B4": for (int L1 = 1; L1 <= 96; L1++) for (int L2 = L1 + 1; L2 <= 96; L2++) { acc(S.apmask[L1] & S.apmask[L2], 16); ncfg++; nunits++; } break;
                case "B5": for (int L = 1; L <= 96; L++) { acc(S.apmask[L], 2 * W * 2 * 4); ncfg++; nunits++; } break;
                case "G1": for (int L = 1; L <= 96; L++) { for (int c = 0; c < S.ncls[L]; c++) { acc(S.csrc[L][c].Select((s, j) => s >= 0 ? 1 << j : 0).Sum(), 2 * G * 2 * 4); ncfg++; } cfgmax(S.ncls[L]); nunits++; } break;
                case "G2": for (int L = 1; L <= 96; L++) { acc(S.apmask[L], 2 * G * 2 * 4); ncfg++; nunits++; } break;
            }
            double tot = 0, t6 = 0, e6 = 0; for (int v = 1; v <= 24; v++) { tot += N[v]; if (v >= 6) { t6 += N[v]; e6 += N[v] * Math.Pow(26, -v); } }
            int v0 = 25; double acc2 = 0; var ege = new double[26]; for (int v = 24; v >= 1; v--) { acc2 += N[v] * Math.Pow(26, -v); ege[v] = acc2; }
            for (int v = 24; v >= 1; v--) if (ege[v] < 0.1) v0 = v; else break;
            sw.WriteLine("jeu " + S.id + " (delta " + S.delta + ")\tunites (L ou paires de L) " + nunits + "\tconfigurations (unite x g distinct) " + ncfg + "\tmax configs par L (AC seul) " + maxcfg + "\tsystemes(v>=1) " + tot.ToString("E4", CultureInfo.InvariantCulture) + "\tsystemes(v>=6) " + t6.ToString("E4", CultureInfo.InvariantCulture) + "\tattendu hasard par texte (v>=6) " + e6.ToString("E3", CultureInfo.InvariantCulture) + "\tv0 " + (v0 == 25 ? ">24" : v0.ToString()) + "\thistogramme v:nb " + string.Join(" ", Enumerable.Range(1, 24).Where(v => N[v] > 0).Select(v => v + ":" + N[v].ToString("E2", CultureInfo.InvariantCulture))));
            sw.WriteLine("#  attendu par v (N_v*26^-v) : " + string.Join(" ", Enumerable.Range(1, 24).Where(v => N[v] > 0).Select(v => v + ":" + (N[v] * Math.Pow(26, -v)).ToString("E2", CultureInfo.InvariantCulture))));
        }
        sw.Close();
    }

    static void Add(long[] cnt, List<Cand> cands, long ok, PlanSet ps, int a, int f, Spec s1, Spec s2)
    {
        for (int p = 1; p <= PMAX; p++) if ((ok >> p & 1) != 0)
            {
                int v = ps.byP[p].v; cnt[v]++;
                if (v >= MINV && cands.Count < 20000) cands.Add(new Cand { a = a, f = f, p = p, v = v, s1 = s1, s2 = s2 });
            }
    }

    // ---------- force brute : B1-B5, G1, G2
    static void RunBrute(Task tk, string lot)
    {
        var S = tk.S; var T = tk.T; int n = S.n; long[] cnt = new long[26]; var cands = new List<Cand>(); long tested = 0;
        var r = new int[24]; var x = new int[24]; var gs = S.grs;
        bool acLot = lot == "B1" || lot == "B2" || lot == "B3" || lot == "G1";
        for (int a = 0; a < 2; a++)
        {
            var Aa = AIDX[a];
            // AC : valeurs et masques par (L, classe)
            int[][][] acv = new int[97][][]; int[][] acm = new int[97][];
            if (acLot) for (int L = 1; L <= 96; L++)
                {
                    int nc = S.ncls[L]; acv[L] = new int[nc][]; acm[L] = new int[nc];
                    for (int c = 0; c < nc; c++) { var src = S.csrc[L][c]; var v = new int[24]; int m = 0; for (int j = 0; j < n; j++) if (src[j] >= 0) { m |= 1 << j; v[j] = Aa[T.c[src[j]]]; } acv[L][c] = v; acm[L][c] = m; }
                }
            int[][] apv = new int[97][]; int[] apm = S.apmask;
            for (int L = 1; L <= 96; L++) { apv[L] = new int[24]; for (int j = 0; j < n; j++) if (S.apsrc[L][j] >= 0) apv[L][j] = Aa[S.pkT[S.apsrc[L][j]]]; }
            for (int f = 0; f < 2; f++)
            {
                var d = new int[24]; for (int j = 0; j < n; j++) d[j] = f == 0 ? Md(Aa[T.c[S.pos[j]]] - Aa[S.pl[j]]) : Md(Aa[T.c[S.pos[j]]] + Aa[S.pl[j]]);
                if (lot == "B1")
                {
                    for (int L1 = 1; L1 <= 96; L1++) for (int L2 = L1 + 1; L2 <= 96; L2++)
                            foreach (int code in PairClasses(S, L1, L2))
                            {
                                int c1 = code >> 8, c2 = code & 255;
                                var ps = GetPlans(S, acm[L1][c1] & acm[L2][c2]); if (ps.plist.Length == 0) continue; var v1 = acv[L1][c1]; var v2 = acv[L2][c2];
                                for (int g1 = -1; g1 <= 1; g1 += 2) for (int g2 = -1; g2 <= 1; g2 += 2)
                                    {
                                        for (int j = 0; j < n; j++) r[j] = M26[OFF + d[j] - g1 * v1[j] - g2 * v2[j]];
                                        tested += ps.plist.Length; long ok = Test(r, ps);
                                        if (ok != 0) Add(cnt, cands, ok, ps, a, f, new Spec { kind = 1, param = L1, sg = g1, cls = c1 }, new Spec { kind = 1, param = L2, sg = g2, cls = c2 });
                                    }
                            }
                }
                else if (lot == "B4")
                {
                    for (int L1 = 1; L1 <= 96; L1++) for (int L2 = L1 + 1; L2 <= 96; L2++)
                        {
                            var ps = GetPlans(S, apm[L1] & apm[L2]); if (ps.plist.Length == 0) continue;
                            for (int g1 = -1; g1 <= 1; g1 += 2) for (int g2 = -1; g2 <= 1; g2 += 2)
                                {
                                    for (int j = 0; j < n; j++) r[j] = M26[OFF + d[j] - g1 * apv[L1][j] - g2 * apv[L2][j]];
                                    tested += ps.plist.Length; long ok = Test(r, ps);
                                    if (ok != 0) Add(cnt, cands, ok, ps, a, f, new Spec { kind = 2, param = L1, sg = g1 }, new Spec { kind = 2, param = L2, sg = g2 });
                                }
                        }
                }
                else if (lot == "B3")
                {
                    for (int L1 = 1; L1 <= 96; L1++) for (int L2 = 1; L2 <= 96; L2++)
                            foreach (int code in PairClasses(S, L1, 0))
                            {
                                int c1 = code >> 8;
                                var ps = GetPlans(S, acm[L1][c1] & apm[L2]); if (ps.plist.Length == 0) continue; var v1 = acv[L1][c1];
                                for (int g1 = -1; g1 <= 1; g1 += 2) for (int g2 = -1; g2 <= 1; g2 += 2)
                                    {
                                        for (int j = 0; j < n; j++) r[j] = M26[OFF + d[j] - g1 * v1[j] - g2 * apv[L2][j]];
                                        tested += ps.plist.Length; long ok = Test(r, ps);
                                        if (ok != 0) Add(cnt, cands, ok, ps, a, f, new Spec { kind = 1, param = L1, sg = g1, cls = c1 }, new Spec { kind = 2, param = L2, sg = g2 });
                                    }
                            }
                }
                else if (lot == "B2" || lot == "B5")
                {
                    int kd = lot == "B2" ? 1 : 2; var rk = S.rk[a];
                    for (int L = 1; L <= 96; L++)
                    {
                        int ncl = lot == "B2" ? S.ncls[L] : 1;
                        for (int c = 0; c < ncl; c++)
                        {
                            int[] v = lot == "B2" ? acv[L][c] : apv[L]; int mk = lot == "B2" ? acm[L][c] : apm[L];
                            var ps = GetPlans(S, mk); if (ps.plist.Length == 0) continue; int np = ps.plist.Length;
                            for (int g1 = -1; g1 <= 1; g1 += 2)
                            {
                                for (int j = 0; j < n; j++) x[j] = d[j] + 52 - g1 * v[j]; // in [0, 104]
                                for (int w = 0; w < NW; w++)
                                {
                                    int b = w * n;
                                    for (int g2 = -1; g2 <= 1; g2 += 2)
                                    {
                                        if (g2 > 0) for (int j = 0; j < n; j++) r[j] = M26[OFF + x[j] - rk[b + j]]; else for (int j = 0; j < n; j++) r[j] = M26[OFF + x[j] + rk[b + j]];
                                        long ok = Test(r, ps);
                                        if (ok != 0) Add(cnt, cands, ok, ps, a, f, new Spec { kind = kd, param = L, sg = g1, cls = c }, new Spec { kind = 3, param = w, sg = g2 });
                                    }
                                }
                                tested += (long)np * NW * 2;
                            }
                        }
                    }
                }
                else if (lot == "G1" || lot == "G2")
                {
                    int kd = lot == "G1" ? 1 : 2;
                    for (int L = 1; L <= 96; L++)
                    {
                        int ncl = lot == "G1" ? S.ncls[L] : 1;
                        for (int c = 0; c < ncl; c++)
                        {
                            int[] vals = lot == "G1" ? acv[L][c] : apv[L]; int mk = lot == "G1" ? acm[L][c] : apm[L];
                            var ps = GetPlans(S, mk); int np = ps.plist.Length; if (np == 0) continue;
                            var off = new int[np + 1]; var pp = new int[np]; var vv = new int[np]; int ne = 0;
                            for (int q = 0; q < np; q++) { var P = ps.byP[ps.plist[q]]; pp[q] = ps.plist[q]; vv[q] = P.v; off[q] = ne; ne += P.v; }
                            off[np] = ne; var fa = new int[ne]; var fb = new int[ne]; var tx = new int[ne];
                            for (int q = 0; q < np; q++) { var P = ps.byP[ps.plist[q]]; for (int e = 0; e < P.v; e++) { fa[off[q] + e] = P.A[e]; fb[off[q] + e] = P.B[e]; } }
                            for (int g1 = -1; g1 <= 1; g1 += 2)
                            {
                                for (int j = 0; j < n; j++) x[j] = d[j] - g1 * vals[j];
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
                                            if (e == e1) { int v = vv[q]; cnt[v]++; if (v >= MINV && cands.Count < 20000) cands.Add(new Cand { a = a, f = f, p = pp[q], v = v, s1 = new Spec { kind = kd, param = L, sg = g1, cls = c }, s2 = new Spec { kind = 4, param = g, sg = g2 } }); }
                                        }
                                    }
                                }
                                tested += (long)np * NG * 2;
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
        CultureInfo.DefaultThreadCurrentCulture = CultureInfo.InvariantCulture; Thread.CurrentThread.CurrentCulture = CultureInfo.InvariantCulture;
        for (int i = 0; i < M26.Length; i++) M26[i] = Md(i - OFF);
        for (int a = 0; a < 2; a++) { string s = a == 0 ? STD : KA; AIDX[a] = new int[26]; ALET[a] = new int[26]; for (int i = 0; i < 26; i++) { AIDX[a][s[i] - 'A'] = i; ALET[a][i] = s[i] - 'A'; } }
        string mode = args[0]; LOT = args[1]; string jeux = args[2]; PRE = args[3];
        var mv = Environment.GetEnvironmentVariable("W22_MINV"); if (mv != null) MINV = int.Parse(mv);
        var sets = LoadSets(jeux); BASEPOS = LoadSets("0")[0].pos;
        if (mode == "tableau") { if (args.Length > 4) PMAX = int.Parse(args[4]); Tableau(LOT, sets, PRE); return; }
        string tfile = args[4]; if (args.Length > 5) PMAX = int.Parse(args[5]); int threads = args.Length > 6 ? int.Parse(args[6]) : 3;
        LoadQuad();
        var texts = new List<TextInfo>();
        foreach (var l in File.ReadLines(tfile)) { var f = l.Split('\t'); if (f.Length < 2 || f[1].Trim().Length != 97) continue; var t = new TextInfo { id = f[0] }; for (int i = 0; i < 97; i++) t.c[i] = f[1].Trim()[i] - 'A'; texts.Add(t); }
        var wl = File.ReadAllLines("work/W22-B/fenetres.txt").Where(x => x.Length == 97).ToArray(); var mx = Environment.GetEnvironmentVariable("W22_NWMAX"); NW = mx != null ? Math.Min(wl.Length, int.Parse(mx)) : wl.Length; WIN = new byte[NW][];
        for (int w = 0; w < NW; w++) { WIN[w] = new byte[97]; for (int i = 0; i < 97; i++) WIN[w][i] = (byte)(wl[w][i] - 'A'); }
        bool needGr = LOT == "G1" || LOT == "G2";
        if (needGr)
        {
            var gl = File.ReadAllLines("work/W22-B/gr_flux.txt").Where(x => x.Length > 97).ToArray(); var mg = Environment.GetEnvironmentVariable("W22_NGMAX"); NG = mg != null ? Math.Min(gl.Length, int.Parse(mg)) : gl.Length;
            GRF = new byte[NG * 97]; for (int g = 0; g < NG; g++) { string s = gl[g].Split('\t')[1]; for (int i = 0; i < 97; i++) GRF[g * 97 + i] = (byte)(s[i] - '0'); }
        }
        NAME = Path.GetFileName(PRE); HITS = new StreamWriter(PRE + "_hits.tsv", true); CNT = new StreamWriter(PRE + "_cnt.tsv", true);
        TOTAL = texts.Count * sets.Count; DONE = 0;
        foreach (var S in sets)
        {
            bool needRk = LOT == "B2" || LOT == "B5";
            if (needRk) for (int a = 0; a < 2; a++) { S.rk[a] = new byte[NW * S.n]; for (int w = 0; w < NW; w++) for (int j = 0; j < S.n; j++) S.rk[a][w * S.n + j] = (byte)AIDX[a][WIN[w][S.ix[j]]]; }
            if (needGr) { S.grs = new byte[NG * S.n]; for (int g = 0; g < NG; g++) for (int j = 0; j < S.n; j++) S.grs[g * S.n + j] = GRF[g * 97 + S.ix[j]]; }
            var q = new ConcurrentQueue<Task>(); foreach (var t in texts) q.Enqueue(new Task { T = t, S = S });
            var ths = new List<Thread>();
            for (int k = 0; k < threads; k++) { var th = new Thread(() => { Task tk; while (q.TryDequeue(out tk)) RunBrute(tk, LOT); }, 64 * 1024 * 1024); ths.Add(th); th.Start(); }
            foreach (var th in ths) th.Join();
        }
        HITS.Close(); CNT.Close();
    }
}
