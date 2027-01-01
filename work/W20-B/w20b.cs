// w20b.cs -- W20-B : fractionnement F (bifide 5x5/6x6/7x7, trifide 3x3x3) + UNE transposition (Q1, Q2) ; F + cle donnee par un MOT (Q3)
// Role   : test EXACT de coherence (union-find + retour arriere avec compteurs de sous-boites + couplage) des egalites de coordonnees
//          entre les 24 lettres connues (EASTNORTHEAST en 21-33, BERLINCLOCK en 63-73, positions 0-indexees) et les lettres Y ;
//          statut 1 = coherent, 0 = mort (exact), 2 = NON RESOLU (limite de noeuds, deux niveaux) : compte A PART.
// Compil : C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /o+ /out:w20b.exe w20b.cs
// Usage  : w20b.exe struct <out.txt>                          (tableau SANS texte + validation des ensembles de permutations)
//          w20b.exe brute <out.txt> [n]                       (controle contre force brute, carres 3x3, 2x2x2, 3x3x3 petits)
//          w20b.exe q12 Q=<1|2> set=<rall|mc|w5clo|w5c8|ident|file:chemin> out=<prefixe> [textfile=..] [texts=0,1,..] [threads=3] [hitcap=20000]
//                     [pfrom=<i> pcount=<n>] : tranche de l ensemble (indices dans l ordre de lecture)
//          w20b.exe q3  words=<fichier|keys:p> [lmin=..] [lmax=..] [from=..] [count=..] out=<prefixe> [textfile=..] [texts=..] [stages=2,3] [threads=3] [aggr=1]
//                       stage 2 = apres F (D = C -/+ k, Y = D) ; stage 3 = avant F (P' = P -/+ k, Y = C) ; keys:p = toutes les cles de longueur p (regression)
// Entrees: work/W13-K/textes_nul.txt (21 lignes id TAB texte, K4 = indice 0), work/W15-R/{route,rail,rot,w5c}.txt, work/W4-K/mots.txt, work/W9-L/mots.txt
// Sorties: <prefixe>.tsv (comptes par texte et famille), <prefixe>.hits.tsv (liste complete des coherents), <prefixe>.log
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

static class G
{
    public const int N = 97;
    public const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    public const string KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
    public static int[][] RANK = new int[2][], TABL = new int[2][];
    public static int[] KP = new int[24], KL = new int[24];
    public static int Pmask;
    public const int NS = 420;
    public static int[] SP = new int[NS], SOFF = new int[NS], SDIR = new int[NS];
    public static byte[][][] EX = new byte[4][][], EP = new byte[4][][], EY = new byte[4][][]; // [D][ti] -> [97*D]
    public static int[] DIV3 = new int[80];
    public static string Root = @"C:\Users\utilisateur\Desktop\k4-campagne\work\";

    public static void Init()
    {
        string[] tabs = { STD, KA };
        for (int t = 0; t < 2; t++)
        {
            RANK[t] = new int[26]; TABL[t] = new int[26];
            for (int r = 0; r < 26; r++) { int l = STD.IndexOf(tabs[t][r]); TABL[t][r] = l; RANK[t][l] = r; }
        }
        string c1 = "EASTNORTHEAST", c2 = "BERLINCLOCK"; int n = 0;
        for (int i = 0; i < c1.Length; i++) { KP[n] = 21 + i; KL[n] = STD.IndexOf(c1[i]); n++; }
        for (int i = 0; i < c2.Length; i++) { KP[n] = 63 + i; KL[n] = STD.IndexOf(c2[i]); n++; }
        Pmask = 0; for (int i = 0; i < 24; i++) Pmask |= 1 << KL[i];
        for (int i = 0; i < 80; i++) DIV3[i] = i / 3;
        n = 0;
        for (int p = 2; p <= 20; p++) for (int off = 0; off < p; off++) for (int dir = 0; dir < 2; dir++) { SP[n] = p; SOFF[n] = off; SDIR[n] = dir; n++; }
        for (int dir = 0; dir < 2; dir++) { SP[n] = 97; SOFF[n] = 0; SDIR[n] = dir; n++; }
        for (int D = 2; D <= 3; D++)
        {
            EX[D] = new byte[NS][]; EP[D] = new byte[NS][]; EY[D] = new byte[NS][];
            for (int ti = 0; ti < NS; ti++) MakeEnt(D, ti);
        }
    }
    // entrees pour une lettre X connue a la position q (position dans le texte X) : D egalites (axeX, posY, axeY)
    static void MakeEnt(int D, int ti)
    {
        int p = SP[ti], off = SOFF[ti], dir = SDIR[ti];
        byte[] ex = new byte[N * D], ep = new byte[N * D], ey = new byte[N * D];
        List<int[]> bl = new List<int[]>(); int s = 0;
        if (off > 0) { bl.Add(new int[] { 0, Math.Min(off, N) }); s = off; }
        while (s < N) { bl.Add(new int[] { s, Math.Min(p, N - s) }); s += p; }
        foreach (int[] b in bl)
        {
            int bs = b[0], Lb = b[1];
            for (int q = bs; q < bs + Lb; q++)
            {
                if (dir == 0)
                {   // enc : Y = F(X) ; i = q - bs ; k = i + a*Lb ; j = k / D ; b = k % D
                    int i = q - bs;
                    for (int a = 0; a < D; a++) { int k = i + a * Lb; ex[q * D + a] = (byte)a; ep[q * D + a] = (byte)(bs + k / D); ey[q * D + a] = (byte)(k % D); }
                }
                else
                {   // dec : X = F(Y) ; j = q - bs ; k = D*j + b ; i = k % Lb ; a = k / Lb
                    int j = q - bs;
                    for (int bb = 0; bb < D; bb++) { int k = D * j + bb; ex[q * D + bb] = (byte)bb; ep[q * D + bb] = (byte)(bs + k % Lb); ey[q * D + bb] = (byte)(k / Lb); }
                }
            }
        }
        EX[D][ti] = ex; EP[D][ti] = ep; EY[D][ti] = ey;
    }
    public static string SLabel(int ti) { return SP[ti] + "|" + SOFF[ti] + "|" + (SDIR[ti] == 0 ? "enc" : "dec"); }
    public static int Mod26(int x) { x %= 26; if (x < 0) x += 26; return x; }
    public static int Pop(int x) { int c = 0; while (x != 0) { x &= x - 1; c++; } return c; }

    public static void ReadTexts(string path, out string[] ids, out int[][] texts)
    {
        List<string> li = new List<string>(); List<int[]> tx = new List<int[]>();
        foreach (string ln in File.ReadAllLines(path))
        {
            if (ln.Trim().Length == 0) continue;
            string[] f = ln.Split('\t'); li.Add(f[0]); int[] t = new int[f[1].Length];
            for (int i = 0; i < t.Length; i++) t[i] = STD.IndexOf(f[1][i]);
            tx.Add(t);
        }
        ids = li.ToArray(); texts = tx.ToArray();
    }
}

