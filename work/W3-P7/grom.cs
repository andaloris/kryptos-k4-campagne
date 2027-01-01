using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Threading;

// W3-P7 : Gromark generalisee, deux alphabets, un dans la famille mot-cle (a l'endroit ou renverse), l'autre libre.
// Usage : grom.exe search <ct|K4> <bmin> <bmax> <cap> <out>
//         grom.exe witness <side P|C> <b> <L> <rule 1|2> <seed>
class G
{
    static string K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
    static string WPT = "THEMESSAGEISHIDDENFAREASTNORTHEASTOFTHEGARDENBYTHEOLDWALLUNDERABERLINCLOCKWHICHCHIMESEVERYHOURNOW";
    static int[] cpos; static int[] cp; static int[] cc; // 0-indexed positions, plain letter, cipher letter
    static int NE;
    // tree
    static int[] tU, tV, tE; static int nT;     // assign pot[tV] from pot[tU] via edge tE
    static int[] roots;
    static int[] ntE; static int nNT;           // non-tree edges
    static int[] pairA, pairB; static int nPair; // same-side same-component pairs (injectivity, both free)
    static int[] vpA, vpB; static int nVP;       // P vector (anchor, other) node ids
    static int[] vcA, vcB; static int nVC;
    static int[] pLet, cLet;                     // distinct crib letters
    static Dictionary<long, List<int>> tabP = new Dictionary<long, List<int>>();
    static Dictionary<long, List<int>> tabC = new Dictionary<long, List<int>>();
    static List<string> alphW = new List<string>();
    static List<int[]> alphIdx = new List<int[]>(); // id = 2*i+rev -> idx[letter]
    static int maxPos;

    static void Setup(string ct)
    {
        int[] p1 = { 22, 64 }; string[] w = { "EASTNORTHEAST", "BERLINCLOCK" };
        var lp = new List<int>(); var lpl = new List<int>(); var lcl = new List<int>();
        for (int s = 0; s < 2; s++) for (int j = 0; j < w[s].Length; j++)
            { int q = p1[s] - 1 + j; lp.Add(q); lpl.Add(w[s][j] - 'A'); lcl.Add(ct[q] - 'A'); }
        cpos = lp.ToArray(); cp = lpl.ToArray(); cc = lcl.ToArray(); NE = cpos.Length;
        maxPos = 0; foreach (int q in cpos) if (q > maxPos) maxPos = q;
        // graph nodes: P letter l -> l, C letter l -> 26+l
        var adj = new List<int>[52]; for (int i = 0; i < 52; i++) adj[i] = new List<int>();
        bool[] present = new bool[52];
        for (int e = 0; e < NE; e++) { adj[cp[e]].Add(e); adj[26 + cc[e]].Add(e); present[cp[e]] = true; present[26 + cc[e]] = true; }
        int[] comp = new int[52]; for (int i = 0; i < 52; i++) comp[i] = -1;
        bool[] used = new bool[NE];
        var TU = new List<int>(); var TV = new List<int>(); var TE = new List<int>(); var R = new List<int>();
        int nc = 0;
        for (int s = 0; s < 52; s++)
        {
            if (!present[s] || comp[s] >= 0) continue;
            R.Add(s); comp[s] = nc; var qu = new Queue<int>(); qu.Enqueue(s);
            while (qu.Count > 0)
            {
                int u = qu.Dequeue();
                foreach (int e in adj[u])
                {
                    int v = (u < 26) ? 26 + cc[e] : cp[e];
                    if (comp[v] < 0) { comp[v] = nc; used[e] = true; TU.Add(u); TV.Add(v); TE.Add(e); qu.Enqueue(v); }
                }
            }
            nc++;
        }
        tU = TU.ToArray(); tV = TV.ToArray(); tE = TE.ToArray(); nT = tU.Length; roots = R.ToArray();
        var NT = new List<int>(); for (int e = 0; e < NE; e++) if (!used[e]) NT.Add(e);
        ntE = NT.ToArray(); nNT = ntE.Length;
        var PA = new List<int>(); var PB = new List<int>();
        var VPA = new List<int>(); var VPB = new List<int>(); var VCA = new List<int>(); var VCB = new List<int>();
        var PL = new List<int>(); var CL = new List<int>();
        for (int i = 0; i < 52; i++) if (present[i]) { if (i < 26) PL.Add(i); else CL.Add(i); }
        for (int c = 0; c < nc; c++)
        {
            int ap = -1, ac = -1;
            for (int i = 0; i < 52; i++)
            {
                if (!present[i] || comp[i] != c) continue;
                for (int j = i + 1; j < 52; j++) if (present[j] && comp[j] == c && ((i < 26) == (j < 26))) { PA.Add(i); PB.Add(j); }
                if (i < 26) { if (ap < 0) ap = i; else { VPA.Add(ap); VPB.Add(i); } }
                else { if (ac < 0) ac = i; else { VCA.Add(ac); VCB.Add(i); } }
            }
        }
        pairA = PA.ToArray(); pairB = PB.ToArray(); nPair = pairA.Length;
        vpA = VPA.ToArray(); vpB = VPB.ToArray(); nVP = vpA.Length; vcA = VCA.ToArray(); vcB = VCB.ToArray(); nVC = vcA.Length;
        pLet = PL.ToArray(); cLet = CL.ToArray();
        Console.WriteLine("Graphe : {0} composantes, {1} aretes d'arbre, {2} aretes hors arbre, {3} paires d'injectivite, vecteur P {4}, vecteur C {5}",
            nc, nT, nNT, nPair, nVP, nVC);
    }

