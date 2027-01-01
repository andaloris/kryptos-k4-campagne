// W25-T : les curiosités de K4 comme traces d'une solution. Programme unique (C# 5, csc).
// Rôle   : (1) statistiques des curiosités sur K4 (contrôle a) ; (2) nuls NJ, NC, NU (partie 1) : histogramme des 2^9
//          combinaisons des faits ; (3) allers-retours des chiffreurs (règle 4) ; (4) simulation des familles
//          (partie 3, contrôles b et c). Définitions : work/W25-T/plan.md (et amendements).
// Usage  : w25t.exe k4                       -> k4_stats.txt
//          w25t.exe nul NJ|NC|NU N           -> nul_<X>.txt   (3 fils)
//          w25t.exe ar                       -> allers_retours.txt
//          w25t.exe fam f1 f2 N              -> fam_<f>.txt pour f1..f2-1 (3 fils, une famille par fil)
// Entrées: work/W2-P4/dl/pg*.txt (corpus). Sorties : fichiers ci-dessus dans work/W25-T/ (lignes clé=valeur / JSON).
// Priorité basse (Idle), 3 fils au plus, pas de carte graphique.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;

class Rng {
    ulong s;
    public Rng(ulong seed) { s = seed * 0x9E3779B97F4A7C15UL + 0x1234567UL; if (s == 0) s = 1; for (int i = 0; i < 20; i++) Next(); }
    public ulong Next() { s ^= s >> 12; s ^= s << 25; s ^= s >> 27; return s * 2685821657736338717UL; }
    public int I(int n) { return (int)((Next() >> 33) % (ulong)n); }
}

class St { // statistiques d'un texte de 97 lettres
    public int A, B, S2, d, S3, S3max, S4, S4b, S5, S6, C2, PAR; public double ioc, S1;
}

class Key { // clé générique d'une famille
    public int f, p, q, L, form, g, xsrc, a, b, e, w1, w2, per, k0;
    public int[] k, k2, sq, sqi, M, Mi, prim, o1, o2, mat, mati, rk; public int al, be;
}

static class W {
    public const int N97 = 97;
    public static readonly string K4S = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
    public static byte[] K4 = K4S.Select(c => (byte)(c - 'A')).ToArray();
    public static int[] KPOS = new int[24], KPL = new int[24];
    public static int[] P0 = new int[97];
    public static readonly string KRYS = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
    public static int[] KRYI = new int[26]; // rang KRYPTOS d'une lettre std
    public static double[][] T7; // T7[d][m] = P(m7 >= m | d)
    public static string DIR = @"C:\Users\utilisateur\Desktop\k4-campagne\work\W25-T";
    public static string DL = @"C:\Users\utilisateur\Desktop\k4-campagne\work\W2-P4\dl";
    public static int[] UNIT = { 1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25 };
    public static int Inv26(int a) { a = ((a % 26) + 26) % 26; for (int x = 1; x < 26; x++) if (a * x % 26 == 1) return x; return -1; }
    public static int M26(int x) { x %= 26; return x < 0 ? x + 26 : x; }

    static W() {
        string a = "EASTNORTHEAST", b = "BERLINCLOCK";
        for (int i = 0; i < 13; i++) { KPOS[i] = 21 + i; KPL[i] = a[i] - 'A'; }
        for (int i = 0; i < 11; i++) { KPOS[13 + i] = 63 + i; KPL[13 + i] = b[i] - 'A'; }
        for (int j = 0; j < 24; j++) P0[KPOS[j]] = KPL[j];
        for (int j = 0; j < 26; j++) KRYI[KRYS[j] - 'A'] = j;
    }

    // ---------- table S1 (plan2), q = 7 seulement, graine 777 ----------
    public static void BuildT7() {
        var r = new Rng(777); T7 = new double[31][];
        int[] pos = new int[96]; int[] h = new int[7];
        T7[0] = new double[] { 1, 0 };
        for (int d = 1; d <= 30; d++) {
            int n = d <= 15 ? 200000 : 50000; var cnt = new double[d + 2];
            for (int it = 0; it < n; it++) {
                for (int i = 0; i < 96; i++) pos[i] = i;
                for (int i = 0; i < d; i++) { int j = i + r.I(96 - i); int t = pos[i]; pos[i] = pos[j]; pos[j] = t; }
                Array.Clear(h, 0, 7); int m = 0; for (int i = 0; i < d; i++) { int x = ++h[pos[i] % 7]; if (x > m) m = x; }
                cnt[m]++;
            }
            for (int m = d; m >= 0; m--) cnt[m] += cnt[m + 1];
            for (int m = 0; m <= d + 1; m++) cnt[m] /= n;
            T7[d] = cnt;
        }
    }