// ------------------------------------------------------------------------------------------------------------------
class Solver
{
    int[] par = new int[80], root = new int[80], val = new int[80], sz = new int[80], clsId = new int[80];
    int D, ne, nreq, m, R, ncell, ncls;
    public int reqMask;
    int[] lets = new int[26];
    int[] maxg = new int[8];
    bool grpDone, built;
    int[] hk = new int[64], hc = new int[64], hs = new int[64]; int hst = 0;
    int[] clsStart = new int[100], clsMem = new int[300];
    int[] am = new int[26];
    int[] cnt = new int[128];
    int[] offS = new int[8], capS = new int[8];
    static int[][] axesOf = new int[8][];
    static int[][] subs = new int[3][];
    int[] cellCoord = new int[64 * 3];
    int lastR = -1, lastD = -1;
    int[] rl = new int[26]; int[] mc = new int[64]; int[] seen = new int[64]; int stamp;
    public int[] solCell = new int[26]; // cellule de chaque lettre requise apres un succes (-1 sinon)
    public long nodes, limit; public long lastNodes;
    int[] csz = new int[100], idx = new int[100], prevu = new int[26];
    int[] rootsL = new int[80]; int[] tmpStartM = new int[101], fillM = new int[100], tmpM = new int[300]; bool[] takenM = new bool[100];

    static Solver()
    {
        for (int S = 1; S < 8; S++) { List<int> a = new List<int>(); for (int b = 0; b < 3; b++) if ((S >> b & 1) != 0) a.Add(b); axesOf[S] = a.ToArray(); }
        for (int a = 0; a < 3; a++) { List<int> l = new List<int>(); for (int S = 1; S < 8; S++) if ((S >> a & 1) != 0) l.Add(S); subs[a] = l.ToArray(); }
    }
    int Find(int x) { while (par[x] != x) { par[x] = par[par[x]]; x = par[x]; } return x; }

    int GroupMax(int S)
    {
        hst++; int mx = 0; int[] ax = axesOf[S];
        for (int i = 0; i < m; i++)
        {
            int x = lets[i] * 3, code = 0;
            for (int q = 0; q < ax.Length; q++) code = code * 80 + root[x + ax[q]];
            int h = (int)(((uint)code * 2654435761u) >> 26);
            while (hs[h] == hst && hk[h] != code) h = (h + 1) & 63;
            if (hs[h] != hst) { hs[h] = hst; hk[h] = code; hc[h] = 0; }
            if (++hc[h] > mx) mx = hc[h];
        }
        return mx;
    }

    // false = mort pour tout R (deux lettres requises distinctes forcees dans la meme cellule). Noeud = lettre*3 + axe.
    public bool Prepare(int ne_, int[] A, int[] B, int D_, int req)
    {
        D = D_; ne = ne_; reqMask = req; nreq = G.Pop(req); grpDone = false; built = false;
        for (int i = 0; i < 80; i++) par[i] = i;
        int tmask = 0;
        for (int e = 0; e < ne; e++)
        {
            int a = A[e], b = B[e];
            tmask |= (1 << G.DIV3[a]) | (1 << G.DIV3[b]);
            if (a == b) continue;
            int ra = Find(a), rb = Find(b);
            if (ra != rb) par[ra] = rb;
        }
        m = 0;
        for (int x = 0; x < 26; x++) if ((tmask >> x & 1) != 0) { lets[m++] = x; for (int a = 0; a < D; a++) root[x * 3 + a] = Find(x * 3 + a); }
        if (GroupMax((1 << D) - 1) > 1) return false;
        return true;
    }
    void Groups()
    {
        grpDone = true;
        for (int S = 1; S < (1 << D) - 1; S++) maxg[S] = GroupMax(S);
    }

    void Build()
    {
        built = true;
        for (int i = 0; i < 80; i++) { sz[i] = 0; clsId[i] = -1; }
        for (int i = 0; i < m; i++) for (int a = 0; a < D; a++) sz[root[lets[i] * 3 + a]]++;
        ncls = 0; int nr = 0; int tot = 0;
        for (int i = 0; i < m; i++) for (int a = 0; a < D; a++)
            {
                int r = root[lets[i] * 3 + a];
                if (sz[r] >= 2 && clsId[r] < 0) { clsId[r] = ncls; rootsL[ncls] = r; csz[ncls] = sz[r]; ncls++; }
            }
        // membres a plat dans l'ordre glouton : taille + 10 * (noeuds deja pris de la meme lettre)
        for (int i = 0; i < 26; i++) prevu[i] = 0;
        // liste des noeuds par classe (temporaire dans clsMem a partir de positions tmp)
        int[] tmpStart = tmpStartM, fill = fillM, tmp = tmpM; for (int c = 0; c < ncls; c++) fill[c] = 0;
        int acc = 0; for (int c = 0; c < ncls; c++) { tmpStart[c] = acc; acc += csz[c]; }
        tmpStart[ncls] = acc;
        for (int i = 0; i < m; i++) for (int a = 0; a < D; a++)
            {
                int r = root[lets[i] * 3 + a];
                if (sz[r] >= 2) { int c = clsId[r]; tmp[tmpStart[c] + fill[c]++] = lets[i] * 3 + a; }
            }
        bool[] taken = takenM; for (int c = 0; c < ncls; c++) taken[c] = false; int pos = 0;
        for (int step = 0; step < ncls; step++)
        {
            int best = -1, bs = -1;
            for (int c = 0; c < ncls; c++)
            {
                if (taken[c]) continue;
                int sc = csz[c];
                for (int q = tmpStart[c]; q < tmpStart[c + 1]; q++) sc += 10 * prevu[G.DIV3[tmp[q]]];
                if (sc > bs) { bs = sc; best = c; }
            }
            taken[best] = true; clsStart[step] = pos;
            for (int q = tmpStart[best]; q < tmpStart[best + 1]; q++) { clsMem[pos++] = tmp[q]; prevu[G.DIV3[tmp[q]]]++; }
        }
        clsStart[ncls] = pos;
    }

