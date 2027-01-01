// w19a.cs -- W19-A : fractionnement (bifide 5x5/6x6/7x7, trifide) + UN etage aligne (A1 autocle par le chiffre, A2 cle periodique apres, A3 cle periodique avant)
// Role   : test EXACT (union-find + retour arriere + couplage) de coherence des egalites de coordonnees des 24 lettres connues (voir plan.md).
// Compil : C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /o+ /out:w19a.exe w19a.cs
// Usage  : w19a.exe struct out.txt
//          w19a.exe lot LOT=<L0|A1|A2a|A2b|A3a|A3b> out=<fichier.tsv> [fam=0,1,2,3] [texts=0,1,..] [textfile=<chemin>] [threads=3]
//            A2a = A2 p=1,2 ; A2b = A2 p=3 ; A3a = A3 p=1,2 ; A3b = A3 p=3 ; fam 0=bif5 1=bif6 2=bif7 3=trif (A3 : pas de fam 0)
//          w19a.exe wit <wit.tsv> out.txt        (rejoue les temoins plantes par chiffreur.js)
// Entrees: work/W13-K/textes_nul.txt (21 lignes "id TAB texte", K4 = indice 0), wit.tsv (temoins).
// Sorties: TSV : label, v, E, comptes de cles coherentes par texte (21 colonnes), inconnus, premiere cle K4 ; + <out>.sum (comptes totaux).
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

class Tmpl { public int D, p, off, dir, ne; public int[] posP, axP, posY, axY, n1base; }

class Solver
{
    int[] parent = new int[80], root = new int[80], sz = new int[80], clsId = new int[80];
    int[] cnt = new int[3 * 80];
    int R, D, ncell, cap;
    long nodes; public const long NodeLimit = 200000;
    int[] coord = new int[26 * 3];
    int[] cntAx = new int[3 * 8];
    int[] used = new int[64];
    int[] ustack = new int[4096]; int us;
    int[] clsStart = new int[100], clsMem = new int[400], order = new int[100];
    int ncls;
    int[] cellCoord = new int[64 * 3];
    int[] reqList = new int[26]; int nreq;
    int[] matchCell = new int[64]; int[] seen = new int[64]; int stamp;
    int[] adjCache = new int[26 * 64]; int[] adjN = new int[26];
    int lastR = -1, lastD = -1;
    int[] letsB = new int[26], rootsB = new int[80], csizeB = new int[100], cstartB = new int[101], fillB = new int[100], memB = new int[400], idxB = new int[100];

