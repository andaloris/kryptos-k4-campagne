// W18-C c2.cs : SOLVEUR du lot C2 : masque monoalphabetique LIBRE (26!) + cle periodique LIBRE (p 1-10) + transposition T.
// Role    : test exact (E20/E27) : il existe k tel que mu(noeud) = valeur + k[rang] soit bien defini ET injective.
//           Cote clair   : noeud = lettre claire P_i,         valeur = A(C[T[i]]).
//           Cote chiffre : noeud = lettre chiffree C[T[i]],   valeur = A(P_i).
//           Rang de cle  : (i mod p) [indexation claire] ou (T[i] mod p) [indexation chiffree]. Tableau A : std ou KRYPTOS.
//           Noyau : graphe biparti noeuds-rangs avec potentiels (coherence des cycles), valeurs distinctes dans chaque composante, puis recherche exacte de decalages des composantes (injectivite).
//           Verifications = aretes - sommets + composantes. Cellule = (groupe de T, p, tableau, cote, indexation). TESTABLE si au plus 1 des 20 melanges y est coherent.
// Usage   : c2.exe run  <prefixe> <textes> perm=f1,f2,... [pmin=1] [pmax=10] [fils=3] [filter=<regex sur le nom>] [dump=1]
//           c2.exe self <prefixe> <textes> perm=...        (validation du noyau contre une enumeration naive de toutes les cles, p <= 3, + instances plantees)
//           perm=ident : identite seule. Les permutations sont dedoublonnees sur les 24 positions T[i] des lettres connues (comptes dans le journal) ; chaque fichier = une famille.
// Entrees : ../W6-F/jeux.json, <textes> (id TAB texte), fichiers de permutations (nom TAB drapeau TAB 97 entiers).
// Sorties : <prefixe>_cells.tsv (par famille, p, tableau, cote, indexation : cellules, testables, K4 coherent, K4 coherent testable, melanges coherents min/moy/max, rang),
//           <prefixe>_k4cells.tsv (cellules coherentes pour K4 : groupe, parametres, verifications, nombre de melanges coherents), <prefixe>_log.txt, avancement_<prefixe>.txt.
// Compilation : csc.exe -nologo -optimize+ -platform:x64 -out:c2.exe c2.cs
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;

static class Program
{
    const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
    const int N = 97; static int NK = 24;
    static int[] POS = new int[NK]; static char[] PLET = new char[NK]; static int[] PLI = new int[NK];
    static int[][] PAK = new int[2][];
    static string[] AL = new string[] { STD, KA };
    static string[] TID; static string[] TTX; static int NT; static int[][][] CR; static int[][] CL; // CL[t][pos] = indice std de la lettre chiffree
    static byte[][] GFULL; static float[] QG = new float[26 * 26 * 26 * 26]; static bool[] ISKNOWN = new bool[N];
    static int[][] GT; static string[] GNAME; static int[] GFAM; static int NG; static string[] FAMNAME;
    static int Pmin = 1, Pmax = 10, FILS = 3;
    static CultureInfo IC = CultureInfo.InvariantCulture;

