// w22ap.cs -- W22-A : extension de w22.cs (partial class W) : masque libre + autocle par le clair AP(L,s) + un troisieme etage.
// Role   : modes  ap  (X2 = place P, X3 = place C, X4 = place M ; y = none|AC|AP|PG|RK|GR),
//                 x1  (masque d'abord, autocle sur le texte masque ; y = none|AC|PG|RK|GR),
//                 pk  (X2 avec cle periodique LIBRE de periode 1..7, test par cycles),
//                 wit22 (rejoue les temoins plantes par enc22.js).
// Compil : csc -nologo -optimize+ -platform:x64 -out:w22.exe w22.cs w22ap.cs      (C# 5)
// Usage  : w22.exe ap  place=P|C|M y=none|AC|AP|PG|RK|GR name=<nom> [out=res] [threads=3] [sub=<fichier>] [texts=<fichier>] [keep=24] [dump=<fichier>] [minv=3]
//          w22.exe x1  y=none|AC|PG|RK|GR name=<nom> ...        w22.exe pk name=<nom> ...
//          w22.exe wit22 file=temoins22.tsv [out=res]
// Entrees: ../W6-F/jeux.json, ../W13-K/textes_nul.txt (K4 puis M01-M20), ../W6-R/textes.txt, ../W2-P4/quadgrams.txt (via w22.cs).
// Sorties: <out>/<nom>_resume.txt, <out>/<nom>_tsv.txt (texte, verifications, nombre de cellules coherentes), <out>/<nom>_k4.tsv, avancement_<nom>.txt.
// Cellule : (L1 ; y ; s1 ; s2 ; tableau) ; X2 (P) mu(P)=A(C)+s1 x+s2 y ; X3 (C) C=mu(A(P)+s1 x+s2 y) ; X4 (M) mu(A(P)+s1 x)=A(C)+s2 y ; x = AP(L1) = A(P_(i-L1)).
using System; using System.Collections.Generic; using System.IO; using System.Text; using System.Threading; using System.Threading.Tasks;
using System.Globalization; using System.Diagnostics; using System.Text.RegularExpressions;

static partial class W {
    // ---------- catalogue AP ----------
    static int NAP; static int[] apLag; static byte[][][] apV; static bool[][] apOK; static int[] selAP2; static int[] kAt = new int[97]; static byte[] zero24 = new byte[24];
    static string[] YNAME = { "AC", "RK", "GR", "PG", "AP" };
    static void BuildAP() {
        List<int> lg = new List<int>(); for (int L = 1; L <= 12; L++) lg.Add(L); for (int L = 30; L <= 52; L++) lg.Add(L); apLag = lg.ToArray(); NAP = apLag.Length;
        for (int i = 0; i < 97; i++) kAt[i] = -1; for (int k = 0; k < NK; k++) kAt[POS[k]] = k;
        apOK = new bool[NAP][]; apV = new byte[2][][]; apV[0] = new byte[NAP][]; apV[1] = new byte[NAP][]; selAP2 = new int[NAP];
        for (int j = 0; j < NAP; j++) { selAP2[j] = j; apOK[j] = new bool[NK]; apV[0][j] = new byte[NK]; apV[1][j] = new byte[NK];
            for (int k = 0; k < NK; k++) { int p = POS[k] - apLag[j]; int kk = p >= 0 ? kAt[p] : -1; apOK[j][k] = kk >= 0; for (int a = 0; a < 2; a++) apV[a][j][k] = kk >= 0 ? (byte)PV[a][kk] : (byte)0; } } }
    static int FamOf2(string s) { if (s == null || s == "" || s == "none" || s == "-") return -1; if (s == "AP") return 4; return FamOf(s); }
    static int[] MakeKs(bool[] ok1, bool[] ok2, int minPos) { List<int> l = new List<int>(); foreach (int k in act) { if (!ok1[k]) continue; if (ok2 != null && !ok2[k]) continue; if (POS[k] < minPos) continue; l.Add(k); } return l.ToArray(); }
    static int[] StreamList(int yf) { if (yf < 0) return new int[] { 0 }; if (yf == 4) return selAP2; return sel[yf]; }