    int Find(int x) { while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
    static int Pop(int x) { int c = 0; while (x != 0) { x &= x - 1; c++; } return c; }

    // retourne 0 = incoherent (exact), 1 = coherent (solution trouvee), 2 = inconnu (limite de noeuds)
    public int Check(int ne, int[] n1, int[] n2, int reqMask, int R_, int D_)
    {
        R = R_; D = D_;
        ncell = 1; for (int i = 0; i < D; i++) ncell *= R;
        cap = ncell / R;
        if (Pop(reqMask) > ncell) return 0;
        int nn = 26 * D;
        for (int i = 0; i < nn; i++) parent[i] = i;
        int tmask = 0;
        for (int e = 0; e < ne; e++)
        {
            int a = n1[e], b = n2[e];
            if (a == b) continue;
            int ra = Find(a), rb = Find(b);
            if (ra != rb) parent[ra] = rb;
            tmask |= (1 << (a / D)) | (1 << (b / D));
        }
        int[] lets = letsB; int m = 0;
        for (int x = 0; x < 26; x++) if ((tmask >> x & 1) != 0) lets[m++] = x;
        for (int i = 0; i < m; i++) for (int a = 0; a < D; a++) root[lets[i] * D + a] = Find(lets[i] * D + a);
        // lettres distinctes dans la meme cellule
        for (int i = 0; i < m; i++)
            for (int j = i + 1; j < m; j++)
            {
                bool same = true;
                for (int a = 0; a < D; a++) if (root[lets[i] * D + a] != root[lets[j] * D + a]) { same = false; break; }
                if (same) return 0;
            }
        // capacite par classe et axe
        for (int i = 0; i < 3 * 80; i++) cnt[i] = 0;
        for (int i = 0; i < m; i++)
            for (int a = 0; a < D; a++)
                if (++cnt[a * 80 + root[lets[i] * D + a]] > cap) return 0;
        // classes (taille >= 2 noeuds)
        for (int i = 0; i < nn; i++) { sz[i] = 0; clsId[i] = -1; }
        for (int i = 0; i < m; i++) for (int a = 0; a < D; a++) sz[root[lets[i] * D + a]]++;
        ncls = 0; int tot = 0;
        int[] roots = rootsB; int nr = 0;
        for (int i = 0; i < m; i++)
            for (int a = 0; a < D; a++)
            {
                int r = root[lets[i] * D + a];
                if (sz[r] >= 2 && clsId[r] < 0) { clsId[r] = ncls++; roots[nr++] = r; }
            }
        // membres a plat, classes triees par taille decroissante
        int[] csize = csizeB; int[] cstart = cstartB;
        for (int c = 0; c < ncls; c++) csize[c] = sz[roots[c]];
        for (int c = 0; c < ncls; c++) { cstart[c] = tot; tot += csize[c]; }
        cstart[ncls] = tot;
        int[] fill = fillB; for (int c = 0; c < ncls; c++) fill[c] = 0;
        int[] mem = memB;
        for (int i = 0; i < m; i++)
            for (int a = 0; a < D; a++)
            {
                int r = root[lets[i] * D + a];
                if (sz[r] >= 2) { int c = clsId[r]; mem[cstart[c] + fill[c]++] = lets[i] * D + a; }
            }
        // ordre : taille decroissante ; on recopie dans clsStart/clsMem dans cet ordre
        int[] idx = idxB; for (int c = 0; c < ncls; c++) idx[c] = c;
        for (int i = 1; i < ncls; i++) { int v = idx[i]; int j = i - 1; while (j >= 0 && csize[idx[j]] < csize[v]) { idx[j + 1] = idx[j]; j--; } idx[j + 1] = v; }
        int pos = 0;
        for (int k = 0; k < ncls; k++)
        {
            int c = idx[k]; clsStart[k] = pos;
            for (int q = 0; q < csize[c]; q++) clsMem[pos++] = mem[cstart[c] + q];
        }
        clsStart[ncls] = pos;
        // etat
        for (int i = 0; i < 26 * 3; i++) coord[i] = -1;
        for (int i = 0; i < 3 * 8; i++) cntAx[i] = 0;
        for (int i = 0; i < ncell; i++) used[i] = -1;
        us = 0; nodes = 0;
        nreq = 0; for (int x = 0; x < 26; x++) if ((reqMask >> x & 1) != 0) reqList[nreq++] = x;
        if (lastR != R || lastD != D)
        {
            for (int c = 0; c < ncell; c++) { int t = c; for (int a = 0; a < D; a++) { cellCoord[c * 3 + a] = t % R; t /= R; } }
            lastR = R; lastD = D;
        }
        return Dfs(0, -1);
    }

    bool Assign(int k, int v, out int mark)
    {
        mark = us; bool ok = true;
        for (int mm = clsStart[k]; mm < clsStart[k + 1]; mm++)
        {
            int node = clsMem[mm]; int x = node / D, a = node - x * D;
            coord[x * 3 + a] = v;
            if (++cntAx[a * 8 + v] > cap) ok = false;
            bool comp = true; int cell = 0, mul = 1;
            for (int q = 0; q < D; q++) { int cv = coord[x * 3 + q]; if (cv < 0) { comp = false; break; } cell += cv * mul; mul *= R; }
            if (comp)
            {
                int o = used[cell];
                if (o < 0) { used[cell] = x; ustack[us++] = cell; }
                else if (o != x) ok = false;
            }
        }
        return ok;
    }
    void Unassign(int k, int v, int mark)
    {
        while (us > mark) used[ustack[--us]] = -1;
        for (int mm = clsStart[k]; mm < clsStart[k + 1]; mm++)
        {
            int node = clsMem[mm]; int x = node / D, a = node - x * D;
            coord[x * 3 + a] = -1; cntAx[a * 8 + v]--;
        }
    }
    int Dfs(int k, int maxused)
    {
        if (++nodes > NodeLimit) return 2;
        if (k == ncls) return Match() ? 1 : 0;
        int top = Math.Min(R, maxused + 2);
        for (int v = 0; v < top; v++)
        {
            int mark;
            bool ok = Assign(k, v, out mark);
            if (ok)
            {
                int r = Dfs(k + 1, Math.Max(maxused, v));
                if (r != 0) { return r; }
            }
            Unassign(k, v, mark);
        }
        return 0;
    }
    bool TryK(int i)
    {
        int x = reqList[i];
        for (int c = 0; c < ncell; c++)
        {
            bool ok = true;
            for (int a = 0; a < D; a++) { int cv = coord[x * 3 + a]; if (cv >= 0 && cv != cellCoord[c * 3 + a]) { ok = false; break; } }
            if (!ok || seen[c] == stamp) continue;
            seen[c] = stamp;
            if (matchCell[c] < 0 || TryK(matchCell[c])) { matchCell[c] = i; return true; }
        }
        return false;
    }
    bool Match()
    {
        for (int c = 0; c < ncell; c++) { matchCell[c] = -1; seen[c] = 0; }
        stamp = 0;
        for (int i = 0; i < nreq; i++) { stamp++; if (!TryK(i)) return false; }
        return true;
    }
}

class Ctx
{
    public int NT; public int[][] T; public string[] ID; public int[] Cmask;
    public int[][][][][] DL;   // [t][tab][si][L] -> int[97] (lettres D ; -1 si i<L)
    public int[][][][] DM;     // masque des lettres D pour i>=L
}

static class W19
{
    public const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    public const string KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
    static int[][] RANK = new int[2][], TABL = new int[2][];
    static int[] FR = { 5, 6, 7, 3 }, FD = { 2, 2, 2, 3 };
    static string[] FN = { "bif5", "bif6", "bif7", "trif" };
    static int[] knownP = new int[97];
    static int Pmask;
    static Tmpl[][] TM = new Tmpl[4][]; // indice D (2,3)
    static int[][] TMETA; // pour template idx : p, off, dir
    const int NTM = 420;

