const fs=require("fs");let s=fs.readFileSync("c2.cs","utf8");
const reader = `
    // ---------------- lecture directe d'une cellule coherente ----------------
    static bool DUMPALL;
    static string ReadCell(Kern kn, int g, int t, int p, int a, int side, int idx, out int nplace, out double score, out int nw)
    {
        int[] nn = new int[NK], rr = new int[NK], ww = new int[NK]; int ne = Edges(g, t, p, a, side, idx, nn, rr, ww); kn.Run(p, nn, rr, ww, ne);
        int nc = kn.ncomp; int[] comp = (int[])kn.comp.Clone(), pot = (int[])kn.pot.Clone(), mask = (int[])kn.mask.Clone();
        bool[] touchedR = new bool[p]; for (int e = 0; e < ne; e++) touchedR[rr[e]] = true;
        char[] agree = null; nplace = 0; int[] sh = new int[nc]; byte[] T = GFULL[g]; int cap = 5000; bool overflow = false;
        // enumeration des decalages (composante 0 a 0)
        Action<int, int> rec = null;
        rec = delegate (int c, int occ)
        {
            if (overflow) return;
            if (c == nc)
            {
                nplace++; if (nplace > cap) { overflow = true; return; }
                int[] mu = new int[26]; for (int x = 0; x < 26; x++) mu[x] = comp[x] < 0 ? -1 : (pot[x] + sh[comp[x]]) % 26;
                int[] kap = new int[p]; for (int r = 0; r < p; r++) kap[r] = touchedR[r] ? (pot[26 + r] + sh[comp[26 + r]]) % 26 : -1;
                char[] rd = new char[N];
                for (int i = 0; i < N; i++)
                {
                    rd[i] = '.'; int j = T[i]; int r = (idx == 0 ? i : j) % p; if (kap[r] < 0) continue;
                    if (side == 0) { int val = (CR[t][a][j] + kap[r]) % 26; for (int x = 0; x < 26; x++) if (mu[x] == val) { rd[i] = (char)('A' + x); break; } }
                    else { int m = mu[CL[t][j]]; if (m < 0) continue; int pr = ((m - kap[r]) % 26 + 26) % 26; rd[i] = AL[a][pr]; }
                }
                if (agree == null) agree = rd; else for (int i = 0; i < N; i++) if (agree[i] != rd[i]) agree[i] = '.';
                return;
            }
            for (int s = 0; s < 26; s++)
            {
                int m = mask[c], r = s == 0 ? m : (((m << s) | (int)((uint)m >> (26 - s))) & 0x3FFFFFF);
                if ((r & occ) == 0) { sh[c] = s; rec(c + 1, occ | r); }
                if (c == 0) break;
            }
        };
        rec(0, 0);
        score = -1e9; nw = 0; if (overflow || agree == null) return new string('.', N);
        double sum = 0;
        for (int i = 0; i + 3 < N; i++)
        {
            if (agree[i] == '.' || agree[i + 1] == '.' || agree[i + 2] == '.' || agree[i + 3] == '.') continue;
            if (ISKNOWN[i] && ISKNOWN[i + 1] && ISKNOWN[i + 2] && ISKNOWN[i + 3]) continue;
            int q = ((((agree[i] - 'A') * 26 + (agree[i + 1] - 'A')) * 26) + (agree[i + 2] - 'A')) * 26 + (agree[i + 3] - 'A'); sum += QG[q]; nw++;
        }
        if (nw > 0) score = sum / nw; return new string(agree);
    }

    // ---------------- run ----------------`;
s=s.replace("    // ---------------- run ----------------", reader);
s=s.replace("k4l.Add(FAMNAME[GFAM[g]] + \"\\t\" + GNAME[g] + \"\\tp=\" + p","string rdl = \"\"; if (testable || DUMPALL) { int npl; double sc; int nw; string rd = ReadCell(kn, g, 0, p, a, side, idx, out npl, out sc, out nw); rdl = \"\\tplacements=\" + npl + \"\\tscore=\" + sc.ToString(\"F3\", IC) + \"\\tfenetres=\" + nw + \"\\tlecture=\" + rd; }\n                                    k4l.Add(FAMNAME[GFAM[g]] + \"\\t\" + GNAME[g] + \"\\tp=\" + p");
s=s.replace("(testable ? \"TESTABLE\" : \"non testable\")); }","(testable ? \"TESTABLE\" : \"non testable\") + rdl); }");
s=s.replace("else if (a.StartsWith(\"jeux=\")) jeux = a.Substring(5);","else if (a.StartsWith(\"jeux=\")) jeux = a.Substring(5); else if (a == \"read=all\") DUMPALL = true;");
fs.writeFileSync("c2.cs",s);