    // ---------- statistiques ----------
    [ThreadStatic] static int[] h676; [ThreadStatic] static int[] h26;
    public static void Stats(byte[] C, St s) {
        if (h676 == null) { h676 = new int[676]; h26 = new int[26]; }
        int d = 0; int[] cl = new int[7];
        for (int i = 0; i < 96; i++) if (C[i] == C[i + 1]) { d++; cl[i % 7]++; }
        int A = 0; for (int r = 0; r < 7; r++) if (cl[r] > A) A = cl[r];
        s.A = A; s.d = d; s.S1 = d == 0 ? 1.0 : (d <= 30 ? T7[d][A] : 1.0);
        int B = 0, S2 = 0;
        for (int i = 0; i < 76; i++) { int k = C[i] * 26 + C[i + 21]; int n = h676[k]++; if (n > 0) B++; S2 += n; }
        for (int i = 0; i < 76; i++) h676[C[i] * 26 + C[i + 21]] = 0;
        s.B = B; s.S2 = S2;
        Array.Clear(h26, 0, 26); for (int i = 0; i < 97; i++) h26[C[i]]++;
        int q = 0; for (int i = 0; i < 26; i++) q += h26[i] * (h26[i] - 1); s.ioc = q / (97.0 * 96.0);
        int s3 = 0, s3m = 0;
        for (int x = 0; x < 4; x++) for (int sg = 0; sg < 2; sg++) {
            Array.Clear(h26, 0, 26); int ss = 0;
            for (int j = 0; j < 24; j++) {
                int c = C[KPOS[j]], p = KPL[j];
                if (x == 1) { c = KRYI[c]; p = KRYI[p]; } else if (x == 2) { c = KRYI[c]; } else if (x == 3) { p = KRYI[p]; }
                int v = sg == 1 ? (c + p) % 26 : (c - p + 26) % 26; ss += h26[v]++;
            }
            if (x == 0 && sg == 1) s3 = ss; if (ss > s3m) s3m = ss;
        }
        s.S3 = s3; s.S3max = s3m;
        int s4 = 0; for (int i = 25; i <= 33; i++) if (M26(C[i] - P0[i]) == M26(C[i + 38] - P0[i + 38])) s4++;
        s.S4 = s4; s.S4b = C[27] == C[65] ? 1 : 0;
        int s5 = 0; for (int j = 0; j < 24; j++) if (C[KPOS[j]] == KPL[j]) s5++; s.S5 = s5;
        int b28 = (C[28] + P0[28]) % 26, b30 = (C[30] + P0[30]) % 26, b31 = (C[31] + P0[31]) % 26, b32 = (C[32] + P0[32]) % 26;
        s.S6 = (b28 == b30 && b30 == b31 && b31 == b32) ? 1 : 0;
        // C2 : v_i = (C-P + 3 floor(i/7)) mod 26, max par colonne mod 7
        int c2 = 0;
        for (int r = 0; r < 7; r++) {
            Array.Clear(h26, 0, 26); int m = 0;
            for (int j = 0; j < 24; j++) { int i = KPOS[j]; if (i % 7 != r) continue; int v = M26(C[i] - KPL[j] + 3 * (i / 7)); int x = ++h26[v]; if (x > m) m = x; }
            c2 += m;
        }
        s.C2 = c2;
        int par = 0; for (int i = 30; i <= 33; i++) if (C[i] % 2 == 0) par++; s.PAR = par;
    }
    public static St K4st;
    // indicateurs : 0 fA,1 fB,2 F,3 fS3,4 fS4,5 fS5,6 fS6,7 fC2,8 fPAR,9 S1ev,10 S2ev,11 S3max,12 S4b
    public static int Bits(St s) {
        var k = K4st; int b = 0;
        if (s.A >= 5) b |= 1; if (s.B >= 11) b |= 2; if (s.ioc <= 0.040) b |= 4; if (s.S3 >= 22) b |= 8; if (s.S4 >= 2) b |= 16;
        if (s.S5 >= 2) b |= 32; if (s.S6 >= 1) b |= 64; if (s.C2 >= 13) b |= 128; if (s.PAR >= 4) b |= 256;
        if (s.S1 <= k.S1 + 1e-12) b |= 512; if (s.S2 >= 11) b |= 1024; if (s.S3max >= 22) b |= 2048; if (s.S4b >= 1) b |= 4096;
        return b;
    }
    public const int SB = 1 | 2 | 4, JBB = 8 | 16 | 32, JAB = 512 | 1024;