    static void Init()
    {
        string[] tabs = { STD, KA };
        for (int t = 0; t < 2; t++)
        {
            RANK[t] = new int[26]; TABL[t] = new int[26];
            for (int r = 0; r < 26; r++) { int l = STD.IndexOf(tabs[t][r]); TABL[t][r] = l; RANK[t][l] = r; }
        }
        for (int i = 0; i < 97; i++) knownP[i] = -1;
        string c1 = "EASTNORTHEAST", c2 = "BERLINCLOCK";
        for (int i = 0; i < c1.Length; i++) knownP[21 + i] = STD.IndexOf(c1[i]);
        for (int i = 0; i < c2.Length; i++) knownP[63 + i] = STD.IndexOf(c2[i]);
        Pmask = 0; for (int i = 0; i < 97; i++) if (knownP[i] >= 0) Pmask |= 1 << knownP[i];
        TMETA = new int[NTM][];
        int n = 0;
        for (int p = 2; p <= 20; p++) for (int off = 0; off < p; off++) for (int dir = 0; dir < 2; dir++) TMETA[n++] = new int[] { p, off, dir };
        for (int dir = 0; dir < 2; dir++) TMETA[n++] = new int[] { 97, 0, dir };
        for (int D = 2; D <= 3; D++)
        {
            TM[D] = new Tmpl[NTM];
            for (int i = 0; i < NTM; i++) TM[D][i] = MakeTmpl(D, TMETA[i][0], TMETA[i][1], TMETA[i][2]);
        }
    }
    static Tmpl MakeTmpl(int D, int p, int off, int dir)
    {
        List<int> pp = new List<int>(), ap = new List<int>(), py = new List<int>(), ay = new List<int>();
        int s = 0; int n = 97;
        List<int[]> bl = new List<int[]>();
        if (off > 0) { bl.Add(new int[] { 0, Math.Min(off, n) }); s = off; }
        while (s < n) { bl.Add(new int[] { s, Math.Min(p, n - s) }); s += p; }
        foreach (int[] b in bl)
        {
            int bs = b[0], Lb = b[1];
            for (int k = 0; k < D * Lb; k++)
            {
                int i = k % Lb, a = k / Lb, j = k / D, bb = k % D;
                int qp, qa, qy, qb;
                if (dir == 0) { qp = bs + i; qa = a; qy = bs + j; qb = bb; }
                else { qp = bs + j; qa = bb; qy = bs + i; qb = a; }
                if (knownP[qp] >= 0) { pp.Add(qp); ap.Add(qa); py.Add(qy); ay.Add(qb); }
            }
        }
        Tmpl t = new Tmpl(); t.D = D; t.p = p; t.off = off; t.dir = dir; t.ne = pp.Count;
        t.posP = pp.ToArray(); t.axP = ap.ToArray(); t.posY = py.ToArray(); t.axY = ay.ToArray();
        t.n1base = new int[t.ne];
        for (int e = 0; e < t.ne; e++) t.n1base[e] = knownP[t.posP[e]] * D + t.axP[e];
        return t;
    }

    static int Mod26(int x) { x %= 26; if (x < 0) x += 26; return x; }

