// W9-D reprise 17/12 : COPIE MODIFIEE de ../d2.cs (d2.cs inchange). Changements : (R1) famille c : tous les pas d du masque sont dechiffres et notes ;
//   (R2) fichier d'alphabets en argument (format W9-Q : MOT<TAB>construction<TAB>ALPHABET, construction 2 seulement, ou format W9-L MOT ALPHABET) ;
//   (R3) famille d : autocle par le clair, lettre de cle lue dans l'alphabet du CHIFFRE (dispositions QI, QII ; QIII identique a la famille a).
//   Lancer : d2r.exe cribs textes famille(a|b|c|d) mode a0 a1 fils sortie avancement fichier_alphabets
// W9-D / D2 : tableau a alphabet mot-cle A (liste work/W9-L/alphabets.txt) + cle non periodique simple.
// Compiler : csc /nologo /optimize+ /platform:x64 /out:d2.exe comm.cs d2.cs
// Lancer   : d2.exe cribs textes famille(a|b|c) mode(base|delta) a0 a1 fils sortie avancement
//   a : autocle par le clair, retard L (1-9 et 34-48 testables)    r_C(C_i) = r_P(P_i) + e*r_P(P_{i-L}) + c
//   b : autocle par le chiffre, retard L 1-96 (testable si >= 5 positions connues i >= L)   r_C(C_i) = r_P(P_i) + e*r_C(C_{i-L}) + c
//   c : cle progressive, periode p 1-24, pas d 1-25 (d=0 = periodique : W9-Q)   r_C(C_i) = s*r_P(P_i) + k[t mod p] + d*floor(t/p)
//   dispositions (rangs clair, chiffre) : 0 (A,A) QIII ; 1 (A,std) 2 (A,KRY) QI ; 3 (std,A) 4 (KRY,A) QII.
//   mode base : jeu 0 avec tolerance d'une lettre connue fausse (masque de candidats). mode delta : jeux 25-26 (famille c seulement), exact.
//   [a0,a1[ : tranche d'alphabets de work/W9-L/alphabets.txt.
using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Threading;

abstract class Fam
{
    public int n; public int[] pa, pb;
    uint[] mm = new uint[400]; int[] st = new int[400]; int stamp = 0;
    public abstract uint Calc(int i);
    public void Begin(int n_, int[] pa_, int[] pb_) { n = n_; pa = pa_; pb = pb_; stamp++; }
    public uint M(int i) { if (st[i] != stamp) { mm[i] = Calc(i); st[i] = stamp; } return mm[i]; }
    // 1 = coherent exact (andAll = masque commun) ; 2 = coherent a une lettre connue retiree pres (cands = bits des lettres) ; 0 = mort
    public int Solve(bool tol, out uint andAll, out int cands)
    {
        uint a = 0x3FFFFFFu; int j; cands = 0;
        for (j = 0; j < n; j++) { a &= M(j); if (a == 0) break; }
        andAll = a;
        if (j == n) return 1;
        if (!tol) return 0;
        int cs = 0;
        for (int i = 0; i <= j; i++) { cs |= 1 << pa[i]; if (pb[i] >= 0) cs |= 1 << pb[i]; }
        for (int k = 0; k < 24; k++)
        {
            if ((cs >> k & 1) == 0) continue;
            uint a2 = 0x3FFFFFFu; bool alive = true;
            for (int i = 0; i < n; i++) { if (pa[i] == k || pb[i] == k) continue; a2 &= M(i); if (a2 == 0) { alive = false; break; } }
            if (alive) cands |= 1 << k;
        }
        return cands != 0 ? 2 : 0;
    }
    public uint AndWithout(int k)
    {
        uint a2 = 0x3FFFFFFu;
        for (int i = 0; i < n; i++) { if (k >= 0 && (pa[i] == k || pb[i] == k)) continue; a2 &= M(i); }
        return a2;
    }
}
class FamA : Fam
{
    public int[] ra = new int[24], rb = new int[24]; public int e;   // pa[i] = position connue la plus tardive (i), pb[i] = i-L
    public override uint Calc(int i) { return 1u << K.Mod(ra[pa[i]] - e * rb[pb[i]]); }
}
class FamB : Fam
{
    public int[] ra = new int[24], cl = new int[24]; public int e;
    public override uint Calc(int i) { return 1u << K.Mod(ra[pa[i]] - e * cl[pa[i]]); }
}
class FamC : Fam
{
    public int[] w = new int[24]; public int[] df; public static uint[][] DM;
    public override uint Calc(int i) { return DM[df[i]][K.Mod(w[pa[i]] - w[pb[i]])]; }
}