    // ---------- corpus ----------
    public static byte[] CorpA, CorpB; // A = procédure W3-P6, B = procédure plan2
    public static void LoadCorpora() {
        var files = Directory.GetFiles(DL, "pg*.txt").OrderBy(x => x, StringComparer.Ordinal).ToArray();
        var la = new List<byte>(); var lb = new List<byte>();
        var lat = Encoding.GetEncoding(28591);
        foreach (var f in files) {
            string t = File.ReadAllText(f, lat);
            var sb = new StringBuilder(); foreach (char ch in t.ToUpperInvariant()) if (ch >= 'A' && ch <= 'Z') sb.Append(ch);
            string u = sb.ToString(); if (u.Length > 25000) u = u.Substring(5000, u.Length - 25000);
            foreach (char ch in u) la.Add((byte)(ch - 'A'));
            int s = t.IndexOf("*** START"), e = t.IndexOf("*** END"); string v = t;
            if (s >= 0) { int nl = t.IndexOf('\n', s) + 1; v = e > s ? t.Substring(nl, e - nl) : t.Substring(nl); }
            foreach (char c0 in v) { char c = c0; if (c >= 'a' && c <= 'z') c = (char)(c - 32); if (c >= 'A' && c <= 'Z') lb.Add((byte)(c - 'A')); }
        }
        CorpA = la.ToArray(); CorpB = lb.ToArray();
    }
}

// source des clairs : mode 0 = W3-P6, 1 = plan2 (lettres connues écrasées), 2 = lettres uniformes (allers-retours)
class Src {
    public int mode; public Rng r;
    public Src(int m, Rng rr) { mode = m; r = rr; }
    // len 97 ou 98 ; lost = disposition « lettre omise » (bloc 2 en 64..74)
    public void Plain(byte[] P, int len) {
        if (mode == 2) { for (int i = 0; i < len; i++) P[i] = (byte)r.I(26); return; }
        if (mode == 0) { int o = r.I(W.CorpA.Length - len); for (int i = 0; i < len; i++) P[i] = W.CorpA[o + i]; return; }
        int s = r.I(W.CorpB.Length - 200); for (int i = 0; i < len; i++) P[i] = W.CorpB[s + i];
        int sh = len == 98 ? 1 : 0;
        for (int j = 0; j < 24; j++) P[W.KPOS[j] + (j >= 13 ? sh : 0)] = (byte)W.KPL[j];
    }
    public void RunKey(int[] K, int len) {
        byte[] c = mode == 1 ? W.CorpB : W.CorpA; if (mode == 2) { for (int i = 0; i < len; i++) K[i] = r.I(26); return; }
        int s = r.I(c.Length - 200); for (int i = 0; i < len; i++) K[i] = c[s + i];
    }
}

static class Fam {
    public static readonly string[] Names = {
        "R1 bifide 5x5 p7 + Vig p1-3", "R2 bifide 5x5 p21 + Vig p1-3", "R3 bifide 5x5 p5 + Vig p1-3",
        "R4 trifide p7", "R5 trifide p21", "R6 Hill 2x2", "R7 Hill 3x3",
        "R8 autocle chiffre Vig L1-12", "R9 autocle chiffre Beau L1-12", "R10 autocle clair Vig L1-12", "R11 autocle clair Beau L1-12",
        "R12 autocle chiffre L9/38/50", "R13 autocle clair L9/38/50", "R14 retroaction E80 F1", "R15 Gromark alphabet mele",
        "R16 chiffres iid 0-9", "R17 progressive p3-16", "R18 periodique p2-26 + lettre omise", "R19 p7 Beau std + lettre omise",
        "R20 masque + autocle chiffre + Gromark", "R21 masque + cle anglaise + Gromark", "R22 colonnes, cle p1-16, colonnes",
        "REF F7 W3-P6 (p7 Vig puis colonnes w7)", "REF G1 p7 std Beau (E41)", "DIAG R14 b!=0", "DIAG R14 b=0", "DIAG R14 x=chiffre", "DIAG R14 x=clair L non testable" };
    public const int NF = 28;
    static int[] Perm(Rng r, int n) { var a = new int[n]; for (int i = 0; i < n; i++) a[i] = i; for (int i = n - 1; i > 0; i--) { int j = r.I(i + 1); int t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    static int[] Inv(int[] p) { var q = new int[p.Length]; for (int i = 0; i < p.Length; i++) q[p[i]] = i; return q; }
    static int[] Rand(Rng r, int n, int m) { var a = new int[n]; for (int i = 0; i < n; i++) a[i] = r.I(m); return a; }
    static int Enc(int form, int p, int k) { return form == 0 ? (p + k) % 26 : W.M26(k - p); }
    static int Dec(int form, int c, int k) { return form == 0 ? W.M26(c - k) : W.M26(k - c); }
    static int[] Gro(Rng r, int len) { var g = new int[len]; for (int i = 0; i < 5; i++) g[i] = r.I(10); for (int i = 5; i < len; i++) g[i] = (g[i - 5] + g[i - 4]) % 10; return g; }
    // colonnes (W3-P6) : écrire en lignes de largeur w, lire les colonnes dans l'ordre ord ; renvoie perm : out[j] = in[perm[j]]
    static int[] ColPerm(int w, int[] ord, int len) { var p = new int[len]; int j = 0; foreach (int c in ord) for (int i = c; i < len; i += w) p[j++] = i; return p; }
    static int Det3(int[] m) { return m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]); }

