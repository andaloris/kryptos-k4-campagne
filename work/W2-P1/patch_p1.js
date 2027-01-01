// Applique les modifications "classes" du mode inverse a p1.cs (remplacements exacts, echec si absent).
const fs = require('fs');
let s = fs.readFileSync('p1.cs', 'utf8');
function rep(a, b) { if (!s.includes(a)) { console.error('ABSENT: ' + a.slice(0, 80)); process.exit(1); } s = s.replace(a, () => b); }

// 1. contexte : lignes, colonnes longues, motif complet
rep(`        public int task;
    }`, `        public int task, rows, nL;
        public int[] full = new int[32];
    }
    static int[] PC = new int[N + 2];   // PC[x] = nombre de cribs en position < x`);
rep(`        c.len = new int[w];`, `        c.rows = (N + w - 1) / w; c.nL = 0;
        c.len = new int[w];`);
rep(`        for (int col = 0; col < w; col++) c.len[col] = (N - 1 - col) / w + 1;`,
    `        for (int col = 0; col < w; col++) { c.len[col] = (N - 1 - col) / w + 1; if (c.len[col] == c.rows) c.nL++; }`);
rep(`        for (int n = 0; n < npos; n++) cribAt[pos[n]] = n;`,
    `        for (int n = 0; n < npos; n++) cribAt[pos[n]] = n;
        PC[0] = 0; for (int i = 0; i < N; i++) PC[i + 1] = PC[i] + (cribAt[i] >= 0 ? 1 : 0);
        PC[N + 1] = PC[N];`);

// 2. enumeration generale d'une classe + terminal unifie
rep(`    static void ExpandHits(Ctx c, int k, uint used, ulong a0, ulong a1) {
        if (k == c.w) {
            for (int b = 0; b < 64; b++) {
                if ((a0 >> b & 1) != 0) { c.hitCount++; unchecked { c.hitHash += HitHash(c.w, c.dir, c.mode, c.ord, b / 16, 0, b % 16 + 1); } }
                if ((a1 >> b & 1) != 0) { c.hitCount++; unchecked { c.hitHash += HitHash(c.w, c.dir, c.mode, c.ord, b / 16, 1, b % 16 + 1); } }
            }
            return;
        }
        for (int col = 0; col < c.w; col++) {
            if ((used >> col & 1) != 0) continue;
            c.ord[k] = col;
            ExpandHits(c, k + 1, used | 1u << col, a0, a1);
        }
    }
    static void Terminal(Ctx c, int k, uint used, ulong a0, ulong a1) {
        if (c.expand) { ExpandHits(c, k, used, a0, a1); return; }
        long comp = 1; for (int i = 2; i <= c.w - k; i++) comp *= i;
        c.hitCount += comp * (Pop(a0) + Pop(a1));
        StringBuilder sb = new StringBuilder();
        sb.Append("H ").Append(c.task).Append(' ').Append(c.w).Append(' ').Append(c.dir).Append(' ').Append(c.mode).Append(' ').Append(k).Append(' ');
        for (int i = 0; i < k; i++) { if (i > 0) sb.Append(','); sb.Append(c.ord[i]); }
        sb.Append(' ').Append(a0.ToString("X16")).Append(' ').Append(a1.ToString("X16"));
        c.hits.Add(sb.ToString());
    }`,
`    // Enumere toutes les permutations completes d'une classe : pat[i] >= 0 colonne fixee, -1 = une colonne longue
    // quelconque, -2 = une colonne courte quelconque (i < k) ; les rangs >= k sont libres.
    static void EnumClass(int w, int nL, int[] pat, int k, int[] full, int i, uint used, Action<int[]> f) {
        if (i == w) { f(full); return; }
        if (i < k && pat[i] >= 0) { full[i] = pat[i]; EnumClass(w, nL, pat, k, full, i + 1, used, f); return; }
        int lo = 0, hi = w;
        if (i < k) { if (pat[i] == -1) hi = nL; else lo = nL; }
        for (int col = lo; col < hi; col++) {
            if ((used >> col & 1) != 0) continue;
            full[i] = col;
            EnumClass(w, nL, pat, k, full, i + 1, used | 1u << col, f);
        }
    }
    static uint FixedMask(int[] pat, int k) { uint m = 0; for (int i = 0; i < k; i++) if (pat[i] >= 0) m |= 1u << pat[i]; return m; }
    static long ClassSize(int w, int nL, int[] pat, int k) {
        int dcL = 0, dcS = 0, fixL = 0, fixS = 0;
        for (int i = 0; i < k; i++) { if (pat[i] == -1) dcL++; else if (pat[i] == -2) dcS++; else if (pat[i] < nL) fixL++; else fixS++; }
        long m = 1;
        for (int i = 0; i < dcL; i++) m *= (nL - fixL - i);
        for (int i = 0; i < dcS; i++) m *= (w - nL - fixS - i);
        for (int i = 2; i <= w - k; i++) m *= i;
        return m;
    }
    static void Terminal(Ctx c, int k, uint used, ulong a0, ulong a1) {
        if (c.expand) {
            EnumClass(c.w, c.nL, c.ord, k, c.full, 0, FixedMask(c.ord, k), delegate(int[] full) {
                for (int b = 0; b < 64; b++) {
                    if ((a0 >> b & 1) != 0) { c.hitCount++; unchecked { c.hitHash += HitHash(c.w, c.dir, c.mode, full, b / 16, 0, b % 16 + 1); } }
                    if ((a1 >> b & 1) != 0) { c.hitCount++; unchecked { c.hitHash += HitHash(c.w, c.dir, c.mode, full, b / 16, 1, b % 16 + 1); } }
                }
            });
            return;
        }
        c.hitCount += ClassSize(c.w, c.nL, c.ord, k) * (Pop(a0) + Pop(a1));
        StringBuilder sb = new StringBuilder();
        sb.Append("H ").Append(c.task).Append(' ').Append(c.w).Append(' ').Append(c.dir).Append(' ').Append(c.mode).Append(' ').Append(k).Append(' ');
        for (int i = 0; i < k; i++) { if (i > 0) sb.Append(','); if (c.ord[i] == -1) sb.Append('L'); else if (c.ord[i] == -2) sb.Append('S'); else sb.Append(c.ord[i]); }
        if (k == 0) sb.Append('-');
        sb.Append(' ').Append(a0.ToString("X16")).Append(' ').Append(a1.ToString("X16"));
        c.hits.Add(sb.ToString());
    }
    // mode inverse : un rang sans crib ne compte que par sa longueur (colonne longue ou courte), pas par son identite
    static void DfsB(Ctx c, int k, int s, uint used, ulong a0, ulong a1, int kc, int usedL, int usedS) {
        if (kc == npos || k == c.w) { Terminal(c, k, used, a0, a1); return; }
        int w = c.w, nL = c.nL;
        for (int type = 0; type < 2; type++) {
            if (type == 0 ? usedL >= nL : usedS >= w - nL) continue;
            int len = type == 0 ? c.rows : c.rows - 1;
            if (PC[s + len] - PC[s] == 0) {
                c.nodes++;
                c.ord[k] = -1 - type;
                DfsB(c, k + 1, s + len, used, a0, a1, kc, usedL + (type == 0 ? 1 : 0), usedS + (type == 1 ? 1 : 0));
                continue;
            }
            int lo = type == 0 ? 0 : nL, hi = type == 0 ? nL : w;
            for (int col = lo; col < hi; col++) {
                if ((used >> col & 1) != 0) continue;
                c.nodes++;
                ulong b0 = a0, b1 = a1; int kc2 = kc;
                if (!Place(c, s, col, ref b0, ref b1, ref kc2)) continue;
                c.ord[k] = col;
                DfsB(c, k + 1, s + len, used | 1u << col, b0, b1, kc2, usedL + (type == 0 ? 1 : 0), usedS + (type == 1 ? 1 : 0));
            }
        }
    }`);
