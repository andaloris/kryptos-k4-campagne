// W18-C c1.cs : SOLVEUR du lot C1 : cle periodique LIBRE (periode p 1-20) + autocle par le chiffre (y_i = x_i + s.y_{i-L}) + transposition T.
// Role    : test de coherence exacte des formes F1 (V,AC,T)/(AC,V,T), F2 (T,V,AC)/(T,AC,V), F3 (V,T,AC) (voir plan.md) pour K4 et les melanges.
//           Un flux e_k = B_k -/+ A(P_k) aux lettres connues utilisables ; coherent = e constant sur chaque rang de cle ; v = equations utilisables - rangs touches.
// Usage   : c1.exe run    <prefixe> <textes> <perm=f1,f2,...|ident> [from=a] [to=b] [L=lo-hi] [pmax=20] [hitv=6] [fils=3] [noac] [naive] [forms=123] [jeux=<fichier jeux.json>]
//           c1.exe struct <prefixe> <perm=...>   (SANS texte : nombre de structures (forme, p, v) et attendu par hasard)
//   perm=   : fichiers de permutations du type work/W15-R/w5c.txt (nom TAB drapeau TAB 97 entiers), dedoublonnes sur la permutation entiere dans l'ordre de lecture ; ident = identite seule.
//   from/to : tranche [from,to[ de l'indice des permutations dedoublonnees (points de reprise). noac : pas d'autocle (regression a). naive : test naif (validation du test rapide).
//   forms   : sous-ensemble de 1,2,3 (chiffres), defaut 123.
// Entrees : ../W6-F/jeux.json (24 lettres connues), <textes> (id TAB texte), ../W2-P4/quadgrams.txt, fichiers de permutations.
// Sorties : <prefixe>_cnt.tsv (texte, forme, flux, p, v, nombre), <prefixe>_hits.tsv (systemes coherents a v >= hitv avec lecture directe), <prefixe>_best.tsv (meilleure lecture par texte et forme),
//           <prefixe>_log.txt, avancement_<prefixe>.txt (<fait> <total> <libelle>). Nombres en culture invariante.
// Compilation : csc.exe -nologo -optimize+ -platform:x64 -out:c1.exe c1.cs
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
    const int N = 97, NK = 24, PMAX = 20, VM = 25;
    static int[] POS = new int[NK]; static char[] PLET = new char[NK];
    static int[][] PAK = new int[2][];
    static string[] AL = new string[] { STD, KA };
    static bool[] ISKNOWN = new bool[N];
    static float[] QG = new float[26 * 26 * 26 * 26];
    static string[] TID; static string[] TTX; static int NT;
    static int[][][] CR; // CR[t][a][pos]
    static byte[][] PERMS; static string[] PNAME; static int NP;
    static int Lmin = 1, Lmax = 96, Pmax = 20, HITV = 6, FILS = 3; static bool NOAC, NAIVE; static bool[] FORMS = new bool[3] { true, true, true };
    static int ONHIT { get { return HITV < 4 ? HITV : 4; } }
    static string PREFIX; static int[] DIVM = BuildDiv();
    static int[] BuildDiv() { int[] d = new int[PMAX + 1]; for (int p = 1; p <= PMAX; p++) for (int q = 1; q <= p; q++) if (p % q == 0) d[p] |= 1 << q; return d; }
    static CultureInfo IC = CultureInfo.InvariantCulture;

    class PLists { public int[][] A = new int[PMAX + 1][], B = new int[PMAX + 1][], C = new int[PMAX + 1][]; }

    // rankIdx : indice servant au rang de cle (rang = rankIdx mod p) ; th : le terme existe si th >= L.
    static PLists Build(int[] rankIdx, int[] th)
    {
        PLists r = new PLists();
        int[] ord = new int[NK]; for (int k = 0; k < NK; k++) ord[k] = k;
        for (int x = 1; x < NK; x++) { int v = ord[x], y = x - 1; while (y >= 0 && (th[ord[y]] < th[v] || (th[ord[y]] == th[v] && ord[y] > v))) { ord[y + 1] = ord[y]; y--; } ord[y + 1] = v; }
        int[] last = new int[PMAX];
        for (int p = 1; p <= PMAX; p++)
        {
            for (int g = 0; g < p; g++) last[g] = -1;
            int[] a = new int[NK], b = new int[NK], t = new int[NK]; int n = 0;
            for (int q = 0; q < NK; q++) { int k = ord[q]; int g = rankIdx[k] % p; if (last[g] >= 0) { a[n] = last[g]; b[n] = k; t[n] = th[k]; n++; } last[g] = k; }
            r.A[p] = new int[n]; r.B[p] = new int[n]; Array.Copy(a, r.A[p], n); Array.Copy(b, r.B[p], n);
            int[] c = new int[N + 2];
            for (int L = 0; L <= N + 1; L++) { int cnt = 0; for (int q = 0; q < n; q++) if (t[q] >= L) cnt++; c[L] = cnt; }
            r.C[p] = c;
        }
        return r;
    }

    static void LoadCommon(string jeux)
    {
        string js = File.ReadAllText(jeux);
        MatchCollection mc = Regex.Matches(js, "\"pos\"\\s*:\\s*(\\d+)\\s*,\\s*\"p\"\\s*:\\s*\"([A-Z])\"");
        for (int k = 0; k < NK; k++) { POS[k] = int.Parse(mc[k].Groups[1].Value); PLET[k] = mc[k].Groups[2].Value[0]; ISKNOWN[POS[k]] = true; }
        for (int a = 0; a < 2; a++) { PAK[a] = new int[NK]; for (int k = 0; k < NK; k++) PAK[a][k] = AL[a].IndexOf(PLET[k]); }
        // quadgrammes : compte -> log10(compte/total), plancher log10(0,01/total)
        List<KeyValuePair<string, double>> q = new List<KeyValuePair<string, double>>(); double tot = 0;
        foreach (string ln in File.ReadAllLines("../W2-P4/quadgrams.txt")) { string[] f = ln.Split(new char[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries); if (f.Length < 2 || f[0].Length != 4) continue; double c = double.Parse(f[1], IC); q.Add(new KeyValuePair<string, double>(f[0], c)); tot += c; }
        float floor = (float)Math.Log10(0.01 / tot); for (int i = 0; i < QG.Length; i++) QG[i] = floor;
        foreach (KeyValuePair<string, double> kv in q) { int idx = 0; for (int i = 0; i < 4; i++) idx = idx * 26 + (kv.Key[i] - 'A'); QG[idx] = (float)Math.Log10(kv.Value / tot); }
    }

    static void LoadTexts(string file)
    {
        List<string> id = new List<string>(), tx = new List<string>();
        foreach (string ln in File.ReadAllLines(file)) { if (ln.Trim().Length == 0) continue; string[] f = ln.Split('\t'); id.Add(f[0]); tx.Add(f[1].Trim()); }
        TID = id.ToArray(); TTX = tx.ToArray(); NT = TID.Length; CR = new int[NT][][];
        for (int t = 0; t < NT; t++) { if (TTX[t].Length != N) throw new Exception("longueur " + TID[t]); CR[t] = new int[2][]; for (int a = 0; a < 2; a++) { CR[t][a] = new int[N]; for (int i = 0; i < N; i++) CR[t][a][i] = AL[a].IndexOf(TTX[t][i]); } }
    }

    static void LoadPerms(string spec, StringBuilder log)
    {
        List<byte[]> pl = new List<byte[]>(); List<string> nm = new List<string>(); HashSet<string> seen = new HashSet<string>(); long total = 0;
        if (spec == "ident") { byte[] b = new byte[N]; for (int i = 0; i < N; i++) b[i] = (byte)i; pl.Add(b); nm.Add("identite"); total = 1; }
        else foreach (string fn in spec.Split(','))
            {
                long before = 0, after = 0;
                foreach (string ln in File.ReadLines(fn))
                {
                    string[] f = ln.Split('\t'); if (f.Length < 3) continue; string[] v = f[2].Split(' '); byte[] b = new byte[N]; if (v.Length != N) throw new Exception("perm " + f[0]);
                    for (int i = 0; i < N; i++) b[i] = (byte)int.Parse(v[i]); before++;
                    string key = Encoding.GetEncoding(28591).GetString(b); if (seen.Add(key)) { pl.Add(b); nm.Add(f[0]); after++; }
                }
                log.AppendLine("permutations " + fn + " : lues " + before + ", nouvelles apres dedoublonnage entier " + after); total += before;
            }
        PERMS = pl.ToArray(); PNAME = nm.ToArray(); NP = PERMS.Length;
        log.AppendLine("permutations : lues " + total + ", distinctes " + NP);
    }

    // ---------- accumulateurs ----------
    class Acc
    {
        public long[] cnt = new long[NT * 3 * 4 * (PMAX + 1) * VM];
        public double[] best; public string[] bestLine; public StringBuilder hits = new StringBuilder(); public long nhits;
        public long[,,] stru = new long[3, PMAX + 1, VM]; // mode struct : forme, p, v
        public Acc() { best = new double[NT * 3]; bestLine = new string[NT * 3]; for (int i = 0; i < best.Length; i++) best[i] = -1e9; }
    }
    static int CI(int t, int f, int s, int p, int v) { return ((((t * 3 + f) * 4 + s) * (PMAX + 1) + p) * VM + v); }

    static string Reading(int form, int t, int a, int st, int L, int sg, int p, int[] kr, byte[] T, out double score, out int nw)
    {
        char[] rd = new char[N]; int[] R = CR[t][a];
        for (int i = 0; i < N; i++)
        {
            rd[i] = '.'; int j = T[i], idx, th;
            if (form == 0) { idx = i; th = i; } else if (form == 1) { idx = j; th = j; } else { idx = i; th = j; }
            if (th < L) continue; int r = idx % p; if (kr[r] < 0) continue;
            int Bv;
            if (form == 0) Bv = R[T[i]] - (NOAC ? 0 : sg * R[T[i - L]]); else Bv = R[j] - (NOAC ? 0 : sg * R[j - L]);
            Bv = ((Bv % 26) + 26) % 26;
            int pr = st == 0 ? Bv - kr[r] : kr[r] - Bv; pr = ((pr % 26) + 26) % 26; rd[i] = AL[a][pr];
        }
        double sum = 0; nw = 0;
        for (int i = 0; i + 3 < N; i++)
        {
            if (rd[i] == '.' || rd[i + 1] == '.' || rd[i + 2] == '.' || rd[i + 3] == '.') continue;
            if (ISKNOWN[i] && ISKNOWN[i + 1] && ISKNOWN[i + 2] && ISKNOWN[i + 3]) continue;
            int idx = ((((rd[i] - 'A') * 26 + (rd[i + 1] - 'A')) * 26) + (rd[i + 2] - 'A')) * 26 + (rd[i + 3] - 'A'); sum += QG[idx]; nw++;
        }
        score = nw >= 30 ? sum / nw : -1e9; return new string(rd);
    }

    static void OnHit(Acc ac, int form, int t, int a, int st, int L, int sg, int p, int v, int[] e, int[] rankIdx, int[] th, byte[] T, int pi)
    {
        int[] kr = new int[PMAX]; for (int g = 0; g < p; g++) kr[g] = -1;
        for (int k = 0; k < NK; k++) if (th[k] >= L) kr[rankIdx[k] % p] = e[k];
        double score; int nw; string rd = Reading(form, t, a, st, L, sg, p, kr, T, out score, out nw);
        if (v >= HITV) { ac.nhits++; ac.hits.Append(TID[t]).Append('\t').Append(form + 1).Append('\t').Append(a).Append('\t').Append(st).Append('\t').Append(L).Append('\t').Append(sg).Append('\t').Append(p).Append('\t').Append(v).Append('\t').Append(PNAME[pi]).Append('\t').Append(score.ToString("F3", IC)).Append('\t').Append(nw).Append('\t').Append(rd).Append('\n'); }
        int bi = t * 3 + form; if (nw >= 30 && score > ac.best[bi]) { ac.best[bi] = score; ac.bestLine[bi] = TID[t] + "\t" + (form + 1) + "\t" + a + "\t" + st + "\t" + L + "\t" + sg + "\t" + p + "\t" + v + "\t" + PNAME[pi] + "\t" + score.ToString("F3", IC) + "\t" + nw + "\t" + rd; }
    }

    // test d'un vecteur e (indexes k) contre la liste de paires ; renvoie via acc.
    static void Test(Acc ac, PLists pl, int form, int t, int a, int st, int L, int sg, int[] e, int[] rankIdx, int[] th, byte[] T, int pi)
    {
        int fail = 0;
        for (int p = Pmax; p >= 1; p--)
        {
            if (((fail >> p) & 1) != 0) continue;
            int n = pl.C[p][L]; if (n == 0) continue; int[] A = pl.A[p], B = pl.B[p]; bool ok = true;
            for (int q = 0; q < n; q++) if (e[A[q]] != e[B[q]]) { ok = false; break; }
            if (!ok) { fail |= DIVM[p]; continue; }
            ac.cnt[CI(t, form, a * 2 + st, p, n < VM ? n : VM - 1)]++;
            if (n >= ONHIT) OnHit(ac, form, t, a, st, L, sg, p, n, e, rankIdx, th, T, pi);
        }
    }
    static void TestNaive(Acc ac, int form, int t, int a, int st, int L, int sg, int[] e, int[] rankIdx, int[] th, byte[] T, int pi)
    {
        int[] kv = new int[PMAX];
        for (int p = 1; p <= Pmax; p++)
        {
            for (int g = 0; g < p; g++) kv[g] = -1; int use = 0, touched = 0; bool ok = true;
            for (int k = 0; k < NK && ok; k++) { if (th[k] < L) continue; use++; int g = rankIdx[k] % p; if (kv[g] < 0) { kv[g] = e[k]; touched++; } else if (kv[g] != e[k]) ok = false; }
            if (!ok) continue; int v = use - touched; if (v == 0) continue;
            ac.cnt[CI(t, form, a * 2 + st, p, v < VM ? v : VM - 1)]++;
            if (v >= ONHIT) OnHit(ac, form, t, a, st, L, sg, p, v, e, rankIdx, th, T, pi);
        }
    }

    static int next; static int PFROM, PTO; static long donePerm; static PLists PL1; static int[] POSA;

    static void Worker(object o)
    {
        Acc ac = (Acc)o; int[] th1 = POSA; int[] e1 = new int[NK], e2 = new int[NK], B1 = new int[NK], B2 = new int[NK]; int[] Y = new int[N];
        int[] rk2 = new int[NK], th2 = new int[NK];
        int Llo = NOAC ? 0 : Lmin, Lhi = NOAC ? 0 : Lmax; int[] sgs = NOAC ? new int[] { 1 } : new int[] { 1, -1 };
        while (true)
        {
            int blk = Interlocked.Add(ref next, 32) - 32; if (blk >= PTO) break;
            for (int pi = blk; pi < blk + 32 && pi < PTO; pi++)
            {
                byte[] T = PERMS[pi];
                for (int k = 0; k < NK; k++) { th2[k] = T[POS[k]]; }
                PLists pl2 = null, pl3 = null; if (FORMS[1]) pl2 = Build(th2, th2); if (FORMS[2]) pl3 = Build(POSA, th2);
                for (int t = 0; t < NT; t++) for (int a = 0; a < 2; a++)
                    {
                        int[] R = CR[t][a]; for (int i = 0; i < N; i++) Y[i] = R[T[i]];
                        for (int L = Llo; L <= Lhi; L++) foreach (int sg in sgs)
                            {
                                int sgm = NOAC ? 0 : sg;
                                for (int k = 0; k < NK; k++)
                                {
                                    if (POS[k] >= L) { int x = Y[POS[k]] - (sgm == 0 ? 0 : sgm * Y[POS[k] - L]); x %= 26; if (x < 0) x += 26; B1[k] = x; }
                                    int j = th2[k]; if (j >= L) { int x = R[j] - (sgm == 0 ? 0 : sgm * R[j - L]); x %= 26; if (x < 0) x += 26; B2[k] = x; }
                                }
                                for (int st = 0; st < 2; st++)
                                {
                                    if (FORMS[0])
                                    {
                                        for (int k = 0; k < NK; k++) if (POS[k] >= L) { int x = st == 0 ? B1[k] - PAK[a][k] : B1[k] + PAK[a][k]; if (x < 0) x += 26; else if (x >= 26) x -= 26; e1[k] = x; }
                                        if (NAIVE) TestNaive(ac, 0, t, a, st, L, sg, e1, POSA, POSA, T, pi); else Test(ac, PL1, 0, t, a, st, L, sg, e1, POSA, POSA, T, pi);
                                    }
                                    if (FORMS[1] || FORMS[2])
                                    {
                                        for (int k = 0; k < NK; k++) if (th2[k] >= L) { int x = st == 0 ? B2[k] - PAK[a][k] : B2[k] + PAK[a][k]; if (x < 0) x += 26; else if (x >= 26) x -= 26; e2[k] = x; }
                                        if (FORMS[1]) { if (NAIVE) TestNaive(ac, 1, t, a, st, L, sg, e2, th2, th2, T, pi); else Test(ac, pl2, 1, t, a, st, L, sg, e2, th2, th2, T, pi); }
                                        if (FORMS[2]) { if (NAIVE) TestNaive(ac, 2, t, a, st, L, sg, e2, POSA, th2, T, pi); else Test(ac, pl3, 2, t, a, st, L, sg, e2, POSA, th2, T, pi); }
                                    }
                                }
                            }
                    }
                Interlocked.Increment(ref donePerm);
            }
        }
    }

    // mode struct : pour chaque permutation, chaque forme, chaque L, chaque p : v
    static void StructWorker(object o)
    {
        Acc ac = (Acc)o; int[] th2 = new int[NK];
        while (true)
        {
            int blk = Interlocked.Add(ref next, 64) - 64; if (blk >= NP) break;
            for (int pi = blk; pi < blk + 64 && pi < NP; pi++)
            {
                byte[] T = PERMS[pi]; for (int k = 0; k < NK; k++) th2[k] = T[POS[k]];
                PLists pl2 = Build(th2, th2), pl3 = Build(POSA, th2);
                for (int L = Lmin; L <= Lmax; L++) for (int p = 1; p <= Pmax; p++)
                    {
                        int v1 = PL1.C[p][L], v2 = pl2.C[p][L], v3 = pl3.C[p][L];
                        if (v1 > 0) ac.stru[0, p, v1]++; if (v2 > 0) ac.stru[1, p, v2]++; if (v3 > 0) ac.stru[2, p, v3]++;
                    }
                Interlocked.Increment(ref donePerm);
            }
        }
    }

    static void Main(string[] args)
    {
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
        string mode = args[0]; PREFIX = args[1]; string perm = null, texts = null; string jeux = "../W6-F/jeux.json"; int from = 0, to = int.MaxValue;
        int ai = 2; if (mode == "run") { texts = args[2]; ai = 3; }
        for (; ai < args.Length; ai++)
        {
            string a = args[ai];
            if (a.StartsWith("perm=")) perm = a.Substring(5); else if (a.StartsWith("from=")) from = int.Parse(a.Substring(5)); else if (a.StartsWith("to=")) to = int.Parse(a.Substring(3));
            else if (a.StartsWith("L=")) { string[] f = a.Substring(2).Split('-'); Lmin = int.Parse(f[0]); Lmax = int.Parse(f[1]); }
            else if (a.StartsWith("pmax=")) Pmax = int.Parse(a.Substring(5)); else if (a.StartsWith("hitv=")) HITV = int.Parse(a.Substring(5)); else if (a.StartsWith("fils=")) FILS = int.Parse(a.Substring(5));
            else if (a == "noac") NOAC = true; else if (a == "naive") NAIVE = true; else if (a.StartsWith("forms=")) { FORMS = new bool[3]; foreach (char c in a.Substring(6)) FORMS[c - '1'] = true; }
            else if (a.StartsWith("jeux=")) jeux = a.Substring(5);
        }
        StringBuilder log = new StringBuilder(); log.AppendLine("c1.exe " + string.Join(" ", args) + "  " + DateTime.Now.ToString("s", IC));
        LoadCommon(jeux); POSA = (int[])POS.Clone(); PL1 = Build(POSA, POSA);
        LoadPerms(perm, log);
        PFROM = from; PTO = Math.Min(to, NP);
        Stopwatch sw = Stopwatch.StartNew();
        if (mode == "struct")
        {
            NT = 1; TID = new string[] { "x" }; next = PFROM; PTO = Math.Min(to, NP); donePerm = 0; Acc[] accs = new Acc[FILS]; Thread[] th = new Thread[FILS];
            for (int q = 0; q < FILS; q++) { accs[q] = new Acc(); th[q] = new Thread(StructWorker); th[q].Start(accs[q]); }
            for (int q = 0; q < FILS; q++) th[q].Join();
            StringBuilder sb = new StringBuilder(); sb.AppendLine("forme\tv\tstructures\tsystemes(x8)\tattendu_hasard_par_texte"); double[] tot6 = new double[3];
            for (int f = 0; f < 3; f++) for (int v = 1; v < VM; v++)
                {
                    long c = 0; for (int q = 0; q < FILS; q++) for (int p = 1; p <= Pmax; p++) c += accs[q].stru[f, p, v];
                    if (c == 0) continue; double att = c * 8.0 * Math.Pow(26.0, -v); if (v >= 6) tot6[f] += att;
                    sb.AppendLine("F" + (f + 1) + "\t" + v + "\t" + c + "\t" + (c * 8) + "\t" + att.ToString("G4", IC));
                }
            for (int f = 0; f < 3; f++) sb.AppendLine("F" + (f + 1) + "\tsomme v>=6\t\t\t" + tot6[f].ToString("G4", IC));
            // par p pour v >= 6
            sb.AppendLine("par periode : forme, p, structures a v>=6, attendu");
            for (int f = 0; f < 3; f++) for (int p = 1; p <= Pmax; p++) { long c = 0; double att = 0; for (int v = 6; v < VM; v++) { long cc = 0; for (int q = 0; q < FILS; q++) cc += accs[q].stru[f, p, v]; c += cc; att += cc * 8.0 * Math.Pow(26.0, -v); } sb.AppendLine("F" + (f + 1) + "\tp=" + p + "\t" + c + "\t" + att.ToString("G4", IC)); }
            File.WriteAllText(PREFIX + "_struct.txt", sb.ToString()); File.WriteAllText(PREFIX + "_log.txt", log.ToString() + "duree " + sw.Elapsed.TotalSeconds.ToString("F1", IC) + " s\n"); return;
        }
        LoadTexts(texts);
        log.AppendLine("textes " + NT + " ; L " + Lmin + "-" + Lmax + " ; pmax " + Pmax + " ; noac " + NOAC + " ; naive " + NAIVE + " ; formes " + (FORMS[0] ? "F1 " : "") + (FORMS[1] ? "F2 " : "") + (FORMS[2] ? "F3" : "") + " ; tranche " + PFROM + "-" + PTO);
        next = PFROM; donePerm = 0; Acc[] accs2 = new Acc[FILS]; Thread[] th2 = new Thread[FILS];
        for (int q = 0; q < FILS; q++) { accs2[q] = new Acc(); th2[q] = new Thread(Worker); th2[q].Start(accs2[q]); }
        string avf = "avancement_" + Path.GetFileName(PREFIX) + ".txt";
        while (th2.Any(x => x.IsAlive)) { Thread.Sleep(2000); try { File.WriteAllText(avf, donePerm + " " + (PTO - PFROM) + " " + Path.GetFileName(PREFIX) + "\n"); } catch (Exception) { } }
        File.WriteAllText(avf, (PTO - PFROM) + " " + (PTO - PFROM) + " " + Path.GetFileName(PREFIX) + "\n");
        long[] cnt = new long[NT * 3 * 4 * (PMAX + 1) * VM]; StringBuilder hits = new StringBuilder(); long nh = 0;
        foreach (Acc ac in accs2) { for (int i = 0; i < cnt.Length; i++) cnt[i] += ac.cnt[i]; hits.Append(ac.hits.ToString()); nh += ac.nhits; }
        StringBuilder sc = new StringBuilder(); sc.AppendLine("texte\tforme\tflux\tp\tv\tn");
        for (int t = 0; t < NT; t++) for (int f = 0; f < 3; f++) for (int s = 0; s < 4; s++) for (int p = 1; p <= PMAX; p++) for (int v = 0; v < VM; v++) { long c = cnt[CI(t, f, s, p, v)]; if (c != 0) sc.AppendLine(TID[t] + "\t" + (f + 1) + "\t" + s + "\t" + p + "\t" + v + "\t" + c); }
        File.WriteAllText(PREFIX + "_cnt.tsv", sc.ToString()); File.WriteAllText(PREFIX + "_hits.tsv", hits.ToString());
        StringBuilder bs = new StringBuilder();
        for (int bi = 0; bi < NT * 3; bi++) { string best = null; double bsx = -1e9; foreach (Acc ac in accs2) if (ac.bestLine[bi] != null && ac.best[bi] > bsx) { bsx = ac.best[bi]; best = ac.bestLine[bi]; } if (best != null) bs.AppendLine(best); }
        File.WriteAllText(PREFIX + "_best.tsv", bs.ToString());
        log.AppendLine("hits (v >= " + HITV + ") : " + nh + " ; duree " + sw.Elapsed.TotalSeconds.ToString("F1", IC) + " s");
        File.WriteAllText(PREFIX + "_log.txt", log.ToString());
    }
}