public static class D2
{
    static byte[] AL; static string[] KW; static int NA;
    static string alphF; static int fam; static string mode; static int start, end, CH = 500, nth, next; static string outF, progF;
    static object lk = new object();
    static long[] gEx, gOne, gNT, gBug; static StringBuilder gOut = new StringBuilder();
    static int[] ID = new int[26];
    static int[][] RPs = new int[5][], RPi = new int[5][], RCs = new int[5][], RCi = new int[5][]; // pour les dispositions fixes (-1 = alphabet A)
    // listes de contraintes
    static int[] lagsA; static int[][] aPA, aPB; static int[] aN;          // famille a : par retard
    static int[] lagsB; static int[][] bPA; static int[] bN, bPB;
    class CS { public int id, delta; public bool tol; public int[] t = new int[24]; public int[][] pa = new int[25][], pb = new int[25][], df = new int[25][]; public int[] chk = new int[25]; public int[][] chkRem = new int[25][]; public int[] cls = new int[25]; }
    static List<CS> css = new List<CS>();

    static void Main(string[] a)
    {
        K.LoadCribs(a[0]); K.LoadTexts(a[1]); K.LoadQuad(Path.Combine("..","..", "W2-P4", "quadgrams.txt"));
        fam = a[2][0] - 'a'; mode = a[3]; start = int.Parse(a[4]); end = int.Parse(a[5]); nth = int.Parse(a[6]); outF = a[7]; progF = a[8]; alphF = a[9];
        for (int i = 0; i < 26; i++) ID[i] = i;
        LoadAlphabets(); if (end > NA) end = NA;
        // dispositions : combo 0 (A,A) 1 (A,std) 2 (A,KA) 3 (std,A) 4 (KA,A)
        RPs[1] = RPs[2] = RPs[0] = null; RPs[3] = ID; RPi[3] = ID; RPs[4] = K.AIDX[1]; RPi[4] = K.ALET[1];
        RCs[1] = ID; RCi[1] = ID; RCs[2] = K.AIDX[1]; RCi[2] = K.ALET[1];
        BuildLists();
        int nT = K.TXT.Count; gEx = new long[nT]; gOne = new long[nT]; gNT = new long[nT]; gBug = new long[nT];
        FamC.DM = new uint[26][];
        for (int df = 0; df < 26; df++) { FamC.DM[df] = new uint[26]; for (int d = 1; d <= 25; d++) FamC.DM[df][(d * df) % 26] |= 1u << d; }
        next = 0; K.RunThreads(nth, Work);
        StringBuilder sb = new StringBuilder();
        sb.AppendLine("#D2 fam=" + a[2] + " mode=" + mode + " alphabets=[" + start + "," + end + ")");
        for (int x = 0; x < nT; x++) sb.AppendLine("TEXT\t" + K.TNAME[x] + "\texact_distinct=" + gEx[x] + "\tone_error_distinct=" + gOne[x] + "\tnon_testable=" + gNT[x] + "\tbug=" + gBug[x]);
        sb.Append(gOut.ToString());
        File.WriteAllText(outF, sb.ToString()); File.AppendAllText(outF, "#FIN\n");
    }

    static void LoadAlphabets()
    {
        List<byte> b = new List<byte>(); List<string> kw = new List<string>();
        foreach (string l in File.ReadAllLines(alphF))
        {
            string w, al;
            if (l.IndexOf('\t') >= 0) { string[] f = l.Split('\t'); if (f.Length < 3 || f[1] != "2") continue; w = f[0]; al = f[2].Trim(); }
            else { int sp = l.IndexOf(' '); if (sp < 0) continue; w = l.Substring(0, sp); al = l.Substring(sp + 1).Trim(); }
            if (al.Length != 26) continue;
            for (int i = 0; i < 26; i++) b.Add((byte)(al[i] - 'A')); kw.Add(w);
        }
        AL = b.ToArray(); KW = kw.ToArray(); NA = KW.Length;
    }

