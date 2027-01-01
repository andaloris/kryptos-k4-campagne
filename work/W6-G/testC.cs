// W6-G testC.cs : cle courante (fenetre d'un texte connu de la sculpture) ecrite en colonnes dans la grille de largeur w.
// Lit    : textes.txt (../W6-R/textes.txt : lignes "nom<TAB>lettres") puis des fichiers de chiffres ("nom<TAB>chiffre97").
// Ecrit  : <sortie>.tsv (nom, variante, metrique, valeur) et <sortie>_hits.txt (systemes a >= 9 lettres justes).
// Lancer : testC.exe textes.txt sortie threads fichier1 [fichier2 ...]     (priorite BelowNormal)
// Compiler : csc /nologo /optimize+ /platform:x64 testC.cs
// Systemes : w 2..48 x 8 dispositions (colonnes naturelles/inversees x bas-en-haut x grille tronquee/pleine) x fenetres
// distinctes (par longueur) x 6 formes (Vig, Beaufort, Variante x std/KRYPTOS). Pour chaque systeme : nb de lettres
// connues justes (0..24), pour 3 variantes (base ; bloc 2 decale +1 ; -1). "Une fausse" = systeme a >= 23 en base.
using System;
using System.IO;
using System.Collections.Generic;
using System.Threading;
using System.Diagnostics;
using System.Text;

static class P
{
    const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
    static string[] AL = { STD, KA };
    static string CRIB1 = "EASTNORTHEAST", CRIB2 = "BERLINCLOCK";
    static Dictionary<int, List<int[]>>[] winsByLen; // non utilise
    static List<string> names = new List<string>(); static List<string> texts = new List<string>();
    // fenetres distinctes par longueur m : tableau d'indices (en alphabet std et KRYPTOS) + identite
    class WinSet { public int m; public List<string> id = new List<string>(); public List<byte[]>[] idx = new List<byte[]>[2]; }
    static Dictionary<int, WinSet> sets = new Dictionary<int, WinSet>();
    static string[] FORMN = { "Vigenere", "Beaufort", "Variante" };

    static WinSet GetSet(int m)
    {
        WinSet ws;
        if (sets.TryGetValue(m, out ws)) return ws;
        ws = new WinSet(); ws.m = m; ws.idx[0] = new List<byte[]>(); ws.idx[1] = new List<byte[]>();
        HashSet<string> seen = new HashSet<string>();
        for (int t = 0; t < texts.Count; t++)
        {
            string tx = texts[t]; if (tx.Length < m) continue;
            for (int o = 0; o + m <= tx.Length; o++)
            {
                string win = tx.Substring(o, m); if (!seen.Add(win)) continue;
                ws.id.Add(names[t] + "@" + o);
                for (int a = 0; a < 2; a++) { byte[] b = new byte[m]; for (int i = 0; i < m; i++) b[i] = (byte)AL[a].IndexOf(win[i]); ws.idx[a].Add(b); }
            }
        }
        sets[m] = ws; return ws;
    }

    class Layout { public int w, colRev, rowsUp, trunc, m; public int[][] n = new int[3][]; /* [variante][q] indice de cle de la case de la lettre q */ public string name; }

    static int[] cellIndex(int w, int colRev, int rowsUp, int trunc)
    {
        int N = 97, H = (N + w - 1) / w; int[] idx = new int[N]; int cnt = 0;
        for (int cc = 0; cc < w; cc++) { int c = colRev == 1 ? w - 1 - cc : cc; for (int rr = 0; rr < H; rr++) { int r = rowsUp == 1 ? H - 1 - rr : rr; int g = r * w + c; if (g < N) idx[g] = cnt++; else if (trunc == 0) cnt++; } }
        return idx;
    }

    static List<Layout> layouts = new List<Layout>();
    static int[][] pq = new int[2][]; // lettres connues : indices claires par alphabet
    static long totalSystems = 0;

