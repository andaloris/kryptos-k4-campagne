// w20a.cs -- W20-A : Playfair + UNE transposition (P1, P2) ; Playfair + cle donnee par un MOT (P3). Test EXACT sur les digrammes connus.
// Role    : solveur de carre Playfair 6x6 (ou 5x5) par retour arriere, copie VERBATIM de work/W19-B/pf.cs (classe Solver),
//           plus les lots :
//             p1 : clair -> Playfair -> transposition ; D[j] = C[T[j]] ; digrammes (2k+o,2k+1+o) du clair connu : 11 par phase.
//             p2 : clair -> transposition -> Playfair ; Q[T[i]] = P[i] ; C = Playfair(Q) ; digrammes de Q entierement connus (>= minm).
//             p3 : cle periodique donnee par un MOT, apres Playfair (P3A, 6x6 et 5x5) ou avant (P3B, 6x6) ; formes de W19-B.
//             tableau : tableau SANS texte (cellules, distribution des digrammes en P2) ; dumpmc : famille MC + validation contre w5c.
// Usage   : w20a.exe p1|p2 FAM textes.txt prefixe fils delai_s [minm]     FAM = W5C | RALL | MC | ID
//           (p1/p2 : 7e argument optionnel = indice de la premiere permutation traitee, pour reprendre un lot interrompu par le delai)
//           w20a.exe p3 SOURCE textes.txt prefixe fils delai_s            SOURCE = THEM | DICT:a-b | ALL3 | FILE:liste_de_mots.txt
//           w20a.exe tableau sortie.tsv ;  w20a.exe dumpmc sortie.txt
// Entrees : textes.txt (lignes "id<TAB>texte97") ; fichiers de permutations de work/W15-R ; work/W4-K/mots.txt ; work/W9-L/mots.txt.
//           Mots connus codes en dur : EASTNORTHEAST en 21, BERLINCLOCK en 63 (0-indexe).
// Sorties : <prefixe>_cnt.tsv (comptes), <prefixe>_liste.txt (cellules coherentes des textes dont l'id ne commence pas par M), <prefixe>_log.txt.
//           Appels non resolus (budget 60 M noeuds) comptes a part (colonne non_resolues, ou suffixe uN).
using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Threading;
using System.Diagnostics;

class Solver
{
    public int n, nn, m;
    public int[] A = new int[16], B = new int[16], Cc = new int[16], Dd = new int[16];
    public int[] cellOf = new int[26];
    public int[] occ = new int[36];
    int[] stack = new int[64];
    int sp;
    int[] freq = new int[26];
    public long nodes, budget, totalNodes;

    public static void Rule(int n, int ca, int cb, out int oc, out int od)
    {
        int ra = ca / n, xa = ca % n, rb = cb / n, xb = cb % n;
        if (ra == rb) { oc = ra * n + (xa + 1) % n; od = rb * n + (xb + 1) % n; }
        else if (xa == xb) { oc = ((ra + 1) % n) * n + xa; od = ((rb + 1) % n) * n + xb; }
        else { oc = ra * n + xb; od = rb * n + xa; }
    }

    void Place(int l, int c) { cellOf[l] = c; occ[c] = l; stack[sp++] = l; }
    void Undo(int to) { while (sp > to) { int l = stack[--sp]; occ[cellOf[l]] = -1; cellOf[l] = -1; } }

    bool Force(int l, int cell, ref bool changed)
    {
        int cur = cellOf[l];
        if (cur >= 0) return cur == cell;
        if (occ[cell] >= 0) return false;
        Place(l, cell); changed = true; return true;
    }

    bool Propagate()
    {
        bool changed = true;
        while (changed)
        {
            changed = false;
            for (int i = 0; i < m; i++)
            {
                int ca = cellOf[A[i]], cb = cellOf[B[i]];
                if (ca >= 0 && cb >= 0)
                {
                    int oc, od; Rule(n, ca, cb, out oc, out od);
                    if (!Force(Cc[i], oc, ref changed)) return false;
                    if (!Force(Dd[i], od, ref changed)) return false;
                }
            }
        }
        return true;
    }

    // contrainte i, une entree vient d'etre placee, l'autre est placee : sorties compatibles ?
    bool OutOk(int i)
    {
        int oc, od; Rule(n, cellOf[A[i]], cellOf[B[i]], out oc, out od);
        int cur = cellOf[Cc[i]];
        if (cur >= 0) { if (cur != oc) return false; } else if (occ[oc] >= 0) return false;
        cur = cellOf[Dd[i]];
        if (cur >= 0) { if (cur != od) return false; } else if (occ[od] >= 0) return false;
        if (cellOf[Cc[i]] < 0 && cellOf[Dd[i]] < 0 && oc == od) return false;
        return true;
    }

