// W9-W famille W1 : CRYPTOGRAPHE DE WHEATSTONE. Solveur exact (test de coherence sur les 24 lettres connues).
// Compiler : C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /optimize+ /platform:x64 /out:w1.exe w1.cs
// Lancer   : w1.exe <k4 | fichier_temoins> <prefixe_sortie> [pasAnneaux=1] [fils=2]    (2 fils, priorite BelowNormal)
//   k4 : lit ..\W6-F\melanges.txt (ligne 1 = K4 puis 200 melanges) ; sinon lignes "etiquette<TAB>chiffre (97)".
// Anneaux O : ..\W9-L\alphabets.txt (654 267 alphabets mots-cles) + standard + KRYPTOS, sous 4 formes (tel quel, inverse de lecture,
//   permutation inverse, les deux), dedoublonnes. Variantes (9) : roles normaux (anneau clair de 27 = blanc + O ; anneau chiffre de 26)
//   sans / avec passage par le blanc entre les mots (T->N, N->C) ; roles inverses (anneau clair de 26 = O, anneau chiffre de 27 = I avec blanc) ;
//   chacune avec I libre (test de partition), I standard, I KRYPTOS.
//   Lettre doublee : sans effet sur les 24 connus (aucune lettre doublee dans EASTNORTHEAST ni BERLINCLOCK).
// Semantique d'un jeu "une lettre retiree" : la lettre CHIFFREE correspondante est supprimee du test (le clair reste dans la chaine d'aiguilles).
// Sorties : <prefixe>_comptes.tsv (par texte et variante : coherents base, par retrait), <prefixe>_exemples.txt (systemes coherents des textes
//   a detail : K4 et temoins), <prefixe>_fp.txt (taux de faux positifs analytiques, K4 pattern-independant).
// Avancement : <prefixe>_avancement.txt (une ligne par paquet de 10000 anneaux) ; en-tete "@" ecrit dans avancement_<prefixe>.txt.
using System;
using System.IO;
using System.Collections.Generic;
using System.Threading;
using System.Diagnostics;
using System.Text;

class W1
{
    const int NK = 24;
    static int[] P = new int[NK];
    static int[] POS = new int[NK];
    static int NT;
    static string[] tname;
    static int[][] cc;      // lettres chiffrees aux 24 positions connues, par texte
    static bool[] detail;
    static int[] KAidx = new int[26];
    const int ALL = (1 << NK) - 1;
    const int NV = 9; const int ANYI = NK + 1;
    static long[,,] totCnt;
    static object lk = new object();
    static List<string> examples = new List<string>();
    static int[][] inPairA, inPairB, xPairA, xPairB; // par texte : paires internes / croisees, paires de lettres chiffrees egales d'abord
    static double[] logFall = new double[28];
    static double[] fp0 = new double[3], fp1 = new double[3];
    static long fpRings0 = 0, fpRings1 = 0;
    static long doneChunks = 0;
    static int nChunks;
    static string progFile;
    static byte[] rings; static byte[] ringTag; static int nRings;

    static int Pop(int x) { int c = 0; while (x != 0) { x &= x - 1; c++; } return c; }