    static void BuildLists()
    {
        // famille a : retards testables (>= 4 verifications exactes)
        List<int> la = new List<int>(); for (int L = 1; L <= 12; L++) la.Add(L); for (int L = 30; L <= 52; L++) la.Add(L);
        List<int> keep = new List<int>(); List<int[]> A = new List<int[]>(), B = new List<int[]>();
        foreach (int L in la)
        {
            List<int> x = new List<int>(), y = new List<int>();
            for (int i = 0; i < 24; i++) for (int j = 0; j < 24; j++) if (K.CP[i] - K.CP[j] == L) { x.Add(i); y.Add(j); }
            if (x.Count - 1 >= 4) { keep.Add(L); A.Add(x.ToArray()); B.Add(y.ToArray()); }
        }
        lagsA = keep.ToArray(); aPA = A.ToArray(); aPB = B.ToArray();
        // famille b : retards 1-96 avec >= 5 positions connues i >= L
        List<int> lb = new List<int>(); List<int[]> BA = new List<int[]>();
        for (int L = 1; L <= 96; L++)
        {
            List<int> x = new List<int>(); for (int i = 0; i < 24; i++) if (K.CP[i] >= L) x.Add(i);
            if (x.Count - 1 >= 4) { lb.Add(L); BA.Add(x.ToArray()); }
        }
        lagsB = lb.ToArray(); bPA = BA.ToArray();
        // famille c
        foreach (int[] s in K.SETS)
        {
            bool take = mode == "base" ? s[0] == 0 : (s[0] == 25 || s[0] == 26);
            if (!take) continue;
            CS d = new CS(); d.id = s[0]; d.delta = s[2]; d.tol = s[0] == 0;
            for (int k = 0; k < 24; k++) d.t[k] = K.CP[k] >= 63 ? K.CP[k] + d.delta : K.CP[k];
            for (int p = 1; p <= 24; p++)
            {
                List<int> hi = new List<int>(), lo = new List<int>(), df = new List<int>();
                for (int x = 0; x < 24; x++) for (int y = x + 1; y < 24; y++) if ((d.t[y] - d.t[x]) % p == 0)
                        { hi.Add(y); lo.Add(x); df.Add(K.Mod(d.t[y] / p - d.t[x] / p)); }
                d.pa[p] = hi.ToArray(); d.pb[p] = lo.ToArray(); d.df[p] = df.ToArray();
                HashSet<int> hs = new HashSet<int>(); for (int x = 0; x < 24; x++) hs.Add(d.t[x] % p);
                d.chk[p] = 24 - hs.Count; d.chkRem[p] = new int[24];
                for (int k = 0; k < 24; k++) { HashSet<int> h2 = new HashSet<int>(); for (int x = 0; x < 24; x++) if (x != k) h2.Add(d.t[x] % p); d.chkRem[p][k] = 23 - h2.Count; }
            }
            css.Add(d);
        }
    }