    static void LoadAlph(string f)
    {
        foreach (string line in File.ReadAllLines(f))
        {
            string[] t = line.Split(' '); alphW.Add(t[0]); string a = t[1];
            for (int rev = 0; rev < 2; rev++)
            {
                int[] idx = new int[26];
                for (int i = 0; i < 26; i++) idx[a[i] - 'A'] = rev == 0 ? i : 25 - i;
                int id = alphIdx.Count; alphIdx.Add(idx);
                long kp = 0; for (int v = 0; v < nVP; v++) kp = kp * 26 + ((idx[vpB[v]] - idx[vpA[v]] + 26) % 26);
                long kc = 0; for (int v = 0; v < nVC; v++) kc = kc * 26 + ((idx[vcB[v] - 26] - idx[vcA[v] - 26] + 26) % 26);
                List<int> l;
                if (!tabP.TryGetValue(kp, out l)) { l = new List<int>(); tabP[kp] = l; } l.Add(id);
                if (!tabC.TryGetValue(kc, out l)) { l = new List<int>(); tabC[kc] = l; } l.Add(id);
            }
        }
        Console.WriteLine("Alphabets : {0} ; vecteurs P distincts {1}, C distincts {2}", alphIdx.Count, tabP.Count, tabC.Count);
    }

    static long gPrim, gFree, gSurv;
    static object lk = new object();
    static StreamWriter outW;

    static void Run(int b, int L, int rule, long n0, long n1, ref long prim, ref long free)
    {
        int[] k = new int[maxPos + 1];
        int[] pot = new int[52];
        for (long n = n0; n < n1; n++)
        {
            long t = n;
            for (int i = L - 1; i >= 0; i--) { k[i] = (int)(t % b); t /= b; }
            prim++;
            // generate to position 33 (0-indexed) then check cycle quickly via generic non-tree edges later
            for (int i = L; i <= maxPos; i++)
            {
                int s = rule == 1 ? k[i - L] + k[i - L + 1] : k[i - 1] + k[i - L];
                if (s >= b) s -= b; k[i] = s;
            }
            bool ok = true;
            for (int r = 0; r < roots.Length; r++) pot[roots[r]] = 0;
            for (int j = 0; j < nT; j++)
            {
                int e = tE[j]; int u = tU[j];
                if (u < 26) { int y = pot[u] + k[cpos[e]]; if (y >= 26) y -= 26; pot[tV[j]] = y; }
                else { int x = pot[u] - k[cpos[e]]; if (x < 0) x += 26; pot[tV[j]] = x; }
            }
            for (int j = 0; j < nNT; j++)
            {
                int e = ntE[j]; int d = pot[26 + cc[e]] - pot[cp[e]] - k[cpos[e]];
                d %= 26; if (d != 0) { ok = false; break; }
            }
            if (!ok) continue;
            for (int j = 0; j < nPair; j++) if (pot[pairA[j]] == pot[pairB[j]]) { ok = false; break; }
            if (!ok) continue;
            free++;
            long kp = 0; for (int v = 0; v < nVP; v++) { int d = pot[vpB[v]] - pot[vpA[v]]; if (d < 0) d += 26; kp = kp * 26 + d; }
            long kc = 0; for (int v = 0; v < nVC; v++) { int d = pot[vcB[v]] - pot[vcA[v]]; if (d < 0) d += 26; kc = kc * 26 + d; }
            List<int> l;
            if (tabP.TryGetValue(kp, out l))
                foreach (int id in l)
                {
                    int[] idx = alphIdx[id]; int used = 0; bool inj = true; int[] y = new int[26];
                    for (int e = 0; e < NE; e++) { int v = (idx[cp[e]] + k[cpos[e]]) % 26; y[cc[e]] = v; }
                    foreach (int c in cLet) { int bit = 1 << y[c - 26]; if ((used & bit) != 0) { inj = false; break; } used |= bit; }
                    if (inj) Report("P", b, L, rule, k, id);
                }
            if (tabC.TryGetValue(kc, out l))
                foreach (int id in l)
                {
                    int[] idx = alphIdx[id]; int used = 0; bool inj = true; int[] x = new int[26];
                    for (int e = 0; e < NE; e++) { int v = (idx[cc[e]] - k[cpos[e]] + 26) % 26; x[cp[e]] = v; }
                    foreach (int p in pLet) { int bit = 1 << x[p]; if ((used & bit) != 0) { inj = false; break; } used |= bit; }
                    if (inj) Report("C", b, L, rule, k, id);
                }
        }
    }

