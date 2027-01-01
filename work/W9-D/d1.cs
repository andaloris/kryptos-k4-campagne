// W9-D / D1 : deux cles periodiques superposees alignees, l'une est un MOT de la liste (phase f), l'autre quelconque (periode p2 1-26).
// Compiler : csc /nologo /optimize+ /platform:x64 /out:d1.exe comm.cs d1.cs
// Lancer   : d1.exe cribs textes mode(base|delta) w0 w1 fils sortie avancement
//   mode base  : jeu 0 avec tolerance d'une lettre connue fausse (masque de candidats = les 24 jeux a une lettre retiree)
//   mode delta : jeux 25 et 26 (bloc 2 decale de -1 / +1), exact.
//   [w0,w1[ : tranche d'indices de mots dans work/W9-L/mots.txt (reprise : relancer la tranche manquante).
// Equations (voir plan.md) : etage 1 (mot) sur tableau A1, etage 2 (cle b libre, periode p2) sur tableau A2, aux 24 positions
// connues on calcule la valeur de b exigee et on teste qu'elle est constante dans chaque classe t mod p2.
using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Threading;

public static class D1
{
    const int ALL = (1 << 24) - 1;
    static byte[][] W; static List<int>[] byLen = new List<int>[27];
    static List<int[]> cfg = new List<int[]>();
    static string[] cfgName;
    class SD
    {
        public int id, delta; public bool tol;
        public int[] t = new int[24];
        public int[][] pa = new int[27][], pb = new int[27][];
        public int[] chkAll = new int[27]; public int[][] chkRem = new int[27][];
    }
    static List<SD> sds = new List<SD>();
    static int[][] cS, cK; static int[] pS = new int[24], pK = new int[24];
    static int next, start, end, CH = 1000, nth; static string outF, progF;
    static object lk = new object();
    static long[] gEx, gOne, gNT, gBug; static StringBuilder gOut = new StringBuilder();
    static long gWF;
    static bool[] doMatch;

    static void Main(string[] a)
    {
        K.LoadCribs(a[0]); K.LoadTexts(a[1]); K.LoadQuad(Path.Combine("..", "W2-P4", "quadgrams.txt"));
        string mode = a[2]; start = int.Parse(a[3]); end = int.Parse(a[4]); nth = int.Parse(a[5]); outF = a[6]; progF = a[7];
        LoadWords(); BuildCfg(); int nT = K.TXT.Count;
        foreach (int[] s in K.SETS)
        {
            bool take = mode == "base" ? s[0] == 0 : (s[0] == 25 || s[0] == 26);
            if (!take) continue;
            SD d = new SD(); d.id = s[0]; d.delta = s[2]; d.tol = s[0] == 0;
            for (int k = 0; k < 24; k++) d.t[k] = K.CP[k] >= 63 ? K.CP[k] + d.delta : K.CP[k];
            for (int p = 1; p <= 26; p++)
            {
                List<int> A = new List<int>(), B = new List<int>();
                for (int x = 0; x < 24; x++) for (int y = x + 1; y < 24; y++) if ((d.t[x] - d.t[y]) % p == 0) { A.Add(x); B.Add(y); }
                d.pa[p] = A.ToArray(); d.pb[p] = B.ToArray();
                HashSet<int> hs = new HashSet<int>(); for (int x = 0; x < 24; x++) hs.Add(d.t[x] % p);
                d.chkAll[p] = 24 - hs.Count; d.chkRem[p] = new int[24];
                for (int k = 0; k < 24; k++) { HashSet<int> h2 = new HashSet<int>(); for (int x = 0; x < 24; x++) if (x != k) h2.Add(d.t[x] % p); d.chkRem[p][k] = 23 - h2.Count; }
            }
            sds.Add(d);
        }
        cS = new int[nT][]; cK = new int[nT][]; doMatch = new bool[nT];
        for (int x = 0; x < nT; x++)
        {
            cS[x] = new int[24]; cK[x] = new int[24];
            for (int k = 0; k < 24; k++) { cS[x][k] = K.TXT[x][K.CP[k]]; cK[x][k] = K.AIDX[1][cS[x][k]]; }
            doMatch[x] = K.TNAME[x] == "K4" || K.TNAME[x].StartsWith("T");
        }
        for (int k = 0; k < 24; k++) { pS[k] = K.CL[k]; pK[k] = K.AIDX[1][K.CL[k]]; }
        gEx = new long[nT]; gOne = new long[nT]; gNT = new long[nT]; gBug = new long[nT];
        next = 0;
        K.RunThreads(nth, Work);
        StringBuilder sb = new StringBuilder();
        sb.AppendLine("#D1 mode=" + mode + " mots=[" + start + "," + end + ") wordphases=" + gWF + " configs=" + cfg.Count + " sets=" + sds.Count);
        for (int x = 0; x < nT; x++) sb.AppendLine("TEXT\t" + K.TNAME[x] + "\texact_distinct=" + gEx[x] + "\tone_error_distinct=" + gOne[x] + "\tnon_testable_exact=" + gNT[x] + "\tbug=" + gBug[x]);
        sb.Append(gOut.ToString());
        File.WriteAllText(outF, sb.ToString());
        File.AppendAllText(outF, "#FIN\n");
    }