    // ---------- moteur X2/X3/X4 ----------
    static Agg RunAP(int place, int yf, int threads) {
        int[] ly = StreamList(yf); int chunk = Math.Max(1, Math.Min(ly.Length, 20000));
        List<int[]> items = new List<int[]>(); for (int a = 0; a < 2; a++) for (int i1 = 0; i1 < NAP; i1++) for (int s0 = 0; s0 < ly.Length; s0 += chunk) items.Add(new int[] { a, i1, s0, Math.Min(ly.Length, s0 + chunk) });
        itemsDone = 0; itemsTotal = items.Count; Agg tot = new Agg(); object mlock = new object(); ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
        Parallel.ForEach(items, po, delegate(int[] it) {
            Agg ag = new Agg(); Scr S = new Scr(); int a = it[0], i1 = it[1]; int[] vt = new int[21]; int nt = NT; byte[] x = apV[a][i1]; bool[] ok1 = apOK[i1];
            int[] ksB = null; if (yf != 0 && yf != 4) ksB = MakeKs(ok1, null, 0);
            byte[][] v2t = null; if (yf == 0) { v2t = new byte[nt][]; for (int t = 0; t < nt; t++) v2t[t] = new byte[NK]; }
            int[] sg = new int[] { 1, -1 }; int[] sg2 = yf < 0 ? new int[] { 0 } : sg;
            for (int j = it[2]; j < it[3]; j++) { int y = ly[j]; int[] ks; byte[] v2 = null;
                if (yf == 4) { if (place != 2 && y <= i1) continue; ks = MakeKs(ok1, apOK[y], 0); v2 = apV[a][y]; }
                else if (yf == 0) { ks = MakeKs(ok1, null, y); for (int t = 0; t < nt; t++) for (int k = 0; k < NK; k++) v2t[t][k] = POS[k] >= y ? RA[t][a][POS[k] - y] : (byte)0; }
                else if (yf >= 1) { ks = ksB; v2 = V24[yf][a][y]; }
                else { ks = ksB; v2 = zero24; }
                int nk = ks.Length;
                foreach (int s1 in sg) foreach (int s2 in sg2) { uint mask = 0;
                    for (int t = 0; t < nt; t++) { int v = Eval(place, t, a, ks, nk, x, s1, yf == 0 ? v2t[t] : v2, s2, S); if (v >= 0) { mask |= 1u << t; vt[t] = v; } }
                    if (mask != 0) ag.Add(mask, vt, Pack(i1, yf < 0 ? 0 : y, s1, s2, a), nt); } }
            lock (mlock) tot.Merge(ag); Progress(); });
        return tot; }

    static long CountCellsAP(int place, int yf) { long n2 = StreamList(yf).Length; if (yf < 0) return NAP * 4L; if (yf == 4) return place == 2 ? (long)NAP * n2 * 8 : (long)NAP * (NAP - 1) / 2 * 8; return NAP * n2 * 8; }

    // lecture directe : decodage sequentiel avec la chaine AP
    static char[] ReadAP(int place, int yf, ulong id, int t) {
        int a = (int)(id & 1), s2 = ((id >> 1) & 1) != 0 ? -1 : 1, s1 = ((id >> 2) & 1) != 0 ? -1 : 1; ulong r = id >> 3; int y = (int)(r & 0x1FFFFF), x = (int)(r >> 21);
        if (yf < 0) s2 = 0; int L1 = apLag[x]; int[] ks; byte[] Yfull = null;
        if (yf == 4) ks = MakeKs(apOK[x], apOK[y], 0); else if (yf == 0) ks = MakeKs(apOK[x], null, y); else ks = MakeKs(apOK[x], null, 0);
        if (yf == 1) Yfull = RKfull[a][y]; else if (yf == 2) Yfull = GRfull[y]; else if (yf == 3) Yfull = PGfull[y];
        int[] m2 = new int[26], eOf = new int[26]; for (int i = 0; i < 26; i++) { m2[i] = -1; eOf[i] = -1; }
        foreach (int k in ks) { int xv = apV[a][x][k]; int yv = 0;
            if (yf == 4) yv = apV[a][y][k]; else if (yf == 0) yv = RA[t][a][POS[k] - y]; else if (yf >= 1) yv = V24[yf][a][y][k];
            if (place == 0) { int d = M26(CV[t][a][k] + s1 * xv + s2 * yv); m2[d] = PLk[k]; }
            else if (place == 1) { int e = M26(PV[a][k] + s1 * xv + s2 * yv); eOf[CLk[t][k]] = e; }
            else { int f = M26(PV[a][k] + s1 * xv), g = M26(CV[t][a][k] + s2 * yv); m2[g] = f; } }
        int[] pl = new int[N]; for (int i = 0; i < N; i++) pl[i] = -1; for (int k = 0; k < NK; k++) pl[POS[k]] = PLk[k];
        char[] rd = new char[N];
        for (int i = 0; i < N; i++) { if (pl[i] < 0) { int xi = i - L1; if (xi >= 0 && pl[xi] >= 0) { int xv = AL[a].IndexOf((char)('A' + pl[xi])); int yv = 0; bool ok = true;
                    if (yf == 4) { int y2 = i - apLag[y]; if (y2 >= 0 && pl[y2] >= 0) yv = AL[a].IndexOf((char)('A' + pl[y2])); else ok = false; }
                    else if (yf == 0) { if (i >= y) yv = RA[t][a][i - y]; else ok = false; }
                    else if (yf >= 1) yv = Yfull[i];
                    if (ok) { if (place == 0) { int d = M26(RA[t][a][i] + s1 * xv + s2 * yv); if (m2[d] >= 0) pl[i] = m2[d]; }
                        else if (place == 1) { int e = eOf[TXL[t][i]]; if (e >= 0) pl[i] = AL[a][M26(e - s1 * xv - s2 * yv)] - 'A'; }
                        else { int g = M26(RA[t][a][i] + s2 * yv); if (m2[g] >= 0) pl[i] = AL[a][M26(m2[g] - s1 * xv)] - 'A'; } } } }
            rd[i] = pl[i] >= 0 ? (char)('A' + pl[i]) : '.'; }
        return rd; }