    static Ctx MakeCtx(string[] ids, int[][] texts, bool needA1)
    {
        Ctx cx = new Ctx(); cx.NT = texts.Length; cx.T = texts; cx.ID = ids; cx.Cmask = new int[cx.NT];
        for (int t = 0; t < cx.NT; t++) { int m = 0; foreach (int x in texts[t]) m |= 1 << x; cx.Cmask[t] = m; }
        if (needA1)
        {
            cx.DL = new int[cx.NT][][][][]; cx.DM = new int[cx.NT][][][];
            for (int t = 0; t < cx.NT; t++)
            {
                cx.DL[t] = new int[2][][][]; cx.DM[t] = new int[2][][];
                for (int tab = 0; tab < 2; tab++)
                {
                    cx.DL[t][tab] = new int[2][][]; cx.DM[t][tab] = new int[2][];
                    for (int si = 0; si < 2; si++)
                    {
                        int s = si == 0 ? 1 : -1;
                        cx.DL[t][tab][si] = new int[97][]; cx.DM[t][tab][si] = new int[97];
                        for (int L = 1; L <= 96; L++)
                        {
                            int[] d = new int[97]; int mk = 0;
                            for (int i = 0; i < 97; i++)
                            {
                                if (i < L) { d[i] = -1; continue; }
                                d[i] = TABL[tab][Mod26(RANK[tab][texts[t][i]] - s * RANK[tab][texts[t][i - L]])];
                                mk |= 1 << d[i];
                            }
                            cx.DL[t][tab][si][L] = d; cx.DM[t][tab][si][L] = mk;
                        }
                    }
                }
            }
        }
        return cx;
    }

    static int ReadTexts(string path, out string[] ids, out int[][] texts)
    {
        string[] lines = File.ReadAllLines(path);
        List<string> li = new List<string>(); List<int[]> tx = new List<int[]>();
        foreach (string ln in lines)
        {
            if (ln.Trim().Length == 0) continue;
            string[] f = ln.Split('\t');
            li.Add(f[0]); int[] t = new int[f[1].Length];
            for (int i = 0; i < t.Length; i++) t[i] = STD.IndexOf(f[1][i]);
            tx.Add(t);
        }
        ids = li.ToArray(); texts = tx.ToArray(); return ids.Length;
    }

    // ---- unites de calcul ----
    static string TmplLabel(int ti) { return TMETA[ti][0] + "|" + TMETA[ti][1] + "|" + (TMETA[ti][2] == 0 ? "enc" : "dec"); }

    // L0 : regression, Y = C
    static int[] UnitL0(int fam, int ti, Ctx cx, Solver sv)
    {
        int R = FR[fam], D = FD[fam]; Tmpl tm = TM[D][ti]; int ne = tm.ne;
        int[] res = new int[cx.NT]; int[] n2 = new int[ne];
        for (int t = 0; t < cx.NT; t++)
        {
            for (int e = 0; e < ne; e++) n2[e] = cx.T[t][tm.posY[e]] * D + tm.axY[e];
            res[t] = sv.Check(ne, tm.n1base, n2, Pmask | cx.Cmask[t], R, D);
        }
        return res;
    }

    // A1 : une cellule (fam, ti, tab, si, L) sur le texte t
    static int A1Status(Solver sv, int fam, Tmpl tm, Ctx cx, int t, int tab, int si, int L, int[] n1, int[] n2, out int E)
    {
        int R = FR[fam], D = FD[fam]; int[] dl = cx.DL[t][tab][si][L]; int ne = 0;
        for (int e = 0; e < tm.ne; e++)
        {
            int py = tm.posY[e]; if (py < L) continue;
            n1[ne] = tm.n1base[e]; n2[ne] = dl[py] * D + tm.axY[e]; ne++;
        }
        E = ne;
        if (ne == 0) return 1;
        return sv.Check(ne, n1, n2, Pmask | cx.DM[t][tab][si][L], R, D);
    }