    // chiffre un clair (tiré de src) ; P97 = clair aligné sur C (97 lettres) ; renvoie la clé
    public static Key Encrypt(int f, Rng r, Src src, byte[] P97, byte[] C) {
        var K = new Key(); K.f = f; var P = new byte[98];
        switch (f) {
            case 0: case 1: case 2: {
                K.per = f == 0 ? 7 : f == 1 ? 21 : 5; src.Plain(P, 97);
                var letters = new List<int>(); for (int i = 0; i < 26; i++) if (i != 9) letters.Add(i);
                var pm = Perm(r, 25); K.sq = new int[25]; for (int i = 0; i < 25; i++) K.sq[i] = letters[pm[i]];
                K.sqi = new int[26]; for (int i = 0; i < 26; i++) K.sqi[i] = -1; for (int i = 0; i < 25; i++) K.sqi[K.sq[i]] = i;
                K.q = 1 + r.I(3); K.k = Rand(r, K.q, 26);
                for (int i = 0; i < 97; i++) { P97[i] = P[i] == 9 ? (byte)8 : P[i]; }
                var B = new int[97]; var seq = new int[2 * K.per];
                for (int b = 0; b < 97; b += K.per) {
                    int n = Math.Min(K.per, 97 - b);
                    for (int t = 0; t < n; t++) { int c = K.sqi[P97[b + t]]; seq[t] = c / 5; seq[n + t] = c % 5; }
                    for (int t = 0; t < n; t++) B[b + t] = K.sq[seq[2 * t] * 5 + seq[2 * t + 1]];
                }
                for (int i = 0; i < 97; i++) C[i] = (byte)((B[i] + K.k[i % K.q]) % 26);
                return K; }
            case 3: case 4: {
                K.per = f == 3 ? 7 : 21; var seq = new int[3 * K.per]; var B = new int[97];
                while (true) {
                    src.Plain(P, 97); K.sq = Perm(r, 27); K.sqi = Inv(K.sq); bool bad = false;
                    for (int b = 0; b < 97 && !bad; b += K.per) {
                        int n = Math.Min(K.per, 97 - b);
                        for (int t = 0; t < n; t++) { int c = K.sqi[P[b + t]]; seq[t] = c / 9; seq[n + t] = (c / 3) % 3; seq[2 * n + t] = c % 3; }
                        for (int t = 0; t < n; t++) { int v = K.sq[seq[3 * t] * 9 + seq[3 * t + 1] * 3 + seq[3 * t + 2]]; if (v == 26) { bad = true; break; } B[b + t] = v; }
                    }
                    if (!bad) break;
                }
                for (int i = 0; i < 97; i++) { P97[i] = P[i]; C[i] = (byte)B[i]; }
                return K; }
            case 5: case 6: {
                int n = f == 5 ? 2 : 3; src.Plain(P, 97);
                while (true) { K.mat = Rand(r, n * n, 26); int det = n == 2 ? K.mat[0] * K.mat[3] - K.mat[1] * K.mat[2] : Det3(K.mat); if (W.Inv26(det) > 0) break; }
                K.al = W.UNIT[r.I(12)]; K.be = r.I(26);
                int nb = 97 / n;
                for (int bl = 0; bl < nb; bl++) for (int i = 0; i < n; i++) { int s = 0; for (int j = 0; j < n; j++) s += K.mat[i * n + j] * P[bl * n + j]; C[bl * n + i] = (byte)(s % 26); }
                C[96] = (byte)((K.al * P[96] + K.be) % 26);
                for (int i = 0; i < 97; i++) P97[i] = P[i]; return K; }
            case 7: case 8: case 9: case 10: case 11: case 12: {
                src.Plain(P, 97);
                bool ct = f == 7 || f == 8 || f == 11;
                if (f <= 10) { K.L = 1 + r.I(12); K.form = (f == 7 || f == 9) ? 0 : 1; } else { K.L = new[] { 9, 38, 50 }[r.I(3)]; K.form = r.I(2); }
                K.prim = Rand(r, K.L, 26);
                for (int i = 0; i < 97; i++) { int k = i < K.L ? K.prim[i] : (ct ? C[i - K.L] : P[i - K.L]); C[i] = (byte)Enc(K.form, P[i], k); P97[i] = P[i]; }
                K.xsrc = ct ? 0 : 1; return K; }
            case 13: case 24: case 25: case 26: case 27: {
                src.Plain(P, 97); K.a = r.I(26); K.b = r.I(26); if (f == 24) while (K.b == 0) K.b = r.I(26); if (f == 25) K.b = 0; K.e = r.I(26); K.L = 1 + r.I(96); K.xsrc = r.I(2); K.k0 = r.I(26); K.prim = Rand(r, K.L, 26); if (f == 26) K.xsrc = 0; if (f == 27) { K.xsrc = 1; while (K.L <= 12 || (K.L >= 30 && K.L <= 52)) K.L = 1 + r.I(96); K.prim = Rand(r, K.L, 26); }
                int k = K.k0;
                for (int i = 0; i < 97; i++) {
                    if (i > 0) { int x = i - K.L < 0 ? K.prim[i - K.L + K.L] : (K.xsrc == 0 ? C[i - K.L] : P[i - K.L]); k = (K.a * k + K.b * x + K.e) % 26; }
                    C[i] = (byte)((P[i] + k) % 26); P97[i] = P[i];
                }
                return K; }
            case 14: {
                src.Plain(P, 97); K.M = Perm(r, 26); K.Mi = Inv(K.M); K.k = Gro(r, 97);
                for (int i = 0; i < 97; i++) { C[i] = (byte)K.M[(P[i] + K.k[i]) % 26]; P97[i] = P[i]; } return K; }
            case 15: {
                src.Plain(P, 97); K.k = Rand(r, 97, 10); for (int i = 0; i < 97; i++) { C[i] = (byte)((P[i] + K.k[i]) % 26); P97[i] = P[i]; } return K; }
            case 16: {
                src.Plain(P, 97); K.p = 3 + r.I(14); K.k2 = Rand(r, K.p, 26); K.a = 1 + r.I(25); K.form = r.I(2);
                K.k = new int[97]; for (int i = 0; i < 97; i++) K.k[i] = (K.k2[i % K.p] + K.a * (i / K.p)) % 26;
                for (int i = 0; i < 97; i++) { C[i] = (byte)Enc(K.form, P[i], K.k[i]); P97[i] = P[i]; } return K; }
            case 17: case 18: {
                src.Plain(P, 98);
                if (f == 17) { K.p = 2 + r.I(25); K.form = r.I(2); } else { K.p = 7; K.form = 1; }
                K.k = Rand(r, K.p, 26); K.g = 34 + r.I(29);
                var C98 = new int[98]; for (int i = 0; i < 98; i++) C98[i] = Enc(K.form, P[i], K.k[i % K.p]);
                int t = 0; for (int i = 0; i < 98; i++) { if (i == K.g) continue; C[t] = (byte)C98[i]; P97[t] = P[i]; t++; }
                return K; }
            case 19: case 20: {
                src.Plain(P, 97); K.M = Perm(r, 26); K.Mi = Inv(K.M); K.k2 = Gro(r, 97);
                if (f == 19) { K.L = 1 + r.I(96); K.prim = Rand(r, K.L, 26); } else { K.rk = new int[97]; src.RunKey(K.rk, 97); }
                for (int i = 0; i < 97; i++) {
                    int s = f == 19 ? (i < K.L ? K.prim[i] : C[i - K.L]) : K.rk[i];
                    C[i] = (byte)((K.M[P[i]] + s + K.k2[i]) % 26); P97[i] = P[i];
                }
                return K; }
            case 21: {
                src.Plain(P, 97); K.w1 = 5 + r.I(8); K.w2 = 5 + r.I(8); K.o1 = ColPerm(K.w1, Perm(r, K.w1), 97); K.o2 = ColPerm(K.w2, Perm(r, K.w2), 97);
                K.p = 1 + r.I(16); K.k = Rand(r, K.p, 26); K.form = r.I(2);
                var Q = new int[97]; for (int j = 0; j < 97; j++) Q[j] = P[K.o1[j]];
                var Y = new int[97]; for (int j = 0; j < 97; j++) Y[j] = Enc(K.form, Q[j], K.k[j % K.p]);
                for (int j = 0; j < 97; j++) C[j] = (byte)Y[K.o2[j]];
                for (int i = 0; i < 97; i++) P97[i] = P[i]; return K; }
            case 22: {
                src.Plain(P, 97); K.k = Rand(r, 7, 26); K.o1 = ColPerm(7, Perm(r, 7), 97);
                var T = new int[97]; for (int i = 0; i < 97; i++) T[i] = (P[i] + K.k[i % 7]) % 26;
                for (int j = 0; j < 97; j++) C[j] = (byte)T[K.o1[j]];
                for (int i = 0; i < 97; i++) P97[i] = P[i]; return K; }
            case 23: {
                src.Plain(P, 97); K.k = Rand(r, 7, 26); for (int i = 0; i < 97; i++) { C[i] = (byte)W.M26(K.k[i % 7] - P[i]); P97[i] = P[i]; } return K; }
        }
        throw new Exception("famille " + f);
    }