    // ---------------- noyau ----------------
    class Kern
    {
        public int[] pot = new int[40], comp = new int[40], stack = new int[40], head = new int[40], nxt = new int[100], to = new int[100], wt = new int[100];
        public int[] mask = new int[40]; public int ncomp, checks;
        static int Rot(int m, int s) { return s == 0 ? m : (((m << s) | (int)((uint)m >> (26 - s))) & 0x3FFFFFF); }
        static bool Place(int[] ms, int c, int n, int occ)
        {
            if (c == n) return true;
            for (int s = 0; s < 26; s++) { int r = Rot(ms[c], s); if ((r & occ) == 0 && Place(ms, c + 1, n, occ | r)) return true; if (c == 0) break; }
            return false;
        }
        // aretes : (noeud n 0-25, rang r 0..p-1, poids w) : mu(n) - kappa(r) = w
        public bool Run(int p, int[] nn, int[] rr, int[] ww, int ne)
        {
            int V = 26 + p; for (int x = 0; x < V; x++) { head[x] = -1; comp[x] = -1; }
            int ec = 0;
            for (int e = 0; e < ne; e++)
            {
                int a = nn[e], b = 26 + rr[e];
                to[ec] = b; wt[ec] = ww[e]; nxt[ec] = head[a]; head[a] = ec++;
                to[ec] = a; wt[ec] = 26 - ww[e]; nxt[ec] = head[b]; head[b] = ec++; // pot[a] = pot[b] + w ; pot[b] = pot[a] - w
            }
            ncomp = 0; int verts = 0;
            for (int x = 0; x < V; x++)
            {
                if (head[x] < 0 || comp[x] >= 0) continue;
                int sp = 0; stack[sp++] = x; comp[x] = ncomp; pot[x] = 0; verts++;
                while (sp > 0)
                {
                    int u = stack[--sp];
                    for (int g = head[u]; g >= 0; g = nxt[g])
                    {
                        int v = to[g];
                        // arete u->v : si u est un noeud (u<26), pot[v] = pot[u] - w ; si u est un rang, pot[v] = pot[u] + w. Nous stockons wt = w pour (noeud->rang) et 26-w pour (rang->noeud)
                        int pv = u < 26 ? pot[u] - wt[g] : pot[u] - wt[g] + 26 + 0; // rang->noeud : pot[noeud] = pot[rang] + w = pot[rang] - (26-w) mod 26
                        pv %= 26; if (pv < 0) pv += 26;
                        if (comp[v] < 0) { comp[v] = ncomp; pot[v] = pv; stack[sp++] = v; verts++; }
                        else if (pot[v] != pv) return false;
                    }
                }
                ncomp++;
            }
            // valeurs distinctes dans chaque composante (noeuds seulement) et masques
            for (int c = 0; c < ncomp; c++) mask[c] = 0;
            for (int x = 0; x < 26; x++) { if (comp[x] < 0) continue; int bit = 1 << pot[x]; if ((mask[comp[x]] & bit) != 0) return false; mask[comp[x]] |= bit; }
            checks = ne - verts + ncomp;
            return Place(mask, 0, ncomp, 0);
        }
    }