    // cles : A2 (stage 2) et A3 (stage 3). Retourne comptes de cles coherentes par texte ; unk ; premiere cle du texte 0 ; watchOk
    static int[] Keyed(int stage, int fam, int ti, int tab, int form, int p, Ctx cx, Solver sv, out int unk, out string first, int watchIdx, out bool watchOk)
    {
        int R = FR[fam], D = FD[fam]; Tmpl tm = TM[D][ti]; int ne = tm.ne;
        int NT = cx.NT;
        int[] res = new int[ne];
        for (int e = 0; e < ne; e++) res[e] = (stage == 2 ? tm.posY[e] : tm.posP[e]) % p;
        int[][] n2tab = null; int[] n1tab = null; int[] resMask = null; int[][] n2fix = null;
        int[] n1 = new int[ne], n2 = new int[ne];
        if (stage == 2)
        {
            n2tab = new int[NT][]; resMask = new int[NT * 3 * 26];
            for (int t = 0; t < NT; t++)
            {
                int[] dt = new int[97 * 26];
                for (int j = 0; j < 97; j++)
                {
                    int rk = RANK[tab][cx.T[t][j]];
                    for (int k = 0; k < 26; k++)
                    {
                        int idx = form == 0 ? Mod26(rk - k) : Mod26(k - rk);
                        dt[j * 26 + k] = TABL[tab][idx];
                        resMask[(t * 3 + (j % p)) * 26 + k] |= 1 << dt[j * 26 + k];
                    }
                }
                n2tab[t] = new int[ne * 26];
                for (int e = 0; e < ne; e++) for (int k = 0; k < 26; k++) n2tab[t][e * 26 + k] = dt[tm.posY[e] * 26 + k] * D + tm.axY[e];
            }
            Array.Copy(tm.n1base, n1, ne);
        }
        else
        {
            n1tab = new int[ne * 26]; resMask = new int[3 * 26]; n2fix = new int[NT][];
            for (int e = 0; e < ne; e++)
            {
                int q = tm.posP[e]; int rk = RANK[tab][knownP[q]];
                for (int k = 0; k < 26; k++)
                {
                    int idx = form == 0 ? Mod26(rk - k) : Mod26(k - rk);
                    n1tab[e * 26 + k] = TABL[tab][idx] * D + tm.axP[e];
                }
            }
            for (int q = 0; q < 97; q++) if (knownP[q] >= 0)
                {
                    int rk = RANK[tab][knownP[q]];
                    for (int k = 0; k < 26; k++) { int idx = form == 0 ? Mod26(rk - k) : Mod26(k - rk); resMask[(q % p) * 26 + k] |= 1 << TABL[tab][idx]; }
                }
            for (int t = 0; t < NT; t++) { n2fix[t] = new int[ne]; for (int e = 0; e < ne; e++) n2fix[t][e] = cx.T[t][tm.posY[e]] * D + tm.axY[e]; }
        }
        int nk = 1; for (int i = 0; i < p; i++) nk *= 26;
        int[] coh = new int[NT]; unk = 0; first = null; watchOk = false;
        int[] key = new int[3];
        for (int idx = 0; idx < nk; idx++)
        {
            int x = idx; for (int r = 0; r < p; r++) { key[r] = x % 26; x /= 26; }
            int pm = 0;
            if (stage == 3)
            {
                for (int e = 0; e < ne; e++) n1[e] = n1tab[e * 26 + key[res[e]]];
                for (int r = 0; r < p; r++) pm |= resMask[r * 26 + key[r]];
            }
            for (int t = 0; t < NT; t++)
            {
                int st; int req;
                if (stage == 2)
                {
                    int[] tb = n2tab[t];
                    for (int e = 0; e < ne; e++) n2[e] = tb[e * 26 + key[res[e]]];
                    req = Pmask; for (int r = 0; r < p; r++) req |= resMask[(t * 3 + r) * 26 + key[r]];
                    st = sv.Check(ne, n1, n2, req, R, D);
                }
                else
                {
                    req = cx.Cmask[t] | pm;
                    st = sv.Check(ne, n1, n2fix[t], req, R, D);
                }
                if (st != 0)
                {
                    coh[t]++; if (st == 2) unk++;
                    if (t == 0 && first == null) first = key[0] + (p > 1 ? "," + key[1] : "") + (p > 2 ? "," + key[2] : "");
                }
                if (t == 0 && idx == watchIdx) watchOk = st != 0;
            }
        }
        return coh;
    }

    // ---- lots ----
    class LotSpec { public string name; public int stage; public int[] ps; public int[] fams; }