    bool Assign(int k, int v)
    {
        bool ok = true;
        for (int q = clsStart[k]; q < clsStart[k + 1]; q++)
        {
            int nd = clsMem[q]; int x = G.DIV3[nd], a = nd - x * 3;
            val[nd] = v; int ax = (am[x] |= (1 << a));
            int[] sa = subs[a];
            for (int s = 0; s < sa.Length; s++)
            {
                int S = sa[s];
                if ((S & ~ax) != 0 || S >= (1 << D)) continue;
                int key = 0; int[] axs = axesOf[S];
                for (int b = 0; b < axs.Length; b++) key = key * R + val[x * 3 + axs[b]];
                if (++cnt[offS[S] + key] > capS[S]) ok = false;
            }
        }
        return ok;
    }
    void Unassign(int k)
    {
        for (int q = clsStart[k + 1] - 1; q >= clsStart[k]; q--)
        {
            int nd = clsMem[q]; int x = G.DIV3[nd], a = nd - x * 3;
            int ax = am[x]; int[] sa = subs[a];
            for (int s = 0; s < sa.Length; s++)
            {
                int S = sa[s];
                if ((S & ~ax) != 0 || S >= (1 << D)) continue;
                int key = 0; int[] axs = axesOf[S];
                for (int b = 0; b < axs.Length; b++) key = key * R + val[x * 3 + axs[b]];
                cnt[offS[S] + key]--;
            }
            am[x] = ax & ~(1 << a); val[nd] = -1;
        }
    }
    int Dfs(int k, int maxused)
    {
        if (++nodes > limit) return 2;
        if (k == ncls) return Match() ? 1 : 0;
        int top = maxused + 2; if (top > R) top = R;
        for (int v = 0; v < top; v++)
        {
            bool ok = Assign(k, v);
            if (ok)
            {
                int r = Dfs(k + 1, v > maxused ? v : maxused);
                if (r != 0) { Unassign(k); return r; }
            }
            Unassign(k);
        }
        return 0;
    }
    bool TryK(int i)
    {
        int x = rl[i];
        for (int c = 0; c < ncell; c++)
        {
            if (seen[c] == stamp) continue;
            bool ok = true;
            for (int a = 0; a < D; a++) { int cv = val[x * 3 + a]; if (cv >= 0 && cv != cellCoord[c * 3 + a]) { ok = false; break; } }
            if (!ok) continue;
            seen[c] = stamp;
            if (mc[c] < 0 || TryK(mc[c])) { mc[c] = i; return true; }
        }
        return false;
    }
    bool Match()
    {
        for (int c = 0; c < ncell; c++) { mc[c] = -1; seen[c] = 0; }
        stamp = 0;
        for (int i = 0; i < nreq; i++) { stamp++; if (!TryK(i)) return false; }
        for (int i = 0; i < 26; i++) solCell[i] = -1;
        for (int c = 0; c < ncell; c++) if (mc[c] >= 0) solCell[rl[mc[c]]] = c;
        return true;
    }

    public string SolString(int R_)
    {
        StringBuilder sb = new StringBuilder();
        for (int x = 0; x < 26; x++) if (solCell[x] >= 0) { if (sb.Length > 0) sb.Append(' '); sb.Append(G.STD[x]); sb.Append('='); int c = solCell[x]; for (int a = 0; a < D; a++) { sb.Append(c % R_); c /= R_; } }
        return sb.ToString();
    }
    // 0 mort, 1 coherent, 2 non resolu (limite de noeuds)
    public int Search(int R_, long lim)
    {
        R = R_; ncell = 1; for (int i = 0; i < D; i++) ncell *= R;
        if (nreq > ncell) return 0;
        if (!grpDone) Groups();
        int ful = (1 << D) - 1;
        for (int S = 1; S < ful; S++)
        {
            int c = ncell; for (int b = 0; b < axesOf[S].Length; b++) c /= R;
            if (maxg[S] > c) return 0;
        }
        if (!built) Build();
        int o = 0;
        for (int S = 1; S <= ful; S++) { offS[S] = o; int c = 1; for (int b = 0; b < axesOf[S].Length; b++) c *= R; o += c; capS[S] = ncell; for (int b = 0; b < axesOf[S].Length; b++) capS[S] /= R; }
        for (int i = 0; i < o; i++) cnt[i] = 0;
        if (lastR != R || lastD != D)
        {
            for (int c = 0; c < ncell; c++) { int t = c; for (int a = 0; a < D; a++) { cellCoord[c * 3 + a] = t % R; t /= R; } }
            lastR = R; lastD = D;
        }
        for (int i = 0; i < 80; i++) val[i] = -1;
        for (int i = 0; i < 26; i++) am[i] = 0;
        int n = 0; for (int x = 0; x < 26; x++) if ((reqMask >> x & 1) != 0) rl[n++] = x;
        nodes = 0; limit = lim;
        int r = Dfs(0, -1);
        lastNodes = nodes;
        return r;
    }
}

// ------------------------------------------------------------------------------------------------------------------
class Worker
{
    public Solver sv = new Solver();
    public const long L1 = 20000, L2 = 3000000;
    public long nPrep, nPrepDead, nSearch, nTier2, nUnres;
    public int[] A = new int[100], B = new int[100];
    public int[] st = new int[4];
    public string[] solStr = new string[8];
    int Tier(int R)
    {
        nSearch++;
        int s = sv.Search(R, L1);
        if (s == 2) { nTier2++; s = sv.Search(R, L2); if (s == 2) nUnres++; }
        if (s == 1) solStr[R] = sv.SolString(R);
        return s;
    }
    // carre trouve pour la famille f (0 bif5, 1 bif6, 2 bif7, 3 trif) : celui de la plus petite taille <= R testee avec succes (une solution RxR vaut en (R+1)x(R+1))
    public string SolFor(int f)
    {
        if (f == 3) return solStr[3];
        for (int R = 5 + f; R >= 5; R--) if (solStr[R] != null) return "R=" + R + " " + solStr[R];
        return null;
    }
    // bifide : st[0..2] = R 5, 6, 7 (0 mort, 1 coherent, 2 non resolu)
    public void TestBif(int ne, int req, bool allow5)
    {
        st[0] = st[1] = st[2] = 0; nPrep++; for (int i = 0; i < 8; i++) solStr[i] = null;
        if (!sv.Prepare(ne, A, B, 2, req)) { nPrepDead++; return; }
        int s7 = Tier(7);
        if (s7 == 0) return;
        st[2] = s7;
        int s6 = Tier(6);
        st[1] = s6; if (s6 == 1) st[2] = 1;
        if (allow5 && s6 != 0) { int s5 = Tier(5); st[0] = s5; if (s5 == 1) { st[1] = 1; st[2] = 1; } }
    }
    public void TestTri(int ne, int req)
    {
        st[3] = 0; nPrep++; for (int i = 0; i < 8; i++) solStr[i] = null;
        if (!sv.Prepare(ne, A, B, 3, req)) { nPrepDead++; return; }
        st[3] = Tier(3);
    }
}