    public static byte[] Decrypt(Key K, byte[] C) {
        var P = new byte[97]; int f = K.f;
        switch (f) {
            case 0: case 1: case 2: {
                var B = new int[97]; for (int i = 0; i < 97; i++) B[i] = W.M26(C[i] - K.k[i % K.q]);
                var seq = new int[2 * K.per];
                for (int b = 0; b < 97; b += K.per) {
                    int n = Math.Min(K.per, 97 - b);
                    for (int t = 0; t < n; t++) { int c = K.sqi[B[b + t]]; seq[2 * t] = c / 5; seq[2 * t + 1] = c % 5; }
                    for (int t = 0; t < n; t++) P[b + t] = (byte)K.sq[seq[t] * 5 + seq[n + t]];
                }
                return P; }
            case 3: case 4: {
                var seq = new int[3 * K.per];
                for (int b = 0; b < 97; b += K.per) {
                    int n = Math.Min(K.per, 97 - b);
                    for (int t = 0; t < n; t++) { int c = K.sqi[C[b + t]]; seq[3 * t] = c / 9; seq[3 * t + 1] = (c / 3) % 3; seq[3 * t + 2] = c % 3; }
                    for (int t = 0; t < n; t++) P[b + t] = (byte)K.sq[seq[t] * 9 + seq[n + t] * 3 + seq[2 * n + t]];
                }
                return P; }
            case 5: case 6: {
                int n = f == 5 ? 2 : 3; var mi = new int[n * n]; var m = K.mat;
                if (n == 2) { int di = W.Inv26(m[0] * m[3] - m[1] * m[2]); mi[0] = m[3] * di; mi[1] = -m[1] * di; mi[2] = -m[2] * di; mi[3] = m[0] * di; }
                else {
                    int di = W.Inv26(Det3(m));
                    int[] adj = { m[4] * m[8] - m[5] * m[7], -(m[1] * m[8] - m[2] * m[7]), m[1] * m[5] - m[2] * m[4],
                                  -(m[3] * m[8] - m[5] * m[6]), m[0] * m[8] - m[2] * m[6], -(m[0] * m[5] - m[2] * m[3]),
                                  m[3] * m[7] - m[4] * m[6], -(m[0] * m[7] - m[1] * m[6]), m[0] * m[4] - m[1] * m[3] };
                    for (int i = 0; i < 9; i++) mi[i] = adj[i] * di;
                }
                for (int i = 0; i < n * n; i++) mi[i] = W.M26(mi[i]);
                int nb = 97 / n;
                for (int bl = 0; bl < nb; bl++) for (int i = 0; i < n; i++) { int s = 0; for (int j = 0; j < n; j++) s += mi[i * n + j] * C[bl * n + j]; P[bl * n + i] = (byte)(s % 26); }
                P[96] = (byte)W.M26(W.Inv26(K.al) * (C[96] - K.be)); return P; }
            case 7: case 8: case 9: case 10: case 11: case 12: {
                for (int i = 0; i < 97; i++) { int k = i < K.L ? K.prim[i] : (K.xsrc == 0 ? C[i - K.L] : P[i - K.L]); P[i] = (byte)Dec(K.form, C[i], k); }
                return P; }
            case 13: case 24: case 25: case 26: case 27: {
                int k = K.k0;
                for (int i = 0; i < 97; i++) {
                    if (i > 0) { int x = i - K.L < 0 ? K.prim[i] : (K.xsrc == 0 ? C[i - K.L] : P[i - K.L]); k = (K.a * k + K.b * x + K.e) % 26; }
                    P[i] = (byte)W.M26(C[i] - k);
                }
                return P; }
            case 14: for (int i = 0; i < 97; i++) P[i] = (byte)W.M26(K.Mi[C[i]] - K.k[i]); return P;
            case 15: for (int i = 0; i < 97; i++) P[i] = (byte)W.M26(C[i] - K.k[i]); return P;
            case 16: for (int i = 0; i < 97; i++) P[i] = (byte)Dec(K.form, C[i], K.k[i]); return P;
            case 17: case 18: for (int i = 0; i < 97; i++) { int ii = i < K.g ? i : i + 1; P[i] = (byte)Dec(K.form, C[i], K.k[ii % K.p]); } return P;
            case 19: case 20:
                for (int i = 0; i < 97; i++) { int s = f == 19 ? (i < K.L ? K.prim[i] : C[i - K.L]) : K.rk[i]; P[i] = (byte)K.Mi[W.M26(C[i] - s - K.k2[i])]; }
                return P;
            case 21: {
                var Y = new int[97]; for (int j = 0; j < 97; j++) Y[K.o2[j]] = C[j];
                var Q = new int[97]; for (int j = 0; j < 97; j++) Q[j] = Dec(K.form, Y[j], K.k[j % K.p]);
                for (int j = 0; j < 97; j++) P[K.o1[j]] = (byte)Q[j]; return P; }
            case 22: {
                var T = new int[97]; for (int j = 0; j < 97; j++) T[K.o1[j]] = C[j];
                for (int i = 0; i < 97; i++) P[i] = (byte)W.M26(T[i] - K.k[i % 7]); return P; }
            case 23: for (int i = 0; i < 97; i++) P[i] = (byte)W.M26(K.k[i % 7] - C[i]); return P;
        }
        throw new Exception("famille " + f);
    }
}