    static void Main(string[] a)
    {
        Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
        string outp = a[1]; int nth = int.Parse(a[2]);
        foreach (string l in File.ReadAllLines(a[0])) { string[] f = l.Split('\t'); if (f.Length >= 2 && f[1].Length >= 97) { names.Add(f[0]); texts.Add(f[1].Trim()); } }
        for (int al = 0; al < 2; al++) { pq[al] = new int[24]; for (int q = 0; q < 24; q++) pq[al][q] = AL[al].IndexOf(q < 13 ? CRIB1[q] : CRIB2[q - 13]); }
        for (int w = 2; w <= 48; w++) for (int cr = 0; cr < 2; cr++) for (int ru = 0; ru < 2; ru++) for (int tr = 0; tr < 2; tr++)
        {
            Layout L = new Layout(); L.w = w; L.colRev = cr; L.rowsUp = ru; L.trunc = tr; int H = (97 + w - 1) / w; L.m = tr == 1 ? 97 : H * w;
            L.name = string.Format("w={0} colInv={1} basEnHaut={2} trunc={3}", w, cr, ru, tr);
            for (int v = 0; v < 3; v++) { int sh = v == 0 ? 0 : (v == 1 ? 1 : -1); int[] full = cellIndex(w, cr, ru, tr); L.n[v] = new int[24]; for (int q = 0; q < 24; q++) { int j = q < 13 ? 21 + q : 63 + (q - 13); int g = j + (q >= 13 ? sh : 0); L.n[v][q] = full[g]; } }
            layouts.Add(L); GetSet(L.m);
        }
        long nw = 0; foreach (KeyValuePair<int, WinSet> kv in sets) nw += kv.Value.id.Count;
        Console.WriteLine("longueurs de fenetre distinctes : " + sets.Count + " ; fenetres : " + nw);
        HashSet<string> done = new HashSet<string>();
        if (File.Exists(outp + ".tsv")) foreach (string l in File.ReadAllLines(outp + ".tsv")) { string[] f = l.Split('\t'); if (f.Length >= 3 && f[2] == "systemes") done.Add(f[0]); }
        List<string[]> cts = new List<string[]>();
        for (int i = 3; i < a.Length; i++) foreach (string l in File.ReadAllLines(a[i])) { string[] f = l.Split('\t'); if (f.Length >= 2 && f[1].Trim().Length == 97) cts.Add(new string[] { f[0], f[1].Trim() }); }
        foreach (string[] ct in cts)
        {
            if (done.Contains(ct[0])) continue;
            Stopwatch sw = Stopwatch.StartNew();
            cur = ct; nextL = 0; H = new long[3][]; for (int v = 0; v < 3; v++) H[v] = new long[25]; HITS = new List<string>(); best = new int[3]; bestId = new string[3]; sysCount = 0;
            Thread[] th = new Thread[nth];
            for (int t = 0; t < nth; t++) { th[t] = new Thread(Work); th[t].Priority = ThreadPriority.BelowNormal; th[t].Start(); }
            foreach (Thread t in th) t.Join();
            string[] vn = { "base", "p1", "m1" }; StringBuilder sb = new StringBuilder();
            for (int v = 0; v < 3; v++)
            {
                if (v == 0) sb.AppendLine(ct[0] + "\tbase\tsystemes\t" + sysCount);
                for (int c = 0; c <= 24; c++) if (H[v][c] > 0) sb.AppendLine(ct[0] + "\t" + vn[v] + "\tn_c" + c + "\t" + H[v][c]);
                sb.AppendLine(ct[0] + "\t" + vn[v] + "\tmax\t" + best[v]);
                sb.AppendLine(ct[0] + "\t" + vn[v] + "\tmeilleur\t" + bestId[v]);
            }
            File.AppendAllText(outp + ".tsv", sb.ToString());
            if (HITS.Count > 0) File.AppendAllText(outp + "_hits.txt", string.Join("\n", HITS.ToArray()) + "\n");
            Console.WriteLine(DateTime.Now.ToString("HH:mm:ss") + " " + ct[0] + " systemes=" + sysCount + " max=" + best[0] + "/" + best[1] + "/" + best[2] + " " + (sw.ElapsedMilliseconds / 1000) + " s");
        }
        Console.WriteLine("FINI");
    }

    static string[] cur; static int nextL; static long[][] H; static List<string> HITS; static int[] best; static string[] bestId; static long sysCount; static object lk = new object();

    static void Work()
    {
        string ct = cur[1]; int[][] cq = new int[2][]; // indices chiffres par alphabet, aux 24 positions (position non decalee : le chiffre reste en j)
        for (int al = 0; al < 2; al++) { cq[al] = new int[24]; for (int q = 0; q < 24; q++) { int j = q < 13 ? 21 + q : 63 + (q - 13); cq[al][q] = AL[al].IndexOf(ct[j]); } }
        long[][] h = new long[3][]; for (int v = 0; v < 3; v++) h[v] = new long[25];
        int[] bst = new int[3]; string[] bid = new string[3]; List<string> hits = new List<string>(); long sc = 0;
        while (true)
        {
            int li; lock (lk) { li = nextL++; } if (li >= layouts.Count) break;
            Layout L = layouts[li]; WinSet ws = sets[L.m];
            for (int al = 0; al < 2; al++)
            {
                int[] P = pq[al], C = cq[al]; List<byte[]> wl = ws.idx[al];
                for (int wi = 0; wi < wl.Count; wi++)
                {
                    byte[] K = wl[wi];
                    for (int v = 0; v < 3; v++)
                    {
                        int[] n = L.n[v]; int c0 = 0, c1 = 0, c2 = 0;
                        for (int q = 0; q < 24; q++)
                        {
                            int k = K[n[q]]; int p = P[q], c = C[q];
                            if (p + k == c || p + k == c + 26) c0++;      // Vigenere C = P + K
                            if (k - p == c || k - p == c - 26) c1++;       // Beaufort C = K - P
                            if (p - k == c || p - k == c - 26) c2++;       // Variante C = P - K
                        }
                        h[v][c0]++; h[v][c1]++; h[v][c2]++;
                        for (int f = 0; f < 3; f++)
                        {
                            int cc = f == 0 ? c0 : (f == 1 ? c1 : c2);
                            if (cc > bst[v]) { bst[v] = cc; bid[v] = ws.id[wi] + " " + L.name + " forme=" + FORMN[f] + " alphabet=" + (al == 1 ? "KRYPTOS" : "std"); }
                            if (cc >= 9 && hits.Count < 300) hits.Add(cur[0] + "\t" + (v == 0 ? "base" : v == 1 ? "p1" : "m1") + "\t" + ws.id[wi] + " " + L.name + " forme=" + FORMN[f] + " alphabet=" + (al == 1 ? "KRYPTOS" : "std") + "\tjustes=" + cc);
                        }
                    }
                    sc += 3;
                }
            }
        }
        lock (lk)
        {
            sysCount += sc;
            for (int v = 0; v < 3; v++) { for (int c = 0; c < 25; c++) H[v][c] += h[v][c]; if (bst[v] > best[v]) { best[v] = bst[v]; bestId[v] = bid[v]; } }
            foreach (string s in hits) if (HITS.Count < 1000) HITS.Add(s);
        }
    }
}