    static void LoadWords()
    {
        List<byte[]> L = new List<byte[]>(); for (int i = 0; i < 27; i++) byLen[i] = new List<int>();
        foreach (string l in File.ReadAllLines(Path.Combine("..", "W9-L", "mots.txt"), Encoding.GetEncoding(28591)))
        {
            int tab = l.IndexOf('\t'); string w = tab < 0 ? l : l.Substring(0, tab); w = w.Trim();
            if (w.Length < 3 || w.Length > 24) continue; bool ok = true;
            for (int i = 0; i < w.Length; i++) if (w[i] < 'A' || w[i] > 'Z') { ok = false; break; }
            if (!ok) continue; byte[] b = new byte[w.Length]; for (int i = 0; i < w.Length; i++) b[i] = (byte)(w[i] - 'A');
            byLen[w.Length].Add(L.Count); L.Add(b);
        }
        W = L.ToArray(); if (end > W.Length) end = W.Length;
    }

    static void BuildCfg()
    {
        List<string> nm = new List<string>();
        for (int A1 = 0; A1 < 2; A1++) for (int A2 = 0; A2 < 2; A2++)
            {
                if (A1 == A2)
                {
                    int[][] c = { new int[] { 1, 1, 1 }, new int[] { 1, 1, -1 }, new int[] { -1, 1, 1 }, new int[] { -1, 1, -1 } };
                    foreach (int[] q in c) { cfg.Add(new int[] { A1, A2, 0, q[0], q[1], q[2] }); }
                }
                else
                {
                    int[][] f = { new int[] { 1, 1 }, new int[] { -1, 1 }, new int[] { 1, -1 } };
                    for (int ord = 0; ord < 2; ord++) foreach (int[] q in f) for (int s2 = -1; s2 <= 1; s2 += 2) cfg.Add(new int[] { A1, A2, ord, q[0], q[1], s2 });
                }
            }
        cfgName = new string[cfg.Count];
        for (int i = 0; i < cfg.Count; i++) { int[] c = cfg[i]; cfgName[i] = "a:" + (c[0] == 0 ? "std" : "KRY") + (c[3] == 1 ? "+" : "-") + (c[4] == 1 ? "+" : "-") + "|b:" + (c[1] == 0 ? "std" : "KRY") + (c[5] == 1 ? "+" : "-") + "|ord" + (c[2] == 0 ? "ab" : "ba"); }
    }