static class Prog {
    static string Ts() { return DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"); }
    static string StStr(St s) {
        return string.Format(System.Globalization.CultureInfo.InvariantCulture,
            "A={0} B={1} ioc={2:F4} d={3} S1={4:F5} S2={5} S3={6} S3max={7} S4={8} S4b={9} S5={10} S6={11} C2={12} PAR={13}",
            s.A, s.B, s.ioc, s.d, s.S1, s.S2, s.S3, s.S3max, s.S4, s.S4b, s.S5, s.S6, s.C2, s.PAR);
    }
    static void Main(string[] a) {
        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.Idle; } catch { }
        var sw = Stopwatch.StartNew();
        W.BuildT7(); W.K4st = new St(); W.Stats(W.K4, W.K4st);
        string mode = a[0];
        if (mode == "k4") {
            var sb = new StringBuilder();
            sb.AppendLine("# W25-T contrôle (a) : statistiques de K4 (" + Ts() + ")");
            sb.AppendLine(StStr(W.K4st));
            sb.AppendLine("bits K4 = " + W.Bits(W.K4st));
            sb.AppendLine("table S1 (q=7) : T7[6][5] = " + W.T7[6][5].ToString("F5", System.Globalization.CultureInfo.InvariantCulture));
            File.WriteAllText(Path.Combine(W.DIR, "k4_stats.txt"), sb.ToString()); Console.Write(sb); return;
        }
        if (mode == "nul") {
            string X = a[1]; long N = long.Parse(a[2]); int baseSeed = X == "NJ" ? 25011 : X == "NC" ? 25021 : 25031;
            var hist = new long[8192]; object lk = new object();
            var th = new Thread[3];
            for (int t = 0; t < 3; t++) {
                int tt = t;
                th[t] = new Thread(() => {
                    var r = new Rng((ulong)(baseSeed + tt)); var C = (byte[])W.K4.Clone(); var s = new St(); var h = new long[8192];
                    long n = N / 3 + (tt < N % 3 ? 1 : 0);
                    for (long it = 0; it < n; it++) {
                        if (X == "NJ") { for (int i = 96; i > 0; i--) { int j = r.I(i + 1); byte x = C[i]; C[i] = C[j]; C[j] = x; } }
                        else if (X == "NC") { for (int i = 23; i > 0; i--) { int j = r.I(i + 1); int pi = W.KPOS[i], pj = W.KPOS[j]; byte x = C[pi]; C[pi] = C[pj]; C[pj] = x; } }
                        else { for (int i = 0; i < 97; i++) C[i] = (byte)r.I(26); }
                        W.Stats(C, s); h[W.Bits(s)]++;
                    }
                    lock (lk) { for (int i = 0; i < 8192; i++) hist[i] += h[i]; }
                });
                th[t].Start();
            }
            foreach (var t in th) t.Join();
            var sb = new StringBuilder();
            sb.AppendLine(string.Format("# nul {0} N={1} graines {2}-{3} ; fin {4} ; {5:F1} s", X, N, baseSeed, baseSeed + 2, Ts(), sw.Elapsed.TotalSeconds));
            sb.AppendLine("# bits : 0 fA,1 fB,2 F,3 fS3,4 fS4,5 fS5,6 fS6,7 fC2,8 fPAR,9 S1ev,10 S2ev,11 S3max,12 S4b ; ligne = masque compte (comptes non nuls)");
            for (int i = 0; i < 8192; i++) if (hist[i] > 0) sb.AppendLine(i + " " + hist[i]);
            File.WriteAllText(Path.Combine(W.DIR, "nul_" + X + ".txt"), sb.ToString());
            Console.WriteLine("fini " + X + " " + sw.Elapsed.TotalSeconds.ToString("F1") + " s"); return;
        }
        if (mode == "ar") {
            var sb = new StringBuilder(); sb.AppendLine("# allers-retours (règle 4), 1000 par famille, clairs uniformes ; " + Ts());
            for (int f = 0; f < Fam.NF; f++) {
                var r = new Rng((ulong)(9000 + f)); var src = new Src(2, r); int ok = 0; var P = new byte[97]; var C = new byte[97];
                bool letters = true;
                for (int it = 0; it < 1000; it++) {
                    var K = Fam.Encrypt(f, r, src, P, C); var D = Fam.Decrypt(K, C);
                    bool same = true; for (int i = 0; i < 97; i++) { if (D[i] != P[i]) same = false; if (C[i] > 25) letters = false; }
                    if (same) ok++;
                }
                sb.AppendLine(string.Format("{0}\t{1}\tok {2}/1000\tsortie en lettres : {3}", f, Fam.Names[f], ok, letters));
            }
            File.WriteAllText(Path.Combine(W.DIR, "allers_retours.txt"), sb.ToString()); Console.Write(sb); return;
        }
        if (mode == "fam") {
            int f1 = int.Parse(a[1]), f2 = int.Parse(a[2]); int N = int.Parse(a[3]);
            W.LoadCorpora();
            // observations : K4 + 20 témoins de chacune de 4 familles (graine 4242, procédure plan2)
            var obs = new List<St>(); var obsName = new List<string>(); obs.Add(W.K4st); obsName.Add("K4");
            { var r = new Rng(4242); var src = new Src(1, r); var P = new byte[97];
              foreach (int pf in new[] { 23, 0, 10, 14 }) for (int k = 0; k < 20; k++) { var C = new byte[97]; Fam.Encrypt(pf, r, src, P, C); var s = new St(); W.Stats(C, s); obs.Add(s); obsName.Add(pf.ToString()); } }
            int NO = obs.Count;
            var queue = new Queue<int>(); for (int f = f1; f < f2; f++) queue.Enqueue(f); object lk = new object();
            var th = new Thread[3];
            for (int t = 0; t < 3; t++) {
                th[t] = new Thread(() => {
                    while (true) {
                        int f; lock (lk) { if (queue.Count == 0) return; f = queue.Dequeue(); }
                        var t0 = Stopwatch.StartNew();
                        var P = new byte[97]; var C = new byte[97]; var s = new St();
                        // jeu W3-P6
                        var hA = new long[8192]; { var r = new Rng((ulong)(600000 + f)); var src = new Src(0, r);
                          for (int it = 0; it < N; it++) { Fam.Encrypt(f, r, src, P, C); W.Stats(C, s); hA[W.Bits(s)]++; } }
                        // jeu plan2
                        var hB = new long[8192]; var cS = new long[NO]; var cJ = new long[NO]; var cSJ = new long[NO];
                        { var r = new Rng((ulong)(700000 + f)); var src = new Src(1, r);
                          for (int it = 0; it < N; it++) {
                              Fam.Encrypt(f, r, src, P, C); W.Stats(C, s); hB[W.Bits(s)]++;
                              for (int o = 0; o < NO; o++) { var ob = obs[o];
                                  bool sE = s.A >= ob.A && s.B >= ob.B && s.ioc <= Math.Max(0.040, ob.ioc) + 1e-12;
                                  bool jE = s.S3 >= ob.S3 && s.S4 >= ob.S4 && s.S5 >= ob.S5;
                                  if (sE) cS[o]++; if (jE) cJ[o]++; if (sE && jE) cSJ[o]++; } } }
                        var sb = new StringBuilder();
                        sb.AppendLine(string.Format("# famille {0} : {1} ; N={2} par jeu ; graines {3} / {4} ; {5:F1} s ; fin {6}", f, Fam.Names[f], N, 600000 + f, 700000 + f, t0.Elapsed.TotalSeconds, Ts()));
                        sb.Append("HA"); for (int i = 0; i < 8192; i++) if (hA[i] > 0) sb.Append(" " + i + ":" + hA[i]); sb.AppendLine();
                        sb.Append("HB"); for (int i = 0; i < 8192; i++) if (hB[i] > 0) sb.Append(" " + i + ":" + hB[i]); sb.AppendLine();
                        sb.AppendLine("OBS " + string.Join(" ", Enumerable.Range(0, NO).Select(o => obsName[o] + ":" + cS[o] + ":" + cJ[o] + ":" + cSJ[o])));
                        File.WriteAllText(Path.Combine(W.DIR, "fam_" + f + ".txt"), sb.ToString());
                        lock (lk) { Console.WriteLine("fam " + f + " " + t0.Elapsed.TotalSeconds.ToString("F1") + " s"); }
                    }
                });
                th[t].Start();
            }
            foreach (var t in th) t.Join();
            Console.WriteLine("total " + sw.Elapsed.TotalSeconds.ToString("F1") + " s"); return;
        }
    }
}