    static string IdStrAP(ulong id, int yf) { int a = (int)(id & 1), n2 = (int)((id >> 1) & 1), n1 = (int)((id >> 2) & 1); ulong r = id >> 3; int y = (int)(r & 0x1FFFFF), x = (int)(r >> 21);
        string yd = yf < 0 ? "-" : yf == 0 ? y.ToString() : yf == 4 ? apLag[y].ToString() : yf == 1 ? "rk" + y : yf == 2 ? GRs[y] : (PGqd[y][0] + "/" + PGqd[y][1]);
        return "L=" + apLag[x] + "\ty=" + yd + "\ts1=" + (n1 != 0 ? -1 : 1) + "\ts2=" + (yf < 0 ? 0 : (n2 != 0 ? -1 : 1)) + "\ttab=" + a; }

    static string Hist2(long[] h) { return Hist(h); }
    static void WriteSummaryAP(string dir, string name, string label, long cells, double sec, Agg ag, double bestRead, int bestReadN, string note, int nlags) {
        long testable = cells - ag.nbad2; StringBuilder sb = new StringBuilder(); double ms = 0; long mn = long.MaxValue, mx = 0, mnL = long.MaxValue, mxL = 0; double msL = 0;
        for (int t = 1; t < NT; t++) { ms += ag.cons[t]; mn = Math.Min(mn, ag.cons[t]); mx = Math.Max(mx, ag.cons[t]); msL += ag.consLOO[t]; mnL = Math.Min(mnL, ag.consLOO[t]); mxL = Math.Max(mxL, ag.consLOO[t]); }
        ms /= Math.Max(1, NT - 1); msL /= Math.Max(1, NT - 1); if (NT < 2) { mn = 0; mnL = 0; }
        sb.Append("lot ").Append(name).Append(" ").Append(label).Append("\n");
        sb.Append("cellules ").Append(cells).Append(" ; testables ").Append(testable).Append(" ; mortes (testables ou K4 incoherent) ").Append(testable - ag.k4consT).Append(" ; duree ").Append(sec.ToString("F1", CultureInfo.InvariantCulture)).Append(" s\n");
        sb.Append("K4 coherent ").Append(ag.k4cons).Append(" (dont testables ").Append(ag.k4consT).Append(", v>=6 testables ").Append(ag.k4v6T).Append(") ; melanges coherents min-moy-max ").Append(mn).Append("-").Append(ms.ToString("F1", CultureInfo.InvariantCulture)).Append("-").Append(mx).Append(" ; rang K4 ").Append(Rank(ag.cons[0], ag.cons)).Append(ag.cons[0] > mx && NT > 1 ? " ALERTE-COMPTE (K4 depasse tous les melanges)" : "").Append("\n");
        sb.Append("rang equitable leave-one-out : K4 ").Append(ag.consLOO[0]).Append(", melanges ").Append(mnL).Append("-").Append(msL.ToString("F1", CultureInfo.InvariantCulture)).Append("-").Append(mxL).Append("\n");
        sb.Append("histogramme v (K4 coherent TESTABLE) : ").Append(Hist(ag.hK4T)).Append("\nhistogramme v (K4 coherent, toutes) : ").Append(Hist(ag.hK4all)).Append("\nhistogramme v (melanges coherents testables LOO, somme) : ").Append(Hist(ag.hShufLOO)).Append("\n");
        sb.Append("ALERTES (K4 coherent, v>=").Append(Agg.ALERTV).Append(", aucun melange) : ").Append(ag.alerts); foreach (ulong id in ag.alertIds) sb.Append(" [" + id + "]"); sb.Append("\n");
        sb.Append("lecture directe : ").Append(note).Append(" ; meilleur score K4 ").Append(bestRead > -90 ? bestRead.ToString("F2", CultureInfo.InvariantCulture) + " (" + bestReadN + " fenetres)" : "aucun (moins de 30 fenetres lisibles partout)").Append("\n");
        sb.Append("K4 coherent par decalage (indice lag : nb, v max) : "); for (int i = 0; i < nlags; i++) if (ag.lagK4[i] > 0) sb.Append(i < NAP ? apLag[i].ToString() : i.ToString()).Append(":").Append(ag.lagK4[i]).Append("/v").Append(ag.lagMaxV[i]).Append(" "); sb.Append("\n");
        sb.Append("coherentes par texte (K4 puis M01-M20) : "); for (int t = 0; t < NT; t++) sb.Append(ag.cons[t]).Append(t < NT - 1 ? " " : ""); sb.Append("\n");
        sb.Append("par texte, coherentes LOO-testables a v>=3 : "); for (int t = 0; t < NT; t++) { long c3 = 0; for (int j = 3; j < 26; j++) c3 += ag.hLt[t][j]; sb.Append(c3).Append(t < NT - 1 ? " " : ""); } sb.Append("\n");
        sb.Append("par texte, a v>=6 (toutes coherentes) : "); for (int t = 0; t < NT; t++) { long c3 = 0; for (int j = 6; j < 26; j++) c3 += ag.hAll[t][j]; sb.Append(c3).Append(t < NT - 1 ? " " : ""); } sb.Append("\n");
        File.WriteAllText(Path.Combine(dir, name + "_resume.txt"), sb.ToString()); Console.Write(sb.ToString());
        StringBuilder tv = new StringBuilder(); tv.Append("texte\tverifications\tcellules_coherentes\n"); for (int t = 0; t < NT; t++) for (int v = 0; v < 26; v++) if (ag.hAll[t][v] != 0) tv.Append(TID[t]).Append('\t').Append(v).Append('\t').Append(ag.hAll[t][v]).Append('\n');
        File.WriteAllText(Path.Combine(dir, name + "_tsv.txt"), tv.ToString()); }