    int CountCands(int i, int x)
    {
        int cnt = 0;
        for (int cell = 0; cell < nn; cell++)
        {
            if (occ[cell] >= 0) continue;
            int mk = sp; Place(x, cell);
            if (OutOk(i)) cnt++;
            Undo(mk);
        }
        return cnt;
    }

    int Search()
    {
        if (++nodes > budget) return 2;
        totalNodes++;
        int mark = sp;
        if (!Propagate()) { Undo(mark); return 0; }
        int best = -1, bestScore = 1 << 30;
        for (int i = 0; i < m; i++)
        {
            bool pa = cellOf[A[i]] >= 0, pb = cellOf[B[i]] >= 0;
            if (pa && pb) continue;
            int score;
            if (pa || pb)
            {
                int x = pa ? B[i] : A[i];
                score = CountCands(i, x);
                if (score == 0) { Undo(mark); return 0; }
            }
            else score = 1000 - 10 * ((cellOf[Cc[i]] >= 0 ? 1 : 0) + (cellOf[Dd[i]] >= 0 ? 1 : 0)) - 3 * (freq[A[i]] + freq[B[i]] + freq[Cc[i]] + freq[Dd[i]]);
            if (score < bestScore) { bestScore = score; best = i; }
        }
        if (best < 0) return 1;
        bool over = false;
        bool qa = cellOf[A[best]] >= 0, qb = cellOf[B[best]] >= 0;
        if (qa || qb)
        {
            int x = qa ? B[best] : A[best];
            for (int cell = 0; cell < nn; cell++)
            {
                if (occ[cell] >= 0) continue;
                int mk = sp; Place(x, cell);
                if (OutOk(best))
                {
                    int r = Search();
                    if (r == 1) return 1;
                    if (r == 2) over = true;
                }
                Undo(mk);
            }
        }
        else
        {
            int x = A[best], y = B[best];
            bool first = (sp == 0);
            for (int cx = 0; cx < nn; cx++)
            {
                if (occ[cx] >= 0) continue;
                if (first && cx != 0) break;
                int mx = sp; Place(x, cx);
                for (int cy = 0; cy < nn; cy++)
                {
                    if (occ[cy] >= 0) continue;
                    int my = sp; Place(y, cy);
                    int r = Search();
                    if (r == 1) return 1;
                    if (r == 2) over = true;
                    Undo(my);
                }
                Undo(mx);
            }
        }
        Undo(mark);
        return over ? 2 : 0;
    }

    // 1 = SAT (cellOf rempli), 0 = UNSAT, 2 = budget depasse
    public int Solve(int n_, int m_, int[] a, int[] b, int[] c, int[] d, long bud)
    {
        n = n_; nn = n * n; m = m_;
        for (int i = 0; i < m; i++) { A[i] = a[i]; B[i] = b[i]; Cc[i] = c[i]; Dd[i] = d[i]; }
        for (int l = 0; l < 26; l++) cellOf[l] = -1;
        for (int i = 0; i < nn; i++) occ[i] = -1;
        for (int l = 0; l < 26; l++) freq[l] = 0;
        for (int i = 0; i < m; i++) { freq[A[i]]++; freq[B[i]]++; freq[Cc[i]]++; freq[Dd[i]]++; }
        sp = 0; nodes = 0; budget = bud;
        int r = Search();
        if (r == 1)
        {
            for (int i = 0; i < m; i++)
            {
                int oc, od; Rule(n, cellOf[A[i]], cellOf[B[i]], out oc, out od);
                if (cellOf[Cc[i]] != oc || cellOf[Dd[i]] != od) throw new Exception("auto-verification solveur echouee");
            }
        }
        return r;
    }

    public string SquareString()
    {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < nn; i++)
        {
            if (i > 0 && i % n == 0) sb.Append('/');
            sb.Append(occ[i] >= 0 ? (char)('A' + occ[i]) : '.');
        }
        return sb.ToString();
    }
}


class Prog
{
    static string[] TABS = { "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KRYPTOSABCDEFGHIJLMNQUVWXZ" };
    static string[] TABN = { "std", "kry" };
    static int[][] RK = new int[2][];
    static int[][] LT = new int[2][];
    static int[] KN = new int[97];
    static int[][] DIGS = new int[2][];
    static string[] ids;
    static int[][] txt;
    static int T;
    static long budget = 60000000;
    static object lk = new object();
    static List<string> liste = new List<string>();
    static long solverCalls = 0, solverNodes = 0, unresolvedCalls = 0;
    static Stopwatch sw = new Stopwatch();
    static double deadline = 0;
    static string W = "C:/Users/utilisateur/Desktop/k4-campagne/work/";

    // famille de permutations courante (T[i] = position d'arrivee de la lettre de position i)
    static List<string> pn = new List<string>();
    static List<byte[]> pp = new List<byte[]>();

