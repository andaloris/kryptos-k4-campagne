const fs=require('fs'); let s=fs.readFileSync('w27d.cs','utf8');
function rep(a,b){ if(!s.includes(a)) throw new Error('absent: '+a.slice(0,60)); s=s.replace(a,b); }
rep('if ((t == 0 || HITALL) && v >= HMIN && L.hits.Count < CAP) L.hits.Add(new Hit { t = t, v = vi, arr = arr, pa = pa, pb = pb, p = p, vv = v }); else if (v >= HMIN && L.hits.Count < CAP && false) { } }','if ((HITALL || ids[t] == "K4") && v >= HMIN && L.hits.Count < CAP) L.hits.Add(new Hit { t = t, v = vi, arr = arr, pa = pa, pb = pb, p = p, vv = v }); }');
rep('if (ok) AddHit(L, t, vi, ai, L1, w, p, P.v); } } } } }','if (ok) { if (bigIsA) AddHit(L, t, vi, ai, w, L1, p, P.v); else AddHit(L, t, vi, ai, L1, w, p, P.v); } } } } } }');
const i0=s.indexOf('        for (int L1 = 1; L1 <= 96; L1++) for (int L2 = (bB'); const i1=s.indexOf('      P(lot + " {"');
if (i0<0||i1<0) throw new Error('bloc Tab');
const nb=`        int sTy = ta <= 1 ? ta : (tb <= 1 ? tb : -1);
        for (int L1 = 1; L1 <= 96; L1++) for (int L2 = 1; L2 <= (bB ? 1 : 96); L2++) {
          bool[] used = new bool[NK];
          for (int j = 0; j < NK; j++) { if (bB) used[j] = sTy == 0 ? POS[j] >= L1 : AP_V[0][L1][j] >= 0; else { bool ua = ta == 0 ? POS[j] >= L1 : AP_V[0][L1][j] >= 0, ub = tb == 0 ? POS[j] >= L2 : AP_V[0][L2][j] >= 0; used[j] = ua && ub; } }
          for (int p = 1; p <= PMAX; p++) { var pl = MakePlan(used, p); if (pl.v < 1) continue; double nb = bB ? ((ta == 2 || tb == 2) ? nWinC : nGRc) : 1; double sy = nb * NV; sAll += (long)sy; perV[Math.Min(pl.v, 29)] += (long)sy;
            if (pl.v >= 4) { s4 += (long)sy; e4 += sy * Math.Pow(26, -pl.v); cells4++; } if (pl.v >= 6) { s6 += (long)sy; e6 += sy * Math.Pow(26, -pl.v); cells6++; } } } }
`;
s=s.slice(0,i0)+nb+s.slice(i1);
fs.writeFileSync('w27d.cs',s);