    static void Work()
    {
        int nT = K.TXT.Count;
        long[] ex = new long[nT], one = new long[nT], nt = new long[nT], bug = new long[nT]; long wf = 0;
        HashSet<string>[] seen = new HashSet<string>[nT]; for (int x = 0; x < nT; x++) seen[x] = new HashSet<string>();
        int[] lineCnt = new int[nT]; StringBuilder sb = new StringBuilder();
        int[] aS = new int[24], aK = new int[24], kb = new int[24];
        while (true)
        {
            int c = Interlocked.Increment(ref next) - 1; int w0 = start + c * CH; if (w0 >= end) break; int w1 = Math.Min(w0 + CH, end);
            for (int wi = w0; wi < w1; wi++)
            {
                byte[] w = W[wi]; int p1 = w.Length;
                for (int f = 0; f < p1; f++)
                {
                    wf++;
                    foreach (SD sd in sds)
                    {
                        for (int k = 0; k < 24; k++) { int wl = w[(sd.t[k] + f) % p1]; aS[k] = wl; aK[k] = K.AIDX[1][wl]; }
                        for (int x = 0; x < nT; x++)
                        {
                            int[] cs = cS[x], ck = cK[x];
                            for (int ci = 0; ci < cfg.Count; ci++)
                            {
                                int[] cf = cfg[ci]; int A1 = cf[0], A2 = cf[1], ord = cf[2], s1 = cf[3], e1 = cf[4], s2 = cf[5];
                                int[] al1 = K.ALET[A1], ax2 = K.AIDX[A2];
                                int[] pp1 = A1 == 0 ? pS : pK, aa1 = A1 == 0 ? aS : aK, cc1 = A1 == 0 ? cs : ck, pp2 = A2 == 0 ? pS : pK, cc2 = A2 == 0 ? cs : ck;
                                if (ord == 0) for (int k = 0; k < 24; k++) kb[k] = K.Mod(cc2[k] - s2 * ax2[al1[K.Mod(s1 * pp1[k] + e1 * aa1[k])]]);
                                else for (int k = 0; k < 24; k++) kb[k] = K.Mod(ax2[al1[K.Mod(s1 * (cc1[k] - e1 * aa1[k]))]] - s2 * pp2[k]);
                                for (int p2 = 1; p2 <= 26; p2++)
                                {
                                    int[] pa = sd.pa[p2], pb = sd.pb[p2];
                                    if (p2 >= 25 || !sd.tol)
                                    {
                                        bool ok = true;
                                        for (int j = 0; j < pa.Length; j++) if (kb[pa[j]] != kb[pb[j]]) { ok = false; break; }
                                        if (!ok) continue;
                                        if (sd.chkAll[p2] >= 4) Hit(sb, seen, ex, one, bug, lineCnt, sd, x, wi, f, ci, p2, 0, -1, kb);
                                        else nt[x]++;
                                        continue;
                                    }
                                    int cand = ALL;
                                    for (int j = 0; j < pa.Length; j++)
                                    {
                                        int u = pa[j], v = pb[j];
                                        if (kb[u] != kb[v]) { cand &= (1 << u) | (1 << v); if (cand == 0) break; }
                                    }
                                    if (cand == 0) continue;
                                    if (cand == ALL) { if (sd.chkAll[p2] >= 4) Hit(sb, seen, ex, one, bug, lineCnt, sd, x, wi, f, ci, p2, 0, -1, kb); else nt[x]++; }
                                    else
                                        for (int k = 0; k < 24; k++) if ((cand >> k & 1) != 0 && sd.chkRem[p2][k] >= 4)
                                                Hit(sb, seen, ex, one, bug, lineCnt, sd, x, wi, f, ci, p2, 1, k, kb);
                                }
                            }
                        }
                    }
                }
            }
            lock (lk) { File.AppendAllText(progF, w0 + "\n"); }
        }
        lock (lk)
        {
            for (int x = 0; x < nT; x++) { gEx[x] += ex[x]; gOne[x] += one[x]; gNT[x] += nt[x]; gBug[x] += bug[x]; }
            gWF += wf; gOut.Append(sb.ToString());
        }
    }

    static long Fnv(byte[] w, int f, int delta, int p1)
    {
        ulong h = 1469598103934665603UL;
        for (int i = 0; i < 97; i++) { int t = i >= 63 ? i + delta : i; h = (h ^ (ulong)w[(t + f) % p1]) * 1099511628211UL; }
        return (long)h;
    }