    static void Init()
    {
        for (int t = 0; t < 2; t++)
        {
            RK[t] = new int[26]; LT[t] = new int[26];
            for (int r = 0; r < 26; r++) { int l = TABS[t][r] - 'A'; RK[t][l] = r; LT[t][r] = l; }
        }
        for (int i = 0; i < 97; i++) KN[i] = -1;
        string z1 = "EASTNORTHEAST", z2 = "BERLINCLOCK";
        for (int i = 0; i < z1.Length; i++) KN[21 + i] = z1[i] - 'A';
        for (int i = 0; i < z2.Length; i++) KN[63 + i] = z2[i] - 'A';
        for (int ph = 0; ph < 2; ph++)
        {
            List<int> l = new List<int>();
            for (int s = ph; s + 1 <= 96; s += 2) if (KN[s] >= 0 && KN[s + 1] >= 0) l.Add(s);
            DIGS[ph] = l.ToArray();
        }
    }

    // ------------------------------------------------------------ filtre + test (copie de W19-B)
    static bool Filter(int m, int[] a, int[] b, int[] c, int[] d)
    {
        for (int i = 0; i < m; i++)
            if (a[i] == b[i] || c[i] == d[i] || a[i] == c[i] || b[i] == d[i]) return false;
        for (int i = 0; i < m; i++)
            for (int j = i + 1; j < m; j++)
            {
                if (a[i] == a[j] && b[i] == b[j]) { if (c[i] != c[j] || d[i] != d[j]) return false; }
                else if (c[i] == c[j] && d[i] == d[j]) return false;
                if (a[i] == b[j] && b[i] == a[j]) { if (c[i] != d[j] || d[i] != c[j]) return false; }
                else if (c[i] == d[j] && d[i] == c[j]) return false;
            }
        return true;
    }
    static int PopCount(int x) { int c = 0; while (x != 0) { x &= x - 1; c++; } return c; }

    // 1 coherent, 0 non, 2 non resolu
    static int Test(Solver s, int n, int m, int[] a, int[] b, int[] c, int[] d, int extraMask, out string sq)
    {
        sq = null;
        int mask = extraMask;
        for (int i = 0; i < m; i++) mask |= (1 << a[i]) | (1 << b[i]) | (1 << c[i]) | (1 << d[i]);
        if (PopCount(mask) > n * n) return 0;
        if (m == 0) return 1;
        if (!Filter(m, a, b, c, d)) return 0;
        int r = s.Solve(n, m, a, b, c, d, budget);
        Interlocked.Increment(ref solverCalls);
        Interlocked.Add(ref solverNodes, s.nodes);
        if (r == 1) sq = s.SquareString();
        if (r == 2) Interlocked.Increment(ref unresolvedCalls);
        return r;
    }

    // ------------------------------------------------------------ familles de permutations
    static void LoadFile(string path, List<string> nm, List<byte[]> pm)
    {
        foreach (string ln in File.ReadLines(path))
        {
            if (ln.Length == 0) continue;
            string[] f = ln.Split('\t');
            string[] v = f[2].Split(' ');
            if (v.Length != 97) throw new Exception("perm de longueur " + v.Length + " : " + f[0]);
            byte[] p = new byte[97];
            for (int i = 0; i < 97; i++) p[i] = (byte)int.Parse(v[i]);
            nm.Add(f[0]); pm.Add(p);
        }
    }
    static string PKey(byte[] p) { return Convert.ToBase64String(p); }
    static void Dedupe(List<string> nm, List<byte[]> pm, out long nread)
    {
        nread = nm.Count;
        HashSet<string> seen = new HashSet<string>();
        List<string> n2 = new List<string>(); List<byte[]> p2 = new List<byte[]>();
        for (int i = 0; i < nm.Count; i++)
            if (seen.Add(PKey(pm[i]))) { n2.Add(nm[i]); p2.Add(pm[i]); }
        nm.Clear(); nm.AddRange(n2); pm.Clear(); pm.AddRange(p2);
    }
    static byte[] Inverse(byte[] t) { byte[] r = new byte[97]; for (int i = 0; i < 97; i++) r[t[i]] = (byte)i; return r; }