    static string dumpPath = null;
    static void DumpAll(Agg ag, string kind, int yf) { if (dumpPath == null) return; StringBuilder sb = new StringBuilder(); for (int i = 0; i < ag.k4all.Count; i++) { ulong id = ag.k4all[i]; if (kind == "pk") { int a = (int)(id & 1), n1 = (int)((id >> 2) & 1); ulong r = id >> 3; int p = (int)(r & 0x1FFFFF), x = (int)(r >> 21); sb.Append("L=" + apLag[x] + "\tp=" + p + "\ts1=" + (n1 != 0 ? -1 : 1) + "\ttab=" + a); } else sb.Append(IdStrAP(id, yf)); sb.Append("\t" + ag.k4allV[i] + "\n"); } File.WriteAllText(dumpPath, sb.ToString()); }
    static int ParseThreads(string[] A) { return int.Parse(Arg(A, "threads", "3")); }
    static int MainAP(string mode, string[] A) {
        try {
            Setup(A, true); BuildAP(); string od = Arg(A, "out", "res"); Directory.CreateDirectory(od); string name = Arg(A, "name", mode); int th = ParseThreads(A); progFile = "avancement_" + name + ".txt"; progLabel = name; int minv = int.Parse(Arg(A, "minv", "3"));
            Agg.ALERTV = 6; Agg.LAGSTAT = true;
            if (mode == "wit22") return Wit22.Run(A);
            if (mode == "tab22") { Console.WriteLine("voir tableau22.js"); return 0; }
            Stopwatch sw = Stopwatch.StartNew(); dumpPath = Arg(A, "dumpk4", null); string ys = Arg(A, "y", "none"); int yf = FamOf2(ys);
            if (mode == "ap") { string pls = Arg(A, "place", "P"); int place = pls == "P" ? 0 : pls == "C" ? 1 : 2; if (place == 1 && yf == 0) throw new Exception("AC interdit en X3");
                long cells = CountCellsAP(place, yf); Agg ag = RunAP(place, yf, th); double sec = sw.Elapsed.TotalSeconds; DumpAll(ag, "ap", yf);
                double best = -99; int bn = 0, nread = 0; int cap = 0; for (int i = 0; i < ag.k4T.Count && cap < 400000; i++) { cap++; char[] rd = ReadAP(place, yf, ag.k4T[i], 0); double m; int n = ScoreWindows(rd, out m); if (n >= 30) { nread++; if (m > best) { best = m; bn = n; } } }
                string note = "cellules K4 testables lues " + cap + " sur " + ag.k4T.Count + " (>=30 fenetres : " + nread + ")" + (ag.k4consT > ag.k4T.Count ? " (liste tronquee)" : "");
                string lab = "place " + (place == 0 ? "P (X2)" : place == 1 ? "C (X3)" : "M (X4)") + " AP x " + ys + " jeu " + nact + " lettres";
                WriteSummaryAP(od, name, lab, cells, sec, ag, best, bn, note, 64);
                StringBuilder k4 = new StringBuilder(); k4.Append("L\ty\ts1\ts2\ttab\tv\n"); for (int i = 0; i < ag.k4T.Count; i++) if (ag.k4Tv[i] >= minv) k4.Append(IdStrAP(ag.k4T[i], yf)).Append('\t').Append(ag.k4Tv[i]).Append('\n'); File.WriteAllText(Path.Combine(od, name + "_k4.tsv"), k4.ToString()); return 0; }
            if (mode == "pk") { Agg ag = RunPK(th); DumpAll(ag, "pk", -1); WriteSummaryAP(od, name, "X2 AP x cle periodique libre p1-7 (test par cycles)", 35L * 2 * 2 * 7, sw.Elapsed.TotalSeconds, ag, -99, 0, "lecture non definie (masque et cle non uniques)", NAP);
                StringBuilder k4 = new StringBuilder(); k4.Append("L\tp\ts1\ttab\tv\n"); for (int i = 0; i < ag.k4all.Count; i++) { ulong id = ag.k4all[i]; int a = (int)(id & 1), n1 = (int)((id >> 2) & 1); ulong r = id >> 3; int p = (int)(r & 0x1FFFFF), x = (int)(r >> 21); k4.Append(apLag[x]).Append('\t').Append(p).Append('\t').Append(n1 != 0 ? -1 : 1).Append('\t').Append(a).Append('\n'); } File.WriteAllText(Path.Combine(od, name + "_k4.tsv"), k4.ToString()); return 0; }
            if (mode == "x1") { X1Stats st; Agg ag = RunX1(yf, th, out st); DumpAll(ag, "x1", yf); string lab = "X1 masque d'abord, autocle sur le texte masque, y=" + ys + " ; cas non resolus " + st.unresolved + " ; composantes max " + st.maxComp;
                WriteSummaryAP(od, name, lab, st.cells, sw.Elapsed.TotalSeconds, ag, -99, 0, "X1 : lecture seulement si solution unique (non faite)", 64);
                StringBuilder k4 = new StringBuilder(); k4.Append("L\ty\ts\ts2\ttab\tv\n"); for (int i = 0; i < ag.k4T.Count; i++) if (ag.k4Tv[i] >= minv) k4.Append(IdStrAP(ag.k4T[i], yf)).Append('\t').Append(ag.k4Tv[i]).Append('\n'); File.WriteAllText(Path.Combine(od, name + "_k4.tsv"), k4.ToString()); return 0; }
        } catch (Exception e) { Console.WriteLine("ERREUR " + e); return 2; }
        return 1; }

