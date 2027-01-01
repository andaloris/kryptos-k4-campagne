// pf.cs -- W19-B : Playfair + UN etage aligne, test EXACT sur les digrammes des mots connus.
// Role   : lots B1 (Playfair puis autocle par le chiffre), B2 (Playfair puis cle periodique p<=3),
//          B3 (cle periodique p<=3 puis Playfair), regression (D=C), tableau sans texte. Voir plan.md pour les definitions exactes.
// Usage  : pf.exe MODE textes.txt prefixe_sortie fils delai_s
//          MODE = tableau | reg | b1 | b2 | b3 ; textes.txt = lignes "id<TAB>texte97" (ignore pour tableau) ;
//          fils <= 3 ; delai_s = secondes apres lesquelles aucun nouveau travail n'est lance (0 = pas de limite).
// Entrees: textes.txt. Mots connus codes en dur : EASTNORTHEAST en 21, BERLINCLOCK en 63 (0-indexe).
// Sorties: <prefixe>_<mode>.tsv (comptes par texte), <prefixe>_<mode>_liste.txt (cles/carres coherents des textes dont l'id ne commence pas par M),
//          <prefixe>_<mode>_log.txt. Valeur d'une case : "coh" ou "cohuNON_RESOLUS" ; "-" = non fait (delai).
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

class Cell
{
    public string id; public int tab, f, par, ph, sq, ncons;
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
    static List<Cell> cells = new List<Cell>();
    static int[] coh, unr; // [cell*T + t]
    static int T;
    static long budget = 60000000;
    static object lk = new object();
    static List<string> liste = new List<string>();
    static long solverCalls = 0, solverNodes = 0, unresolvedCalls = 0;
    static Stopwatch sw = new Stopwatch();
    static double deadline = 0;
    static int jobsTotal, jobsNext, jobsDone;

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