// ------------------------------------------------------------------------------------------------------------------
static class Sets
{
    public static string[] Names; public static byte[][] Perms;
    static HashSet<string> seen;
    public static List<string> nm = new List<string>(); public static List<byte[]> pm = new List<byte[]>();
    static string KeyOf(byte[] b) { char[] c = new char[b.Length]; for (int i = 0; i < b.Length; i++) c[i] = (char)b[i]; return new string(c); }
    public static void ReadFile(string fn, string prefix, List<string> names, List<byte[]> perms, HashSet<string> dd, ref int lues)
    {
        foreach (string ln in File.ReadAllLines(fn))
        {
            if (ln.Length == 0) continue;
            string[] f = ln.Split('\t');
            if (prefix != null && !f[0].StartsWith(prefix)) continue;
            string[] v = f[2].Split(' '); if (v.Length != G.N) throw new Exception("perm " + f[0]);
            byte[] b = new byte[G.N]; for (int i = 0; i < G.N; i++) b[i] = (byte)int.Parse(v[i]);
            lues++;
            if (dd.Add(KeyOf(b))) { names.Add(f[0]); perms.Add(b); }
        }
    }
    public static byte[] Inv(byte[] T) { byte[] r = new byte[G.N]; for (int i = 0; i < G.N; i++) r[T[i]] = (byte)i; return r; }
    public static byte[] Columnar(int w, int[] ord, int sens)
    {
        int N = G.N; int[] len = new int[w], start = new int[w]; for (int c = 0; c < w; c++) len[c] = N / w + (c < N % w ? 1 : 0);
        int s = 0; for (int k = 0; k < w; k++) { start[ord[k]] = s; s += len[ord[k]]; }
        byte[] T = new byte[N];
        for (int i = 0; i < N; i++) { int c = i % w, row = i / w; T[i] = (byte)(start[c] + (sens == 0 ? row : len[c] - 1 - row)); }
        return T;
    }
    public static int[] WordOrder(string word)
    {
        int w = word.Length; int[] ord = new int[w]; for (int i = 0; i < w; i++) ord[i] = i;
        Array.Sort(ord, delegate (int a, int b) { int c = word[a].CompareTo(word[b]); return c != 0 ? c : a.CompareTo(b); });
        return ord;
    }
    // construit un ensemble : rall, mc, w5clo (decimations + colonnes w<=7), w5c8 (colonnes w=8), w5c (tout), ident, file:<chemin>
    public static void Build(string set, StringBuilder log)
    {
        List<string> names = new List<string>(); List<byte[]> perms = new List<byte[]>(); HashSet<string> dd = new HashSet<string>(); int lues = 0;
        string R15 = G.Root + @"W15-R\";
        if (set == "rall")
        {
            ReadFile(R15 + "route.txt", null, names, perms, dd, ref lues);
            ReadFile(R15 + "rail.txt", null, names, perms, dd, ref lues);
            ReadFile(R15 + "rot.txt", null, names, perms, dd, ref lues);
        }
        else if (set == "mc")
        {
            HashSet<string> ws = new HashSet<string>();
            foreach (string ln in File.ReadAllLines(G.Root + @"W4-K\mots.txt"))
            {
                string word = ln.Trim().ToUpperInvariant(); if (word.Length == 0 || !ws.Add(word)) continue;
                int w = word.Length; int[] ord = WordOrder(word);
                for (int sens = 0; sens < 2; sens++)
                {
                    byte[] T = Columnar(w, ord, sens); byte[][] two = new byte[][] { T, Inv(T) };
                    for (int d = 0; d < 2; d++) { lues++; if (dd.Add(KeyOf(two[d]))) { names.Add("mc:" + word + "_sens=" + sens + (d == 0 ? "_direct" : "_inverse")); perms.Add(two[d]); } }
                }
            }
        }
        else if (set == "w5c" || set == "w5clo" || set == "w5c8")
        {
            List<string> n0 = new List<string>(); List<byte[]> p0 = new List<byte[]>(); HashSet<string> d0 = new HashSet<string>(); int l0 = 0;
            ReadFile(R15 + "w5c.txt", null, n0, p0, d0, ref l0);
            lues = l0;
            for (int i = 0; i < n0.Count; i++)
            {
                bool w8 = n0[i].StartsWith("colonnes_w=8_");
                if (set == "w5c" || (set == "w5c8" && w8) || (set == "w5clo" && !w8)) { names.Add(n0[i]); perms.Add(p0[i]); }
            }
        }
        else if (set == "ident") { byte[] id = new byte[G.N]; for (int i = 0; i < G.N; i++) id[i] = (byte)i; names.Add("identite"); perms.Add(id); lues = 1; }
        else if (set.StartsWith("file:")) { ReadFile(set.Substring(5), null, names, perms, dd, ref lues); }
        else throw new Exception("set inconnu " + set);
        Names = names.ToArray(); Perms = perms.ToArray();
        log.AppendLine("ensemble " + set + " : lignes lues " + lues + ", permutations distinctes gardees " + Perms.Length);
    }
}

// ------------------------------------------------------------------------------------------------------------------
class Hit { public string text, name, label, sq; public int fam; public int status; }

static class Prog
{
    static string[] FN = { "bif5", "bif6", "bif7", "trif" };