    // transposition par colonnes du mot w : ordre des colonnes = indices tries par (lettre, indice)
    static byte[] Columnar(string w, int sens)
    {
        int wd = w.Length;
        int[] ord = new int[wd]; for (int i = 0; i < wd; i++) ord[i] = i;
        Array.Sort(ord, (x, y) => { int c = w[x].CompareTo(w[y]); return c != 0 ? c : x.CompareTo(y); });
        int[] len = new int[wd]; for (int c = 0; c < wd; c++) len[c] = 97 / wd + (c < 97 % wd ? 1 : 0);
        int[] start = new int[wd]; int acc = 0;
        for (int k = 0; k < wd; k++) { start[ord[k]] = acc; acc += len[ord[k]]; }
        byte[] t = new byte[97];
        for (int i = 0; i < 97; i++)
        {
            int c = i % wd, r = i / wd;
            int rank = sens == 0 ? r : len[c] - 1 - r;
            t[i] = (byte)(start[c] + rank);
        }
        return t;
    }
    static string OrdStr(string w)
    {
        int wd = w.Length;
        int[] ord = new int[wd]; for (int i = 0; i < wd; i++) ord[i] = i;
        Array.Sort(ord, (x, y) => { int c = w[x].CompareTo(w[y]); return c != 0 ? c : x.CompareTo(y); });
        StringBuilder sb = new StringBuilder(); foreach (int o in ord) sb.Append(o); return sb.ToString();
    }
    static List<string> ThemWords()
    {
        List<string> r = new List<string>();
        foreach (string ln in File.ReadLines(W + "W4-K/mots.txt")) { string w = ln.Trim().ToUpper(); if (w.Length > 0) r.Add(w); }
        return r;
    }
    static void BuildMC(List<string> nm, List<byte[]> pm, out long nread)
    {
        foreach (string w in ThemWords())
            for (int sens = 0; sens < 2; sens++)
            {
                byte[] t = Columnar(w, sens);
                nm.Add("mc:" + w + "_sens=" + sens + "_direct"); pm.Add(t);
                nm.Add("mc:" + w + "_sens=" + sens + "_inverse"); pm.Add(Inverse(t));
            }
        Dedupe(nm, pm, out nread);
    }
    static long LoadFamily(string fam)
    {
        pn.Clear(); pp.Clear(); long nread = 0;
        if (fam == "W5C") { LoadFile(W + "W15-R/w5c.txt", pn, pp); Dedupe(pn, pp, out nread); }
        else if (fam == "RALL")
        {
            LoadFile(W + "W15-R/route.txt", pn, pp); LoadFile(W + "W15-R/rail.txt", pn, pp); LoadFile(W + "W15-R/rot.txt", pn, pp);
            Dedupe(pn, pp, out nread);
        }
        else if (fam == "MC") BuildMC(pn, pp, out nread);
        else if (fam == "ID") { byte[] p = new byte[97]; for (int i = 0; i < 97; i++) p[i] = (byte)i; pn.Add("identite"); pp.Add(p); nread = 1; }
        else throw new Exception("famille inconnue " + fam);
        return nread;
    }

    // ------------------------------------------------------------ digrammes selon le mode
    // P1 : a,b = clair connu en s,s+1 ; c,d = C[T[s]], C[T[s+1]]
    // P2 : Q connu en u si u = T[i] avec i connu ; digramme (s,s+1) utilisable si Q connu en s et s+1 ; c,d = C[s], C[s+1]
    // renvoie m ; remplit a,b (lettres) et q0,q1 (positions de C a lire)
    static int Digs(int mode, byte[] t, int ph, int[] a, int[] b, int[] q0, int[] q1, int[] knownQ)
    {
        int m = 0;
        if (mode == 1)
        {
            foreach (int s in DIGS[ph]) { a[m] = KN[s]; b[m] = KN[s + 1]; q0[m] = t[s]; q1[m] = t[s + 1]; m++; }
        }
        else
        {
            for (int u = 0; u < 97; u++) knownQ[u] = -1;
            for (int i = 0; i < 97; i++) if (KN[i] >= 0) knownQ[t[i]] = KN[i];
            for (int s = ph; s + 1 <= 96; s += 2)
                if (knownQ[s] >= 0 && knownQ[s + 1] >= 0) { a[m] = knownQ[s]; b[m] = knownQ[s + 1]; q0[m] = s; q1[m] = s + 1; m++; }
        }
        return m;
    }

    // ------------------------------------------------------------ modes P1 / P2
    static int[,] cohC, unrC; // [t, m]
    static long[,] testedC;   // [ph, m] cellules testees (text-independant)
    static int[] done;
    static int nperm, minm, nextJob;
    static int pmode;
    static string famName;