    static void RunLot(string lot, string outPath, int[] fams, int[] sel, string textfile, int threads)
    {
        string[] ids; int[][] texts; ReadTexts(textfile, out ids, out texts);
        string[] sid = new string[sel.Length]; int[][] stx = new int[sel.Length][];
        for (int i = 0; i < sel.Length; i++) { sid[i] = ids[sel[i]]; stx[i] = texts[sel[i]]; }
        int NT = sel.Length;
        Stopwatch sw = Stopwatch.StartNew();
        bool needA1 = lot == "A1";
        Ctx cx = MakeCtx(sid, stx, needA1);
        List<int[]> units = new List<int[]>(); // fam, ti, tab, form/si, p
        if (lot == "L0") { foreach (int f in fams) for (int ti = 0; ti < NTM; ti++) units.Add(new int[] { f, ti, 0, 0, 0 }); }
        else if (lot == "A1") { foreach (int f in fams) for (int ti = 0; ti < NTM; ti++) units.Add(new int[] { f, ti, 0, 0, 0 }); }
        else
        {
            int stage = lot.StartsWith("A2") ? 2 : 3;
            int[] ps = lot.EndsWith("a") ? new int[] { 1, 2 } : new int[] { 3 };
            foreach (int f in fams) { if (stage == 3 && f == 0) continue; for (int ti = 0; ti < NTM; ti++) foreach (int p in ps) for (int tab = 0; tab < 2; tab++) for (int form = 0; form < 2; form++) units.Add(new int[] { f, ti, tab, form, p }); }
        }
        string[] lines = new string[units.Count];
        long[] cellsTot = new long[units.Count]; long[][] cohCell = new long[units.Count][]; long[] unkTot = new long[units.Count];
        long[] e0 = new long[units.Count];
        int done = 0; int total = units.Count;
        string progPath = outPath + ".avancement";
        ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
        Parallel.For(0, units.Count, po, delegate (int u)
        {
            Solver sv = new Solver();
            int[] un = units[u]; int fam = un[0], ti = un[1];
            StringBuilder sb = new StringBuilder();
            long[] coh = new long[NT]; long cells = 0, unkc = 0, ez = 0;
            string famti = FN[fam] + "|" + TmplLabel(ti);
            if (lot == "L0")
            {
                int[] r = UnitL0(fam, ti, cx, sv); cells++;
                bool any = false; int E = TM[FD[fam]][ti].ne;
                for (int t = 0; t < NT; t++) { if (r[t] != 0) { any = true; coh[t]++; if (r[t] == 2) unkc++; } }
                if (any) { sb.Append("L0|" + famti + "\t" + E + "\t" + E); for (int t = 0; t < NT; t++) sb.Append("\t" + (r[t] != 0 ? 1 : 0)); sb.Append("\t" + unkc + "\t-\n"); }
            }
            else if (lot == "A1")
            {
                Tmpl tm = TM[FD[fam]][ti]; int[] n1 = new int[tm.ne], n2 = new int[tm.ne];
                for (int tab = 0; tab < 2; tab++) for (int si = 0; si < 2; si++) for (int L = 1; L <= 96; L++)
                        {
                            int E = 0; int[] r = new int[NT]; bool any = false; bool skip = false;
                            for (int t = 0; t < NT; t++)
                            {
                                r[t] = A1Status(sv, fam, tm, cx, t, tab, si, L, n1, n2, out E);
                                if (E == 0) { skip = true; break; }
                                if (r[t] != 0) { any = true; coh[t]++; if (r[t] == 2) unkc++; }
                            }
                            if (skip) { ez++; continue; }
                            cells++;
                            if (any) { sb.Append("A1|" + famti + "|L" + L + "|s" + (si == 0 ? "+" : "-") + "|" + (tab == 0 ? "STD" : "KA") + "\t" + E + "\t" + E); for (int t = 0; t < NT; t++) sb.Append("\t" + (r[t] != 0 ? 1 : 0)); sb.Append("\t0\t-\n"); }
                        }
            }
            else
            {
                int stage = lot.StartsWith("A2") ? 2 : 3; int tab = un[2], form = un[3], p = un[4];
                int unk; string first; bool wok;
                int[] c = Keyed(stage, fam, ti, tab, form, p, cx, sv, out unk, out first, -1, out wok);
                cells++; unkc = unk; int E = TM[FD[fam]][ti].ne; int v = E - p; bool any = false;
                for (int t = 0; t < NT; t++) { if (c[t] > 0) { any = true; coh[t]++; } }
                if (any) { sb.Append(lot.Substring(0, 2) + "|" + famti + "|" + (tab == 0 ? "STD" : "KA") + "|f" + form + "|p" + p + "\t" + v + "\t" + E); for (int t = 0; t < NT; t++) sb.Append("\t" + c[t]); sb.Append("\t" + unkc + "\t" + (first ?? "-") + "\n"); }
            }
            lines[u] = sb.ToString(); cellsTot[u] = cells; cohCell[u] = coh; unkTot[u] = unkc; e0[u] = ez;
            int d = Interlocked.Increment(ref done);
            if (d % Math.Max(1, total / 20) == 0) { lock (progPath) { File.AppendAllText(progPath, d + "/" + total + " t=" + (int)sw.Elapsed.TotalSeconds + "s\n"); } }
        });
        using (StreamWriter w = new StreamWriter(outPath, false, new UTF8Encoding(false)))
        {
            StringBuilder h = new StringBuilder("label\tv\tE");
            for (int t = 0; t < NT; t++) h.Append("\t" + sid[t]);
            h.Append("\tunk\tk4key"); w.Write(h + "\n");
            foreach (string l in lines) w.Write(l);
        }
        long C = 0, Ez = 0, U = 0; long[] ct = new long[NT];
        for (int u = 0; u < units.Count; u++) { C += cellsTot[u]; Ez += e0[u]; U += unkTot[u]; for (int t = 0; t < NT; t++) ct[t] += cohCell[u][t]; }
        StringBuilder s = new StringBuilder();
        s.Append("lot=" + lot + " fams=" + string.Join(",", Array.ConvertAll(fams, delegate (int x) { return FN[x]; })) + " textes=" + string.Join(",", sid) + "\n");
        s.Append("cellules=" + C + " cellulesE0=" + Ez + " inconnus=" + U + " secondes=" + (int)sw.Elapsed.TotalSeconds + "\n");
        s.Append("coherentes par texte : "); for (int t = 0; t < NT; t++) s.Append(sid[t] + "=" + ct[t] + " "); s.Append("\n");
        File.WriteAllText(outPath + ".sum", s.ToString());
        Console.Write(s.ToString());
    }