    static void Main(string[] args)
    {
        string arg = args[0]; string pref = args[1];
        int step = args.Length > 2 ? int.Parse(args[2]) : 1;
        Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
        string kp = "EASTNORTHEAST" + "BERLINCLOCK";
        for (int j = 0; j < NK; j++) { P[j] = kp[j] - 'A'; POS[j] = j < 13 ? 21 + j : 63 + (j - 13); }
        string KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
        for (int i = 0; i < 26; i++) KAidx[KA[i] - 'A'] = i;
        // textes
        List<string> names = new List<string>(), ciph = new List<string>();
        if (arg == "k4")
        {
            string[] L = File.ReadAllLines(@"..\W6-F\melanges.txt"); int k = 0;
            foreach (string l in L) { string t = l.Trim(); if (t.Length != 97) continue; names.Add(k == 0 ? "K4" : "mel" + k); ciph.Add(t); k++; }
        }
        else
        {
            foreach (string l in File.ReadAllLines(arg)) { if (l.Trim().Length == 0) continue; string[] f = l.Split('\t'); names.Add(f[0]); ciph.Add(f[1].Trim()); }
        }
        NT = names.Count; tname = names.ToArray(); cc = new int[NT][]; detail = new bool[NT];
        for (int t = 0; t < NT; t++)
        {
            cc[t] = new int[NK]; for (int j = 0; j < NK; j++) cc[t][j] = ciph[t][POS[j]] - 'A';
            detail[t] = (tname[t] == "K4" || tname[t].StartsWith("t"));
        }
        inPairA = new int[NT][]; inPairB = new int[NT][]; xPairA = new int[NT][]; xPairB = new int[NT][];
        for (int t = 0; t < NT; t++)
        {
            List<int> ia = new List<int>(), ib = new List<int>(), xa = new List<int>(), xb = new List<int>();
            for (int pass = 0; pass < 2; pass++)
                for (int a = 0; a < NK; a++) for (int b = a + 1; b < NK; b++)
                    {
                        bool eq = cc[t][a] == cc[t][b]; if ((pass == 0) != eq) continue;
                        bool cross = (a < 13) != (b < 13);
                        if (cross) { xa.Add(a); xb.Add(b); } else { ia.Add(a); ib.Add(b); }
                    }
            inPairA[t] = ia.ToArray(); inPairB[t] = ib.ToArray(); xPairA[t] = xa.ToArray(); xPairB[t] = xb.ToArray();
        }
        logFall[0] = 0; for (int q = 1; q < 28; q++) logFall[q] = logFall[q - 1] + (q <= 26 ? Math.Log(26 - q + 1) : -1e9);
        // anneaux
        HashSet<ulong> seen = new HashSet<ulong>(); List<byte> rl = new List<byte>(); List<byte> tl = new List<byte>();
        List<string> alph = new List<string>(); alph.Add("ABCDEFGHIJKLMNOPQRSTUVWXYZ"); alph.Add(KA);
        foreach (string l in File.ReadAllLines(@"..\W9-L\alphabets.txt")) { int sp = l.IndexOf(' '); if (sp > 0 && l.Length - sp - 1 == 26) alph.Add(l.Substring(sp + 1)); }
        int ia0 = 0;
        foreach (string a in alph)
        {
            ia0++; if (step > 1 && ia0 > 2 && (ia0 % step) != 0) continue;
            byte[] r0 = new byte[26]; for (int i = 0; i < 26; i++) r0[i] = (byte)(a[i] - 'A');
            byte[] rank = new byte[26]; for (int i = 0; i < 26; i++) rank[r0[i]] = (byte)i;
            byte[][] forms = new byte[4][];
            forms[0] = r0;
            forms[1] = new byte[26]; for (int i = 0; i < 26; i++) forms[1][i] = r0[25 - i];
            forms[2] = new byte[26]; for (int i = 0; i < 26; i++) forms[2][i] = rank[i];
            forms[3] = new byte[26]; for (int i = 0; i < 26; i++) forms[3][i] = forms[2][25 - i];
            for (int f = 0; f < 4; f++)
            {
                ulong h = 1469598103934665603UL; for (int i = 0; i < 26; i++) { h ^= forms[f][i]; h *= 1099511628211UL; }
                if (seen.Add(h)) { rl.AddRange(forms[f]); tl.Add((byte)f); }
            }
        }
        rings = rl.ToArray(); ringTag = tl.ToArray(); nRings = ringTag.Length; rl = null;
        seen = null; alph = null;
        const int CH = 10000; nChunks = (nRings + CH - 1) / CH;
        progFile = pref + "_avancement.txt"; File.WriteAllText(progFile, "");
        File.WriteAllText("avancement_" + pref + ".txt", "@" + progFile + " " + nChunks + " paquets de 10000 anneaux (" + nRings + " anneaux, " + NT + " textes)\n");
        totCnt = new long[NT, NV, NK + 2];
        int nth = args.Length > 3 ? int.Parse(args[3]) : 2; Thread[] th = new Thread[nth]; long next = -1;
        Console.WriteLine("anneaux distincts " + nRings + " textes " + NT + " paquets " + nChunks + " " + DateTime.Now.ToString("HH:mm:ss"));
        for (int w = 0; w < nth; w++)
        {
            th[w] = new Thread(delegate ()
            {
                long[,,] loc = new long[NT, NV, NK + 2]; List<string> ex = new List<string>(); int[] exCnt = new int[NT * NV];
                double[] f0 = new double[3], f1 = new double[3]; long r0n = 0, r1n = 0;
                while (true)
                {
                    long c = Interlocked.Increment(ref next); if (c >= nChunks) break;
                    int from = (int)(c * CH), to = Math.Min(nRings, from + CH);
                    for (int r = from; r < to; r++) ProcessRing(r, loc, ex, exCnt, f0, f1, ref r0n, ref r1n);
                    lock (lk) { File.AppendAllText(progFile, "paquet " + c + "\n"); }
                }
                lock (lk)
                {
                    for (int t = 0; t < NT; t++) for (int v = 0; v < NV; v++) for (int k = 0; k <= ANYI; k++) totCnt[t, v, k] += loc[t, v, k];
                    examples.AddRange(ex); for (int i = 0; i < 3; i++) { fp0[i] += f0[i]; fp1[i] += f1[i]; }
                    fpRings0 += r0n; fpRings1 += r1n;
                }
            });
            th[w].Start();
        }
        for (int w = 0; w < nth; w++) th[w].Join();
        // sorties
        StringBuilder sb = new StringBuilder(); sb.Append("texte\tvariante\tcoherents_base\tcoherents_au_moins_un_retrait\tparretrait(24)\n");
        string[] vn = new string[] { "N0free", "N1passfree", "INVfree", "N0std", "N1passstd", "INVstd", "N0KA", "N1passKA", "INVKA" };
        for (int t = 0; t < NT; t++) for (int v = 0; v < NV; v++)
            {
                sb.Append(tname[t]).Append('\t').Append(vn[v]).Append('\t').Append(totCnt[t, v, 0]).Append('\t').Append(totCnt[t, v, ANYI]).Append('\t');
                for (int k = 1; k <= 24; k++) { if (k > 1) sb.Append(','); sb.Append(totCnt[t, v, k]); }
                sb.Append('\n');
            }
        File.WriteAllText(pref + "_comptes.tsv", sb.ToString());
        examples.Sort(); File.WriteAllLines(pref + "_exemples.txt", examples.ToArray());
        double sc0 = nRings > 0 ? (double)nRings / Math.Max(1, fpRings0) : 0, sc1 = nRings > 0 ? (double)nRings / Math.Max(1, fpRings1) : 0;
        StringBuilder fs = new StringBuilder(); fs.Append("FP analytique (hasard uniforme, indicateur de faux positifs) par variante libre : N0free, N1passfree, INVfree\n");
        for (int i = 0; i < 3; i++) fs.Append(vn[i]).Append(" FP0(24/24)=").Append((fp0[i] * sc0).ToString("E3")).Append("  FP1(une erreur, majorant, sur 1/25 des anneaux mis a l'echelle)=").Append((fp1[i] * sc1).ToString("E3")).Append('\n');
        fs.Append("variantes a I fixe : FP0 ~ nsystemes x 26^-22 = ").Append((nRings * Math.Pow(26, -22)).ToString("E3")).Append(" par I (anneaux ").Append(nRings).Append(")\n");
        File.WriteAllText(pref + "_fp.txt", fs.ToString());
        Console.WriteLine("fini " + DateTime.Now.ToString("HH:mm:ss"));
    }