    static void WorkerP()
    {
        Solver s = new Solver();
        int[] a = new int[16], b = new int[16], c = new int[16], d = new int[16], q0 = new int[16], q1 = new int[16], kq = new int[97];
        int[,] lc = new int[T, 17]; int[,] lu = new int[T, 17]; long[,] lt = new long[2, 17];
        List<string> ll = new List<string>();
        while (true)
        {
            int j = Interlocked.Increment(ref nextJob) - 1;
            if (j >= nperm) break;
            if (deadline > 0 && sw.Elapsed.TotalSeconds > deadline) continue;
            byte[] tp = pp[j];
            for (int ph = 0; ph < 2; ph++)
            {
                int m = Digs(pmode, tp, ph, a, b, q0, q1, kq);
                if (m < minm) continue;
                lt[ph, m]++;
                for (int t = 0; t < T; t++)
                {
                    int[] C = txt[t];
                    for (int i = 0; i < m; i++) { c[i] = C[q0[i]]; d[i] = C[q1[i]]; }
                    string sq;
                    int r = Test(s, 6, m, a, b, c, d, 0, out sq);
                    if (r == 1)
                    {
                        lc[t, m]++;
                        if (!ids[t].StartsWith("M")) ll.Add(famName + "\t" + pn[j] + "\t" + ph + "\t" + m + "\t" + ids[t] + "\t" + sq);
                    }
                    else if (r == 2) lu[t, m]++;
                }
            }
            done[j] = 1;
        }
        lock (lk)
        {
            for (int t = 0; t < T; t++) for (int m = 0; m <= 16; m++) { cohC[t, m] += lc[t, m]; unrC[t, m] += lu[t, m]; }
            for (int ph = 0; ph < 2; ph++) for (int m = 0; m <= 16; m++) testedC[ph, m] += lt[ph, m];
            liste.AddRange(ll);
        }
    }

    static void LoadTexts(string tf)
    {
        List<string> idl = new List<string>(); List<int[]> tl = new List<int[]>();
        foreach (string ln in File.ReadAllLines(tf))
        {
            if (ln.Trim().Length == 0) continue;
            string[] f = ln.Split('\t');
            string tx = f[1].Trim();
            if (tx.Length != 97) throw new Exception("longueur " + tx.Length + " pour " + f[0]);
            int[] v = new int[97]; for (int i = 0; i < 97; i++) { v[i] = tx[i] - 'A'; if (v[i] < 0 || v[i] > 25) throw new Exception("lettre invalide " + f[0]); }
            idl.Add(f[0]); tl.Add(v);
        }
        ids = idl.ToArray(); txt = tl.ToArray(); T = ids.Length;
    }

    static void RunP(string[] args)
    {
        // p1|p2 FAM textes prefixe fils delai [minm]
        pmode = args[0] == "p1" ? 1 : 2;
        famName = args[1];
        long nread = LoadFamily(famName);
        LoadTexts(args[2]);
        string prefix = args[3];
        int threads = Math.Min(3, int.Parse(args[4]));
        deadline = double.Parse(args[5], System.Globalization.CultureInfo.InvariantCulture);
        minm = pmode == 1 ? 0 : 6; if (args.Length > 6) minm = int.Parse(args[6]);
        int startIdx = args.Length > 7 ? int.Parse(args[7]) : 0;
        nperm = pp.Count; done = new int[nperm]; nextJob = startIdx;
        cohC = new int[T, 17]; unrC = new int[T, 17]; testedC = new long[2, 17];
        Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
        sw.Start();
        Thread[] th = new Thread[threads];
        for (int i = 0; i < threads; i++) { th[i] = new Thread(WorkerP); th[i].Priority = ThreadPriority.BelowNormal; th[i].Start(); }
        for (int i = 0; i < threads; i++) th[i].Join();
        sw.Stop();
        int nd = 0; for (int j = 0; j < nperm; j++) nd += done[j];
        StringBuilder sb = new StringBuilder();
        sb.Append("texte\tm\tcellules_testees\tcoherentes\tnon_resolues\n");
        for (int t = 0; t < T; t++)
            for (int m = 0; m <= 16; m++)
            {
                long tested = testedC[0, m] + testedC[1, m];
                if (tested > 0) sb.Append(ids[t] + "\t" + m + "\t" + tested + "\t" + cohC[t, m] + "\t" + unrC[t, m] + "\n");
            }
        File.WriteAllText(prefix + "_cnt.tsv", sb.ToString());
        File.WriteAllLines(prefix + "_liste.txt", liste.ToArray());
        string log = "mode=" + args[0] + " famille=" + famName + " lues=" + nread + " distinctes=" + nperm + " T_faites=" + nd + " textes=" + T + " minm=" + minm + " debut=" + startIdx +
            " appels_solveur=" + solverCalls + " noeuds=" + solverNodes + " appels_non_resolus=" + unresolvedCalls +
            " temps_s=" + sw.Elapsed.TotalSeconds.ToString("F1", System.Globalization.CultureInfo.InvariantCulture) + " fils=" + threads + " budget=" + budget;
        File.WriteAllText(prefix + "_log.txt", log + "\n");
        Console.WriteLine(log);
    }