    static void Work()
    {
        int nT = K.TXT.Count;
        long[] ex = new long[nT], one = new long[nT], nt = new long[nT], bug = new long[nT];
        int[] lineCnt = new int[nT]; StringBuilder sb = new StringBuilder();
        int[] RA = new int[26], RAi = new int[26];
        int[] rp = new int[24], rc = new int[24];
        FamA fa = new FamA(); FamB fb = new FamB(); FamC fc = new FamC();
        int[] nolist = new int[0];
        while (true)
        {
            int c = Interlocked.Increment(ref next) - 1; int a0 = start + c * CH; if (a0 >= end) break; int a1 = Math.Min(a0 + CH, end);
            for (int ai = a0; ai < a1; ai++)
            {
                for (int r = 0; r < 26; r++) { int l = AL[ai * 26 + r]; RA[l] = r; RAi[r] = l; }
                for (int cb = 0; cb < 5; cb++)
                {
                    int[] rps = cb <= 2 ? RA : RPs[cb], rpi = cb <= 2 ? RAi : RPi[cb];
                    int[] rcs = cb == 0 || cb >= 3 ? RA : RCs[cb], rci = cb == 0 || cb >= 3 ? RAi : RCi[cb];
                    for (int k = 0; k < 24; k++) rp[k] = rps[K.CL[k]];
                    for (int x = 0; x < nT; x++)
                    {
                        byte[] C = K.TXT[x];
                        for (int k = 0; k < 24; k++) rc[k] = rcs[C[K.CP[k]]];
                        if (fam == 0 || fam == 3)
                        {
                            if (fam == 3 && cb == 0) continue;
                            for (int k = 0; k < 24; k++) { fa.ra[k] = rc[k] - rp[k]; fa.rb[k] = fam == 3 ? rcs[K.CL[k]] : rp[k]; }
                            for (int e = -1; e <= 1; e += 2)
                            {
                                fa.e = e;
                                for (int li = 0; li < lagsA.Length; li++)
                                {
                                    fa.Begin(aPA[li].Length, aPA[li], aPB[li]);
                                    uint and; int cands; int r = fa.Solve(true, out and, out cands);
                                    if (r == 0) continue;
                                    Hit(sb, ex, one, nt, bug, lineCnt, x, ai, cb, e, lagsA[li], r, and, cands, fa, null, rps, rpi, rcs, rci, C, null);
                                }
                            }
                        }
                        else if (fam == 1)
                        {
                            for (int k = 0; k < 24; k++) fb.ra[k] = rc[k] - rp[k];
                            for (int e = -1; e <= 1; e += 2)
                            {
                                fb.e = e;
                                for (int li = 0; li < lagsB.Length; li++)
                                {
                                    int L = lagsB[li];
                                    for (int k = 0; k < 24; k++) fb.cl[k] = K.CP[k] >= L ? rcs[C[K.CP[k] - L]] : 0;
                                    fb.Begin(bPA[li].Length, bPA[li], null);
                                    uint and; int cands; int r = SolveB(fb, out and, out cands);
                                    if (r == 0) continue;
                                    Hit(sb, ex, one, nt, bug, lineCnt, x, ai, cb, e, L, r, and, cands, fb, null, rps, rpi, rcs, rci, C, null);
                                }
                            }
                        }
                        else
                        {
                            foreach (CS cs in css)
                                for (int s = -1; s <= 1; s += 2)
                                {
                                    for (int k = 0; k < 24; k++) fc.w[k] = K.Mod(rc[k] - s * rp[k]);
                                    for (int p = 1; p <= 24; p++)
                                    {
                                        fc.df = cs.df[p]; fc.Begin(cs.pa[p].Length, cs.pa[p], cs.pb[p]);
                                        uint and; int cands; int r = fc.Solve(cs.tol, out and, out cands);
                                        if (r == 0) continue;
                                        Hit(sb, ex, one, nt, bug, lineCnt, x, ai, cb, s, p, r, and, cands, fc, cs, rps, rpi, rcs, rci, C, null);
                                    }
                                }
                        }
                    }
                }
            }
            lock (lk) { File.AppendAllText(progF, a0 + "\n"); }
        }
        lock (lk)
        {
            for (int x = 0; x < nT; x++) { gEx[x] += ex[x]; gOne[x] += one[x]; gNT[x] += nt[x]; gBug[x] += bug[x]; }
            gOut.Append(sb.ToString());
        }
    }

    // famille b : pb = null (chaque contrainte porte sur une seule position) ; Solve generique ne convient pas, version dediee
    static int[] nopb = new int[30];
    static int SolveB(FamB f, out uint andAll, out int cands)
    {
        for (int i = 0; i < 30; i++) nopb[i] = -1;
        f.pb = nopb; return f.Solve(true, out andAll, out cands);
    }

