// W6-G testB.cs : cle periodique (mot de longueur L) ecrite en colonnes dans un ordre de colonnes LIBRE,
// clair en lignes de largeur w ; separation-evaluation sur les ordres de colonnes.
// Lit    : fichiers de chiffres (lignes "nom<TAB>chiffre97") donnes en arguments.
// Ecrit  : <sortie>.tsv (nom, variante, metrique, valeur ; reprise : ce qui y est deja est saute) et <sortie>_hits.txt
// Lancer : testB.exe sortie wmin wmax threads variantes Lmin Lmax fichier1 [fichier2 ...]   (BelowNormal, en arriere-plan)
//   variantes = liste separee par des virgules parmi base (tolerance 1), base0 (tolerance 0), p1, m1 (tolerance 0)
// Compiler : csc /nologo /optimize+ /platform:x64 testB.cs
// Variantes : "base" (tolerance 1 : feuilles a deficit 0 = base, deficit 1 = une lettre connue fausse), "p1" et "m1"
// (bloc 2 decale de +1 / -1 dans la grille, tolerance 0).
using System;
using System.IO;
using System.Collections.Generic;
using System.Threading;
using System.Diagnostics;
using System.Text;

class Config { public int w, L, trunc, dir; }

class Worker
{
    public int w, H, L, trunc, dir, tol;
    public int[] kk; // [s*24+q]
    public int[][] colQ, colR; public int[] hcol;
    public int[] cnt = new int[8 * 676], mx = new int[8 * 26], def = new int[8], ncls = new int[8];
    int[] opS = new int[400], opCl = new int[400], opX = new int[400], opOld = new int[400], opKind = new int[400]; int opn = 0;
    public long nodes = 0; public long[] h0 = new long[25], h1 = new long[25];
    public List<string> hits = new List<string>(); public string name, variant;
    int[] ord = new int[16];

    void Add(int s, int cl, int x)
    {
        int idx = s * 676 + cl * 26 + x; int m = mx[s * 26 + cl];
        cnt[idx]++;
        opS[opn] = s; opCl[opn] = cl; opX[opn] = x; opOld[opn] = m;
        if (m == 0) ncls[s]++;
        if (cnt[idx] > m) { mx[s * 26 + cl] = cnt[idx]; opKind[opn] = 1; }
        else { def[s]++; opKind[opn] = 0; }
        opn++;
    }
    void UndoTo(int start)
    {
        while (opn > start)
        {
            opn--; int s = opS[opn], cl = opCl[opn], x = opX[opn], m = opOld[opn];
            if (opKind[opn] == 1) mx[s * 26 + cl] = m; else def[s]--;
            if (m == 0) ncls[s]--;
            cnt[s * 676 + cl * 26 + x]--;
        }
    }
    public void Run(Config cf, int[] kk_, int[][] cq, int[][] cr, int[] hc, int tol_)
    {
        w = cf.w; L = cf.L; trunc = cf.trunc; dir = cf.dir; H = (97 + w - 1) / w; kk = kk_; colQ = cq; colR = cr; hcol = hc; tol = tol_;
        Array.Clear(cnt, 0, cnt.Length); Array.Clear(mx, 0, mx.Length); Array.Clear(def, 0, 8); Array.Clear(ncls, 0, 8); opn = 0;
        Dfs(0, 0, 0, 255);
    }
    void Dfs(int rank, int offset, int used, int alive)
    {
        nodes++;
        if (rank == w) { Leaf(alive); return; }
        for (int c = 0; c < w; c++)
        {
            if (((used >> c) & 1) != 0) continue;
            int hc = trunc == 1 ? hcol[c] : H; int start = opn; int na = alive;
            int[] qs = colQ[c], rs = colR[c];
            for (int i = 0; i < qs.Length; i++)
            {
                int pos = dir == 0 ? rs[i] : hc - 1 - rs[i]; int cl = (offset + pos) % L; int q = qs[i];
                for (int s = 0; s < 8; s++) if (((na >> s) & 1) != 0) { Add(s, cl, kk[s * 24 + q]); if (def[s] > tol) na &= ~(1 << s); }
                if (na == 0) break;
            }
            if (na != 0) { ord[rank] = c; Dfs(rank + 1, offset + hc, used | (1 << c), na); }
            UndoTo(start);
        }
    }
    void Leaf(int alive)
    {
        for (int s = 0; s < 8; s++) if (((alive >> s) & 1) != 0)
        {
            int c = 24 - ncls[s] - def[s]; if (c < 0) c = 0;
            if (def[s] == 0) h0[c]++; else h1[c]++;
            if (c >= P.HITC && hits.Count < P.HITCAP)
            {
                StringBuilder sb = new StringBuilder(); for (int i = 0; i < w; i++) { if (i > 0) sb.Append(','); sb.Append(ord[i]); }
                hits.Add(string.Format("{0}\t{1}\tw={2} L={3} trunc={4} basEnHaut={5} flux=p{6}c{7}{8}\tdeficit={9} c={10}\tordre=[{11}]",
                    name, variant, w, L, trunc, dir, (s >> 2) & 1, (s >> 1) & 1, (s & 1) == 1 ? "+" : "-", def[s], c, sb.ToString()));
            }
        }
    }
}