    // ---------- cle periodique libre (X2) : test par cycles ----------
    static int[] pkPar = new int[64];
    class PKS { public int[] par = new int[40], off = new int[40], stamp = new int[40]; public int epoch = 0; public int[] cid = new int[40], bits = new int[40], cnt = new int[40], ord = new int[40], tl = new int[40]; public int nt, NC; }
    static int PKFind(PKS s, int x, out int o) { int acc = 0; while (s.par[x] != x) { acc += s.off[x]; x = s.par[x]; } o = acc % 26; return x; }
    static bool PKPlace(PKS s, int k, int used) { if (k == s.NC) return true; int b = s.bits[s.ord[k]]; int t1 = k == 0 ? 1 : 26; for (int t = 0; t < t1; t++) { int rot = t == 0 ? b : (((b << t) | (int)((uint)b >> (26 - t))) & ((1 << 26) - 1)); if ((rot & used) == 0 && PKPlace(s, k + 1, used | rot)) return true; } return false; }
    // aretes : lettre m (0-25), rang r (0..p-1), poids w : mu_m - kappa_r = w. Renvoie le nombre de cycles verifies ou -1.
    static int PKEval(PKS s, int n, int[] M, int[] R, int[] Wt) {
        s.epoch++; s.nt = 0; int checks = 0;
        for (int e = 0; e < n; e++) { int m = M[e], r = 26 + R[e], w = Wt[e];
            if (s.stamp[m] != s.epoch) { s.stamp[m] = s.epoch; s.par[m] = m; s.off[m] = 0; s.tl[s.nt++] = m; } if (s.stamp[r] != s.epoch) { s.stamp[r] = s.epoch; s.par[r] = r; s.off[r] = 0; s.tl[s.nt++] = r; }
            int om, or_; int fm = PKFind(s, m, out om), fr = PKFind(s, r, out or_);
            if (fm == fr) { if (M26(om - or_ - w) != 0) return -1; checks++; } else { s.par[fm] = fr; s.off[fm] = M26(w + or_ - om); } }
        s.NC = 0; for (int i = 0; i < s.nt; i++) { int x = s.tl[i]; if (x < 26) { int o; int rt = PKFind(s, x, out o); s.cid[rt] = -1; } }
        for (int i = 0; i < s.nt; i++) { int x = s.tl[i]; if (x >= 26) continue; int o; int rt = PKFind(s, x, out o); if (s.cid[rt] < 0) { s.cid[rt] = s.NC; s.bits[s.NC] = 0; s.cnt[s.NC] = 0; s.NC++; } int c = s.cid[rt]; int bt = 1 << o; if ((s.bits[c] & bt) != 0) return -1; s.bits[c] |= bt; s.cnt[c]++; }
        if (s.NC > 1) { for (int i = 0; i < s.NC; i++) s.ord[i] = i; for (int i = 1; i < s.NC; i++) { int v = s.ord[i]; int j = i - 1; while (j >= 0 && s.cnt[s.ord[j]] < s.cnt[v]) { s.ord[j + 1] = s.ord[j]; j--; } s.ord[j + 1] = v; } if (!PKPlace(s, 0, 0)) return -1; }
        return checks; }
    static Agg RunPK(int threads) {
        List<int[]> items = new List<int[]>(); for (int a = 0; a < 2; a++) for (int i1 = 0; i1 < NAP; i1++) items.Add(new int[] { a, i1 });
        itemsDone = 0; itemsTotal = items.Count; Agg tot = new Agg(); object mlock = new object(); ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
        Parallel.ForEach(items, po, delegate(int[] it) { Agg ag = new Agg(); PKS S = new PKS(); int a = it[0], i1 = it[1]; int[] ks = MakeKs(apOK[i1], null, 0); int nk = ks.Length; int[] M = new int[nk], R = new int[nk], Wt = new int[nk]; int[] vt = new int[21];
            for (int p = 1; p <= 7; p++) foreach (int s1 in new int[] { 1, -1 }) { uint mask = 0;
                for (int t = 0; t < NT; t++) { for (int q = 0; q < nk; q++) { int k = ks[q]; M[q] = PLk[k]; R[q] = POS[k] % p; Wt[q] = M26(CV[t][a][k] + s1 * apV[a][i1][k]); }
                    int v = PKEval(S, nk, M, R, Wt); if (v >= 0) { mask |= 1u << t; vt[t] = v; } }
                if (mask != 0) ag.Add(mask, vt, Pack(i1, p, s1, 0, a), NT); }
            lock (mlock) tot.Merge(ag); Progress(); });
        return tot; }
    public static bool PKTruth(int a, int i1, int p, int s1, int t) { // pour temoins : coherence d'une cellule PK precise
        PKS S = new PKS(); int[] ks = MakeKs(apOK[i1], null, 0); int nk = ks.Length; int[] M = new int[nk], R = new int[nk], Wt = new int[nk];
        for (int q = 0; q < nk; q++) { int k = ks[q]; M[q] = PLk[k]; R[q] = POS[k] % p; Wt[q] = M26(CV[t][a][k] + s1 * apV[a][i1][k]); } return PKEval(S, nk, M, R, Wt) >= 0; }

