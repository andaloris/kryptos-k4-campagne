// work/W23-A/naif23.cs : sous-agent W23-A. PROGRAMME NAIF de controle (n'importe aucun code de w23.cs).
// Role    : genere des cas au hasard (planifies, planifies puis abimes, et chiffres au hasard) pour les lots A (AC), B/D (flux quelconque, places a b c), C (V et PG),
//           et donne la reponse par Gauss sur TOUTES les positions (une variable par position, modulo 2 et modulo 13, retour arriere sur les valeurs des lettres/noeuds).
// Usage   : naif23.exe <graine> <nombre de cas> <fichier de cas en sortie>
// Sortie  : une ligne par cas : id TAB kind TAB place TAB tab TAB L TAB s TAB e TAB p TAB d TAB L2 TAB flux (entiers separes par des virgules) TAB chiffre TAB reponse
//           reponse = -1 (incoherent), v (cas C : v13 puis v2 : "v13,v2"), 0 pour les cas A/B/D coherents (le naif ne compte pas les verifications), "CAP" si le retour arriere depasse sa limite.
// Compilation : csc -o+ -out:naif23.exe naif23.cs
using System;
using System.Collections.Generic;
using System.IO;
using System.Text;

public static class Naif23 {
    const int N = 97;
    static readonly string[] AL = { "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KRYPTOSABCDEFGHIJLMNQUVWXZ" };
    static string KNOWN = "";
    static int[] KPOS = { 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73 };
    static string KLET = "EASTNORTHEASTBERLINCLOCK";
    static char[] KN = new char[N];
    static ulong rs;
    static int Rnd(int n) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return (int)((rs >> 11) % (ulong)n); }
    static int M(int x, int m) { x %= m; return x < 0 ? x + m : x; }
    static int M26(int x) { return M(x, 26); }

    class Case { public string id, kind, place; public int tab, L, s, e, p, d, L2; public int[] flux; public string ct; public string ans; }

    static string Encrypt(Case c, bool planted) {
        // renvoie le chiffre (lettres) ; c.flux doit etre rempli pour les kinds B, D ; A : flux derive
        int[] mu = new int[26]; for (int i = 0; i < 26; i++) mu[i] = i; for (int i = 25; i > 0; i--) { int j = Rnd(i + 1); int tq = mu[i]; mu[i] = mu[j]; mu[j] = tq; }
        int[] key = new int[8]; for (int i = 0; i < 8; i++) key[i] = Rnd(26);
        int[] P = new int[N]; for (int i = 0; i < N; i++) P[i] = KN[i] != '\0' ? AL[c.tab].IndexOf(KN[i]) : Rnd(26);
        int[] rc = new int[N]; int[] y = new int[N]; int[] t = new int[N];
        for (int i = 0; i < N; i++) { t[i] = c.kind == "A" ? 0 : (c.flux != null ? c.flux[i] : 0); }
        for (int i = 0; i < N; i++) y[i] = c.place == "c" ? mu[M26(P[i] + c.e * t[i])] : mu[P[i]];
        for (int i = 0; i < N; i++) {
            if (c.kind == "A") t[i] = i >= c.L2 ? rc[i - c.L2] : Rnd(26);
            if (i < c.L) { rc[i] = Rnd(26); continue; }
            if (c.kind == "C") rc[i] = M26(y[i] + c.s * y[i - c.L] + key[i % c.p] + c.d * (i / c.p));
            else if (c.place == "a") rc[i] = M26(y[i] + c.s * y[i - c.L] + c.e * t[i]);
            else if (c.place == "b") rc[i] = M26(y[i] + c.e * t[i] + c.s * (y[i - c.L] + c.e * t[i - c.L]));
            else rc[i] = M26(y[i] + c.s * y[i - c.L]);
        }
        StringBuilder sb = new StringBuilder(); for (int i = 0; i < N; i++) sb.Append(AL[c.tab][rc[i]]);
        return sb.ToString();
    }

    // ---- Gauss modulo md sur lignes denses ; renvoie false si incoherent ----
    static bool Rref(int[][] rows, int nr, int nc, int md, int[] pivOf, out int rank) {
        rank = 0; int[] inv = new int[md]; for (int a = 1; a < md; a++) for (int b = 1; b < md; b++) if (a * b % md == 1) inv[a] = b;
        for (int c = 0; c < nc && rank < nr; c++) {
            int pr = -1; for (int r = rank; r < nr; r++) if (rows[r][c] != 0) { pr = r; break; } if (pr < 0) continue;
            int[] tmp = rows[pr]; rows[pr] = rows[rank]; rows[rank] = tmp;
            int iv = inv[rows[rank][c]]; for (int j = 0; j <= nc; j++) rows[rank][j] = rows[rank][j] * iv % md;
            for (int r = 0; r < nr; r++) if (r != rank && rows[r][c] != 0) { int f = rows[r][c]; for (int j = 0; j <= nc; j++) rows[r][j] = M(rows[r][j] - f * rows[rank][j], md); }
            pivOf[rank] = c; rank++; }
        for (int r = rank; r < nr; r++) if (rows[r][nc] != 0) return false;
        return true;
    }

    // construit le systeme complet. Retourne lignes entieres (avant reduction), nombre de colonnes, noeuds (variable, constante)
    // colonnes : variables non noeuds d'abord, puis variables noeuds ; positions : une variable par position (97), puis cles (p)
    static string SolveChain(Case c) {
        int L = c.L, s = c.s, e = c.e; int[] rc = new int[N]; for (int i = 0; i < N; i++) rc[i] = AL[c.tab].IndexOf(c.ct[i]);
        int[] t = new int[N]; if (c.kind == "A") { for (int i = 0; i < N; i++) t[i] = i >= c.L2 ? rc[i - c.L2] : 0; } else for (int i = 0; i < N; i++) t[i] = c.flux[i];
        // noeud de chaque position connue : cle de noeud (place a,b : lettre ; c : valeur)
        int[] nkey = new int[N]; for (int i = 0; i < N; i++) { nkey[i] = -1; if (KN[i] != '\0') nkey[i] = c.place == "c" ? M26(AL[c.tab].IndexOf(KN[i]) + e * t[i]) : KN[i] - 'A'; }
        // representant : premiere position de chaque cle
        int[] repOfKey = new int[26]; for (int k = 0; k < 26; k++) repOfKey[k] = -1; List<int> reps = new List<int>();
        for (int i = 0; i < N; i++) if (nkey[i] >= 0 && repOfKey[nkey[i]] < 0) { repOfKey[nkey[i]] = i; reps.Add(i); }
        // ordre des colonnes : positions non representants d'abord, puis representants
        int[] col = new int[N]; int nc = 0; bool[] isRep = new bool[N]; foreach (int r0 in reps) isRep[r0] = true;
        for (int i = 0; i < N; i++) if (!isRep[i]) col[i] = nc++; int firstNode = nc; foreach (int r0 in reps) col[r0] = nc++;
        // variable : place a,c : y_i ; place b : w_i = y_i + e t_i
        List<int[]> E = new List<int[]>(); // lignes (coeff dans Z) + second membre en Z
        for (int i = L; i < N; i++) { if (c.kind == "A" && i < c.L2) continue; int[] r = new int[nc + 1]; r[col[i]] += 1; r[col[i - L]] += s; r[nc] = (c.place == "a") ? M26(rc[i] - e * t[i]) : rc[i]; E.Add(r); }
        // egalites entre positions de meme noeud : variable_i - variable_rep = constante ; place b : w_i - e t_i = w_rep - e t_rep
        for (int i = 0; i < N; i++) if (nkey[i] >= 0 && repOfKey[nkey[i]] != i) { int rp = repOfKey[nkey[i]]; int[] r = new int[nc + 1]; r[col[i]] += 1; r[col[rp]] -= 1; r[nc] = c.place == "b" ? M26(e * t[i] - e * t[rp]) : 0; E.Add(r); }
        // noeuds : valeur = variable + constante (place b : y = w - e t)
        int nn = reps.Count; int[] nv = new int[nn], ncst = new int[nn]; for (int k = 0; k < nn; k++) { nv[k] = col[reps[k]]; ncst[k] = c.place == "b" ? M26(-e * t[reps[k]]) : 0; }
        // Gauss dans les deux corps
        int[][][] R = new int[2][][]; int[][] piv = new int[2][]; int[] mds = { 2, 13 }; int[] rk = new int[2];
        for (int z = 0; z < 2; z++) { int md = mds[z]; int ne = E.Count; R[z] = new int[ne][]; piv[z] = new int[ne]; for (int r = 0; r < ne; r++) { R[z][r] = new int[nc + 1]; for (int j = 0; j <= nc; j++) R[z][r][j] = M(E[r][j], md); }
            if (!Rref(R[z], ne, nc, md, piv[z], out rk[z])) return "-1"; }
        // contraintes pures sur les noeuds : lignes dont le pivot est en colonne >= firstNode
        List<int[]>[] cons = new List<int[]>[2]; for (int z = 0; z < 2; z++) { cons[z] = new List<int[]>(); for (int r = 0; r < rk[z]; r++) if (piv[z][r] >= firstNode) cons[z].Add(R[z][r]); }
        // retour arriere sur les noeuds (ordre : colonne decroissante de degre ; verifie les lignes des qu'elles sont completes)
        int[] order = new int[nn]; for (int k = 0; k < nn; k++) order[k] = k;
        int[] deg = new int[nn]; for (int k = 0; k < nn; k++) for (int z = 0; z < 2; z++) foreach (int[] row in cons[z]) if (row[nv[k]] != 0) deg[k]++;
        Array.Sort(order, delegate(int a, int b) { return deg[b].CompareTo(deg[a]); });
        int[] pos = new int[nn]; for (int k = 0; k < nn; k++) pos[order[k]] = k; // rang d'affectation du noeud k
        // pour chaque ligne : dernier rang d'affectation de ses variables
        List<int[]>[][] byLast = new List<int[]>[2][]; for (int z = 0; z < 2; z++) { byLast[z] = new List<int[]>[nn]; for (int k = 0; k < nn; k++) byLast[z][k] = new List<int[]>(); foreach (int[] row in cons[z]) { int last = -1; for (int k = 0; k < nn; k++) if (row[nv[k]] != 0) last = Math.Max(last, pos[k]); if (last < 0) { if (row[nc] != 0) return "-1"; } else byLast[z][last].Add(row); } }
        int[] val = new int[nn]; long steps = 0; bool cap = false;
        bool found = Search(0, nn, order, nv, ncst, byLast, val, nc, ref steps, ref cap);
        if (cap) return "CAP"; return found ? "0" : "-1";
    }
    static bool Search(int d, int nn, int[] order, int[] nv, int[] ncst, List<int[]>[][] byLast, int[] val, int nc, ref long steps, ref bool cap) {
        if (d == nn) return true; int k = order[d];
        for (int x = 0; x < 26; x++) { if (++steps > 30000000L) { cap = true; return false; }
            val[k] = x; bool ok = true;
            // distinct (x + const)
            int vv = M26(x + ncst[k]); for (int d2 = 0; d2 < d && ok; d2++) { int k2 = order[d2]; if (M26(val[k2] + 0 + ncst[k2]) == vv) ok = false; } if (!ok) continue;
            for (int z = 0; z < 2 && ok; z++) { int md = z == 0 ? 2 : 13; foreach (int[] row in byLast[z][d]) { int sum = 0; for (int k3 = 0; k3 < nn; k3++) if (row[nv[k3]] != 0 && true) sum += row[nv[k3]] * (val[k3] % md); if (M(sum, md) != row[nc]) { ok = false; break; } } }
            if (!ok) continue;
            if (Search(d + 1, nn, order, nv, ncst, byLast, val, nc, ref steps, ref cap)) return true; if (cap) return false; }
        return false;
    }

    // ---- cas C : systeme complet, exces et paires forcees ----
    static string SolveV(Case c) {
        int L = c.L, s = c.s, p = c.p, d = c.d; int[] rc = new int[N]; for (int i = 0; i < N; i++) rc[i] = AL[c.tab].IndexOf(c.ct[i]);
        // colonnes : positions inconnues (une chacune), cles (p), lettres (13) en dernier
        List<char> lets = new List<char>(); for (int i = 0; i < N; i++) if (KN[i] != '\0' && !lets.Contains(KN[i])) lets.Add(KN[i]);
        int[] col = new int[N]; int nc = 0; for (int i = 0; i < N; i++) if (KN[i] == '\0') col[i] = nc++; int kcol = nc; nc += p; int lcol = nc; for (int i = 0; i < N; i++) if (KN[i] != '\0') col[i] = lcol + lets.IndexOf(KN[i]); nc += lets.Count;
        List<int[]> E = new List<int[]>();
        for (int i = L; i < N; i++) { int[] r = new int[nc + 1]; r[col[i]] += 1; r[col[i - L]] += s; r[kcol + (i % p)] += 1; r[nc] = M26(rc[i] - d * (i / p)); E.Add(r); }
        int[][][] R = new int[2][][]; int[][] piv = new int[2][]; int[] mds = { 2, 13 }; int[] rk = new int[2]; int ne = E.Count;
        for (int z = 0; z < 2; z++) { int md = mds[z]; R[z] = new int[ne][]; piv[z] = new int[ne]; for (int r = 0; r < ne; r++) { R[z][r] = new int[nc + 1]; for (int j = 0; j <= nc; j++) R[z][r][j] = M(E[r][j], md); } if (!Rref(R[z], ne, nc, md, piv[z], out rk[z])) return "-1"; }
        for (int a = 0; a < lets.Count; a++) for (int b = a + 1; b < lets.Count; b++) {
            bool both = true;
            for (int z = 0; z < 2 && both; z++) { int md = mds[z]; int[] w = new int[nc + 1]; w[lcol + a] = 1; w[lcol + b] = M(-1, md); int val = 0;
                for (int r = 0; r < rk[z]; r++) { int pc = piv[z][r]; if (w[pc] != 0) { int f = w[pc]; for (int j = 0; j < nc; j++) w[j] = M(w[j] - f * R[z][r][j], md); val = M(val + f * R[z][r][nc], md); } }
                bool zero = true; for (int j = 0; j < nc; j++) if (w[j] != 0) zero = false; if (!(zero && val == 0)) both = false; }
            if (both) return "-1"; }
        return (ne - rk[1]) + "," + (ne - rk[0]);
    }

    static int Main(string[] A) {
        rs = (ulong)long.Parse(A[0]) * 2654435761UL + 88172645463325252UL; int n = int.Parse(A[1]); string outf = A[2];
        for (int i = 0; i < KPOS.Length; i++) KN[KPOS[i]] = KLET[i];
        StringBuilder sb = new StringBuilder(); int ncap = 0;
        for (int q = 0; q < n; q++) {
            Case c = new Case(); c.id = "c" + q; int r = Rnd(10); c.kind = r < 2 ? "A" : r < 5 ? "B" : r < 7 ? "D" : "C"; c.tab = Rnd(2); c.s = Rnd(2) == 0 ? 1 : -1; c.e = Rnd(2) == 0 ? 1 : -1;
            int[] Lpool = { 1, 2, 3, 5, 7, 8, 9, 10, 11, 12, 13, 15, 16, 20, 26, 30, 34, 40, 43, 45, 52, 60 }; c.L = Rnd(3) == 0 ? 1 + Rnd(14) : Lpool[Rnd(Lpool.Length)];
            c.place = c.kind == "A" || c.kind == "C" ? "a" : "abc".Substring(Rnd(3), 1); c.p = c.kind == "C" ? 1 + Rnd(8) : 0; c.d = c.kind == "C" && Rnd(2) == 0 ? 1 + Rnd(25) : 0; c.L2 = c.kind == "A" ? 1 + Rnd(96) : 0;
            if (c.kind == "B") { c.flux = new int[N]; for (int i = 0; i < N; i++) c.flux[i] = Rnd(26); } else if (c.kind == "D") { c.flux = new int[N]; for (int i = 0; i < N; i++) c.flux[i] = Rnd(10); }
            int mode = Rnd(4); // 0,1 planifie ; 2 planifie abime ; 3 hasard
            string ct;
            if (mode == 3) { StringBuilder cs = new StringBuilder(); for (int i = 0; i < N; i++) cs.Append((char)('A' + Rnd(26))); ct = cs.ToString(); if (c.kind == "A" || c.kind == "C") { } }
            else { ct = Encrypt(c, true); if (mode == 2) { char[] ch = ct.ToCharArray(); int nb = 1 + Rnd(2); for (int b = 0; b < nb; b++) ch[Rnd(N)] = (char)('A' + Rnd(26)); ct = new string(ch); } }
            c.ct = ct; string ans = c.kind == "C" ? SolveV(c) : SolveChain(c); if (ans == "CAP") ncap++;
            sb.Append(c.id + "\t" + c.kind + "\t" + c.place + "\t" + c.tab + "\t" + c.L + "\t" + c.s + "\t" + c.e + "\t" + c.p + "\t" + c.d + "\t" + c.L2 + "\t" + (c.flux == null ? "-" : string.Join(",", Array.ConvertAll(c.flux, x => x.ToString()))) + "\t" + c.ct + "\t" + ans + "\n");
        }
        File.WriteAllText(outf, sb.ToString()); Console.WriteLine(n + " cas ; CAP " + ncap); return 0;
    }
}