static class P
{
    const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
    static string[] AL = { STD, KA };
    static string CRIB1 = "EASTNORTHEAST", CRIB2 = "BERLINCLOCK";
    public static int HITC = Environment.GetEnvironmentVariable("HITC") != null ? int.Parse(Environment.GetEnvironmentVariable("HITC")) : 10; public static int HITCAP = Environment.GetEnvironmentVariable("HITCAP") != null ? int.Parse(Environment.GetEnvironmentVariable("HITCAP")) : 1500;
    static List<Config> configs = new List<Config>(); static int nextCfg = 0;
    static long[] H0, H1; static long NODES; static List<string> HITS; static object lk = new object();

    static void Main(string[] a)
    {
        string outp = a[0]; int wmin = int.Parse(a[1]), wmax = int.Parse(a[2]), nth = int.Parse(a[3]); string[] variants = a[4].Split(new char[] { ',' }); int Lmin = int.Parse(a[5]), Lmax = int.Parse(a[6]);
        Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
        for (int w = wmin; w <= wmax; w++) for (int L = Lmin; L <= Lmax; L++) for (int t = 0; t < 2; t++) for (int d = 0; d < 2; d++) configs.Add(new Config { w = w, L = L, trunc = t, dir = d });
        // ordre : configurations les plus lourdes d'abord (grand w), pour mieux repartir la charge
        configs.Sort(delegate (Config x, Config y) { return y.w != x.w ? y.w.CompareTo(x.w) : y.L.CompareTo(x.L); });
        HashSet<string> done = new HashSet<string>();
        if (File.Exists(outp + ".tsv")) foreach (string l in File.ReadAllLines(outp + ".tsv")) { string[] f = l.Split('\t'); if (f.Length >= 3 && f[2] == "noeuds") done.Add(f[0] + "|" + f[1]); }
        List<string[]> cts = new List<string[]>();
        for (int i = 7; i < a.Length; i++) foreach (string l in File.ReadAllLines(a[i])) { string[] f = l.Split('\t'); if (f.Length >= 2 && f[1].Trim().Length == 97) cts.Add(new string[] { f[0], f[1].Trim() }); }
        
        foreach (string[] ct in cts) for (int vi = 0; vi < variants.Length; vi++)
        {
            int shiftv = variants[vi] == "p1" ? 1 : variants[vi] == "m1" ? -1 : 0; int tolv = variants[vi] == "base" ? 1 : 0;
            if (done.Contains(ct[0] + "|" + variants[vi])) continue;
            Stopwatch sw = Stopwatch.StartNew();
            H0 = new long[25]; H1 = new long[25]; NODES = 0; HITS = new List<string>(); nextCfg = 0;
            Thread[] th = new Thread[nth];
            for (int t = 0; t < nth; t++) { th[t] = new Thread(delegate () { Work(ct[0], variants[vi], ct[1], shiftv, tolv); }); th[t].Priority = ThreadPriority.BelowNormal; th[t].Start(); }
            foreach (Thread t in th) t.Join();
            StringBuilder sb = new StringBuilder();
            sb.AppendLine(ct[0] + "\t" + variants[vi] + "\tnoeuds\t" + NODES);
            for (int c = 0; c <= 24; c++) { if (H0[c] > 0) sb.AppendLine(ct[0] + "\t" + variants[vi] + "\tdef0_c" + c + "\t" + H0[c]); if (H1[c] > 0) sb.AppendLine(ct[0] + "\t" + variants[vi] + "\tdef1_c" + c + "\t" + H1[c]); }
            sb.AppendLine(ct[0] + "\t" + variants[vi] + "\tsecondes\t" + (sw.ElapsedMilliseconds / 1000));
            File.AppendAllText(outp + ".tsv", sb.ToString());
            if (HITS.Count > 0) File.AppendAllText(outp + "_hits.txt", string.Join("\n", HITS.ToArray()) + "\n");
            Console.WriteLine(DateTime.Now.ToString("HH:mm:ss") + " " + ct[0] + " " + variants[vi] + " noeuds=" + NODES + " " + (sw.ElapsedMilliseconds / 1000) + " s");
        }
        Console.WriteLine("FINI");
    }

