// W25-A w25a.cs : COPIE de work/W19-C/w19c.cs (inchange sauf l'ajout des lots L1 et L2 dans LotJobs). SOLVEUR : cle periodique LIBRE ENTRE deux transpositions (T1, cle, T2).
// Role    : modele Q[T1[i]] = P[i] ; cle sur Q indexee par la position intermediaire j = T1[i] ; C[T2[j]] = S(Q[j]).
//           Pour chaque lettre connue i : e_i = A(C[T2[T1[i]]]) -/+ A(P[i]) doit etre CONSTANT sur chaque rang T1[i] mod p (p 1-16) ;
//           4 flux : f = 2*tableau + signe ; tableau 0 = std, 1 = KRYPTOS ; signe 0 : A(C)-A(P), signe 1 : A(C)+A(P).
//           v = 24 - nombre de rangs touches (= nombre d'egalites independantes). Pour p <= 16, v >= 8 toujours.
// Usage   : w25a.exe struct <prefixe> <lot|A=ens,B=ens>            (SANS texte : nombre de systemes par lot, p, v ; attendu hasard)
//           w25a.exe run    <prefixe> <textes> <lot|A=ens,B=ens> [job=i] [from=a] [to=b] [bfrom=c] [bto=d] [fils=3] [ntex=n] [jeux=fichier]
//           w25a.exe valmc  <prefixe>                               (validation de la construction des colonnes a mot-cle contre w5c.txt)
//   lot     : K1 K2 K3 K4a K4b (W19-C) ; L1 = route x rot2 (job 0) puis rot2 x route (job 1) ; L2 = rot2 x rot2 (job 0) (voir plan.md). A=,B= : ensembles personnalises (T1 dans A, T2 dans B), parmi
//             ident route rail rot rot1 rot2 rall mc mcb mcs w5c.
//   job=i   : un seul des jobs du lot (0, 1, ...) ; from/to : tranche [from,to[ des T1 du job ; bfrom/bto : tranche des T2 (pour le test naif).
//   ntex    : n'utiliser que les n premiers textes du fichier (mesures).
// Entrees : ../W6-F/jeux.json (24 lettres connues), <textes> (id TAB texte), ../W2-P4/quadgrams.txt, ../W15-R/{route,rail,rot,w5c}.txt, ../W4-K/mots.txt (chemins relatifs a work/W25-A, meme profondeur que work/W19-C).
// Sorties : <prefixe>_cnt.tsv (texte, lot, flux, p, v, nombre ; seulement nombre > 0), <prefixe>_hits.tsv (systemes coherents avec lecture directe),
//           <prefixe>_best.tsv (meilleure lecture par texte), <prefixe>_log.txt, <prefixe>_struct.tsv (mode struct), avancement_<prefixe>.txt.
// Compilation : csc.exe -nologo -optimize+ -platform:x64 -out:w25a.exe w25a.cs   (C# 5)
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
    const int N = 97, NK = 24, PM = 16, VM = 25;
    static int[] POS = new int[NK]; static char[] PLET = new char[NK]; static bool[] ISKNOWN = new bool[N];
    static int[][] PAK = new int[2][]; static string[] AL = new string[] { STD, KA };
    static float[] QG = new float[26 * 26 * 26 * 26];
    static string[] TID, TTX; static int NT; static int[][][] CR; static byte[][][] E;
    static CultureInfo IC = CultureInfo.InvariantCulture;
    static byte[] OKS = new byte[NK * NK * 26], OKK = new byte[NK * NK * 26]; static byte[][][] CRB;
    static Encoding L1 = Encoding.GetEncoding(28591);

    // ---------- pool de permutations ----------
    static List<byte[]> POOL = new List<byte[]>(); static List<string> PNAME = new List<string>(); static Dictionary<string, int> PIDX = new Dictionary<string, int>();
    static List<bool> BIGL = new List<bool>();
    static int AddPool(byte[] b, string name, bool big)
    {
        string key = L1.GetString(b); int id;
        if (!PIDX.TryGetValue(key, out id)) { id = POOL.Count; PIDX[key] = id; POOL.Add(b); PNAME.Add(name); BIGL.Add(big); }
        return id;
    }
    static Dictionary<string, int[]> SETS = new Dictionary<string, int[]>();
    static List<int> SetFromFile(string fn, string nameFilter, StringBuilder log)
    {
        List<int> r = new List<int>(); HashSet<int> seen = new HashSet<int>(); long lues = 0;
        foreach (string ln in File.ReadLines(fn))
        {
            string[] f = ln.Split('\t'); if (f.Length < 3) continue;
            if (nameFilter != null && !f[0].StartsWith(nameFilter)) continue;
            string[] v = f[2].Split(' '); if (v.Length != N) throw new Exception("perm " + f[0]);
            byte[] b = new byte[N]; for (int i = 0; i < N; i++) b[i] = (byte)int.Parse(v[i]); lues++;
            int id = AddPool(b, f[0], false); if (seen.Add(id)) r.Add(id);
        }
        log.AppendLine("ensemble " + fn + (nameFilter == null ? "" : " [" + nameFilter + "]") + " : lues " + lues + ", distinctes " + r.Count);
        return r;
    }
    static byte[] Columnar(int w, int[] ord, int sens)
    {
        int[] len = new int[w], start = new int[w]; for (int c = 0; c < w; c++) len[c] = N / w + (c < N % w ? 1 : 0);
        int s = 0; for (int k = 0; k < w; k++) { start[ord[k]] = s; s += len[ord[k]]; }
        byte[] T = new byte[N];
        for (int i = 0; i < N; i++) { int c = i % w, row = i / w; T[i] = (byte)(start[c] + (sens == 0 ? row : len[c] - 1 - row)); }
        return T;
    }
    static byte[] Inv(byte[] T) { byte[] r = new byte[N]; for (int i = 0; i < N; i++) r[T[i]] = (byte)i; return r; }
    // ordre de lecture des colonnes d'un mot-cle : colonnes triees par (lettre, indice) : ex aequo de gauche a droite.
    static int[] WordOrder(string word)
    {
        int w = word.Length; int[] ord = new int[w]; for (int i = 0; i < w; i++) ord[i] = i;
        Array.Sort(ord, delegate(int a, int b) { int c = word[a].CompareTo(word[b]); return c != 0 ? c : a.CompareTo(b); });
        return ord;
    }
    static List<string> Words()
    {
        List<string> r = new List<string>(); HashSet<string> seen = new HashSet<string>();
        foreach (string ln in File.ReadAllLines("../W4-K/mots.txt")) { string x = ln.Trim().ToUpperInvariant(); if (x.Length == 0) continue; if (seen.Add(x)) r.Add(x); }
        return r;
    }
    static void BuildMC(StringBuilder log)
    {
        List<int> mc = new List<int>(), mcb = new List<int>(), mcs = new List<int>(); HashSet<int> seen = new HashSet<int>();
        List<string> ws = Words();
        foreach (string word in ws)
        {
            int w = word.Length; bool big = w >= 9; int[] ord = WordOrder(word);
            for (int sens = 0; sens < 2; sens++)
            {
                byte[] T = Columnar(w, ord, sens);
                byte[][] two = new byte[][] { T, Inv(T) };
                for (int d = 0; d < 2; d++)
                {
                    int id = AddPool(two[d], "mc:" + word + "_sens=" + sens + (d == 0 ? "_direct" : "_inverse"), big);
                    if (seen.Add(id)) { mc.Add(id); if (BIGL[id]) mcb.Add(id); else mcs.Add(id); }
                }
            }
        }
        SETS["mc"] = mc.ToArray(); SETS["mcb"] = mcb.ToArray(); SETS["mcs"] = mcs.ToArray();
        log.AppendLine("mots distincts " + ws.Count + " (>= 9 lettres : " + ws.Count(x => x.Length >= 9) + ") ; permutations MC distinctes " + mc.Count + " (grandes " + mcb.Count + ", petites " + mcs.Count + ")");
    }
    static void BuildSets(bool needW5c, StringBuilder log)
    {
        List<int> route = SetFromFile("../W15-R/route.txt", null, log), rail = SetFromFile("../W15-R/rail.txt", null, log), rot = SetFromFile("../W15-R/rot.txt", null, log);
        List<int> rot1 = SetFromFile("../W15-R/rot.txt", "rot1_", log), rot2 = SetFromFile("../W15-R/rot.txt", "rot2_", log);
        List<int> rall = new List<int>(); HashSet<int> seen = new HashSet<int>();
        foreach (List<int> l in new List<int>[] { route, rail, rot }) foreach (int id in l) if (seen.Add(id)) rall.Add(id);
        log.AppendLine("rall (route, rail, rot dedoublonnes sur la permutation entiere, ordre de lecture des fichiers) : " + rall.Count);
        SETS["route"] = route.ToArray(); SETS["rail"] = rail.ToArray(); SETS["rot"] = rot.ToArray(); SETS["rot1"] = rot1.ToArray(); SETS["rot2"] = rot2.ToArray(); SETS["rall"] = rall.ToArray();
        byte[] idn = new byte[N]; for (int i = 0; i < N; i++) idn[i] = (byte)i; SETS["ident"] = new int[] { AddPool(idn, "identite", false) };
        if (needW5c) SETS["w5c"] = SetFromFile("../W15-R/w5c.txt", null, log).ToArray();
        BuildMC(log);
    }

    class Job { public string label; public int[] A, B; public bool skipSS; }
    static int[] Minus(int[] a, int[] b) { HashSet<int> h = new HashSet<int>(b); return a.Where(x => !h.Contains(x)).ToArray(); }
    static List<Job> LotJobs(string lot)
    {
        List<Job> j = new List<Job>();
        Func<string, int[], string, int[], bool, Job> mk = delegate(string lab, int[] a, string x, int[] b, bool ss) { Job q = new Job(); q.label = lab; q.A = a; q.B = b; q.skipSS = ss; return q; };
        if (lot == "K1") j.Add(mk("K1:mc x mc (au moins un mot >= 9)", SETS["mc"], null, SETS["mc"], true));
        else if (lot == "K2") { j.Add(mk("K2:mc x rall", SETS["mc"], null, SETS["rall"], false)); j.Add(mk("K2:rall x mc", SETS["rall"], null, SETS["mc"], false)); }
        else if (lot == "K3")
        {
            j.Add(mk("K3:rail x rail", SETS["rail"], null, SETS["rail"], false)); j.Add(mk("K3:rail x route", SETS["rail"], null, SETS["route"], false));
            j.Add(mk("K3:route x rail", SETS["route"], null, SETS["rail"], false)); j.Add(mk("K3:route x route", SETS["route"], null, SETS["route"], false));
        }
        else if (lot == "K4a") { j.Add(mk("K4a:rot1 x rall", SETS["rot1"], null, SETS["rall"], false)); j.Add(mk("K4a:(rall moins rot1) x rot1", Minus(SETS["rall"], SETS["rot1"]), null, SETS["rot1"], false)); }
        else if (lot == "K4b") { j.Add(mk("K4b:rail x rot2", SETS["rail"], null, SETS["rot2"], false)); j.Add(mk("K4b:rot2 x rail", SETS["rot2"], null, SETS["rail"], false)); }
        else if (lot == "L1") { j.Add(mk("L1:route x rot2", SETS["route"], null, SETS["rot2"], false)); j.Add(mk("L1:rot2 x route", SETS["rot2"], null, SETS["route"], false)); }
        else if (lot == "L2") j.Add(mk("L2:rot2 x rot2", SETS["rot2"], null, SETS["rot2"], false));
        else if (lot.StartsWith("A="))
        {
            string[] f = lot.Split(','); string a = f[0].Substring(2), b = f[1].Substring(2);
            j.Add(mk("X:" + a + " x " + b, SETS[a], null, SETS[b], false));
        }
        else throw new Exception("lot inconnu " + lot);
        return j;
    }

    // ---------- chargement ----------
    static void LoadCommon(string jeux)
    {
        string js = File.ReadAllText(jeux);
        MatchCollection mc = Regex.Matches(js, "\"pos\"\\s*:\\s*(\\d+)\\s*,\\s*\"p\"\\s*:\\s*\"([A-Z])\"");
        for (int k = 0; k < NK; k++) { POS[k] = int.Parse(mc[k].Groups[1].Value); PLET[k] = mc[k].Groups[2].Value[0]; ISKNOWN[POS[k]] = true; }
        for (int a = 0; a < 2; a++) { PAK[a] = new int[NK]; for (int k = 0; k < NK; k++) PAK[a][k] = AL[a].IndexOf(PLET[k]); }
        for (int i = 0; i < NK; i++) for (int j = 0; j < NK; j++) for (int d = 0; d < 26; d++)
        {
            int ix = (i * NK + j) * 26 + d;
            for (int a = 0; a < 2; a++)
            {
                int m = 0; if (d == ((PAK[a][i] - PAK[a][j]) % 26 + 26) % 26) m |= 1 << (2 * a); if (d == ((PAK[a][j] - PAK[a][i]) % 26 + 26) % 26) m |= 2 << (2 * a);
                if (a == 0) OKS[ix] = (byte)m; else OKK[ix] = (byte)m;
            }
        }
        List<KeyValuePair<string, double>> q = new List<KeyValuePair<string, double>>(); double tot = 0;
        foreach (string ln in File.ReadAllLines("../W2-P4/quadgrams.txt")) { string[] f = ln.Split(new char[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries); if (f.Length < 2 || f[0].Length != 4) continue; double c = double.Parse(f[1], IC); q.Add(new KeyValuePair<string, double>(f[0], c)); tot += c; }
        float floor = (float)Math.Log10(0.01 / tot); for (int i = 0; i < QG.Length; i++) QG[i] = floor;
        foreach (KeyValuePair<string, double> kv in q) { int idx = 0; for (int i = 0; i < 4; i++) idx = idx * 26 + (kv.Key[i] - 'A'); QG[idx] = (float)Math.Log10(kv.Value / tot); }
    }
    static void LoadTexts(string file, int ntex)
    {
        List<string> id = new List<string>(), tx = new List<string>();
        foreach (string ln in File.ReadAllLines(file)) { if (ln.Trim().Length == 0) continue; string[] f = ln.Split('\t'); id.Add(f[0]); tx.Add(f[1].Trim()); }
        if (ntex > 0 && ntex < id.Count) { id = id.Take(ntex).ToList(); tx = tx.Take(ntex).ToList(); }
        TID = id.ToArray(); TTX = tx.ToArray(); NT = TID.Length; CR = new int[NT][][]; E = new byte[NT][][]; CRB = new byte[NT][][];
        for (int t = 0; t < NT; t++)
        {
            if (TTX[t].Length != N) throw new Exception("longueur " + TID[t]);
            CR[t] = new int[2][]; E[t] = new byte[4][]; CRB[t] = new byte[2][];
            for (int a = 0; a < 2; a++)
            {
                CR[t][a] = new int[N]; for (int i = 0; i < N; i++) CR[t][a][i] = AL[a].IndexOf(TTX[t][i]);
                CRB[t][a] = new byte[N]; for (int i = 0; i < N; i++) CRB[t][a][i] = (byte)CR[t][a][i];
                for (int s = 0; s < 2; s++)
                {
                    byte[] e = new byte[NK * N];
                    for (int k = 0; k < NK; k++) for (int p = 0; p < N; p++) e[k * N + p] = (byte)(s == 0 ? (CR[t][a][p] - PAK[a][k] + 26) % 26 : (CR[t][a][p] + PAK[a][k]) % 26);
                    E[t][a * 2 + s] = e;
                }
            }
        }
    }

    // ---------- accumulateurs ----------
    class Acc
    {
        public long[] cnt; public double[] best; public string[] bestLine; public StringBuilder hits = new StringBuilder(); public int[] nread;
        public Acc() { cnt = new long[NT * 4 * (PM + 1) * VM]; best = new double[NT]; bestLine = new string[NT]; nread = new int[NT]; for (int i = 0; i < NT; i++) best[i] = -1e9; }
    }
    static int CI(int t, int f, int p, int v) { return ((t * 4 + f) * (PM + 1) + p) * VM + v; }

    static string Reading(int t, int f, int p, int[] kr, byte[] T1, byte[] T2, out double score, out int nw)
    {
        int a = f >> 1, s = f & 1; char[] rd = new char[N]; int[] R = CR[t][a];
        for (int i = 0; i < N; i++)
        {
            rd[i] = '.'; int u = T1[i]; int e = kr[u % p]; if (e < 0) continue;
            int c = R[T2[u]]; int pr = s == 0 ? c - e : e - c; pr = ((pr % 26) + 26) % 26; rd[i] = AL[a][pr];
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

    static string LOT; static Job[] JOBS; static int JOBSEL = -1;
    static int AFROM = 0, ATO = int.MaxValue, BFROM = 0, BTO = int.MaxValue, FILS = 3, HITCAP = 3000;
    static string PREFIX;
    static long DONE, TOTAL; static Stopwatch SW = new Stopwatch();

    static void BuildChains(int[] u, int[][] CA, int[][] CB, int[] V)
    {
        int[] last = new int[PM];
        for (int p = 1; p <= PM; p++)
        {
            for (int g = 0; g < p; g++) last[g] = -1;
            int[] a = new int[NK], b = new int[NK]; int n = 0;
            for (int k = 0; k < NK; k++) { int g = u[k] % p; if (last[g] >= 0) { a[n] = last[g]; b[n] = k; n++; } last[g] = k; }
            CA[p] = a; CB[p] = b; V[p] = n;
        }
    }

    static void RunJob(Job job, Acc[] accs, string jl)
    {
        int na = Math.Min(job.A.Length, ATO) - AFROM; if (na < 0) na = 0;
        int nextA = AFROM; int aEnd = Math.Min(job.A.Length, ATO);
        int bLo = BFROM, bHi = Math.Min(job.B.Length, BTO);
        Thread[] th = new Thread[FILS];
        for (int w = 0; w < FILS; w++)
        {
            int wi = w;
            th[w] = new Thread(delegate()
            {
                Acc ac = accs[wi]; int[] u = new int[NK]; int[][] CA = new int[PM + 1][], CB = new int[PM + 1][]; int[] V = new int[PM + 1]; int[] off = new int[NK]; int[] SS = new int[NK], KK = new int[NK]; int[] kr = new int[PM];
                while (true)
                {
                    int ia = Interlocked.Add(ref nextA, 8) - 8; if (ia >= aEnd) break;
                    int ib = Math.Min(ia + 8, aEnd);
                    for (int x = ia; x < ib; x++)
                    {
                        int id1 = job.A[x]; byte[] T1 = POOL[id1]; bool big1 = BIGL[id1];
                        for (int k = 0; k < NK; k++) u[k] = T1[POS[k]];
                        BuildChains(u, CA, CB, V);
                        for (int y = bLo; y < bHi; y++)
                        {
                            int id2 = job.B[y]; if (job.skipSS && !big1 && !BIGL[id2]) continue;
                            byte[] T2 = POOL[id2];
                            for (int k = 0; k < NK; k++) off[k] = T2[u[k]];
                            for (int t = 0; t < NT; t++)
                            {
                                byte[] cs = CRB[t][0], ck = CRB[t][1];
                                for (int k = 0; k < NK; k++) { SS[k] = cs[off[k]]; KK[k] = ck[off[k]]; }
                                for (int p = 1; p <= PM; p++)
                                {
                                    int[] pa = CA[p], pb = CB[p]; int n = V[p], q = 0, mask = 15;
                                    for (; q < n; q++)
                                    {
                                        int i = pa[q], j = pb[q]; int dS = SS[i] - SS[j]; if (dS < 0) dS += 26; int dK = KK[i] - KK[j]; if (dK < 0) dK += 26;
                                        int ix = (i * NK + j) * 26; mask &= OKS[ix + dS] | OKK[ix + dK]; if (mask == 0) break;
                                    }
                                    if (mask == 0) continue;
                                    for (int f = 0; f < 4; f++)
                                    {
                                        if ((mask & (1 << f)) == 0) continue;
                                        ac.cnt[CI(t, f, p, n)]++;
                                        if (ac.nread[t] < HITCAP)
                                        {
                                            ac.nread[t]++;
                                            byte[] ef = E[t][f];
                                            for (int g = 0; g < p; g++) kr[g] = -1;
                                            for (int k = 0; k < NK; k++) kr[u[k] % p] = ef[k * N + off[k]];
                                            double sc; int nw; string rd = Reading(t, f, p, kr, T1, T2, out sc, out nw);
                                            string line = TID[t] + "\t" + jl + "\t" + PNAME[id1] + "\t" + PNAME[id2] + "\t" + f + "\t" + p + "\t" + n + "\t" + nw + "\t" + (nw >= 30 ? sc.ToString("0.000", IC) : "NA") + "\t" + rd;
                                            ac.hits.AppendLine(line);
                                            if (sc > ac.best[t]) { ac.best[t] = sc; ac.bestLine[t] = line; }
                                        }
                                    }
                                }
                            }
                        }
                    }
                    Interlocked.Add(ref DONE, ib - ia);
                }
            });
            th[w].Start();
        }
        while (true)
        {
            bool alive = false; foreach (Thread t in th) if (t.IsAlive) alive = true;
            File.WriteAllText("avancement_" + PREFIX + ".txt", DONE + " " + TOTAL + " " + jl + " t=" + (SW.ElapsedMilliseconds / 1000) + "s\n");
            if (!alive) break; Thread.Sleep(2000);
        }
    }

    static string[] PARGS;
    static string Arg(string key, string def) { foreach (string a in PARGS) if (a.StartsWith(key + "=")) return a.Substring(key.Length + 1); return def; }

    static void ModeStruct(string lot, StringBuilder log)
    {
        List<Job> jobs = LotJobs(lot); StringBuilder o = new StringBuilder(); double[] pw = new double[VM + 1]; pw[0] = 1; for (int i = 1; i <= VM; i++) pw[i] = pw[i - 1] / 26.0;
        o.AppendLine("lot\tjob\tp\tv\tsystemes");
        double expTot = 0; long pairsTot = 0; long sysTot = 0;
        for (int ji = 0; ji < jobs.Count; ji++)
        {
            Job job = jobs[ji]; long[,] cnt = new long[PM + 1, VM]; long pairs = 0; int[] u = new int[NK]; int[][] CA = new int[PM + 1][], CB = new int[PM + 1][]; int[] V = new int[PM + 1];
            int nBig = 0; if (job.skipSS) foreach (int id in job.B) if (BIGL[id]) nBig++;
            foreach (int id1 in job.A)
            {
                byte[] T1 = POOL[id1]; for (int k = 0; k < NK; k++) u[k] = T1[POS[k]]; BuildChains(u, CA, CB, V);
                long nb = job.skipSS && !BIGL[id1] ? nBig : job.B.Length; pairs += nb;
                for (int p = 1; p <= PM; p++) cnt[p, V[p]] += nb * 4;
            }
            double exp = 0; long sys = 0;
            for (int p = 1; p <= PM; p++) for (int v = 0; v < VM; v++) if (cnt[p, v] > 0) { o.AppendLine(job.label + "\t" + ji + "\t" + p + "\t" + v + "\t" + cnt[p, v]); exp += cnt[p, v] * pw[v]; sys += cnt[p, v]; }
            log.AppendLine("job " + ji + " " + job.label + " : T1 " + job.A.Length + ", T2 " + job.B.Length + ", couples " + pairs + ", systemes (couples x 4 flux x 16 p) " + sys + ", attendu par hasard par texte (somme 26^-v) " + exp.ToString("0.###E+0", IC));
            expTot += exp; pairsTot += pairs; sysTot += sys;
        }
        log.AppendLine("LOT " + lot + " : couples " + pairsTot + ", systemes " + sysTot + ", attendu par hasard par texte " + expTot.ToString("0.###E+0", IC));
        File.WriteAllText(PREFIX + "_struct.tsv", o.ToString());
    }

    static void ModeValMc(StringBuilder log)
    {
        Dictionary<string, string> w5 = new Dictionary<string, string>();
        foreach (string ln in File.ReadLines("../W15-R/w5c.txt")) { string[] f = ln.Split('\t'); if (f[0].StartsWith("colonnes_")) { int h = f[0].IndexOf('#'); w5[f[0].Substring(0, h)] = f[2]; } }
        int ok = 0, bad = 0, tested = 0, skipped = 0; List<string> ws = Words();
        foreach (string word in ws)
        {
            int w = word.Length; if (w > 8 || w < 2) { skipped++; continue; }
            int[] ord = WordOrder(word);
            for (int sens = 0; sens < 2; sens++)
            {
                byte[] T = Columnar(w, ord, sens); byte[] TI = Inv(T);
                string nm = "colonnes_w=" + w + "_ordre=" + string.Join("", ord.Select(x => x.ToString()).ToArray()) + "_sens=" + sens;
                for (int d = 0; d < 2; d++)
                {
                    string key = nm + (d == 0 ? "_direct" : "_inverse"); string want; tested++;
                    byte[] mine = d == 0 ? T : TI;
                    if (w5.TryGetValue(key, out want) && want == string.Join(" ", mine.Select(x => x.ToString()).ToArray())) ok++; else { bad++; log.AppendLine("ECART " + word + " " + key); }
                }
            }
        }
        log.AppendLine("valmc : mots testes (<= 8 lettres) " + (ws.Count - skipped) + ", mots ignores (>= 9 lettres) " + skipped + ", permutations comparees " + tested + ", identiques " + ok + ", ecarts " + bad);
    }

    static void Main(string[] args)
    {
        PARGS = args; Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
        string mode = args[0]; PREFIX = args[1]; StringBuilder log = new StringBuilder(); SW.Start();
        string jeux = Arg("jeux", "../W6-F/jeux.json"); LoadCommon(jeux);
        bool needW5c = args.Any(a => a.Contains("w5c")) || mode == "valmc";
        BuildSets(needW5c && mode != "valmc" ? true : false, log);
        if (mode == "valmc") { ModeValMc(log); File.WriteAllText(PREFIX + "_log.txt", log.ToString()); Console.Write(log.ToString()); return; }
        LOT = args[mode == "struct" ? 2 : 3];
        if (mode == "struct") { ModeStruct(LOT, log); File.WriteAllText(PREFIX + "_log.txt", log.ToString()); Console.Write(log.ToString()); return; }
        string tfile = args[2]; LoadTexts(tfile, int.Parse(Arg("ntex", "0")));
        FILS = int.Parse(Arg("fils", "3")); JOBSEL = int.Parse(Arg("job", "-1")); AFROM = int.Parse(Arg("from", "0")); ATO = int.Parse(Arg("to", int.MaxValue.ToString()));
        BFROM = int.Parse(Arg("bfrom", "0")); BTO = int.Parse(Arg("bto", int.MaxValue.ToString())); HITCAP = int.Parse(Arg("hitcap", "3000"));
        List<Job> jobs = LotJobs(LOT); JOBS = jobs.ToArray();
        TOTAL = 0; for (int ji = 0; ji < JOBS.Length; ji++) if (JOBSEL < 0 || JOBSEL == ji) TOTAL += Math.Max(0, Math.Min(JOBS[ji].A.Length, ATO) - AFROM);
        log.AppendLine("lot " + LOT + " textes " + NT + " fils " + FILS + " job " + JOBSEL + " from " + AFROM + " to " + ATO + " bfrom " + BFROM + " bto " + BTO);
        Acc[] accs = new Acc[FILS]; for (int w = 0; w < FILS; w++) accs[w] = new Acc();
        for (int ji = 0; ji < JOBS.Length; ji++)
        {
            if (JOBSEL >= 0 && JOBSEL != ji) continue;
            string jl = JOBS[ji].label; log.AppendLine("debut job " + ji + " " + jl + " t=" + SW.Elapsed.TotalSeconds.ToString("0.0", IC) + "s");
            RunJob(JOBS[ji], accs, jl);
            log.AppendLine("fin job " + ji + " t=" + SW.Elapsed.TotalSeconds.ToString("0.0", IC) + "s");
        }
        // fusion
        long[] cnt = new long[NT * 4 * (PM + 1) * VM]; StringBuilder ho = new StringBuilder(), bo = new StringBuilder(); double[] best = new double[NT]; string[] bl = new string[NT]; long[] nh = new long[NT];
        for (int t = 0; t < NT; t++) best[t] = -1e9;
        foreach (Acc ac in accs) { for (int i = 0; i < cnt.Length; i++) cnt[i] += ac.cnt[i]; ho.Append(ac.hits.ToString()); for (int t = 0; t < NT; t++) if (ac.best[t] > best[t]) { best[t] = ac.best[t]; bl[t] = ac.bestLine[t]; } }
        StringBuilder co = new StringBuilder(); co.AppendLine("texte\tlot\tflux\tp\tv\tnombre");
        long totalCoh = 0;
        for (int t = 0; t < NT; t++) for (int f = 0; f < 4; f++) for (int p = 1; p <= PM; p++) for (int v = 0; v < VM; v++) { long c = cnt[CI(t, f, p, v)]; if (c > 0) { co.AppendLine(TID[t] + "\t" + LOT + "\t" + f + "\t" + p + "\t" + v + "\t" + c); totalCoh += c; } }
        File.WriteAllText(PREFIX + "_cnt.tsv", co.ToString()); File.WriteAllText(PREFIX + "_hits.tsv", "texte\tjob\tT1\tT2\tflux\tp\tv\tfenetres\tscore\tlecture\n" + ho.ToString());
        for (int t = 0; t < NT; t++) bo.AppendLine(TID[t] + "\t" + (bl[t] == null ? "aucune lecture >= 30 fenetres" : bl[t]));
        File.WriteAllText(PREFIX + "_best.tsv", bo.ToString());
        log.AppendLine("systemes coherents au total (tous textes) : " + totalCoh + " ; duree " + SW.Elapsed.TotalSeconds.ToString("0.0", IC) + "s");
        File.WriteAllText(PREFIX + "_log.txt", log.ToString()); Console.Write(log.ToString());
    }
}
