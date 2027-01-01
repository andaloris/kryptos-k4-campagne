// Banc d'essai minimal : verifie que csc.exe compile et mesure le debit multi-fil.
using System;
using System.Diagnostics;
using System.Threading;

static class Bench {
    static long Work(long n) {
        // boucle entiere type "test de cle" : acces tableau + modulo + comparaison
        byte[] t = new byte[97];
        for (int i = 0; i < 97; i++) t[i] = (byte)((i * 7 + 3) % 26);
        long acc = 0; uint x = 12345;
        for (long i = 0; i < n; i++) {
            x = x * 1664525u + 1013904223u;
            int a = (int)(x >> 8) % 97, b = (int)(x >> 16) % 97;
            if (t[a] == t[b]) acc += a - b;
        }
        return acc;
    }
    static void Main() {
        Console.WriteLine("CLR " + Environment.Version + " x64=" + Environment.Is64BitProcess + " coeurs=" + Environment.ProcessorCount);
        long n = 400000000;
        Stopwatch sw = Stopwatch.StartNew();
        long r = Work(n);
        double t1 = sw.Elapsed.TotalSeconds;
        Console.WriteLine("1 fil : {0:F2} s, {1:F0} M iter/s (r={2})", t1, n / t1 / 1e6, r);
        int T = Environment.ProcessorCount;
        Thread[] th = new Thread[T];
        sw.Restart();
        for (int i = 0; i < T; i++) { th[i] = new Thread(() => Work(n)); th[i].Start(); }
        for (int i = 0; i < T; i++) th[i].Join();
        double tT = sw.Elapsed.TotalSeconds;
        Console.WriteLine("{0} fils : {1:F2} s, {2:F0} M iter/s au total (acceleration x{3:F1})", T, tT, n * (double)T / tT / 1e6, t1 * T / tT);
    }
}
