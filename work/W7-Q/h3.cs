// W7-Q H3 : Quagmire III/IV a alphabets de mots-cles, cle non periodique en fenetre courte (W1-B H3), sur les 25 jeux sans decalage de W6-F.
// Lit    : alphabets.txt (lignes "MOT ALPHABET26", ex. work/W3-P7/alphabets.txt) et un fichier de chiffres (un par ligne, 97 lettres).
// Ecrit  : fichier de touches : une ligne par couple (AP, AC) qui passe sous au moins un jeu :
//          "<ci> <motAP> <motAC> <sens 0=AC a l'endroit 1=AC a l'envers> <W hex> <D hex>"
//          W = jeux (bit0 base ; bit1+j = sans le couple j) dont les decalages tiennent dans une fenetre cyclique de <=10 valeurs ;
//          D = jeux dont les decalages ont <=7 valeurs distinctes. AP est toujours a l'endroit (symetrie exacte : inverser les deux alphabets
//          nie tous les decalages, ce qui ne change ni la fenetre ni le nombre de valeurs).
//          Avancement : une ligne tous les 500 AP traites (+ une ligne finale), total 59 pour 29 064 AP.
// Decalage d'un couple = rang_AC(lettre chiffree) - rang_AP(lettre claire) mod 26.
// Compiler : csc /nologo /optimize+ /platform:x64 /unsafe /out:h3.exe h3.cs
// Lancer   : h3.exe alphabets.txt chiffres.txt touches.txt avancement.txt [fils=6]
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

unsafe class H3
{
    const string KNOWN = "EASTNORTHEASTBERLINCLOCK";
    static ulong[] fit10 = new ulong[1 << 20];
    static ulong[] stage = new ulong[1 << 20];
    static int Pop(uint v) { v = v - ((v >> 1) & 0x55555555u); v = (v & 0x33333333u) + ((v >> 2) & 0x33333333u); return (int)((((v + (v >> 4)) & 0x0F0F0F0Fu) * 0x01010101u) >> 24); }