    // tableau SANS texte : P1 (cellules) et P2 (distribution du nombre de digrammes par phase)
    static void Tableau(string outfile)
    {
        StringBuilder sb = new StringBuilder();
        sb.Append("lot\tfamille\tphase\tdistinctes\tlues\tm\tcellules\n");
        string[] fams = { "W5C", "RALL", "MC" };
        int[] a = new int[16], b = new int[16], q0 = new int[16], q1 = new int[16], kq = new int[97];
        foreach (string fam in fams)
        {
            long nread = LoadFamily(fam);
            sb.Append("P1\t" + fam + "\t0+1\t" + pp.Count + "\t" + nread + "\t11\t" + (2L * pp.Count) + "\n");
            long[,] dist = new long[2, 17];
            for (int j = 0; j < pp.Count; j++)
                for (int ph = 0; ph < 2; ph++)
                { int m = Digs(2, pp[j], ph, a, b, q0, q1, kq); dist[ph, m]++; }
            for (int ph = 0; ph < 2; ph++)
                for (int m = 0; m <= 16; m++) if (dist[ph, m] > 0) sb.Append("P2\t" + fam + "\t" + ph + "\t" + pp.Count + "\t" + nread + "\t" + m + "\t" + dist[ph, m] + "\n");
        }
        File.WriteAllText(outfile, sb.ToString());
        Console.WriteLine(sb.ToString());
    }

    // sauvegarde de la famille MC (pour comparaison avec Node) et validation contre w5c
    static void DumpMC(string outfile)
    {
        long nread = LoadFamily("MC");
        StringBuilder sb = new StringBuilder();
        for (int j = 0; j < pp.Count; j++) { sb.Append(pn[j] + "\t0\t"); for (int i = 0; i < 97; i++) { if (i > 0) sb.Append(' '); sb.Append(pp[j][i]); } sb.Append('\n'); }
        File.WriteAllText(outfile, sb.ToString());
        Console.WriteLine("MC lues=" + nread + " distinctes=" + pp.Count);
        // validation w5c : mots de 8 lettres au plus
        Dictionary<string, string> w5 = new Dictionary<string, string>();
        foreach (string ln in File.ReadLines(W + "W15-R/w5c.txt"))
        {
            string[] f = ln.Split('\t'); string nm = f[0]; int h = nm.IndexOf('#'); if (h >= 0) nm = nm.Substring(0, h);
            if (nm.StartsWith("colonnes_")) w5[nm] = f[2];
        }
        int ok = 0, bad = 0, tot = 0, missing = 0;
        foreach (string w in ThemWords())
        {
            if (w.Length > 8) continue;
            for (int sens = 0; sens < 2; sens++)
            {
                byte[] t = Columnar(w, sens);
                for (int di = 0; di < 2; di++)
                {
                    byte[] x = di == 0 ? t : Inverse(t);
                    string key = "colonnes_w=" + w.Length + "_ordre=" + OrdStr(w) + "_sens=" + sens + (di == 0 ? "_direct" : "_inverse");
                    tot++;
                    string v;
                    if (!w5.TryGetValue(key, out v)) { missing++; continue; }
                    StringBuilder s2 = new StringBuilder(); for (int i = 0; i < 97; i++) { if (i > 0) s2.Append(' '); s2.Append(x[i]); }
                    if (s2.ToString() == v) ok++; else bad++;
                }
            }
        }
        Console.WriteLine("validation MC vs w5c (mots <= 8 lettres) : total=" + tot + " identiques=" + ok + " differents=" + bad + " absents=" + missing);
    }

    // ------------------------------------------------------------ P3
    static List<string> words = new List<string>();
    static int lenMin, lenMax;
    static int[] cohP3, unrP3;
    static int nextW;
    static string lotName;
    static int[] listCount;

    static string SysId(int sys, int p)
    {
        if (sys < 16)
        {
            int sq = (sys & 1) == 0 ? 6 : 5; int ph = (sys >> 1) & 1; int form = (sys >> 2) & 1; int tab = (sys >> 3) & 1;
            return "P3A|T=" + TABN[tab] + "|form=" + (form == 0 ? "C-k" : "k-C") + "|p=" + p + "|ph=" + ph + "|sq=" + sq;
        }
        else
        {
            int s2 = sys - 16; int ph = s2 & 1; int form = (s2 >> 1) & 1; int tab = (s2 >> 2) & 1;
            return "P3B|T=" + TABN[tab] + "|form=" + (form == 0 ? "P+k" : "k-P") + "|p=" + p + "|ph=" + ph + "|sq=6";
        }
    }