    // ---- structure sans texte ----
    static void Struct(string outPath)
    {
        StringBuilder sb = new StringBuilder();
        sb.Append("Tableau SANS texte : cellules et equations E par lot (E = egalites generees ; v = E pour A1/L0, E - p pour A2/A3)\n");
        sb.Append("lot\tfam\tcellules_par_texte\tcles_par_cellule\tverifs_cles_par_texte\tE_min\tE_median\tE_max\tcellules_v>=8\n");
        // L0
        for (int f = 0; f < 4; f++)
        {
            List<int> es = new List<int>(); foreach (Tmpl t in TM[FD[f]]) es.Add(t.ne);
            Row(sb, "L0", FN[f], es, 1, 1);
        }
        for (int f = 0; f < 4; f++)
        {
            List<int> es = new List<int>();
            for (int ti = 0; ti < NTM; ti++) for (int tab = 0; tab < 2; tab++) for (int si = 0; si < 2; si++) for (int L = 1; L <= 96; L++)
                        {
                            int E = 0; Tmpl tm = TM[FD[f]][ti]; for (int e = 0; e < tm.ne; e++) if (tm.posY[e] >= L) E++;
                            if (E > 0) es.Add(E);
                        }
            Row(sb, "A1", FN[f], es, 1, 1);
        }
        foreach (int stage in new int[] { 2, 3 })
            foreach (string part in new string[] { "a", "b" })
            {
                int[] ps = part == "a" ? new int[] { 1, 2 } : new int[] { 3 };
                for (int f = 0; f < 4; f++)
                {
                    if (stage == 3 && f == 0) continue;
                    List<int> es = new List<int>(); long keys = 0;
                    foreach (int p in ps) { long k = 1; for (int i = 0; i < p; i++) k *= 26; keys += k; }
                    long cells = 0; int ge8 = 0;
                    List<int> vs = new List<int>();
                    for (int ti = 0; ti < NTM; ti++) foreach (int p in ps) for (int q = 0; q < 4; q++) { es.Add(TM[FD[f]][ti].ne); vs.Add(TM[FD[f]][ti].ne - p); }
                    foreach (int v in vs) if (v >= 8) ge8++;
                    sb.Append("A" + stage + part + "\t" + FN[f] + "\t" + es.Count + "\t" + (ps.Length == 1 ? ("" + keys) : "26/676") + "\t" + (ps.Length == 1 ? (es.Count * keys) : ((es.Count / 2) * 702L)) + "\t" + Min(es) + "\t" + Med(es) + "\t" + Max(es) + "\t" + ge8 + "\n");
                }
            }
        File.WriteAllText(outPath, sb.ToString());
        Console.Write(sb.ToString());
    }
    static int Min(List<int> l) { int m = int.MaxValue; foreach (int x in l) if (x < m) m = x; return m; }
    static int Max(List<int> l) { int m = int.MinValue; foreach (int x in l) if (x > m) m = x; return m; }
    static int Med(List<int> l) { List<int> c = new List<int>(l); c.Sort(); return c[c.Count / 2]; }
    static void Row(StringBuilder sb, string lot, string fam, List<int> es, long keys, long dummy)
    {
        int ge8 = 0; foreach (int e in es) if (e >= 8) ge8++;
        sb.Append(lot + "\t" + fam + "\t" + es.Count + "\t1\t" + es.Count + "\t" + Min(es) + "\t" + Med(es) + "\t" + Max(es) + "\t" + ge8 + "\n");
    }