    // ---------------- Q1 / Q2 ----------------
    static void RunQ12(Dictionary<string, string> opt)
    {
        int Q = int.Parse(opt["Q"]); string set = opt["set"]; string outp = opt["out"];
        string tf = opt.ContainsKey("textfile") ? opt["textfile"] : G.Root + @"W13-K\textes_nul.txt";
        int threads = opt.ContainsKey("threads") ? int.Parse(opt["threads"]) : 3;
        int hitcap = opt.ContainsKey("hitcap") ? int.Parse(opt["hitcap"]) : 20000;
        string[] ids; int[][] texts; G.ReadTexts(tf, out ids, out texts);
        int[] sel; if (opt.ContainsKey("texts")) sel = Array.ConvertAll(opt["texts"].Split(','), int.Parse); else { sel = new int[texts.Length]; for (int i = 0; i < sel.Length; i++) sel[i] = i; }
        int NT = sel.Length; byte[][] C = new byte[NT][]; int[] Cmask = new int[NT]; string[] tid = new string[NT];
        for (int t = 0; t < NT; t++) { tid[t] = ids[sel[t]]; C[t] = new byte[G.N]; for (int i = 0; i < G.N; i++) { C[t][i] = (byte)texts[sel[t]][i]; Cmask[t] |= 1 << C[t][i]; } }
        StringBuilder log = new StringBuilder(); Sets.Build(set, log);
        byte[][] PM = Sets.Perms; string[] PN = Sets.Names; int NP = PM.Length;
        if (opt.ContainsKey("pfrom")) { int pf = int.Parse(opt["pfrom"]); int pc = Math.Min(int.Parse(opt["pcount"]), NP - pf); byte[][] pm2 = new byte[pc][]; string[] pn2 = new string[pc]; Array.Copy(PM, pf, pm2, 0, pc); Array.Copy(PN, pf, pn2, 0, pc); PM = pm2; PN = pn2; NP = pc; log.AppendLine("tranche de l ensemble : permutations " + pf + " a " + (pf + pc - 1)); }
        log.AppendLine("lot Q" + Q + " set=" + set + " textes=" + string.Join(",", tid) + " permutations=" + NP + " structures=420 tests par texte et par permutation=840 (bifide 6x6/7x7 partagent une union-find ; trifide)");
        Stopwatch sw = Stopwatch.StartNew();
        long[][] coh = new long[NT][], unr = new long[NT][];
        for (int t = 0; t < NT; t++) { coh[t] = new long[4]; unr[t] = new long[4]; }
        List<Hit> hits = new List<Hit>(); object lk = new object();
        long totPrep = 0, totDead = 0, totSearch = 0, totT2 = 0, totUnres = 0; int done = 0;
        int chunk = 32; int nch = (NP + chunk - 1) / chunk;
        ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
        string prog = outp + ".avancement"; File.WriteAllText(prog, "");
        Parallel.For(0, nch, po, delegate (int ch)
        {
            Worker w = new Worker(); long[][] lc = new long[NT][], lu = new long[NT][]; for (int t = 0; t < NT; t++) { lc[t] = new long[4]; lu[t] = new long[4]; }
            List<Hit> lh = new List<Hit>(); byte[] Y = new byte[G.N]; int[] A = w.A, B = w.B;
            int lo = ch * chunk, hi = Math.Min(NP, lo + chunk);
            for (int pi = lo; pi < hi; pi++)
            {
                byte[] T = PM[pi];
                for (int t = 0; t < NT; t++)
                {
                    byte[] ct = C[t]; byte[] Yc = Y;
                    if (Q == 1) for (int j = 0; j < G.N; j++) Y[j] = ct[T[j]]; else Yc = ct;
                    int req = Cmask[t] | G.Pmask;
                    for (int ti = 0; ti < G.NS; ti++)
                    {
                        for (int D = 2; D <= 3; D++)
                        {
                            byte[] ex = G.EX[D][ti], ep = G.EP[D][ti], ey = G.EY[D][ti]; int ne = 0;
                            for (int u = 0; u < 24; u++)
                            {
                                int q = Q == 1 ? G.KP[u] : T[G.KP[u]]; int bse = q * D; int l3 = G.KL[u] * 3;
                                for (int e = 0; e < D; e++) { A[ne] = l3 + ex[bse + e]; B[ne] = Yc[ep[bse + e]] * 3 + ey[bse + e]; ne++; }
                            }
                            if (D == 2) w.TestBif(ne, req, false); else w.TestTri(ne, req);
                            int f0 = D == 2 ? 1 : 3, f1 = D == 2 ? 2 : 3;
                            for (int f = f0; f <= f1; f++)
                            {
                                int s = w.st[f];
                                if (s == 1) { lc[t][f]++; if (lh.Count < hitcap) { Hit h = new Hit(); h.text = tid[t]; h.name = PN[pi]; h.label = G.SLabel(ti); h.fam = f; h.status = 1; h.sq = w.SolFor(f); lh.Add(h); } }
                                else if (s == 2) { lu[t][f]++; if (lh.Count < hitcap) { Hit h = new Hit(); h.text = tid[t]; h.name = PN[pi]; h.label = G.SLabel(ti); h.fam = f; h.status = 2; h.sq = null; lh.Add(h); } }
                            }
                        }
                    }
                }
            }
            lock (lk)
            {
                for (int t = 0; t < NT; t++) for (int f = 0; f < 4; f++) { coh[t][f] += lc[t][f]; unr[t][f] += lu[t][f]; }
                hits.AddRange(lh); totPrep += w.nPrep; totDead += w.nPrepDead; totSearch += w.nSearch; totT2 += w.nTier2; totUnres += w.nUnres;
                done++; if (done % Math.Max(1, nch / 20) == 0) File.AppendAllText(prog, done + "/" + nch + " t=" + (int)sw.Elapsed.TotalSeconds + "s\n");
            }
        });
        WriteOut(outp, "Q" + Q + "|" + set, NP * 840L, tid, coh, unr, hits, log, sw, totPrep, totDead, totSearch, totT2, totUnres);
    }

    static void WriteOut(string outp, string lot, long testsPerText, string[] tid, long[][] coh, long[][] unr, List<Hit> hits, StringBuilder log, Stopwatch sw,
        long totPrep, long totDead, long totSearch, long totT2, long totUnres)
    {
        StringBuilder sb = new StringBuilder("texte\tlot\ttests\tcoh_bif5\tcoh_bif6\tcoh_bif7\tcoh_trif\tcoh_total\tnonresolu_bif5\tnonresolu_bif6\tnonresolu_bif7\tnonresolu_trif\tnonresolu_total\n");
        for (int t = 0; t < tid.Length; t++)
        {
            long c = coh[t][0] + coh[t][1] + coh[t][2] + coh[t][3], u = unr[t][0] + unr[t][1] + unr[t][2] + unr[t][3];
            sb.Append(tid[t] + "\t" + lot + "\t" + testsPerText + "\t" + coh[t][0] + "\t" + coh[t][1] + "\t" + coh[t][2] + "\t" + coh[t][3] + "\t" + c + "\t" + unr[t][0] + "\t" + unr[t][1] + "\t" + unr[t][2] + "\t" + unr[t][3] + "\t" + u + "\n");
        }
        File.WriteAllText(outp + ".tsv", sb.ToString());
        hits.Sort(delegate (Hit a, Hit b) { int c = string.CompareOrdinal(a.text, b.text); if (c != 0) return c; c = string.CompareOrdinal(a.name, b.name); if (c != 0) return c; c = string.CompareOrdinal(a.label, b.label); return c != 0 ? c : a.fam.CompareTo(b.fam); });
        StringBuilder hb = new StringBuilder("texte\tnom\tstructure\tfamille\tstatut\tcarre\n");
        foreach (Hit h in hits) hb.Append(h.text + "\t" + h.name + "\t" + h.label + "\t" + FN[h.fam] + "\t" + (h.status == 1 ? "coherent" : "NON_RESOLU") + "\t" + (h.sq ?? "-") + "\n");
        File.WriteAllText(outp + ".hits.tsv", hb.ToString());
        log.AppendLine("secondes=" + (int)sw.Elapsed.TotalSeconds + " ; unions-find=" + totPrep + " mortes avant recherche=" + totDead + " recherches=" + totSearch + " passes au 2e niveau (limite 20 000 puis 3 000 000 noeuds)=" + totT2 + " NON RESOLUS finaux=" + totUnres);
        File.WriteAllText(outp + ".log", log.ToString());
        Console.Write(sb.ToString()); Console.Write(log.ToString());
    }