    static void Hit(StringBuilder sb, HashSet<string>[] seen, long[] ex, long[] one, long[] bug, int[] lineCnt, SD sd, int x, int wi, int f, int ci, int p2, int kind, int rem, int[] kb)
    {
        byte[] w = W[wi]; int p1 = w.Length; int[] cf = cfg[ci];
        string key = sd.id + "|" + kind + "|" + ci + "|" + p2 + "|" + Fnv(w, f, sd.delta, p1);
        if (rem >= 0 && false) key += "";
        bool isNew = seen[x].Add(key);
        if (!isNew) return;
        if (kind == 0) ex[x]++; else one[x]++;
        if (lineCnt[x] >= 1500) return; lineCnt[x]++;
        int A1 = cf[0], A2 = cf[1], ord = cf[2], s1 = cf[3], e1 = cf[4], s2 = cf[5];
        int[] b = new int[p2]; for (int i = 0; i < p2; i++) b[i] = -1;
        for (int k = 0; k < 24; k++) { if (k == rem) continue; int cl = sd.t[k] % p2; if (b[cl] < 0) b[cl] = kb[k]; }
        int[] P = new int[97]; byte[] C = K.TXT[x]; bool bad = false;
        int[] ax1 = K.AIDX[A1], al1 = K.ALET[A1], ax2 = K.AIDX[A2], al2 = K.ALET[A2];
        for (int i = 0; i < 97; i++)
        {
            int ti = i >= 63 ? i + sd.delta : i; int bv = b[ti % p2];
            if (bv < 0) { P[i] = -1; continue; }
            int a1 = ax1[w[(ti + f) % p1]];
            if (ord == 0)
            {
                int c2 = ax2[C[i]]; int u = K.Mod(s2 * (c2 - bv)); int x1 = al2[u]; int idx1 = ax1[x1]; P[i] = al1[K.Mod(s1 * (idx1 - e1 * a1))];
            }
            else
            {
                int c1 = ax1[C[i]]; int u1 = K.Mod(s1 * (c1 - e1 * a1)); int x1 = al1[u1]; int idx2 = ax2[x1]; P[i] = al2[K.Mod(s2 * (idx2 - bv))];
            }
        }
        for (int k = 0; k < 24; k++) if (k != rem && P[K.CP[k]] != K.CL[k]) { bug[x]++; break; }
        double qs; int nq; K.Quad(P, out qs, out nq); int nf = 0; for (int i = 0; i < 97; i++) if (P[i] >= 0) nf++;
        StringBuilder bs = new StringBuilder(); for (int i = 0; i < p2; i++) bs.Append(b[i] < 0 ? '?' : (char)('A' + al2[b[i]]));
        string wstr = ""; for (int i = 0; i < p1; i++) wstr += (char)('A' + w[i]);
        string match = "";
        if (doMatch[x])
        {
            int nm = 0, shown = 0; string ex3 = "";
            foreach (int wj in byLen[p2])
            {
                byte[] v = W[wj]; bool ok = true;
                for (int i = 0; i < p2; i++) if (b[i] >= 0 && v[i] != al2[b[i]]) { ok = false; break; }
                if (ok) { nm++; if (shown < 3) { shown++; for (int i = 0; i < p2; i++) ex3 += (char)('A' + v[i]); ex3 += ","; } }
            }
            match = nm + ":" + ex3;
        }
        sb.Append("HIT\t" + K.TNAME[x] + "\tset" + sd.id + "\tkind" + kind + "\trem" + rem + "\t" + cfgName[ci] + "\tword=" + wstr + "\tf=" + f + "\tp1=" + p1 + "\tp2=" + p2
            + "\tchk=" + (kind == 0 ? sd.chkAll[p2] : sd.chkRem[p2][rem]) + "\tb=" + bs + "\tfixed=" + nf + "\tnq=" + nq + "\tavg=" + (nq > 0 ? (qs / nq).ToString("F2") : "NA")
            + "\tclair=" + K.Str(P) + "\tmatch=" + match + "\tkey=" + Fnv(w, f, sd.delta, p1) + "\n");
    }
}