    // ---------- X1 : masque d'abord, autocle sur le texte masque ----------
    public class X1Stats { public long cells, unresolved; public int maxComp; }
    class X1G { public int ne; public int[] ks, ea, eb, comp, order, rootL, ncn; public bool[] isTree, childIsA; public int ncomp; public int[][] compNodes; }
    static X1G BuildG(int i1, int[] ks) {
        X1G g = new X1G(); g.ks = ks; g.ne = ks.Length; g.ea = new int[g.ne]; g.eb = new int[g.ne]; g.comp = new int[26]; for (int i = 0; i < 26; i++) g.comp[i] = -1; g.isTree = new bool[g.ne]; g.childIsA = new bool[g.ne];
        bool[] pres = new bool[26]; for (int e = 0; e < g.ne; e++) { int k = ks[e]; g.ea[e] = PLk[k]; g.eb[e] = PLk[kAt[POS[k] - apLag[i1]]]; pres[g.ea[e]] = true; pres[g.eb[e]] = true; }
        List<int> ord = new List<int>(), roots = new List<int>(); g.ncomp = 0;
        for (int l0 = 0; l0 < 26; l0++) if (pres[l0] && g.comp[l0] < 0) { int c = g.ncomp++; roots.Add(l0); g.comp[l0] = c; Queue<int> q = new Queue<int>(); q.Enqueue(l0);
            while (q.Count > 0) { int u = q.Dequeue(); for (int e = 0; e < g.ne; e++) { if (g.isTree[e]) continue; int a = g.ea[e], b = g.eb[e];
                    if (a == u && g.comp[b] < 0) { g.comp[b] = c; g.isTree[e] = true; ord.Add(e); g.childIsA[e] = false; q.Enqueue(b); }
                    else if (b == u && g.comp[a] < 0) { g.comp[a] = c; g.isTree[e] = true; ord.Add(e); g.childIsA[e] = true; q.Enqueue(a); } } } }
        g.order = ord.ToArray(); g.rootL = roots.ToArray(); List<int>[] cn = new List<int>[g.ncomp]; for (int c = 0; c < g.ncomp; c++) cn[c] = new List<int>(); for (int l = 0; l < 26; l++) if (g.comp[l] >= 0) cn[g.comp[l]].Add(l);
        g.compNodes = new int[g.ncomp][]; for (int c = 0; c < g.ncomp; c++) g.compNodes[c] = cn[c].ToArray(); return g; }
    static uint[][] ALLOW; // ALLOW[0] : -2 rho = beta ; [1] : 0 ; [2] : +2 rho = beta (indice par beta)
    static void InitAllow() { ALLOW = new uint[3][]; for (int i = 0; i < 3; i++) ALLOW[i] = new uint[26]; for (int al = -2; al <= 2; al += 2) for (int rho = 0; rho < 26; rho++) { int b = M26(al * rho); ALLOW[(al + 2) / 2][b] |= 1u << rho; } for (int b = 0; b < 26; b++) ALLOW[1][b] = b == 0 ? (1u << 26) - 1 : 0; }
    class X1S { public int[] sig = new int[26], cc = new int[26]; public uint[] rmask = new uint[26]; public uint[][] cand = new uint[26][]; public int[] ncand = new int[26]; public int[] r = new int[40]; public int[] cs = new int[26]; public int[][] candRho = new int[26][]; public X1S() { for (int i = 0; i < 26; i++) { cand[i] = new uint[26]; candRho[i] = new int[26]; } } }
    static bool X1Place(X1S S, int k, int nc, uint used, int[] chosen) { if (k == nc) return true; for (int j = 0; j < S.ncand[k]; j++) { uint vm = S.cand[k][j]; if ((vm & used) == 0) { chosen[k] = j; if (X1Place(S, k + 1, nc, used | vm, chosen)) return true; } } return false; }
    // r[e] deja calcule (A(C) - s2 z). Renvoie le nombre d'aretes hors arbre ou -1 ; trueY (optionnel) : verifie que la vraie racine est permise.
    static int X1Eval(X1G g, int s, X1S S, int[] trueY, out bool truthOk) {
        truthOk = true; for (int c = 0; c < g.ncomp; c++) { int l = g.rootL[c]; S.sig[l] = 1; S.cc[l] = 0; S.rmask[c] = (1u << 26) - 1; }
        for (int q = 0; q < g.order.Length; q++) { int e = g.order[q]; int a = g.ea[e], b = g.eb[e];
            if (!g.childIsA[e]) { S.sig[b] = -s * S.sig[a]; S.cc[b] = M26(s * (S.r[e] - S.cc[a])); } else { S.sig[a] = -s * S.sig[b]; S.cc[a] = M26(S.r[e] - s * S.cc[b]); } }
        int nt = 0;
        for (int e = 0; e < g.ne; e++) { if (g.isTree[e]) continue; nt++; int a = g.ea[e], b = g.eb[e]; int al = S.sig[a] + s * S.sig[b]; int be = M26(S.r[e] - S.cc[a] - s * S.cc[b]); int c = g.comp[a]; S.rmask[c] &= ALLOW[(al + 2) / 2][be]; if (S.rmask[c] == 0) return -1; }
        for (int c = 0; c < g.ncomp; c++) { S.ncand[c] = 0; uint rm = S.rmask[c]; int[] nodes = g.compNodes[c];
            for (int rho = 0; rho < 26; rho++) if ((rm >> rho & 1) != 0) { uint vm = 0; bool ok = true; for (int q = 0; q < nodes.Length; q++) { int l = nodes[q]; int v = M26(S.sig[l] * rho + S.cc[l]); if ((vm >> v & 1) != 0) { ok = false; break; } vm |= 1u << v; }
                if (ok) { S.cand[c][S.ncand[c]] = vm; S.candRho[c][S.ncand[c]] = rho; S.ncand[c]++; } }
            if (S.ncand[c] == 0) return -1; }
        int[] ch = new int[g.ncomp]; if (!X1Place(S, 0, g.ncomp, 0u, ch)) return -1;
        if (trueY != null) for (int c = 0; c < g.ncomp; c++) { int rho = trueY[g.rootL[c]]; bool in_ = false; for (int j = 0; j < S.ncand[c]; j++) if (S.candRho[c][j] == rho) in_ = true; if (!in_) truthOk = false; }
        return nt; }
    static Agg RunX1(int yf, int threads, out X1Stats st) {
        InitAllow(); int[] ly = StreamList(yf == 4 ? -1 : yf); int chunk = Math.Max(1, Math.Min(ly.Length, 20000)); X1Stats stat = new X1Stats(); long cellsN = 0;
        List<int[]> items = new List<int[]>(); for (int a = 0; a < 2; a++) for (int i1 = 0; i1 < NAP; i1++) for (int s0 = 0; s0 < ly.Length; s0 += chunk) items.Add(new int[] { a, i1, s0, Math.Min(ly.Length, s0 + chunk) });
        itemsDone = 0; itemsTotal = items.Count; Agg tot = new Agg(); object mlock = new object(); ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads; long cellsTot = 0; int maxComp = 0;
        Parallel.ForEach(items, po, delegate(int[] it) {
            Agg ag = new Agg(); X1S S = new X1S(); int a = it[0], i1 = it[1]; int[] vt = new int[21]; int nt = NT; int[] sg = new int[] { 1, -1 }; int[] sg2 = yf < 0 ? new int[] { 0 } : sg; X1G gB = null; int mc = 0; long nc = 0;
            if (yf != 0) { gB = BuildG(i1, MakeKs(apOK[i1], null, 0)); mc = gB.ncomp; }
            for (int j = it[2]; j < it[3]; j++) { int y = ly[j]; X1G g = gB; if (yf == 0) { g = BuildG(i1, MakeKs(apOK[i1], null, y)); if (g.ncomp > mc) mc = g.ncomp; }
                byte[] z = yf >= 1 ? V24[yf][a][y] : null;
                foreach (int s in sg) foreach (int s2 in sg2) { uint mask = 0; nc++;
                    for (int t = 0; t < nt; t++) { for (int e = 0; e < g.ne; e++) { int k = g.ks[e]; int zv = yf == 0 ? RA[t][a][POS[k] - y] : (z != null ? z[k] : 0); S.r[e] = M26(CV[t][a][k] - s2 * zv); }
                        bool tok; int v = X1Eval(g, s, S, null, out tok); if (v >= 0) { mask |= 1u << t; vt[t] = v; } }
                    if (mask != 0) ag.Add(mask, vt, Pack(i1, yf < 0 ? 0 : y, s, s2, a), nt); } }
            lock (mlock) { tot.Merge(ag); cellsTot += nc; if (mc > maxComp) maxComp = mc; } Progress(); });
        stat.cells = cellsTot; stat.unresolved = 0; stat.maxComp = maxComp; st = stat; return tot; }
    // pour temoins X1 : cellule precise, texte 0
    public static int X1Cell(int a, int i1, int s, int s2, int yf, int y, int[] trueY, out bool truthOk) {
        InitAllow(); X1S S = new X1S(); int[] ks = yf == 0 ? MakeKs(apOK[i1], null, y) : MakeKs(apOK[i1], null, 0); X1G g = BuildG(i1, ks); byte[] z = yf >= 1 ? V24[yf][a][y] : null;
        for (int e = 0; e < g.ne; e++) { int k = g.ks[e]; int zv = yf == 0 ? RA[0][a][POS[k] - y] : (z != null ? z[k] : 0); S.r[e] = M26(CV[0][a][k] - s2 * zv); }
        return X1Eval(g, s, S, trueY, out truthOk); }
}