    static void WorkerW()
    {
        Solver s = new Solver();
        int[] a = new int[16], b = new int[16], c = new int[16], d = new int[16];
        int[] k = new int[64];
        List<string> ll = new List<string>();
        while (true)
        {
            int j = Interlocked.Increment(ref nextW) - 1;
            if (j >= words.Count) break;
            if (deadline > 0 && sw.Elapsed.TotalSeconds > deadline) { done[j] = -1; continue; }
            string w = words[j]; int p = w.Length;
            int cb = (p - lenMin) * 24;
            for (int tab = 0; tab < 2; tab++)
            {
                for (int i = 0; i < p; i++) k[i] = RK[tab][w[i] - 'A'];
                for (int form = 0; form < 2; form++)
                    for (int ph = 0; ph < 2; ph++)
                    {
                        int[] dg = DIGS[ph]; int m = dg.Length;
                        // ----- apres Playfair : D = C - k (form 0) ou k - C (form 1)
                        for (int t = 0; t < T; t++)
                        {
                            int[] C = txt[t];
                            for (int jj = 0; jj < m; jj++)
                            {
                                int p0 = dg[jj], p1 = p0 + 1;
                                a[jj] = KN[p0]; b[jj] = KN[p1];
                                int r0 = RK[tab][C[p0]], r1 = RK[tab][C[p1]];
                                if (form == 0) { c[jj] = LT[tab][(r0 - k[p0 % p] + 26) % 26]; d[jj] = LT[tab][(r1 - k[p1 % p] + 26) % 26]; }
                                else { c[jj] = LT[tab][(k[p0 % p] - r0 + 26) % 26]; d[jj] = LT[tab][(k[p1 % p] - r1 + 26) % 26]; }
                            }
                            if (!Filter(m, a, b, c, d)) continue;
                            int mask5 = 0;
                            int lone = (ph == 0) ? 96 : 0;
                            for (int i = 0; i < 97; i++)
                            {
                                if (i == lone) continue;
                                int r = RK[tab][C[i]]; int kk = k[i % p];
                                int rr = (form == 0) ? (r - kk + 26) % 26 : (kk - r + 26) % 26;
                                mask5 |= 1 << LT[tab][rr];
                            }
                            for (int n = 6; n >= 5; n--)
                            {
                                string sq;
                                int r2 = Test(s, n, m, a, b, c, d, n == 5 ? mask5 : 0, out sq);
                                int sys = ((tab * 2 + form) * 2 + ph) * 2 + (n == 6 ? 0 : 1);
                                if (r2 == 1)
                                {
                                    Interlocked.Increment(ref cohP3[(cb + sys) * T + t]);
                                    if (!ids[t].StartsWith("M")) ll.Add(lotName + "\t" + SysId(sys, p) + "\t" + ids[t] + "\t" + w + "\t" + sq);
                                }
                                else if (r2 == 2) Interlocked.Increment(ref unrP3[(cb + sys) * T + t]);
                            }
                        }
                        // ----- avant Playfair : P' = P + k (form 0) ou k - P (form 1) ; 6x6
                        for (int jj = 0; jj < m; jj++)
                        {
                            int p0 = dg[jj], p1 = p0 + 1;
                            int r0 = RK[tab][KN[p0]], r1 = RK[tab][KN[p1]];
                            if (form == 0) { a[jj] = LT[tab][(r0 + k[p0 % p]) % 26]; b[jj] = LT[tab][(r1 + k[p1 % p]) % 26]; }
                            else { a[jj] = LT[tab][(k[p0 % p] - r0 + 26) % 26]; b[jj] = LT[tab][(k[p1 % p] - r1 + 26) % 26]; }
                        }
                        bool dbl = false; for (int jj = 0; jj < m; jj++) if (a[jj] == b[jj]) dbl = true;
                        int sysb = 16 + (tab * 2 + form) * 2 + ph;
                        if (!dbl)
                            for (int t = 0; t < T; t++)
                            {
                                int[] C = txt[t];
                                for (int jj = 0; jj < m; jj++) { c[jj] = C[dg[jj]]; d[jj] = C[dg[jj] + 1]; }
                                string sq;
                                int r2 = Test(s, 6, m, a, b, c, d, 0, out sq);
                                if (r2 == 1)
                                {
                                    Interlocked.Increment(ref cohP3[(cb + sysb) * T + t]);
                                    if (!ids[t].StartsWith("M")) ll.Add(lotName + "\t" + SysId(sysb, p) + "\t" + ids[t] + "\t" + w + "\t" + sq);
                                }
                                else if (r2 == 2) Interlocked.Increment(ref unrP3[(cb + sysb) * T + t]);
                            }
                    }
            }
            done[j] = 1;
        }
        lock (lk) { liste.AddRange(ll); }
    }