    static void Work(string name, string variant, string ct, int shift, int tol)
    {
        // lettres connues : q = 0..12 EASTNORTHEAST en 21..33 ; q = 13..23 BERLINCLOCK en 63..73
        int[] kk = new int[8 * 24]; int[] g = new int[24];
        for (int q = 0; q < 24; q++)
        {
            int j = q < 13 ? 21 + q : 63 + (q - 13); char p = q < 13 ? CRIB1[q] : CRIB2[q - 13]; g[q] = j + (q >= 13 ? shift : 0);
            for (int s = 0; s < 8; s++) { int ap = (s >> 2) & 1, ac = (s >> 1) & 1, f = s & 1; int pi = AL[ap].IndexOf(p), ci = AL[ac].IndexOf(ct[j]); kk[s * 24 + q] = (((f == 1 ? ci + pi : ci - pi) % 26) + 26) % 26; }
        }
        Worker wk = new Worker(); wk.name = name; wk.variant = variant;
        int lastW = -1; int[][] cq = null, cr = null; int[] hc = null;
        while (true)
        {
            int i = Interlocked.Increment(ref nextCfg) - 1; if (i >= configs.Count) break;
            Config cf = configs[i];
            if (cf.w != lastW)
            {
                lastW = cf.w; List<int>[] lq = new List<int>[cf.w], lr = new List<int>[cf.w];
                for (int c = 0; c < cf.w; c++) { lq[c] = new List<int>(); lr[c] = new List<int>(); }
                for (int q = 0; q < 24; q++) { lq[g[q] % cf.w].Add(q); lr[g[q] % cf.w].Add(g[q] / cf.w); }
                cq = new int[cf.w][]; cr = new int[cf.w][]; hc = new int[cf.w];
                for (int c = 0; c < cf.w; c++) { cq[c] = lq[c].ToArray(); cr[c] = lr[c].ToArray(); hc[c] = (97 - c + cf.w - 1) / cf.w; }
            }
            wk.Run(cf, kk, cq, cr, hc, tol);
        }
        lock (lk) { NODES += wk.nodes; for (int c = 0; c < 25; c++) { H0[c] += wk.h0[c]; H1[c] += wk.h1[c]; } foreach (string h in wk.hits) if (HITS.Count < HITCAP) HITS.Add(h); }
    }
}