    static void ProcessRing(int r, long[,,] loc, List<string> ex, int[] exCnt, double[] f0, double[] f1, ref long r0n, ref long r1n)
    {
        int[] ord = new int[26];
        for (int i = 0; i < 26; i++) ord[rings[r * 26 + i]] = i;
        int[] st = new int[NK], s = new int[NK], pos = new int[NK];
        bool doFp0 = (r % 5 == 0), doFp1 = (r % 25 == 0);
        if (doFp0) r0n++; if (doFp1) r1n++;
        for (int rv = 0; rv < 3; rv++)
        {
            int A = rv == 2 ? 26 : 27, B = rv == 2 ? 27 : 26, off = rv == 2 ? 0 : 1;
            for (int j = 0; j < NK; j++)
            {
                if (j == 0 || j == 13) { st[j] = 0; continue; }
                int oc = ord[P[j]] + off, op = ord[P[j - 1]] + off;
                if (rv == 1 && (j == 4 || j == 19)) st[j] = (A - op) + oc;
                else { int d = ((oc - op) % A + A) % A; if (d == 0) d = A; st[j] = d; }
            }
            int[] sr = new int[NK];
            for (int j = 0; j < NK; j++) sr[j] = (j == 0 || j == 13) ? 0 : (sr[j - 1] + st[j]) % B;
            // ---- I libre
            int v = rv;
            for (int t = 0; t < NT; t++)
            {
                int[] c = cc[t];
                int cand0 = ALL; bool dead = false;
                int[] ia = inPairA[t], ib = inPairB[t];
                for (int i = 0; i < ia.Length; i++)
                {
                    int a = ia[i], b = ib[i];
                    if ((sr[a] == sr[b]) != (c[a] == c[b])) { cand0 &= (1 << a) | (1 << b); if (cand0 == 0) { dead = true; break; } }
                }
                if (dead) continue;
                int[] xa = xPairA[t], xb = xPairB[t];
                int M = 0; bool baseOk = false; int bestX = -1;
                for (int x = 0; x < B; x++)
                {
                    int cand = cand0;
                    for (int i = 0; i < xa.Length; i++)
                    {
                        int a = xa[i], b = xb[i];
                        int sa = sr[a], sb = (sr[b] + x) % B; // a dans le bloc 1, b dans le bloc 2 (a<b)
                        if ((sa == sb) != (c[a] == c[b])) { cand &= (1 << a) | (1 << b); if (cand == 0) break; }
                    }
                    if (cand != 0) { M |= cand; if (cand == ALL) baseOk = true; if (bestX < 0) bestX = x; }
                }
                if (M == 0) continue;
                if (baseOk) loc[t, v, 0]++;
                loc[t, v, ANYI]++;
                for (int k = 0; k < NK; k++) if (((M >> k) & 1) != 0) loc[t, v, 1 + k]++;
                if (detail[t] && exCnt[t * NV + v] < 3000) { exCnt[t * NV + v]++; ex.Add(tname[t] + "\t" + V(v) + "\t" + RingStr(r) + "\tforme" + ringTag[r] + "\tx=" + bestX + "\tbase=" + (baseOk ? 1 : 0) + "\tM=" + M.ToString("X6")); }
            }
            if (rv < 3 && (doFp0 || doFp1))
            {
                // FP analytique : somme sur x de (26)_q / 26^24 ; une erreur : somme sur la lettre retiree de (26)_q / 26^23
                for (int x = 0; x < B; x++)
                {
                    for (int j = 0; j < NK; j++) s[j] = j < 13 ? sr[j] : (sr[j] + x) % B;
                    if (doFp0) { int m = 0; for (int j = 0; j < NK; j++) m |= 1 << s[j]; f0[rv] += Math.Exp(logFall[Pop(m)] - 24 * Math.Log(26)); }
                    if (doFp1) for (int rm = 0; rm < NK; rm++) { int m = 0; for (int j = 0; j < NK; j++) if (j != rm) m |= 1 << s[j]; f1[rv] += Math.Exp(logFall[Pop(m)] - 23 * Math.Log(26)); }
                }
            }
            // ---- I fixe : standard (0) et KRYPTOS (1)
            for (int fi = 0; fi < 2; fi++)
            {
                int vv = 3 + fi * 3 + rv;
                for (int t = 0; t < NT; t++)
                {
                    int[] c = cc[t];
                    for (int j = 0; j < NK; j++) pos[j] = (fi == 0 ? c[j] : KAidx[c[j]]) + (B == 27 ? 1 : 0);
                    int cand = ALL; bool dead = false; int nv = 0;
                    for (int j = 0; j < NK; j++)
                    {
                        if (j == 0 || j == 13) continue;
                        int d = (((pos[j] - pos[j - 1] - st[j]) % B) + B) % B;
                        if (d != 0) { nv++; cand &= (1 << j) | (1 << (j - 1)); if (cand == 0) { dead = true; break; } }
                    }
                    if (dead) continue;
                    int M2 = cand;
                    if (nv > 0)
                    {
                        for (int rm = 0; rm < NK; rm++) if (((cand >> rm) & 1) != 0)
                            {
                                bool interior = rm != 0 && rm != 13 && rm != 12 && rm != 23;
                                if (interior && ((((pos[rm + 1] - pos[rm - 1] - (st[rm] + st[rm + 1])) % B) + B) % B) != 0) cand &= ~(1 << rm);
                            }
                        M2 = cand; if (M2 == 0) continue;
                    }
                    bool baseOk = (nv == 0);
                    if (baseOk) loc[t, vv, 0]++;
                    loc[t, vv, ANYI]++;
                    for (int k = 0; k < NK; k++) if (((M2 >> k) & 1) != 0) loc[t, vv, 1 + k]++;
                    if (detail[t] && exCnt[t * NV + vv] < 3000) { exCnt[t * NV + vv]++; ex.Add(tname[t] + "\t" + V(vv) + "\t" + RingStr(r) + "\tforme" + ringTag[r] + "\tx=-\tbase=" + (baseOk ? 1 : 0) + "\tM=" + M2.ToString("X6")); }
                }
            }
        }
    }
    static string V(int v) { string[] vn = new string[] { "N0free", "N1passfree", "INVfree", "N0std", "N1passstd", "INVstd", "N0KA", "N1passKA", "INVKA" }; return vn[v]; }
    static string RingStr(int r) { char[] ch = new char[26]; for (int i = 0; i < 26; i++) ch[i] = (char)('A' + rings[r * 26 + i]); return new string(ch); }
}