    // ---------------- Q3 ----------------
    class Cell { public long[] c; public long[] u; }
    static void RunQ3(Dictionary<string, string> opt)
    {
        string outp = opt["out"]; string wsrc = opt["words"];
        string tf = opt.ContainsKey("textfile") ? opt["textfile"] : G.Root + @"W13-K\textes_nul.txt";
        int threads = opt.ContainsKey("threads") ? int.Parse(opt["threads"]) : 3;
        int hitcap = opt.ContainsKey("hitcap") ? int.Parse(opt["hitcap"]) : 20000;
        bool aggr = opt.ContainsKey("aggr");
        int[] stages = opt.ContainsKey("stages") ? Array.ConvertAll(opt["stages"].Split(','), int.Parse) : new int[] { 2, 3 };
        string[] ids; int[][] texts; G.ReadTexts(tf, out ids, out texts);
        int[] sel; if (opt.ContainsKey("texts")) sel = Array.ConvertAll(opt["texts"].Split(','), int.Parse); else { sel = new int[texts.Length]; for (int i = 0; i < sel.Length; i++) sel[i] = i; }
        int NT = sel.Length; byte[][] C = new byte[NT][]; int[] Cmask = new int[NT]; string[] tid = new string[NT];
        for (int t = 0; t < NT; t++) { tid[t] = ids[sel[t]]; C[t] = new byte[G.N]; for (int i = 0; i < G.N; i++) { C[t][i] = (byte)texts[sel[t]][i]; Cmask[t] |= 1 << C[t][i]; } }
        StringBuilder log = new StringBuilder();
        // mots : liste de cles (lettres STD) ; en mode keys:p, on enumere les rangs directement (ranks = true)
        List<string> words = new List<string>(); bool keysMode = wsrc.StartsWith("keys:"); int kp = 0;
        if (keysMode) { kp = int.Parse(wsrc.Substring(5)); }
        else
        {
            int lmin = opt.ContainsKey("lmin") ? int.Parse(opt["lmin"]) : 1, lmax = opt.ContainsKey("lmax") ? int.Parse(opt["lmax"]) : 99;
            foreach (string ln in File.ReadAllLines(wsrc))
            {
                if (ln.Length == 0) continue; string w = ln.Split('\t')[0].Trim().ToUpperInvariant();
                if (w.Length < lmin || w.Length > lmax) continue; bool okw = true; foreach (char ch in w) if (ch < 'A' || ch > 'Z') okw = false;
                if (okw) words.Add(w);
            }
            int from = opt.ContainsKey("from") ? int.Parse(opt["from"]) : 0, count = opt.ContainsKey("count") ? int.Parse(opt["count"]) : int.MaxValue;
            if (from > words.Count) from = words.Count; count = Math.Min(count, words.Count - from);
            words = words.GetRange(from, count);
        }
        int nkeys = 1; if (keysMode) for (int i = 0; i < kp; i++) nkeys *= 26;
        int NW = keysMode ? nkeys : words.Count;
        log.AppendLine("lot Q3 mots=" + (keysMode ? "toutes les cles de longueur " + kp : wsrc) + " nombre=" + NW + " textes=" + string.Join(",", tid) + " stages=" + string.Join(",", stages));
        Stopwatch sw = Stopwatch.StartNew();
        long[][] coh = new long[NT][], unr = new long[NT][]; for (int t = 0; t < NT; t++) { coh[t] = new long[4]; unr[t] = new long[4]; }
        Dictionary<string, Cell> cells = new Dictionary<string, Cell>();
        List<Hit> hits = new List<Hit>(); object lk = new object();
        long totPrep = 0, totDead = 0, totSearch = 0, totT2 = 0, totUnres = 0; int done = 0;
        ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
        string prog = outp + ".avancement"; File.WriteAllText(prog, "");
        int chunk = 4; int nch = (NW + chunk - 1) / chunk;
        Parallel.For(0, nch, po, delegate (int ch)
        {
            Worker w = new Worker(); long[][] lc = new long[NT][], lu = new long[NT][]; for (int t = 0; t < NT; t++) { lc[t] = new long[4]; lu[t] = new long[4]; }
            Dictionary<string, Cell> lcell = new Dictionary<string, Cell>(); List<Hit> lh = new List<Hit>();
            byte[] Y = new byte[G.N]; int[] A = w.A, B = w.B; int[] key = new int[40]; int[] Lx = new int[24];
            int lo = ch * chunk, hi = Math.Min(NW, lo + chunk);
            for (int wi = lo; wi < hi; wi++)
            {
                int p;
                if (keysMode) p = kp; else p = words[wi].Length;
                for (int tab = 0; tab < 2; tab++)
                {
                    if (keysMode) { int x = wi; for (int r = 0; r < p; r++) { key[r] = x % 26; x /= 26; } }
                    else for (int r = 0; r < p; r++) key[r] = G.RANK[tab][G.STD.IndexOf(words[wi][r])];
                    string wlab = keysMode ? KeyLab(key, p, tab) : words[wi];
                    // en mode keys, on ne boucle que sur tab 0 et 1 avec les rangs fixes (les cles de rang sont les memes cles pour les deux tableaux)
                    for (int form = 0; form < 2; form++)
                        foreach (int stage in stages)
                        {
                            for (int t = 0; t < NT; t++)
                            {
                                byte[] ct = C[t]; int req; byte[] Yc = Y;
                                if (stage == 2)
                                {
                                    int m = 0;
                                    for (int j = 0; j < G.N; j++) { int rk = G.RANK[tab][ct[j]]; int kk = key[j % p]; Y[j] = (byte)G.TABL[tab][form == 0 ? G.Mod26(rk - kk) : G.Mod26(kk - rk)]; m |= 1 << Y[j]; }
                                    for (int u = 0; u < 24; u++) Lx[u] = G.KL[u];
                                    req = m | G.Pmask;
                                }
                                else
                                {
                                    int m = 0;
                                    for (int u = 0; u < 24; u++) { int rk = G.RANK[tab][G.KL[u]]; int kk = key[G.KP[u] % p]; Lx[u] = G.TABL[tab][form == 0 ? G.Mod26(rk - kk) : G.Mod26(kk - rk)]; m |= 1 << Lx[u]; }
                                    Yc = ct; req = Cmask[t] | m;
                                }
                                bool allow5 = G.Pop(req) <= 25;
                                for (int ti = 0; ti < G.NS; ti++)
                                {
                                    for (int D = 2; D <= 3; D++)
                                    {
                                        byte[] ex = G.EX[D][ti], ep = G.EP[D][ti], ey = G.EY[D][ti]; int ne = 0;
                                        for (int u = 0; u < 24; u++)
                                        {
                                            int bse = G.KP[u] * D; int l3 = Lx[u] * 3;
                                            for (int e = 0; e < D; e++) { A[ne] = l3 + ex[bse + e]; B[ne] = Yc[ep[bse + e]] * 3 + ey[bse + e]; ne++; }
                                        }
                                        if (D == 2) w.TestBif(ne, req, allow5); else w.TestTri(ne, req);
                                        int f0 = D == 2 ? 0 : 3, f1 = D == 2 ? 2 : 3;
                                        for (int f = f0; f <= f1; f++)
                                        {
                                            int s = w.st[f]; if (s == 0) continue;
                                            if (s == 1) lc[t][f]++; else lu[t][f]++;
                                            if (aggr)
                                            {
                                                string ck = (stage == 2 ? "A2" : "A3") + "|" + FN[f] + "|" + G.SLabel(ti) + "|" + (tab == 0 ? "STD" : "KA") + "|f" + form + "|p" + p;
                                                Cell cc; if (!lcell.TryGetValue(ck, out cc)) { cc = new Cell(); cc.c = new long[NT]; cc.u = new long[NT]; lcell[ck] = cc; }
                                                if (s == 1) cc.c[t]++; else cc.u[t]++;
                                            }
                                            else if (lh.Count < hitcap)
                                            {
                                                Hit h = new Hit(); h.text = tid[t]; h.name = wlab + "|" + (tab == 0 ? "STD" : "KA") + "|f" + form + "|" + (stage == 2 ? "apresF" : "avantF");
                                                h.label = G.SLabel(ti); h.fam = f; h.status = s; h.sq = s == 1 ? w.SolFor(f) : null; lh.Add(h);
                                            }
                                        }
                                    }
                                }
                            }
                        }
                }
            }
            lock (lk)
            {
                for (int t = 0; t < NT; t++) for (int f = 0; f < 4; f++) { coh[t][f] += lc[t][f]; unr[t][f] += lu[t][f]; }
                foreach (KeyValuePair<string, Cell> kv in lcell)
                {
                    Cell cc; if (!cells.TryGetValue(kv.Key, out cc)) { cc = new Cell(); cc.c = new long[NT]; cc.u = new long[NT]; cells[kv.Key] = cc; }
                    for (int t = 0; t < NT; t++) { cc.c[t] += kv.Value.c[t]; cc.u[t] += kv.Value.u[t]; }
                }
                hits.AddRange(lh); totPrep += w.nPrep; totDead += w.nPrepDead; totSearch += w.nSearch; totT2 += w.nTier2; totUnres += w.nUnres;
                done++; if (done % Math.Max(1, nch / 20) == 0) File.AppendAllText(prog, done + "/" + nch + " mots=" + (done * chunk) + " t=" + (int)sw.Elapsed.TotalSeconds + "s\n");
            }
        });
        if (aggr)
        {
            StringBuilder ab = new StringBuilder("label\tE");
            for (int t = 0; t < NT; t++) ab.Append("\t" + tid[t]); ab.Append("\tnonresolus\n");
            List<string> keysL = new List<string>(cells.Keys); keysL.Sort(string.CompareOrdinal);
            foreach (string k in keysL) { ab.Append(k + "\t-"); long uu = 0; for (int t = 0; t < NT; t++) { ab.Append("\t" + cells[k].c[t]); uu += cells[k].u[t]; } ab.Append("\t" + uu + "\n"); }
            File.WriteAllText(outp + ".cells.tsv", ab.ToString());
        }
        long tests = (long)NW * 2 * 2 * stages.Length * 420 * 2;
        WriteOut(outp, "Q3", tests, tid, coh, unr, hits, log, sw, totPrep, totDead, totSearch, totT2, totUnres);
    }
    static string KeyLab(int[] key, int p, int tab) { StringBuilder s = new StringBuilder(); for (int r = 0; r < p; r++) s.Append(G.STD[G.TABL[tab][key[r]]]); return s.ToString(); }