    static void Main(string[] args)
    {
        Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal;
        string af = args[0], cf = args[1], of = args[2], pf = args[3];
        int threads = args.Length > 4 ? int.Parse(args[4]) : 6;
        ParallelOptions po = new ParallelOptions(); po.MaxDegreeOfParallelism = threads;
        // tables
        uint[] win = new uint[26];
        for (int s = 0; s < 26; s++) { uint w = 0; for (int i = 0; i < 10; i++) w |= 1u << ((s + i) % 26); win[s] = w; }
        Parallel.For(0, 1 << 20, po, delegate(int wi)
        {
            ulong f = 0, g = 0;
            for (int b = 0; b < 64; b++)
            {
                uint m = ((uint)wi << 6) | (uint)b;
                bool fit = false, ok1 = false;
                for (int s = 0; s < 26; s++) { uint r = m & ~win[s]; if (r == 0) { fit = true; ok1 = true; break; } if ((r & (r - 1)) == 0) ok1 = true; }
                if (fit) f |= 1UL << b;
                if (ok1 || Pop(m) <= 8) g |= 1UL << b;
            }
            fit10[wi] = f; stage[wi] = g;
        });
        // alphabets
        List<string> wd = new List<string>(), al = new List<string>();
        foreach (string l in File.ReadAllLines(af)) { string[] p = l.Split(' '); if (p.Length == 2 && p[1].Length == 26) { wd.Add(p[0]); al.Add(p[1]); } }
        int N = wd.Count;
        byte[][] rank = new byte[2 * N][];
        for (int i = 0; i < N; i++)
        {
            rank[i] = new byte[26]; rank[N + i] = new byte[26];
            for (int r = 0; r < 26; r++) { rank[i][al[i][r] - 'A'] = (byte)r; rank[N + i][al[i][r] - 'A'] = (byte)(25 - r); }
        }
        // ordre des couples : premiers 12 repartis entre les deux blocs
        int[] ord = new int[] { 0, 13, 1, 14, 2, 15, 3, 16, 4, 17, 5, 18, 6, 19, 7, 20, 8, 21, 9, 22, 10, 23, 11, 12 };
        int[] pos = new int[24]; for (int j = 0; j < 24; j++) pos[j] = (j < 13 ? 21 + j : 63 + (j - 13));
        List<string> ciph = new List<string>();
        foreach (string l in File.ReadAllLines(cf)) { string s = l.Trim(); if (s.Length == 97) ciph.Add(s); }
        int nc = ciph.Count;
        byte[][] V = new byte[nc][];
        for (int ci = 0; ci < nc; ci++)
        {
            V[ci] = new byte[2 * N * 24];
            for (int a = 0; a < 2 * N; a++) for (int q = 0; q < 24; q++) V[ci][a * 24 + q] = rank[a][ciph[ci][pos[ord[q]]] - 'A'];
        }
        uint[] bit = new uint[51]; for (int d = -25; d <= 25; d++) bit[d + 25] = 1u << (((d % 26) + 26) % 26);
        int[] pl = new int[24]; // lettre claire (0..25) du couple d'ordre q
        for (int q = 0; q < 24; q++) pl[q] = KNOWN[ord[q]] - 'A';
        StreamWriter outw = new StreamWriter(of, false); outw.AutoFlush = true;
        object lk = new object();
        int done = 0;
        Parallel.For(0, N, po, delegate(int ap)
        {
            int* u = stackalloc int[24];
            int* sh = stackalloc int[24];
            int* cnt = stackalloc int[26];
            for (int q = 0; q < 24; q++) u[q] = rank[ap][pl[q]];
            StringBuilder sb = new StringBuilder();
            for (int ci = 0; ci < nc; ci++)
            {
                fixed (byte* vb = V[ci])
                fixed (uint* bt = bit)
                fixed (ulong* st = stage)
                fixed (ulong* ft = fit10)
                {
                    int M2 = 2 * N;
                    for (int ac = 0; ac < M2; ac++)
                    {
                        byte* v = vb + ac * 24;
                        uint m = 0;
                        for (int q = 0; q < 12; q++) m |= bt[v[q] - u[q] + 25];
                        if (((st[m >> 6] >> (int)(m & 63)) & 1UL) == 0) continue;
                        uint m24 = m;
                        for (int q = 12; q < 24; q++) m24 |= bt[v[q] - u[q] + 25];
                        int pc = Pop(m24);
                        if (pc > 11) continue;
                        for (int s = 0; s < 26; s++) cnt[s] = 0;
                        for (int q = 0; q < 24; q++) { int s = v[q] - u[q]; if (s < 0) s += 26; sh[q] = s; cnt[s]++; }
                        uint Wm = 0, Dm = 0;
                        if (((ft[m24 >> 6] >> (int)(m24 & 63)) & 1UL) != 0) Wm |= 1u;
                        if (pc <= 7) Dm |= 1u;
                        for (int q = 0; q < 24; q++)
                        {
                            int s = sh[q];
                            uint mj = (cnt[s] == 1) ? (m24 ^ (1u << s)) : m24;
                            int j = ord[q];
                            if (((ft[mj >> 6] >> (int)(mj & 63)) & 1UL) != 0) Wm |= 1u << (1 + j);
                            if (Pop(mj) <= 7) Dm |= 1u << (1 + j);
                        }
                        if ((Wm | Dm) != 0)
                        {
                            int a0 = ac < N ? ac : ac - N;
                            sb.Append(ci).Append(' ').Append(wd[ap]).Append(' ').Append(wd[a0]).Append(' ').Append(ac < N ? 0 : 1).Append(' ').Append(Wm.ToString("x")).Append(' ').Append(Dm.ToString("x")).Append('\n');
                        }
                    }
                }
            }
            if (sb.Length > 0) lock (lk) { outw.Write(sb.ToString()); }
            int d2 = Interlocked.Increment(ref done);
            if (d2 % 500 == 0) lock (lk) { using (StreamWriter pw = new StreamWriter(pf, true)) { pw.WriteLine("AP " + d2 + " sur " + N); } }
        });
        if (N % 500 != 0) using (StreamWriter pw = new StreamWriter(pf, true)) { pw.WriteLine("AP " + N + " sur " + N + " fin"); }
        outw.Close();
        Console.WriteLine("fini : " + N + " AP x " + (2 * N) + " AC, " + nc + " chiffres");
    }
}
