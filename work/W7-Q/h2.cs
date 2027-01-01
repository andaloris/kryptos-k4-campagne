// W7-Q H2 : Gromark generalisee (W1-B H2) rejouee sur 27 jeux de lettres connues (jeux de W6-F).
// Lit    : un fichier de chiffres (un par ligne, 97 lettres A-Z ; ligne = K4, un melange ou un temoin).
// Ecrit  : fichier de touches (une ligne par flux x alphabet coherent sous au moins un jeu) :
//          "<ci> <b> <L> <regle> <amorce k0,k1,..> <alph 0=STD 1=STD inverse 2=KRYPTOS 3=KRYPTOS inverse> <jeux>"
//          jeux = liste d'ids de jeu separes par des virgules : 0 base ; 1..24 = sans le couple (id-1) ; 25 bloc 2 indice -1 ; 26 bloc 2 indice +1.
//          fichier d'avancement : une ligne par base b terminee.
// Modele : lettre chiffree = AC[(x + k_n) mod 26], x = rang de la lettre claire dans l'alphabet clair, AC quelconque
//          (test = coherence de la bijection partielle). k_n : R1 k_n = k_{n-L}+k_{n-L+1} mod b ; R2 k_n = k_{n-1}+k_{n-L} mod b
//          (R2 omise pour L=2, identique a R1). Amorce = k_0..k_{L-1} aux positions 0..L-1 ; indice de cle d'un couple = position (+delta bloc 2).
// Portee : b = 2..26, L >= 2, b^L <= cap (defaut 4e6), toutes les amorces.
// Compiler : csc /nologo /optimize+ /platform:x64 /out:h2.exe h2.cs
// Lancer   : h2.exe chiffres.txt touches.txt avancement_b.txt [cap=4e6] [fils=6]
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

class H2
{
    const string KNOWN = "EASTNORTHEASTBERLINCLOCK";
    static int[] pos = new int[24];
    static int[][] X = new int[4][];
    static int[][] C;
    const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KRY = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
    static object lk = new object();
    static StreamWriter outw;

    static int Run(int[] c, int[] x, int[] k, int delta, int skip, int[] tarr, int[] tofc)
    {
        uint cm = 0, tm = 0;
        for (int j = 0; j < 24; j++)
        {
            if (j == skip) continue;
            int n = pos[j] + (j >= 13 ? delta : 0);
            int t = x[j] + k[n]; if (t >= 26) t -= 26;
            tarr[j] = t;
            int cc = c[j];
            if (((cm >> cc) & 1) != 0) { if (tofc[cc] != t) return j; }
            else { if (((tm >> t) & 1) != 0) return j; cm |= 1u << cc; tm |= 1u << t; tofc[cc] = t; }
        }
        return -1;
    }

    static void Main(string[] args)
    {
        Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
        string cf = args[0], of = args[1], pf = args[2];
        double cap = args.Length > 3 ? double.Parse(args[3]) : 4e6;
        int threads = args.Length > 4 ? int.Parse(args[4]) : 6;
        for (int j = 0; j < 24; j++) pos[j] = (j < 13 ? 21 + j : 63 + (j - 13));
        for (int a = 0; a < 4; a++) { X[a] = new int[24]; for (int j = 0; j < 24; j++) { int r = a < 2 ? STD.IndexOf(KNOWN[j]) : KRY.IndexOf(KNOWN[j]); X[a][j] = (a % 2 == 1) ? 25 - r : r; } }
        List<string> lines = new List<string>();
        foreach (string l in File.ReadAllLines(cf)) { string s = l.Trim(); if (s.Length == 97) lines.Add(s); }
        int nc = lines.Count;
        C = new int[nc][];
        for (int i = 0; i < nc; i++) { C[i] = new int[24]; for (int j = 0; j < 24; j++) C[i][j] = lines[i][pos[j]] - 'A'; }
        outw = new StreamWriter(of, false); outw.AutoFlush = true;
        ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
        long streams = 0;
        for (int b = 2; b <= 26; b++)
        {
            for (int L = 2; Math.Pow(b, L) <= cap; L++)
            {
                long N = 1; for (int i = 0; i < L; i++) N *= b;
                for (int rule = 1; rule <= 2; rule++)
                {
                    if (rule == 2 && L == 2) continue;
                    int chunk = 4096;
                    long nchunks = (N + chunk - 1) / chunk;
                    int bb = b, LL = L, rr = rule;
                    Parallel.For(0L, nchunks, po, delegate(long ch)
                    {
                        int[] k = new int[75]; int[] tarr = new int[24]; int[] tarr2 = new int[24]; int[] tofc = new int[26];
                        long lo = ch * chunk, hi = Math.Min(N, lo + chunk);
                        StringBuilder sb = new StringBuilder();
                        for (long idx = lo; idx < hi; idx++)
                        {
                            long v = idx;
                            for (int i = 0; i < LL; i++) { k[i] = (int)(v % bb); v /= bb; }
                            if (rr == 1) for (int n = LL; n < 75; n++) { int s = k[n - LL] + k[n - LL + 1]; if (s >= bb) s -= bb; k[n] = s; }
                            else for (int n = LL; n < 75; n++) { int s = k[n - 1] + k[n - LL]; if (s >= bb) s -= bb; k[n] = s; }
                            for (int ci = 0; ci < nc; ci++)
                            {
                                int[] c = C[ci];
                                for (int a = 0; a < 4; a++)
                                {
                                    int[] x = X[a];
                                    uint sets = 0;
                                    int f = Run(c, x, k, 0, -1, tarr, tofc);
                                    if (f < 0) sets = 1;
                                    else
                                    {
                                        int np = 0, part = -1;
                                        for (int e = 0; e < f; e++) if ((tarr[e] == tarr[f]) != (c[e] == c[f])) { np++; part = e; }
                                        if (Run(c, x, k, 0, f, tarr2, tofc) < 0) sets |= 1u << (1 + f);
                                        if (np == 1 && Run(c, x, k, 0, part, tarr2, tofc) < 0) sets |= 1u << (1 + part);
                                    }
                                    if (f < 0 || f >= 13)
                                    {
                                        if (Run(c, x, k, -1, -1, tarr2, tofc) < 0) sets |= 1u << 25;
                                        if (Run(c, x, k, 1, -1, tarr2, tofc) < 0) sets |= 1u << 26;
                                    }
                                    if (sets != 0)
                                    {
                                        sb.Append(ci).Append(' ').Append(bb).Append(' ').Append(LL).Append(" R").Append(rr).Append(' ');
                                        for (int i = 0; i < LL; i++) { if (i > 0) sb.Append(','); sb.Append(k[i]); }
                                        sb.Append(' ').Append(a).Append(' ');
                                        bool first = true;
                                        for (int s = 0; s < 27; s++) if (((sets >> s) & 1) != 0) { if (!first) sb.Append(','); sb.Append(s); first = false; }
                                        sb.Append('\n');
                                    }
                                }
                            }
                        }
                        if (sb.Length > 0) lock (lk) { outw.Write(sb.ToString()); }
                    });
                    streams += N;
                }
            }
            using (StreamWriter pw = new StreamWriter(pf, true)) { pw.WriteLine("b=" + b + " termine, flux cumules " + streams); }
        }
        outw.Close();
        Console.WriteLine("fini : " + streams + " flux, " + nc + " chiffres");
    }
}