    // ---------------- tableau sans texte ----------------
    static void Struct(string outp)
    {
        StringBuilder sb = new StringBuilder(); StringBuilder log = new StringBuilder();
        sb.Append("Tableau SANS texte (aucun calcul sur K4 ni sur les melanges)\n");
        sb.Append("structures F : 420 (p=2..20 avec tous les decalages, message entier ; enc/dec) ; egalites par test : bifide 2x24=48, trifide 3x24=72 (toutes presentes)\n");
        sb.Append("lot\tpermutations\ttests_par_texte(840 par permutation : bifide partage 6x6/7x7 + trifide)\tfamilles_comptees\n");
        string[] sets = { "rall", "mc", "w5clo", "w5c8", "ident" };
        Dictionary<string, HashSet<string>> keyset = new Dictionary<string, HashSet<string>>();
        foreach (string s in sets)
        {
            Sets.Build(s, log);
            HashSet<string> hs = new HashSet<string>(); foreach (byte[] b in Sets.Perms) { char[] c = new char[G.N]; for (int i = 0; i < G.N; i++) c[i] = (char)b[i]; hs.Add(new string(c)); }
            keyset[s] = hs;
            sb.Append("Q1 et Q2 : " + s + "\t" + Sets.Perms.Length + "\t" + (Sets.Perms.Length * 840L) + "\tbif6,bif7,trif\n");
        }
        int ov = 0; foreach (string k in keyset["mc"]) if (keyset["rall"].Contains(k)) ov++;
        sb.Append("recouvrement mc inter rall : " + ov + "\n");
        ov = 0; foreach (string k in keyset["w5clo"]) if (keyset["rall"].Contains(k) || keyset["mc"].Contains(k)) ov++;
        int ov8 = 0; foreach (string k in keyset["w5c8"]) if (keyset["rall"].Contains(k) || keyset["mc"].Contains(k)) ov8++;
        sb.Append("recouvrement w5clo avec (rall ou mc) : " + ov + " ; w5c8 avec (rall ou mc) : " + ov8 + "\n");
        // validation MC contre w5c : mots de 8 lettres au plus
        {
            Dictionary<string, string> byName = new Dictionary<string, string>();
            foreach (string ln in File.ReadAllLines(G.Root + @"W15-R\w5c.txt"))
            {
                string[] f = ln.Split('\t'); string nm = f[0]; int h = nm.IndexOf('#'); if (h > 0) nm = nm.Substring(0, h);
                string[] v = f[2].Split(' '); char[] c = new char[G.N]; for (int q = 0; q < G.N; q++) c[q] = (char)int.Parse(v[q]);
                if (!byName.ContainsKey(nm)) byName[nm] = new string(c);
            }
            int tested = 0, same = 0, miss = 0, diff = 0; HashSet<string> ws = new HashSet<string>();
            foreach (string ln in File.ReadAllLines(G.Root + @"W4-K\mots.txt"))
            {
                string word = ln.Trim().ToUpperInvariant(); if (word.Length == 0 || word.Length > 8 || !ws.Add(word)) continue;
                int w = word.Length; int[] ord = Sets.WordOrder(word); string os = ""; foreach (int o in ord) os += o;
                for (int sens = 0; sens < 2; sens++)
                {
                    byte[] T = Sets.Columnar(w, ord, sens); byte[][] two = new byte[][] { T, Sets.Inv(T) };
                    for (int d = 0; d < 2; d++)
                    {
                        string nm = "colonnes_w=" + w + "_ordre=" + os + "_sens=" + sens + (d == 0 ? "_direct" : "_inverse"); tested++;
                        string v; if (!byName.TryGetValue(nm, out v)) { miss++; continue; }
                        char[] c = new char[G.N]; for (int q = 0; q < G.N; q++) c[q] = (char)two[d][q];
                        if (new string(c) == v) same++; else diff++;
                    }
                }
            }
            sb.Append("validation des colonnes a mot-cle contre w5c (mots <= 8 lettres) : testees " + tested + ", identiques " + same + ", absentes " + miss + ", differentes " + diff + "\n");
        }
        sb.Append("Q3 : par mot : 2 tableaux x 2 formes x 2 etages (apres F, avant F) x 420 structures x 2 types (bifide, trifide) = 6720 tests par texte et par mot (le 5x5 est teste apres F quand les lettres requises tiennent en 25)\n");
        string ml = G.Root + @"W9-L\mots.txt"; int[] byLen = new int[40];
        foreach (string ln in File.ReadAllLines(ml)) { int t = ln.IndexOf('\t'); byLen[t > 39 ? 39 : t]++; }
        sb.Append("dictionnaire work/W9-L/mots.txt : mots par longueur (4 a 15) :");
        for (int l = 4; l <= 15; l++) sb.Append(" " + l + ":" + byLen[l]);
        sb.Append("\n");
        File.WriteAllText(outp, sb.ToString() + "\n" + log.ToString());
        Console.Write(sb.ToString()); Console.Write(log.ToString());
    }