    // ---- temoins ----
    static void Wit(string witPath, string outPath)
    {
        string[] lines = File.ReadAllLines(witPath);
        StringBuilder sb = new StringBuilder();
        sb.Append("id\tstage\tfam\tp\toff\tdir\tL\ts\ttab\tform\tpk\tvraie_cellule_coherente\tcle_vraie_coherente\tnb_cles_vraie_cellule\tinconnus\tautres_structures_coherentes_sur_420\n");
        Solver sv = new Solver();
        foreach (string ln in lines)
        {
            if (ln.Trim().Length == 0) continue;
            string[] f = ln.Split('\t');
            string id = f[0], stg = f[1]; int fam = int.Parse(f[2]), p = int.Parse(f[3]), off = int.Parse(f[4]), dir = int.Parse(f[5]);
            int L = int.Parse(f[6]), s = int.Parse(f[7]), tab = int.Parse(f[8]), form = int.Parse(f[9]), pk = int.Parse(f[10]);
            string keyS = f[11]; string ct = f[12];
            int[] t = new int[ct.Length]; for (int i = 0; i < t.Length; i++) t[i] = STD.IndexOf(ct[i]);
            Ctx cx = MakeCtx(new string[] { id }, new int[][] { t }, stg == "A1");
            int ti = -1; for (int i = 0; i < NTM; i++) if (TMETA[i][0] == p && TMETA[i][1] == off && TMETA[i][2] == dir) ti = i;
            int D = FD[fam]; int R = FR[fam];
            bool trueCoh = false, keyCoh = true; int nk = 0, unk = 0, others = 0;
            for (int cand = 0; cand < NTM; cand++)
            {
                bool coh = false;
                if (stg == "L0") { int[] r = UnitL0(fam, cand, cx, sv); coh = r[0] != 0; if (cand == ti) { trueCoh = coh; nk = coh ? 1 : 0; } }
                else if (stg == "A1")
                {
                    Tmpl tm = TM[D][cand]; int[] n1 = new int[tm.ne], n2 = new int[tm.ne]; int E;
                    int r = A1Status(sv, fam, tm, cx, 0, tab, s > 0 ? 0 : 1, L, n1, n2, out E); coh = r != 0;
                    if (cand == ti) { trueCoh = coh; nk = coh ? 1 : 0; }
                }
                else
                {
                    int stage = stg == "A2" ? 2 : 3; int u; string first; bool wok;
                    int watch = -1;
                    if (cand == ti) { watch = 0; string[] kk = keyS.Split(','); int mul = 1; watch = 0; for (int r = 0; r < kk.Length; r++) { watch += int.Parse(kk[r]) * mul; mul *= 26; } }
                    int[] c = Keyed(stage, fam, cand, tab, form, pk, cx, sv, out u, out first, watch, out wok);
                    coh = c[0] > 0;
                    if (cand == ti) { trueCoh = coh; nk = c[0]; unk = u; keyCoh = wok; }
                }
                if (cand != ti && coh) others++;
            }
            string row = (id + "\t" + stg + "\t" + FN[fam] + "\t" + p + "\t" + off + "\t" + (dir == 0 ? "enc" : "dec") + "\t" + L + "\t" + s + "\t" + (tab == 0 ? "STD" : "KA") + "\t" + form + "\t" + pk + "\t" + trueCoh + "\t" + (stg == "A2" || stg == "A3" ? keyCoh.ToString() : "-") + "\t" + nk + "\t" + unk + "\t" + others + "\n");
            sb.Append(row); Console.Write(row);
        }
        File.WriteAllText(outPath, sb.ToString());
    }

    static int Main(string[] args)
    {
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch { }
        Init();
        if (args.Length < 2) { Console.WriteLine("usage : voir en-tete"); return 1; }
        if (args[0] == "struct") { Struct(args[1]); return 0; }
        if (args[0] == "wit") { Wit(args[1], args[2]); return 0; }
        if (args[0] == "lot")
        {
            string lot = null, outp = null, tf = @"C:\Users\utilisateur\Desktop\k4-campagne\work\W13-K\textes_nul.txt"; int[] fams = { 0, 1, 2, 3 }; int threads = 3;
            int[] sel = null;
            for (int i = 1; i < args.Length; i++)
            {
                string[] kv = args[i].Split(new char[] { '=' }, 2);
                if (kv[0] == "LOT") lot = kv[1];
                else if (kv[0] == "out") outp = kv[1];
                else if (kv[0] == "fam") fams = Array.ConvertAll(kv[1].Split(','), int.Parse);
                else if (kv[0] == "texts") sel = Array.ConvertAll(kv[1].Split(','), int.Parse);
                else if (kv[0] == "textfile") tf = kv[1];
                else if (kv[0] == "threads") threads = int.Parse(kv[1]);
            }
            if (sel == null) { sel = new int[21]; for (int i = 0; i < 21; i++) sel[i] = i; }
            RunLot(lot, outp, fams, sel, tf, threads);
            return 0;
        }
        return 1;
    }
}