    static void Report(string side, int b, int L, int rule, int[] k, int id)
    {
        lock (lk)
        {
            gSurv++;
            string pr = ""; for (int i = 0; i < L; i++) pr += k[i] + (i < L - 1 ? "," : "");
            outW.WriteLine("{0} {1} {2} {3} {4} {5} {6}", side, b, L, rule, pr, alphW[id / 2], id % 2);
            outW.Flush();
        }
    }

    static void Main(string[] a)
    {
        Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
        string dir = @"C:\Users\utilisateur\Desktop\k4-campagne\work\W3-P7\";
        if (a[0] == "witness") { Witness(a[1], int.Parse(a[2]), int.Parse(a[3]), int.Parse(a[4]), int.Parse(a[5]), dir); return; }
        string ct = a[1] == "K4" ? K4 : a[1];
        int bmin = int.Parse(a[2]), bmax = int.Parse(a[3]); long cap = long.Parse(a[4]);
        Setup(ct); LoadAlph(dir + "alphabets.txt");
        outW = new StreamWriter(dir + a[5], true);
        var sw = Stopwatch.StartNew();
        long totP = 0, totF = 0;
        for (int b = bmin; b <= bmax; b++)
        {
            long bp = 0, bf = 0;
            for (int L = 2; ; L++)
            {
                long N = 1; for (int i = 0; i < L; i++) N *= b;
                if (N > cap) break;
                for (int rule = 1; rule <= 2; rule++)
                {
                    if (L == 2 && rule == 2) continue; // identique a R1 pour L=2
                    long[] pp = new long[2], ff = new long[2];
                    var th = new Thread[2];
                    for (int z = 0; z < 2; z++)
                    {
                        int zz = z; int bb = b, LL = L, rr = rule;
                        th[z] = new Thread(() => { long p = 0, f = 0; Run(bb, LL, rr, N * zz / 2, N * (zz + 1) / 2, ref p, ref f); pp[zz] = p; ff[zz] = f; });
                        th[z].Start();
                    }
                    th[0].Join(); th[1].Join();
                    bp += pp[0] + pp[1]; bf += ff[0] + ff[1];
                }
            }
            totP += bp; totF += bf;
            Console.WriteLine("b={0} amorces={1} survivants_libres={2} taux={3:E2} survivants_motcle_cumul={4} t={5:F0}s",
                b, bp, bf, (double)bf / bp, gSurv, sw.Elapsed.TotalSeconds);
        }
        Console.WriteLine("TOTAL amorces={0} libres={1} motcle={2}", totP, totF, gSurv);
        outW.Close();
    }

    static void Witness(string side, int b, int L, int rule, int seed, string dir)
    {
        var rnd = new Random(seed);
        string[] lines = File.ReadAllLines(dir + "alphabets.txt");
        string[] t = lines[rnd.Next(lines.Length)].Split(' ');
        string kw = t[1];
        char[] perm = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".ToCharArray();
        for (int i = 25; i > 0; i--) { int j = rnd.Next(i + 1); char c = perm[i]; perm[i] = perm[j]; perm[j] = c; }
        string AP = side == "P" ? kw : new string(perm);
        string AC = side == "P" ? new string(perm) : kw;
        int[] k = new int[97];
        for (int i = 0; i < L; i++) k[i] = rnd.Next(b);
        for (int i = L; i < 97; i++) k[i] = (rule == 1 ? k[i - L] + k[i - L + 1] : k[i - 1] + k[i - L]) % b;
        char[] ct = new char[97];
        for (int i = 0; i < 97; i++) ct[i] = AC[(AP.IndexOf(WPT[i]) + k[i]) % 26];
        string pr = ""; for (int i = 0; i < L; i++) pr += k[i] + (i < L - 1 ? "," : "");
        Console.WriteLine("WORD {0} AP {1} AC {2} primer {3}", t[0], AP, AC, pr);
        Console.WriteLine(new string(ct));
    }
}