    // ---------------- controle contre force brute ----------------
    static Random rng = new Random(20201218);
    static bool BruteRec(int i, int nl, int[] lt, int ncell, int R, int D, int[] cell, bool[] used, int ne, int[] A, int[] B)
    {
        if (i == nl) return true;
        for (int c = 0; c < ncell; c++)
        {
            if (used[c]) continue; used[c] = true; cell[i] = c;
            bool good = true;
            for (int e = 0; e < ne && good; e++)
            {
                int xa = A[e] / 3, aa = A[e] % 3, xb = B[e] / 3, ab = B[e] % 3;
                int ia = Array.IndexOf(lt, xa), ib = Array.IndexOf(lt, xb);
                if (ia > i || ib > i) continue;
                int ca = cell[ia], cb = cell[ib];
                for (int q = 0; q < aa; q++) ca /= R; ca %= R;
                for (int q = 0; q < ab; q++) cb /= R; cb %= R;
                if (ca != cb) good = false;
            }
            if (good && BruteRec(i + 1, nl, lt, ncell, R, D, cell, used, ne, A, B)) { used[c] = false; return true; }
            used[c] = false;
        }
        return false;
    }
    static void Brute(string outp, int n)
    {
        Solver sv = new Solver(); StringBuilder sb = new StringBuilder();
        int[][] cfg = { new int[] { 3, 2 }, new int[] { 2, 3 }, new int[] { 3, 3 }, new int[] { 2, 2 } };
        foreach (int[] cf in cfg)
        {
            int R = cf[0], D = cf[1]; int ncell = 1; for (int i = 0; i < D; i++) ncell *= R;
            long nco = 0, nde = 0, nun = 0, nbad = 0;
            int nn = n; if (R == 3 && D == 3) nn = n / 4;
            for (int it = 0; it < nn; it++)
            {
                int nl = 2 + rng.Next(Math.Min(ncell, R == 3 && D == 3 ? 6 : 9) - 1);
                int[] pool = new int[26]; for (int i = 0; i < 26; i++) pool[i] = i;
                for (int i = 25; i > 0; i--) { int j = rng.Next(i + 1); int t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
                int[] lt = new int[nl]; Array.Copy(pool, lt, nl);
                int ne = 1 + rng.Next(Math.Min(14, 3 * nl)); int[] A = new int[100], B = new int[100];
                for (int e = 0; e < ne; e++) { A[e] = lt[rng.Next(nl)] * 3 + rng.Next(D); B[e] = lt[rng.Next(nl)] * 3 + rng.Next(D); }
                int req = 0; foreach (int x in lt) req |= 1 << x;
                bool br = BruteRec(0, nl, lt, ncell, R, D, new int[nl], new bool[ncell], ne, A, B);
                int s; if (!sv.Prepare(ne, A, B, D, req)) s = 0; else s = sv.Search(R, 100000000);
                if (s == 2) nun++;
                else if ((s == 1) != br) nbad++;
                if (br) nco++; else nde++;
            }
            sb.Append("R=" + R + " D=" + D + " instances=" + nn + " coherentes(brute)=" + nco + " mortes(brute)=" + nde + " non_resolus=" + nun + " DESACCORDS=" + nbad + "\n");
        }
        // instance connue : quatre lettres forcees dans (v, v, *) d'un trifide 3x3x3 -> mort
        {
            int[] A = new int[100], B = new int[100]; int ne = 0;
            // lettres 0..3 : axe0 de chacune egal a l'axe0 de la lettre 4, axe1 de chacune egal a l'axe1 de la lettre 4 (donc meme (v,v))
            for (int x = 0; x < 3; x++) { A[ne] = x * 3 + 0; B[ne] = 3 * 3 + 0; ne++; A[ne] = x * 3 + 1; B[ne] = 3 * 3 + 1; ne++; }
            int req = 0xf; bool ok = sv.Prepare(ne, A, B, 3, req); int s = ok ? sv.Search(3, 1000000) : 0;
            sb.Append("cas du defaut de w19a (4 lettres dans (v,v,*) d'un trifide 3x3x3, 3 cellules) : statut " + s + " (0 attendu)\n");
        }
        File.WriteAllText(outp, sb.ToString()); Console.Write(sb.ToString());
    }

    static int Main(string[] args)
    {
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch { }
        G.Init();
        if (args.Length < 2) { Console.WriteLine("usage : voir l'en-tete"); return 1; }
        if (args[0] == "struct") { Struct(args[1]); return 0; }
        if (args[0] == "brute") { Brute(args[1], args.Length > 2 ? int.Parse(args[2]) : 20000); return 0; }
        Dictionary<string, string> opt = new Dictionary<string, string>();
        for (int i = 1; i < args.Length; i++) { string[] kv = args[i].Split(new char[] { '=' }, 2); opt[kv[0]] = kv.Length > 1 ? kv[1] : "1"; }
        if (args[0] == "q12") { RunQ12(opt); return 0; }
        if (args[0] == "q3") { RunQ3(opt); return 0; }
        return 1;
    }
}