    // 1 coherent, 0 non, 2 non resolu. extraMask = lettres D connues hors digrammes (capacite 5x5).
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
        if (r == 2) { if (Interlocked.Increment(ref unresolvedCalls) <= 12) { StringBuilder db = new StringBuilder(); db.Append("n=" + n + " m=" + m + ":"); for (int i = 0; i < m; i++) db.Append(" " + (char)(65 + a[i]) + (char)(65 + b[i]) + ">" + (char)(65 + c[i]) + (char)(65 + d[i])); lock (lk) File.AppendAllText("unres_debug.txt", db.ToString() + "\n"); } }
        return r;
    }

    static string Rep(int tab, int[] k, int p)
    {
        StringBuilder sb = new StringBuilder();
        for (int j = 0; j < p; j++) sb.Append((char)('A' + LT[tab][k[j]]));
        return sb.ToString();
    }

    // ---------- B1 ----------
    static void EvalB1(Solver s, Cell ce, int t, out int cohc, out int unrc)
    {
        int[] C = txt[t];
        int tab = ce.tab, sg = ce.f, L = ce.par, ph = ce.ph, n = ce.sq;
        int[] D = new int[97];
        int mask = 0;
        int lone = (ph == 0) ? 96 : 0;
        for (int i = L; i < 97; i++)
        {
            int r = (RK[tab][C[i]] - sg * RK[tab][C[i - L]] + 52) % 26;
            D[i] = LT[tab][r];
            if (n == 5 && i != lone) mask |= 1 << D[i];
        }
        int m = 0; int[] a = new int[12], b = new int[12], c = new int[12], d = new int[12];
        foreach (int s0 in DIGS[ph])
        {
            if (s0 < L) continue;
            a[m] = KN[s0]; b[m] = KN[s0 + 1]; c[m] = D[s0]; d[m] = D[s0 + 1]; m++;
        }
        string sq;
        int r2 = Test(s, n, m, a, b, c, d, mask, out sq);
        cohc = r2 == 1 ? 1 : 0; unrc = r2 == 2 ? 1 : 0;
        if (r2 == 1 && m > 0 && !txtIdIsM(t))
            lock (lk) liste.Add(ce.id + "\t" + ids[t] + "\t-\t" + sq);
    }

    static bool txtIdIsM(int t) { return ids[t].StartsWith("M"); }

    // ---------- B2 ----------
    static void EvalB2(Solver s, Cell ce, int t, out int cohc, out int unrc)
    {
        int[] C = txt[t];
        int tab = ce.tab, form = ce.f, p = ce.par, ph = ce.ph, n = ce.sq;
        int[] dg = DIGS[ph];
        int m = dg.Length;
        int[] a = new int[12], b = new int[12], c = new int[12], d = new int[12];
        for (int j = 0; j < m; j++) { a[j] = KN[dg[j]]; b[j] = KN[dg[j] + 1]; }
        int[] rc = new int[97];
        for (int i = 0; i < 97; i++) rc[i] = RK[tab][C[i]];
        int nk = 1; for (int j = 0; j < p; j++) nk *= 26;
        int[] k = new int[3];
        int lone = (ph == 0) ? 96 : 0;
        int ch = 0, un = 0;
        int listed = 0;
        for (int idx = 0; idx < nk; idx++)
        {
            int x = idx; for (int j = 0; j < p; j++) { k[j] = x % 26; x /= 26; }
            for (int j = 0; j < m; j++)
            {
                int p0 = dg[j], p1 = p0 + 1;
                int k0 = k[p0 % p], k1 = k[p1 % p];
                if (form == 0) { c[j] = LT[tab][(rc[p0] - k0 + 26) % 26]; d[j] = LT[tab][(rc[p1] - k1 + 26) % 26]; }
                else { c[j] = LT[tab][(k0 - rc[p0] + 26) % 26]; d[j] = LT[tab][(k1 - rc[p1] + 26) % 26]; }
            }
            // filtre rapide avant le masque 5x5
            if (!Filter(m, a, b, c, d)) continue;
            int mask = 0;
            if (n == 5)
            {
                for (int i = 0; i < 97; i++)
                {
                    if (i == lone) continue;
                    int kk = k[i % p];
                    int r = (form == 0) ? (rc[i] - kk + 26) % 26 : (kk - rc[i] + 26) % 26;
                    mask |= 1 << LT[tab][r];
                }
            }
            string sq;
            int r2 = Test(s, n, m, a, b, c, d, mask, out sq);
            if (r2 == 1)
            {
                ch++;
                if (!txtIdIsM(t) && listed < 200) { listed++; lock (lk) liste.Add(ce.id + "\t" + ids[t] + "\t" + Rep(tab, k, p) + "\t" + sq); }
            }
            else if (r2 == 2) un++;
        }
        cohc = ch; unrc = un;
    }

    // ---------- B3 ----------
    static void EvalB3(Solver s, Cell ce, int t, out int cohc, out int unrc)
    {
        int[] C = txt[t];
        int tab = ce.tab, form = ce.f, p = ce.par, ph = ce.ph, n = 6;
        int[] dg = DIGS[ph];
        int m = dg.Length;
        int[] a = new int[12], b = new int[12], c = new int[12], d = new int[12];
        for (int j = 0; j < m; j++) { c[j] = C[dg[j]]; d[j] = C[dg[j] + 1]; }
        int nk = 1; for (int j = 0; j < p; j++) nk *= 26;
        int[] k = new int[3];
        int ch = 0, un = 0, listed = 0;
        for (int idx = 0; idx < nk; idx++)
        {
            int x = idx; for (int j = 0; j < p; j++) { k[j] = x % 26; x /= 26; }
            for (int j = 0; j < m; j++)
            {
                int p0 = dg[j], p1 = p0 + 1;
                int k0 = k[p0 % p], k1 = k[p1 % p];
                int r0 = RK[tab][KN[p0]], r1 = RK[tab][KN[p1]];
                if (form == 0) { a[j] = LT[tab][(r0 + k0) % 26]; b[j] = LT[tab][(r1 + k1) % 26]; }
                else { a[j] = LT[tab][(k0 - r0 + 26) % 26]; b[j] = LT[tab][(k1 - r1 + 26) % 26]; }
            }
            string sq;
            int r2 = Test(s, n, m, a, b, c, d, 0, out sq);
            if (r2 == 1)
            {
                ch++;
                if (!txtIdIsM(t) && listed < 200) { listed++; lock (lk) liste.Add(ce.id + "\t" + ids[t] + "\t" + Rep(tab, k, p) + "\t" + sq); }
            }
            else if (r2 == 2) un++;
        }
        cohc = ch; unrc = un;
    }

    // ---------- regression : D = C ----------
    static void EvalReg(Solver s, Cell ce, int t, out int cohc, out int unrc)
    {
        int[] C = txt[t];
        int ph = ce.ph, n = ce.sq;
        int[] dg = DIGS[ph];
        int m = dg.Length;
        int[] a = new int[12], b = new int[12], c = new int[12], d = new int[12];
        for (int j = 0; j < m; j++) { a[j] = KN[dg[j]]; b[j] = KN[dg[j] + 1]; c[j] = C[dg[j]]; d[j] = C[dg[j] + 1]; }
        int mask = 0; int lone = (ph == 0) ? 96 : 0;
        if (n == 5) for (int i = 0; i < 97; i++) if (i != lone) mask |= 1 << C[i];
        string sq;
        int r2 = Test(s, n, m, a, b, c, d, mask, out sq);
        cohc = r2 == 1 ? 1 : 0; unrc = r2 == 2 ? 1 : 0;
        if (r2 == 1 && !txtIdIsM(t)) lock (lk) liste.Add(ce.id + "\t" + ids[t] + "\t-\t" + sq);
    }

    static string mode;

    static void Worker()
    {
        Solver s = new Solver();
        while (true)
        {
            int j = Interlocked.Increment(ref jobsNext) - 1;
            if (j >= jobsTotal) break;
            if (deadline > 0 && sw.Elapsed.TotalSeconds > deadline) { coh[j] = -1; continue; }
            int ci = j / T, t = j % T;
            Cell ce = cells[ci];
            int c1, u1;
            if (mode == "b1") EvalB1(s, ce, t, out c1, out u1);
            else if (mode == "b2") EvalB2(s, ce, t, out c1, out u1);
            else if (mode == "b3") EvalB3(s, ce, t, out c1, out u1);
            else EvalReg(s, ce, t, out c1, out u1);
            coh[j] = c1; unr[j] = u1;
            int dn = Interlocked.Increment(ref jobsDone);
            if (dn % 2000 == 0) Console.Error.WriteLine("jobs " + dn + "/" + jobsTotal + " t=" + sw.Elapsed.TotalSeconds.ToString("F0") + "s");
        }
    }

    static void Main(string[] args)
    {
        Init();
        mode = args[0];
        if (mode == "tableau") { Tableau(args[2]); return; }
        if (mode == "dbg") { Dbg(args[1], long.Parse(args[2])); return; }
        string tf = args[1]; string prefix = args[2];
        int threads = int.Parse(args[3]); if (threads > 3) threads = 3;
        deadline = double.Parse(args[4]);
        string[] lines = File.ReadAllLines(tf);
        List<string> idl = new List<string>(); List<int[]> tl = new List<int[]>();
        foreach (string ln in lines)
        {
            if (ln.Trim().Length == 0) continue;
            string[] f = ln.Split('\t');
            string tx = f[1].Trim();
            if (tx.Length != 97) throw new Exception("longueur " + tx.Length + " pour " + f[0]);
            int[] v = new int[97]; for (int i = 0; i < 97; i++) { v[i] = tx[i] - (char)65; if (v[i] < 0 || v[i] > 25) throw new Exception("lettre invalide " + f[0]); }
            idl.Add(f[0]); tl.Add(v);
        }
        ids = idl.ToArray(); txt = tl.ToArray(); T = ids.Length;
        BuildCells();
        jobsTotal = cells.Count * T;
        coh = new int[jobsTotal]; unr = new int[jobsTotal];
        Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
        sw.Start();
        Thread[] th = new Thread[threads];
        for (int i = 0; i < threads; i++) { th[i] = new Thread(Worker); th[i].Priority = ThreadPriority.BelowNormal; th[i].Start(); }
        for (int i = 0; i < threads; i++) th[i].Join();
        sw.Stop();
        StringBuilder sb = new StringBuilder();
        sb.Append("id\tncons");
        for (int t = 0; t < T; t++) sb.Append("\t" + ids[t]);
        sb.Append("\n");
        int notdone = 0;
        for (int ci = 0; ci < cells.Count; ci++)
        {
            sb.Append(cells[ci].id + "\t" + cells[ci].ncons);
            for (int t = 0; t < T; t++)
            {
                int j = ci * T + t;
                if (coh[j] < 0) { sb.Append("\t-"); notdone++; }
                else sb.Append("\t" + coh[j] + (unr[j] > 0 ? "u" + unr[j] : ""));
            }
            sb.Append("\n");
        }
        File.WriteAllText(prefix + "_" + mode + ".tsv", sb.ToString());
        File.WriteAllLines(prefix + "_" + mode + "_liste.txt", liste.ToArray());
        string log = "mode=" + mode + " textes=" + T + " cellules=" + cells.Count + " jobs=" + jobsTotal + " nonfaits=" + notdone +
            " appels_solveur=" + solverCalls + " noeuds=" + solverNodes + " appels_non_resolus=" + unresolvedCalls +
            " temps_s=" + sw.Elapsed.TotalSeconds.ToString("F1") + " fils=" + threads + " budget=" + budget;
        File.WriteAllText(prefix + "_" + mode + "_log.txt", log + "\n");
        Console.WriteLine(log);
    }

    static void BuildCells()
    {
        cells.Clear();
        if (mode == "b1")
        {
            for (int tab = 0; tab < 2; tab++)
                for (int sg = 1; sg >= -1; sg -= 2)
                    for (int L = 1; L <= 96; L++)
                        for (int ph = 0; ph < 2; ph++)
                            for (int sq = 6; sq >= 5; sq--)
                            {
                                Cell c = new Cell(); c.tab = tab; c.f = sg; c.par = L; c.ph = ph; c.sq = sq;
                                int nc = 0; foreach (int s0 in DIGS[ph]) if (s0 >= L) nc++;
                                c.ncons = nc;
                                c.id = "B1|T=" + TABN[tab] + "|s=" + (sg > 0 ? "+1" : "-1") + "|L=" + L + "|ph=" + ph + "|sq=" + sq;
                                cells.Add(c);
                            }
        }
        else if (mode == "b2")
        {
            for (int tab = 0; tab < 2; tab++)
                for (int form = 0; form < 2; form++)
                    for (int p = 1; p <= 3; p++)
                        for (int ph = 0; ph < 2; ph++)
                            for (int sq = 6; sq >= 5; sq--)
                            {
                                Cell c = new Cell(); c.tab = tab; c.f = form; c.par = p; c.ph = ph; c.sq = sq; c.ncons = DIGS[ph].Length;
                                c.id = "B2|T=" + TABN[tab] + "|form=" + (form == 0 ? "C-k" : "k-C") + "|p=" + p + "|ph=" + ph + "|sq=" + sq;
                                cells.Add(c);
                            }
        }
        else if (mode == "b3")
        {
            for (int tab = 0; tab < 2; tab++)
                for (int form = 0; form < 2; form++)
                    for (int p = 1; p <= 3; p++)
                        for (int ph = 0; ph < 2; ph++)
                        {
                            Cell c = new Cell(); c.tab = tab; c.f = form; c.par = p; c.ph = ph; c.sq = 6; c.ncons = DIGS[ph].Length;
                            c.id = "B3|T=" + TABN[tab] + "|form=" + (form == 0 ? "P+k" : "k-P") + "|p=" + p + "|ph=" + ph + "|sq=6";
                            cells.Add(c);
                        }
        }
        else if (mode == "reg")
        {
            for (int ph = 0; ph < 2; ph++)
                for (int sq = 6; sq >= 5; sq--)
                {
                    Cell c = new Cell(); c.ph = ph; c.sq = sq; c.ncons = DIGS[ph].Length;
                    c.id = "REG|D=C|ph=" + ph + "|sq=" + sq;
                    cells.Add(c);
                }
        }
        else throw new Exception("mode inconnu " + mode);
    }

    // dbg : relit des instances "n=6 m=11: AW>DB ..." et les resout avec le budget donne (mise au point du solveur)
    static void Dbg(string f, long bud)
    {
        Solver sv = new Solver();
        foreach (string ln in File.ReadAllLines(f))
        {
            string[] h = ln.Split(':'); int n = int.Parse(h[0].Split(' ')[0].Substring(2));
            string[] cs = h[1].Trim().Split(' ');
            int m = cs.Length; int[] a = new int[m], b = new int[m], c = new int[m], d = new int[m];
            for (int i = 0; i < m; i++) { a[i] = cs[i][0] - 'A'; b[i] = cs[i][1] - 'A'; c[i] = cs[i][3] - 'A'; d[i] = cs[i][4] - 'A'; }
            Stopwatch w = Stopwatch.StartNew();
            bool fl = Filter(m, a, b, c, d);
            int r = fl ? sv.Solve(n, m, a, b, c, d, bud) : -1;
            Console.WriteLine("r=" + r + " nodes=" + sv.nodes + " ms=" + w.ElapsedMilliseconds + (r == 1 ? " " + sv.SquareString() : ""));
        }
    }

    // tableau SANS texte : nombre de cellules et de digrammes utilisables par lot
    static void Tableau(string outfile)
    {
        StringBuilder sb = new StringBuilder();
        sb.Append("lot\tparametres\tcellules\tdigrammes_utilisables\tremarque\n");
        int[] tot = new int[3];
        string[] md = { "b1", "b2", "b3" };
        for (int q = 0; q < 3; q++)
        {
            mode = md[q]; BuildCells(); tot[q] = cells.Count;
        }
        sb.Append("B1\tTOTAL\t" + tot[0] + "\t-\t2 tableaux x 2 s x 96 L x 2 phases x 2 carres\n");
        sb.Append("B2\tTOTAL\t" + tot[1] + "\t11 par cellule\t3 p x 2 formes x 2 tableaux x 2 phases x 2 carres ; cles 18278 par (forme,tableau,phase,carre)\n");
        sb.Append("B3\tTOTAL\t" + tot[2] + "\t11 par cellule\t3 p x 2 formes x 2 tableaux x 2 phases ; carre 6 seulement ; cles 18278 par (forme,tableau,phase)\n");
        int[] zero = new int[2];
        for (int ph = 0; ph < 2; ph++)
        {
            int prevn = -1; int start = 1;
            for (int L = 1; L <= 97; L++)
            {
                int nc = 0; if (L <= 96) foreach (int s0 in DIGS[ph]) if (s0 >= L) nc++;
                if (L == 97) nc = -2;
                if (nc != prevn)
                {
                    if (prevn != -1) sb.Append("B1\tph=" + ph + " L=" + start + ".." + (L - 1) + "\t" + ((L - start) * 8) + "\t" + prevn + "\t(x8 : 2 tableaux x 2 s x 2 carres par L)\n");
                    prevn = nc; start = L;
                }
            }
        }
        File.WriteAllText(outfile, sb.ToString());
        Console.WriteLine(sb.ToString());
    }
}