    static void Hit(StringBuilder sb, long[] ex, long[] one, long[] nt, long[] bug, int[] lineCnt, int x, int ai, int cb, int es, int LP, int r, uint and, int cands,
        Fam F, CS cs, int[] rps, int[] rpi, int[] rcs, int[] rci, byte[] C, object dummy)
    {
        // liste des (rem, masque) a decrire
        List<int> rems = new List<int>(); List<uint> masks = new List<uint>();
        if (r == 1) { rems.Add(-1); masks.Add(and); }
        else for (int k = 0; k < 24; k++) if ((cands >> k & 1) != 0) { rems.Add(k); masks.Add(F.AndWithout(k)); }
        bool counted = false;
        for (int q = 0; q < rems.Count; q++)
        {
            int rem = rems[q]; uint m = masks[q];
            // verifications
            int chk;
            if (fam == 0 || fam == 3) { int np = 0; for (int i = 0; i < F.n; i++) if (rem < 0 || (F.pa[i] != rem && F.pb[i] != rem)) np++; chk = np - 1; }
            else if (fam == 1) chk = F.n - (rem >= 0 ? 1 : 0) - 1;
            else chk = rem < 0 ? cs.chk[LP] : cs.chkRem[LP][rem];
            if (chk < 4) { if (rem < 0) nt[x]++; continue; }
            if (!counted) { if (rem < 0) ex[x] += (fam == 2 ? K.Popcount((int)m) : 1); else one[x]++; counted = true; }
                        for (int par = 0; par < 26; par++) { if (((m >> par) & 1) == 0) continue;
            if (lineCnt[x] >= 3000) break; lineCnt[x]++;
            int[] P = new int[97]; for (int i = 0; i < 97; i++) P[i] = -1;
            int nfix = 0;
            if (fam == 0 || fam == 3)
            {
                for (int k = 0; k < 24; k++) if (k != rem) P[K.CP[k]] = K.CL[k];
                bool ch = true; int c = par, e = es, L = LP;
                while (ch)
                {
                    ch = false;
                    for (int i = 0; i < 97; i++) if (P[i] >= 0)
                        {
                            if (fam == 0) {
                            if (i + L < 97 && P[i + L] < 0) { int v = K.Mod(rcs[C[i + L]] - c - e * rps[P[i]]); P[i + L] = rpi[v]; ch = true; }
                            if (i - L >= 0 && P[i - L] < 0) { int v = K.Mod(e * (rcs[C[i]] - rps[P[i]] - c)); P[i - L] = rpi[v]; ch = true; } }
                            else {
                            if (i + L < 97 && P[i + L] < 0) { int v = K.Mod(rcs[C[i + L]] - c - e * rcs[P[i]]); P[i + L] = rpi[v]; ch = true; }
                            if (i - L >= 0 && P[i - L] < 0) { int v = K.Mod(e * (rcs[C[i]] - rps[P[i]] - c)); P[i - L] = rci[v]; ch = true; } }
                        }
                }
            }
            else if (fam == 1)
            {
                int c = par, e = es, L = LP;
                for (int i = L; i < 97; i++) P[i] = rpi[K.Mod(rcs[C[i]] - e * rcs[C[i - L]] - c)];
            }
            else
            {
                int d = par, s = es, p = LP; int[] kc = new int[p]; for (int i = 0; i < p; i++) kc[i] = -1;
                for (int k = 0; k < 24; k++) { if (k == rem) continue; int t = cs.t[k]; int cl = t % p; if (kc[cl] < 0) kc[cl] = K.Mod(rcs[C[K.CP[k]]] - s * rps[K.CL[k]] - d * (t / p)); }
                for (int i = 0; i < 97; i++)
                {
                    int t = i >= 63 ? i + cs.delta : i; int kk = kc[t % p]; if (kk < 0) continue;
                    P[i] = rpi[K.Mod(es * (rcs[C[i]] - kk - d * (t / p)))];
                }
            }
            for (int i = 0; i < 97; i++) if (P[i] >= 0) nfix++;
            for (int k = 0; k < 24; k++) if (k != rem && P[K.CP[k]] >= 0 && P[K.CP[k]] != K.CL[k]) { bug[x]++; break; }
            double qs; int nq; K.Quad(P, out qs, out nq);
            string al = ""; for (int i = 0; i < 26; i++) al += (char)('A' + AL[ai * 26 + i]);
            sb.Append("HIT\t" + K.TNAME[x] + "\tfam" + (char)('a' + fam) + "\tset" + (cs == null ? 0 : cs.id) + "\tkind" + (rem < 0 ? 0 : 1) + "\trem" + rem + "\tcomb" + cb + "\tsgn" + es + "\tLP=" + LP + "\tpar=" + par
                + "\tnpar=" + K.Popcount((int)m) + "\tchk=" + chk + "\talpha=" + KW[ai] + ":" + al + "\tfixed=" + nfix + "\tnq=" + nq + "\tavg=" + (nq > 0 ? (qs / nq).ToString("F2") : "NA") + "\tclair=" + K.Str(P) + "\n");
            }
        }
    }
}
