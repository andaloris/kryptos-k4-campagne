// W9-D : outils communs C# (donnees, quadgrammes, fils). Compiler avec d1.cs ou d2.cs :
//   csc /nologo /optimize+ /platform:x64 /out:d1.exe comm.cs d1.cs
using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Threading;

public static class K
{
    public const string STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    public const string KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
    public static int[][] AIDX = new int[2][];   // AIDX[t][lettre std] = rang dans le tableau t (0 std, 1 KRYPTOS)
    public static int[][] ALET = new int[2][];   // ALET[t][rang] = lettre std
    static int[] modT = new int[400];
    public static int[] CP = new int[24], CL = new int[24];   // positions et lettres connues (indices std)
    public static List<int[]> SETS = new List<int[]>();       // {id, remove, delta}
    public static List<string> TNAME = new List<string>();
    public static List<byte[]> TXT = new List<byte[]>();
    static float[] QT;
    public static int Mod(int x) { return modT[x + 200]; }
    static K()
    {
        for (int i = 0; i < 400; i++) modT[i] = (((i - 200) % 26) + 26) % 26;
        string[] al = { STD, KA };
        for (int t = 0; t < 2; t++)
        {
            AIDX[t] = new int[26]; ALET[t] = new int[26];
            for (int i = 0; i < 26; i++) { AIDX[t][al[t][i] - 'A'] = i; ALET[t][i] = al[t][i] - 'A'; }
        }
    }
    public static void LoadCribs(string f)
    {
        int n = 0;
        foreach (string l in File.ReadAllLines(f))
        {
            string[] a = l.Split(' ');
            if (a[0] == "P") { CP[n] = int.Parse(a[1]); CL[n] = a[2][0] - 'A'; n++; }
            else if (a[0] == "S") SETS.Add(new int[] { int.Parse(a[1]), int.Parse(a[2]), int.Parse(a[3]) });
        }
        if (n != 24) throw new Exception("cribs");
    }
    public static void LoadTexts(string f)
    {
        foreach (string l in File.ReadAllLines(f))
        {
            string[] a = l.Split('\t'); if (a.Length < 2 || a[1].Trim().Length != 97) continue;
            string s = a[1].Trim(); byte[] b = new byte[97];
            for (int i = 0; i < 97; i++) b[i] = (byte)(s[i] - 'A');
            TNAME.Add(a[0]); TXT.Add(b);
        }
    }
    public static void LoadQuad(string f)
    {
        QT = new float[26 * 26 * 26 * 26]; double tot = 0; List<string> q = new List<string>(); List<double> n = new List<double>();
        foreach (string l in File.ReadAllLines(f))
        {
            string[] a = l.Trim().Split(new char[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries);
            if (a.Length < 2 || a[0].Length != 4) continue; double v = double.Parse(a[1]); tot += v; q.Add(a[0]); n.Add(v);
        }
        float fl = (float)Math.Log10(0.01 / tot);
        for (int i = 0; i < QT.Length; i++) QT[i] = fl;
        for (int i = 0; i < q.Count; i++)
        {
            string s = q[i]; int ix = ((s[0] - 'A') * 26 + s[1] - 'A') * 676 + (s[2] - 'A') * 26 + s[3] - 'A';
            QT[ix] = (float)Math.Log10(n[i] / tot);
        }
    }
    // somme et nombre des quadgrammes entierement fixes (p[i] = -1 : inconnu)
    public static void Quad(int[] p, out double sum, out int nq)
    {
        sum = 0; nq = 0;
        for (int i = 0; i + 4 <= p.Length; i++)
        {
            int a = p[i], b = p[i + 1], c = p[i + 2], d = p[i + 3];
            if ((a | b | c | d) < 0) continue;
            sum += QT[((a * 26 + b) * 26 + c) * 26 + d]; nq++;
        }
    }
    public static string Str(int[] p)
    {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < p.Length; i++) sb.Append(p[i] < 0 ? '.' : (char)('A' + p[i]));
        return sb.ToString();
    }
    public static void RunThreads(int n, ThreadStart work)
    {
        Thread[] th = new Thread[n];
        for (int i = 0; i < n; i++) { th[i] = new Thread(work); th[i].Priority = ThreadPriority.BelowNormal; th[i].Start(); }
        for (int i = 0; i < n; i++) th[i].Join();
    }
    public static int Popcount(int x) { int c = 0; while (x != 0) { x &= x - 1; c++; } return c; }
}