    // ---------------- donnees ----------------
    static void LoadCommon(string jeux)
    {
        string js = File.ReadAllText(jeux);
        MatchCollection mc = Regex.Matches(js, "\"pos\"\\s*:\\s*(\\d+)\\s*,\\s*\"p\"\\s*:\\s*\"([A-Z])\""); NK = mc.Count; POS = new int[NK]; PLET = new char[NK]; PLI = new int[NK];
        for (int k = 0; k < NK; k++) { POS[k] = int.Parse(mc[k].Groups[1].Value); PLET[k] = mc[k].Groups[2].Value[0]; PLI[k] = PLET[k] - 'A'; ISKNOWN[POS[k]] = true; }
        List<KeyValuePair<string, double>> q = new List<KeyValuePair<string, double>>(); double tot = 0;
        foreach (string ln in File.ReadAllLines("../W2-P4/quadgrams.txt")) { string[] f = ln.Split(new char[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries); if (f.Length < 2 || f[0].Length != 4) continue; double c = double.Parse(f[1], IC); q.Add(new KeyValuePair<string, double>(f[0], c)); tot += c; }
        float floor = (float)Math.Log10(0.01 / tot); for (int i = 0; i < QG.Length; i++) QG[i] = floor;
        foreach (KeyValuePair<string, double> kv in q) { int idx = 0; for (int i = 0; i < 4; i++) idx = idx * 26 + (kv.Key[i] - 'A'); QG[idx] = (float)Math.Log10(kv.Value / tot); }
        for (int a = 0; a < 2; a++) { PAK[a] = new int[NK]; for (int k = 0; k < NK; k++) PAK[a][k] = AL[a].IndexOf(PLET[k]); }
    }
    static void LoadTexts(string file)
    {
        List<string> id = new List<string>(), tx = new List<string>();
        foreach (string ln in File.ReadAllLines(file)) { if (ln.Trim().Length == 0) continue; string[] f = ln.Split('\t'); id.Add(f[0]); tx.Add(f[1].Trim()); }
        TID = id.ToArray(); TTX = tx.ToArray(); NT = TID.Length; CR = new int[NT][][]; CL = new int[NT][];
        for (int t = 0; t < NT; t++) { CR[t] = new int[2][]; CL[t] = new int[N]; for (int i = 0; i < N; i++) CL[t][i] = TTX[t][i] - 'A'; for (int a = 0; a < 2; a++) { CR[t][a] = new int[N]; for (int i = 0; i < N; i++) CR[t][a][i] = AL[a].IndexOf(TTX[t][i]); } }
    }
    static void LoadPerms(string spec, string filter, StringBuilder log)
    {
        List<byte[]> gfull = new List<byte[]>(); List<int[]> gt = new List<int[]>(); List<string> nm = new List<string>(); List<int> fam = new List<int>(); HashSet<string> seen = new HashSet<string>(); List<string> fn = new List<string>();
        Regex rf = filter == null ? null : new Regex(filter);
        if (spec == "ident") { int[] g = new int[NK]; for (int k = 0; k < NK; k++) g[k] = POS[k]; gt.Add(g); { byte[] id = new byte[N]; for (int i = 0; i < N; i++) id[i] = (byte)i; gfull.Add(id); } nm.Add("identite"); fam.Add(0); fn.Add("ident"); log.AppendLine("identite seule"); }
        else
        {
            int fi = 0;
            foreach (string f in spec.Split(','))
            {
                long before = 0, after = 0; fn.Add(Path.GetFileNameWithoutExtension(f));
                foreach (string ln in File.ReadLines(f))
                {
                    string[] c = ln.Split('\t'); if (c.Length < 3) continue; if (rf != null && !rf.IsMatch(c[0])) continue; string[] v = c[2].Split(' ');
                    int[] g = new int[NK]; for (int k = 0; k < NK; k++) g[k] = int.Parse(v[POS[k]]); before++;
                    string key = string.Join(",", g); if (seen.Add(key)) { byte[] fb = new byte[N]; for (int i = 0; i < N; i++) fb[i] = (byte)int.Parse(v[i]); gfull.Add(fb); gt.Add(g); nm.Add(c[0]); fam.Add(fi); after++; }
                }
                log.AppendLine("fichier " + f + " : lignes retenues " + before + ", groupes nouveaux sur les 24 positions " + after); fi++;
            }
        }
        GFULL = gfull.ToArray(); GT = gt.ToArray(); GNAME = nm.ToArray(); GFAM = fam.ToArray(); NG = GT.Length; FAMNAME = fn.ToArray(); log.AppendLine("groupes distincts : " + NG);
    }

    // construit les aretes pour (groupe g, texte t, p, a, cote, idx)
    static int Edges(int g, int t, int p, int a, int side, int idx, int[] nn, int[] rr, int[] ww)
    {
        int[] Tj = GT[g];
        for (int k = 0; k < NK; k++)
        {
            int j = Tj[k]; rr[k] = (idx == 0 ? POS[k] : j) % p;
            if (side == 0) { nn[k] = PLI[k]; ww[k] = CR[t][a][j]; } else { nn[k] = CL[t][j]; ww[k] = PAK[a][k]; }
        }
        return NK;
    }


    // ---------------- lecture directe d'une cellule coherente ----------------
    static bool DUMPALL;
    static string ReadCell(Kern kn, int g, int t, int p, int a, int side, int idx, out int nplace, out double score, out int nw)
    {
        int[] nn = new int[NK], rr = new int[NK], ww = new int[NK]; int ne = Edges(g, t, p, a, side, idx, nn, rr, ww); kn.Run(p, nn, rr, ww, ne);
        int nc = kn.ncomp; int[] comp = (int[])kn.comp.Clone(), pot = (int[])kn.pot.Clone(), mask = (int[])kn.mask.Clone();
        bool[] touchedR = new bool[p]; for (int e = 0; e < ne; e++) touchedR[rr[e]] = true;
        char[] agree = null; int npl = 0; int[] sh = new int[nc]; byte[] T = GFULL[g]; int cap = 5000; bool overflow = false;
        // enumeration des decalages (composante 0 a 0)
        Action<int, int> rec = null;
        rec = delegate (int c, int occ)
        {
            if (overflow) return;
            if (c == nc)
            {
                npl++; if (npl > cap) { overflow = true; return; }
                int[] mu = new int[26]; for (int x = 0; x < 26; x++) mu[x] = comp[x] < 0 ? -1 : (pot[x] + sh[comp[x]]) % 26;
                int[] kap = new int[p]; for (int r = 0; r < p; r++) kap[r] = touchedR[r] ? (pot[26 + r] + sh[comp[26 + r]]) % 26 : -1;
                char[] rd = new char[N];
                for (int i = 0; i < N; i++)
                {
                    rd[i] = '.'; int j = T[i]; int r = (idx == 0 ? i : j) % p; if (kap[r] < 0) continue;
                    if (side == 0) { int val = (CR[t][a][j] + kap[r]) % 26; for (int x = 0; x < 26; x++) if (mu[x] == val) { rd[i] = (char)('A' + x); break; } }
                    else { int m = mu[CL[t][j]]; if (m < 0) continue; int pr = ((m - kap[r]) % 26 + 26) % 26; rd[i] = AL[a][pr]; }
                }
                if (agree == null) agree = rd; else for (int i = 0; i < N; i++) if (agree[i] != rd[i]) agree[i] = '.';
                return;
            }
            for (int s = 0; s < 26; s++)
            {
                int m = mask[c], r = s == 0 ? m : (((m << s) | (int)((uint)m >> (26 - s))) & 0x3FFFFFF);
                if ((r & occ) == 0) { sh[c] = s; rec(c + 1, occ | r); }
                if (c == 0) break;
            }
        };
        rec(0, 0); nplace = npl;
        score = -1e9; nw = 0; if (overflow || agree == null) return new string('.', N);
        double sum = 0;
        for (int i = 0; i + 3 < N; i++)
        {
            if (agree[i] == '.' || agree[i + 1] == '.' || agree[i + 2] == '.' || agree[i + 3] == '.') continue;
            if (ISKNOWN[i] && ISKNOWN[i + 1] && ISKNOWN[i + 2] && ISKNOWN[i + 3]) continue;
            int q = ((((agree[i] - 'A') * 26 + (agree[i + 1] - 'A')) * 26) + (agree[i + 2] - 'A')) * 26 + (agree[i + 3] - 'A'); sum += QG[q]; nw++;
        }
        if (nw > 0) score = sum / nw; return new string(agree);
    }

    // ---------------- run ----------------
    class Cell { public long cells, testable, k4, k4t; public long[] shuf = new long[20]; public long[] shufT = new long[20]; }
    static long[,,] HIST; static long[,,,] HT; static int next; static long done; static Cell[] CELLS; static object lk = new object(); static List<string> K4LINES = new List<string>();
    static int CK(int fam, int p, int a, int side, int idx) { return ((((fam * 16 + p) * 2 + a) * 2 + side) * 2 + idx); }

    static void Worker(object o)
    {
        Kern kn = new Kern(); int[] nn = new int[NK], rr = new int[NK], ww = new int[NK]; Cell[] loc = new Cell[CELLS.Length]; bool[] cons = new bool[NT]; int[] chk = new int[NT]; long[,,] lh = new long[FAMNAME.Length, NT, 26]; long[,,,] lt = new long[FAMNAME.Length, 2, 16, NT]; List<string> k4l = new List<string>();
        for (int i = 0; i < loc.Length; i++) loc[i] = new Cell();
        while (true)
        {
            int blk = Interlocked.Add(ref next, 64) - 64; if (blk >= NG) break;
            for (int g = blk; g < blk + 64 && g < NG; g++)
            {
                for (int p = Pmin; p <= Pmax; p++) for (int a = 0; a < 2; a++) for (int side = 0; side < 2; side++) for (int idx = 0; idx < 2; idx++)
                            {
                                Cell c = loc[CK(GFAM[g], p, a, side, idx)]; c.cells++; int ns = 0; bool k4 = false; int k4checks = 0; 
                                for (int t = 0; t < NT; t++)
                                {
                                    int ne = Edges(g, t, p, a, side, idx, nn, rr, ww); bool ok = kn.Run(p, nn, rr, ww, ne);
                                    cons[t] = ok; if (ok) { lt[GFAM[g], side, p, t]++; chk[t] = kn.checks; lh[GFAM[g], t, Math.Min(25, kn.checks)]++; if (t == 0) { k4 = true; k4checks = kn.checks; } else ns++; }
                                }
                                bool testable = ns <= 1; if (testable) c.testable++;
                                for (int t = 1; t < NT; t++) if (cons[t]) { c.shuf[t - 1]++; if (testable) c.shufT[t - 1]++; }
                                if (k4) { c.k4++; if (testable) c.k4t++; string rdl = ""; if (testable || DUMPALL) { int npl; double sc; int nw; string rd = ReadCell(kn, g, 0, p, a, side, idx, out npl, out sc, out nw); rdl = "\tplacements=" + npl + "\tscore=" + sc.ToString("F3", IC) + "\tfenetres=" + nw + "\tlecture=" + rd; }
                                    k4l.Add(FAMNAME[GFAM[g]] + "\t" + GNAME[g] + "\tp=" + p + "\ttableau=" + a + "\tcote=" + (side == 0 ? "clair" : "chiffre") + "\tindex=" + (idx == 0 ? "i" : "T[i]") + "\tverifications=" + k4checks + "\tmelanges_coherents=" + ns + "\t" + (testable ? "TESTABLE" : "non testable") + rdl); }
                            }
                Interlocked.Increment(ref done);
            }
        }
        lock (lk) { for (int i = 0; i < loc.Length; i++) { Cell d = CELLS[i], s = loc[i]; d.cells += s.cells; d.testable += s.testable; d.k4 += s.k4; d.k4t += s.k4t; for (int t = 0; t < 20; t++) { d.shuf[t] += s.shuf[t]; d.shufT[t] += s.shufT[t]; } } K4LINES.AddRange(k4l); for (int f = 0; f < FAMNAME.Length; f++) for (int sd = 0; sd < 2; sd++) for (int pp = 0; pp < 16; pp++) for (int t = 0; t < NT; t++) HT[f, sd, pp, t] += lt[f, sd, pp, t]; for (int f = 0; f < FAMNAME.Length; f++) for (int t = 0; t < NT; t++) for (int c = 0; c < 26; c++) HIST[f, t, c] += lh[f, t, c]; }
    }

    // ---------------- auto-test ----------------
    static bool Naive(int p, int[] nn, int[] rr, int[] ww, int ne)
    {
        int[] k = new int[p]; long tot = 1; for (int i = 0; i < p; i++) tot *= 26;
        int[] mu = new int[26];
        for (long code = 0; code < tot; code++)
        {
            long c = code; for (int i = 0; i < p; i++) { k[i] = (int)(c % 26); c /= 26; }
            for (int x = 0; x < 26; x++) mu[x] = -1; bool ok = true;
            for (int e = 0; e < ne && ok; e++) { int v = (ww[e] + k[rr[e]]) % 26; if (mu[nn[e]] < 0) mu[nn[e]] = v; else if (mu[nn[e]] != v) ok = false; }
            if (!ok) continue; int seen = 0; for (int x = 0; x < 26 && ok; x++) if (mu[x] >= 0) { int b = 1 << mu[x]; if ((seen & b) != 0) ok = false; seen |= b; }
            if (ok) return true;
        }
        return false;
    }
    static void SelfTest(string prefix)
    {
        Kern kn = new Kern(); int[] nn = new int[NK], rr = new int[NK], ww = new int[NK]; Random rnd = new Random(1812); int agree = 0, dis = 0, consi = 0, tot = 0;
        for (int it = 0; it < 6000; it++)
        {
            int g = rnd.Next(NG), t = rnd.Next(NT), p = 1 + rnd.Next(3), a = rnd.Next(2), side = rnd.Next(2), idx = rnd.Next(2);
            int ne = Edges(g, t, p, a, side, idx, nn, rr, ww);
            if (it % 3 == 0) // instance plantee : masque et cle tires, valeurs construites (coherente par construction), puis eventuellement une valeur alteree
            {
                int[] mu = Enumerable.Range(0, 26).OrderBy(x => rnd.Next()).ToArray(); int[] kk = new int[p]; for (int i = 0; i < p; i++) kk[i] = rnd.Next(26);
                for (int e = 0; e < ne; e++) ww[e] = ((mu[nn[e]] - kk[rr[e]]) % 26 + 26) % 26;
                if (it % 6 == 0) ww[rnd.Next(ne)] = rnd.Next(26);
            }
            bool f = kn.Run(p, nn, rr, ww, ne), nv = Naive(p, nn, rr, ww, ne); tot++; if (f == nv) agree++; else dis++; if (nv) consi++;
        }
        string s = "auto-test noyau contre enumeration naive : " + tot + " instances, accords " + agree + ", desaccords " + dis + ", dont coherentes (naif) " + consi;
        Console.WriteLine(s); File.WriteAllText(prefix + "_self.txt", s + "\n");
    }

    static void Main(string[] args)
    {
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
        string mode = args[0], prefix = args[1], texts = args[2], perm = null, filter = null; string jeux = "../W6-F/jeux.json";
        for (int ai = 3; ai < args.Length; ai++)
        {
            string a = args[ai];
            if (a.StartsWith("perm=")) perm = a.Substring(5); else if (a.StartsWith("filter=")) filter = a.Substring(7); else if (a.StartsWith("pmin=")) Pmin = int.Parse(a.Substring(5));
            else if (a.StartsWith("pmax=")) Pmax = int.Parse(a.Substring(5)); else if (a.StartsWith("fils=")) FILS = int.Parse(a.Substring(5)); else if (a.StartsWith("jeux=")) jeux = a.Substring(5); else if (a == "read=all") DUMPALL = true;
        }
        StringBuilder log = new StringBuilder(); log.AppendLine("c2.exe " + string.Join(" ", args) + "  " + DateTime.Now.ToString("s", IC));
        LoadCommon(jeux); LoadTexts(texts); LoadPerms(perm, filter, log);
        if (mode == "self") { SelfTest(prefix); File.WriteAllText(prefix + "_log.txt", log.ToString()); return; }
        Stopwatch sw = Stopwatch.StartNew(); CELLS = new Cell[FAMNAME.Length * 16 * 8]; for (int i = 0; i < CELLS.Length; i++) CELLS[i] = new Cell();
        HIST = new long[FAMNAME.Length, NT, 26]; HT = new long[FAMNAME.Length, 2, 16, NT]; next = 0; done = 0; Thread[] th = new Thread[FILS];
        for (int q = 0; q < FILS; q++) { th[q] = new Thread(Worker); th[q].Start(null); }
        string avf = "avancement_" + Path.GetFileName(prefix) + ".txt";
        while (th.Any(x => x.IsAlive)) { Thread.Sleep(1000); try { File.WriteAllText(avf, done + " " + NG + " " + Path.GetFileName(prefix) + "\n"); } catch (Exception) { } }
        File.WriteAllText(avf, NG + " " + NG + " " + Path.GetFileName(prefix) + "\n");
        StringBuilder sb = new StringBuilder(); sb.AppendLine("famille\tp\ttableau\tcote\tindex\tcellules\ttestables\tK4_coherent\tK4_coherent_testable\tmelanges_coherents_min\tmoy\tmax\tmelanges_a_egalite_ou_plus_que_K4");
        for (int f = 0; f < FAMNAME.Length; f++) for (int p = Pmin; p <= Pmax; p++) for (int a = 0; a < 2; a++) for (int side = 0; side < 2; side++) for (int idx = 0; idx < 2; idx++)
                        {
                            Cell c = CELLS[CK(f, p, a, side, idx)]; long mn = long.MaxValue, mx = 0, sm = 0; int ge = 0; for (int t = 0; t < NT - 1; t++) { mn = Math.Min(mn, c.shuf[t]); mx = Math.Max(mx, c.shuf[t]); sm += c.shuf[t]; if (c.shuf[t] >= c.k4) ge++; }
                            sb.AppendLine(FAMNAME[f] + "\t" + p + "\t" + a + "\t" + (side == 0 ? "clair" : "chiffre") + "\t" + (idx == 0 ? "i" : "T[i]") + "\t" + c.cells + "\t" + c.testable + "\t" + c.k4 + "\t" + c.k4t + "\t" + mn + "\t" + ((double)sm / (NT - 1)).ToString("F2", IC) + "\t" + mx + "\t" + ge);
                        }
        { StringBuilder hb = new StringBuilder(); hb.AppendLine("famille\ttexte\tverifications\tcellules_coherentes"); for (int f = 0; f < FAMNAME.Length; f++) for (int t = 0; t < NT; t++) for (int c = 0; c < 26; c++) if (HIST[f, t, c] != 0) hb.AppendLine(FAMNAME[f] + "\t" + TID[t] + "\t" + c + "\t" + HIST[f, t, c]); File.WriteAllText(prefix + "_checks.tsv", hb.ToString()); }
        { StringBuilder tb = new StringBuilder(); tb.AppendLine("famille\tcote\tp\ttexte\tcellules_coherentes"); for (int f = 0; f < FAMNAME.Length; f++) for (int sd = 0; sd < 2; sd++) for (int pp = Pmin; pp <= Pmax; pp++) for (int t = 0; t < NT; t++) tb.AppendLine(FAMNAME[f] + "\t" + (sd == 0 ? "clair" : "chiffre") + "\t" + pp + "\t" + TID[t] + "\t" + HT[f, sd, pp, t]); File.WriteAllText(prefix + "_parTexte.tsv", tb.ToString()); }
        File.WriteAllText(prefix + "_cells.tsv", sb.ToString()); K4LINES.Sort(); File.WriteAllText(prefix + "_k4cells.tsv", string.Join("\n", K4LINES) + (K4LINES.Count > 0 ? "\n" : ""));
        log.AppendLine("cellules K4 coherentes : " + K4LINES.Count + " ; duree " + sw.Elapsed.TotalSeconds.ToString("F1", IC) + " s"); File.WriteAllText(prefix + "_log.txt", log.ToString());
    }
}