    static void RunP3(string[] args)
    {
        // p3 SOURCE textes prefixe fils delai   SOURCE = THEM | DICT:a-b | ALL3
        string src = args[1]; lotName = src;
        LoadTexts(args[2]);
        string prefix = args[3];
        int threads = Math.Min(3, int.Parse(args[4]));
        deadline = double.Parse(args[5], System.Globalization.CultureInfo.InvariantCulture);
        words.Clear();
        if (src == "THEM") words.AddRange(ThemWords());
        else if (src == "ALL3")
        {
            for (int p = 1; p <= 3; p++)
            {
                int nk = 1; for (int i = 0; i < p; i++) nk *= 26;
                for (int x = 0; x < nk; x++) { char[] ch = new char[p]; int y = x; for (int i = 0; i < p; i++) { ch[i] = (char)('A' + y % 26); y /= 26; } words.Add(new string(ch)); }
            }
        }
        else if (src.StartsWith("FILE:"))
        {
            foreach (string ln in File.ReadAllLines(src.Substring(5))) { string w = ln.Trim(); if (w.Length > 0) words.Add(w); }
            words = words.Select2();
        }
        else if (src.StartsWith("DICT:"))
        {
            string[] r = src.Substring(5).Split('-'); int l1 = int.Parse(r[0]), l2 = int.Parse(r[1]);
            HashSet<string> th = new HashSet<string>(ThemWords());
            foreach (string ln in File.ReadLines(W + "W9-L/mots.txt"))
            {
                int tb = ln.IndexOf('\t'); string w = (tb >= 0 ? ln.Substring(0, tb) : ln).Trim();
                if (w.Length < l1 || w.Length > l2) continue;
                if (th.Contains(w)) continue;
                words.Add(w);
            }
            // ordre de lecture : fichier, longueur croissante (tri stable)
            words = words.Select2();
        }
        else throw new Exception("source inconnue");
        lenMin = 99; lenMax = 0; foreach (string w in words) { lenMin = Math.Min(lenMin, w.Length); lenMax = Math.Max(lenMax, w.Length); }
        cohP3 = new int[(lenMax - lenMin + 1) * 24 * T]; unrP3 = new int[(lenMax - lenMin + 1) * 24 * T];
        done = new int[words.Count]; nextW = 0;
        Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
        sw.Start();
        Thread[] th2 = new Thread[threads];
        for (int i = 0; i < threads; i++) { th2[i] = new Thread(WorkerW); th2[i].Priority = ThreadPriority.BelowNormal; th2[i].Start(); }
        for (int i = 0; i < threads; i++) th2[i].Join();
        sw.Stop();
        int nd = 0, nn = 0; int[] wl = new int[100]; int[] wd = new int[100];
        for (int j = 0; j < words.Count; j++) { wl[words[j].Length]++; if (done[j] == 1) { nd++; wd[words[j].Length]++; } else nn++; }
        StringBuilder sb = new StringBuilder();
        sb.Append("id\tmots_faits");
        for (int t = 0; t < T; t++) sb.Append("\t" + ids[t]);
        sb.Append("\n");
        for (int p = lenMin; p <= lenMax; p++)
            for (int sys = 0; sys < 24; sys++)
            {
                if (wl[p] == 0) continue;
                sb.Append(SysId(sys, p) + "\t" + wd[p]);
                int cb = (p - lenMin) * 24 + sys;
                for (int t = 0; t < T; t++) sb.Append("\t" + cohP3[cb * T + t] + (unrP3[cb * T + t] > 0 ? "u" + unrP3[cb * T + t] : ""));
                sb.Append("\n");
            }
        File.WriteAllText(prefix + "_cnt.tsv", sb.ToString());
        File.WriteAllLines(prefix + "_liste.txt", liste.ToArray());
        StringBuilder lg = new StringBuilder();
        lg.Append("mode=p3 source=" + src + " mots=" + words.Count + " faits=" + nd + " nonfaits=" + nn + " textes=" + T + " appels_solveur=" + solverCalls + " noeuds=" + solverNodes + " appels_non_resolus=" + unresolvedCalls +
            " temps_s=" + sw.Elapsed.TotalSeconds.ToString("F1", System.Globalization.CultureInfo.InvariantCulture) + " fils=" + threads + " budget=" + budget);
        lg.Append(" par_longueur(faits/total)=");
        for (int p = lenMin; p <= lenMax; p++) if (wl[p] > 0) lg.Append(p + ":" + wd[p] + "/" + wl[p] + " ");
        File.WriteAllText(prefix + "_log.txt", lg.ToString() + "\n");
        Console.WriteLine(lg.ToString());
    }

    static void Main(string[] args)
    {
        Init();
        if (args[0] == "tableau") { Tableau(args[1]); return; }
        if (args[0] == "dumpmc") { DumpMC(args[1]); return; }
        if (args[0] == "p1" || args[0] == "p2") { RunP(args); return; }
        if (args[0] == "p3") { RunP3(args); return; }
        throw new Exception("mode inconnu");
    }
}

static class Ext
{
    // tri stable par longueur croissante
    public static List<string> Select2(this List<string> l)
    {
        List<KeyValuePair<int, string>> kv = new List<KeyValuePair<int, string>>();
        for (int i = 0; i < l.Count; i++) kv.Add(new KeyValuePair<int, string>(i, l[i]));
        kv.Sort((x, y) => { int c = x.Value.Length.CompareTo(y.Value.Length); return c != 0 ? c : x.Key.CompareTo(y.Key); });
        List<string> r = new List<string>(); foreach (var e in kv) r.Add(e.Value); return r;
    }
}