// ---------- temoins ----------
static class Wit22 {
    static Random rnd = new Random(22);
    static int[] SampleList(int fam, int idx, int n) { HashSet<int> hs = new HashSet<int>(); hs.Add(idx); int want = Math.Min(n, 300); int g = 0; while (hs.Count < want && g++ < 100000) hs.Add(rnd.Next(n)); List<int> l = new List<int>(hs); l.Sort(); return l.ToArray(); }
    public static int Run(string[] A) {
        string file = null; foreach (string s in A) if (s.StartsWith("file=")) file = s.Substring(5); string od = "res"; foreach (string s in A) if (s.StartsWith("out=")) od = s.Substring(4);
        StringBuilder rep = new StringBuilder(); int tot = 0, found = 0;
        foreach (string ln in File.ReadAllLines(file)) { if (ln.Trim() == "" || ln.StartsWith("#")) continue; string[] f = ln.Split('\t');
            // id model tab L1 sA yfam ydesc sB p ct pt mu
            string id = f[0], model = f[1]; int tab = int.Parse(f[2]), L1 = int.Parse(f[3]), sA = int.Parse(f[4]); string yfs = f[5], yd = f[6]; int sB = int.Parse(f[7]), p = int.Parse(f[8]); string ct = f[9], pt = f[10]; int[] mu = null;
            if (f.Length > 11 && f[11].Length > 0) { string[] mm = f[11].Split(','); mu = new int[26]; for (int i = 0; i < 26; i++) mu[i] = int.Parse(mm[i]); }
            W.WLoadTexts(new string[] { id }, new string[] { ct }); tot++;
            int i1 = W.APIdx(L1); if (i1 < 0) { rep.Append(id + "\tL absent du catalogue\n"); continue; }
            bool ok = false; string info = "";
            if (model == "PK") { int s1 = -sA; ok = W.PKTruth(tab, i1, p, s1, 0); info = "cle libre p=" + p + " coherent " + ok; }
            else if (model == "X1") { int yf = W.FamIdx(yfs); int y = 0; int s2 = sB; if (yf == 0) y = int.Parse(yd); else if (yf >= 1) { y = W.FindFlow(yf, yd); if (y < 0) { rep.Append(id + "\tFLUX INTROUVABLE\n"); continue; } }
                bool tok; int v = W.X1Cell(tab, i1, sA, yf < 0 ? 0 : s2, yf, y, mu, out tok); ok = v >= 0 && tok; info = "X1 verifications " + v + " verite dans l'ensemble des solutions " + tok; }
            else { int place = model == "X2" ? 0 : model == "X3" ? 1 : 2; int yf = W.FamIdx(yfs); int s1, s2; if (place == 0) { s1 = -sA; s2 = -sB; } else if (place == 1) { s1 = sA; s2 = sB; } else { s1 = sA; s2 = -sB; }
                int y = 0; if (yf == 0) y = int.Parse(yd); else if (yf == 4) y = W.APIdx(int.Parse(yd)); else if (yf >= 1) { y = W.FindFlow(yf, yd); if (y < 0) { rep.Append(id + "\tFLUX INTROUVABLE\n"); continue; } }
                if (yf == 0) { int[] all = new int[96]; for (int i = 0; i < 96; i++) all[i] = i + 1; W.SetSel(0, all); } else if (yf >= 1 && yf <= 3) W.SetSel(yf, SampleList(yf, y, W.NFam(yf)));
                int px = i1, py = y; if (yf == 4 && place != 2 && px > py) { int tmp = px; px = py; py = tmp; tmp = s1; s1 = s2; s2 = tmp; }
                ulong cid = W.PackId(px, yf < 0 ? 0 : py, s1, yf < 0 ? 0 : s2, tab); Agg.ALERTV = 6; Agg.LAGSTAT = false; Agg ag = W.RunAPPublic(place, yf, 1);
                bool fnd = ag.k4all.Contains(cid); char[] rd = W.ReadAPPublic(place, yf, cid, 0); int nread = 0, bad = 0; for (int i = 0; i < 97; i++) if (rd[i] != '.') { nread++; if (rd[i] != pt[i]) bad++; }
                ok = fnd && bad == 0 && nread >= 24; info = "cellule trouvee " + fnd + " ; coherentes dans l'echantillon " + ag.k4cons + " ; lettres relues " + nread + " fausses " + bad; }
            string lab2 = "retrouve "; if (id.StartsWith("NEG_")) { ok = !ok; lab2 = "controle negatif : rejete "; }
            if (ok) found++; rep.Append(id + "\t" + model + " " + yfs + "\t" + info + "\t" + lab2 + ok + "\n"); }
        rep.Append("TOTAL temoins " + tot + " retrouves " + found + "\n"); Directory.CreateDirectory(od); File.WriteAllText(Path.Combine(od, "temoins22_resume.txt"), rep.ToString()); Console.Write(rep.ToString()); return 0; }
}

static partial class W {
    public static int APIdx(int L) { for (int j = 0; j < NAP; j++) if (apLag[j] == L) return j; return -1; }
    public static int FamIdx(string s) { return FamOf2(s); }
    public static Agg RunAPPublic(int place, int yf, int th) { progFile = null; return RunAP(place, yf, th); }
    public static char[] ReadAPPublic(int place, int yf, ulong id, int t) { return ReadAP(place, yf, id, t); }
}