rep(`    static void RunTask(Ctx c, int[] prefix) {
        ulong a0 = ulong.MaxValue, a1 = ulong.MaxValue; int kc = 0, s = 0; uint used = 0;`,
    `    static void RunTask(Ctx c, int[] prefix) {
        ulong a0 = ulong.MaxValue, a1 = ulong.MaxValue; int kc = 0, s = 0; uint used = 0;
        if (c.mode == 1) { DfsB(c, 0, 0, 0, a0, a1, 0, 0, 0); return; }`);
rep(`        List<int[]> tasks = Prefixes(w, Math.Min(3, w));`,
    `        List<int[]> tasks = mode == 1 ? Prefixes(w, 0) : Prefixes(w, Math.Min(3, w));`);

// 3. decodage par classes
rep(`        int[] ord = new int[w]; uint used = 0;
        if (k > 0) { string[] o = f[6].Split(','); for (int i = 0; i < k; i++) { ord[i] = int.Parse(o[i]); used |= 1u << ord[i]; } }
        ulong a0 = ulong.Parse(f[7], NumberStyles.HexNumber), a1 = ulong.Parse(f[8], NumberStyles.HexNumber);
        int[] rest = new int[w - k]; int nr = 0;
        for (int col = 0; col < w; col++) if ((used >> col & 1) == 0) rest[nr++] = col;
        long comp = 1; for (int i = 2; i <= nr; i++) comp *= i;
        if (comp > 362880) { Console.WriteLine("ATTENTION : {0} completions, tronque a 362880 : {1}", comp, line); }
        int[] T = new int[N], inv = new int[N];
        Dec best = null; long seen = 0;
        do {
            for (int i = 0; i < nr; i++) ord[k + i] = rest[i];
            Columnar(w, ord, dir, T);`,
`        int[] pat = new int[w];
        if (k > 0) { string[] o = f[6].Split(','); for (int i = 0; i < k; i++) pat[i] = o[i] == "L" ? -1 : o[i] == "S" ? -2 : int.Parse(o[i]); }
        ulong a0 = ulong.Parse(f[7], NumberStyles.HexNumber), a1 = ulong.Parse(f[8], NumberStyles.HexNumber);
        int nL = 0; for (int col = 0; col < w; col++) if ((N - 1 - col) / w + 1 == (N + w - 1) / w) nL++;
        long comp = ClassSize(w, nL, pat, k);
        if (comp > 20000000) { Console.WriteLine("ATTENTION : classe de {0} permutations, non enumeree : {1}", comp, line); return; }
        int[] T = new int[N], inv = new int[N];
        Dec best = null; long nd = 0, nb = 0;
        EnumClass(w, nL, pat, k, new int[w], 0, FixedMask(pat, k), delegate(int[] ord) {
            Columnar(w, ord, dir, T);`);
rep(`                    double sc = Decrypt(Tx, c4, model, p, out plain, out key, out ok);
                    nDec++;
                    if (!ok) { nBad++; Console.WriteLine("INCOHERENCE (bogue) : " + line); }`,
    `                    double sc = Decrypt(Tx, c4, model, p, out plain, out key, out ok);
                    nd++;
                    if (!ok) { nb++; Console.WriteLine("INCOHERENCE (bogue) : " + line); }`);
rep(`            if (++seen >= 362880) break;
        } while (NextPerm(rest, nr));
        if (best != null) all.Add(best);`,
    `        });
        nDec += nd; nBad += nb;
        if (best != null) all.Add(best);`);
fs.writeFileSync('p1.cs', s);
console.log('patch OK');
