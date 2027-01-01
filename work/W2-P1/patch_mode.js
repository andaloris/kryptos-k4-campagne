// p1.cs : argument optionnel "mode=0|1" pour ne lancer qu'un mode (T ou inverse).
const fs = require('fs');
let s = fs.readFileSync('p1.cs', 'utf8').replace(/\r\n/g, '\n');
function rep(a, b) { if (!s.includes(a)) { console.error('ABSENT: ' + a.slice(0, 70)); process.exit(1); } s = s.replace(a, () => b); }
rep(`            if (kv[0] == "ct") CT = kv[1]; else if (kv[0] == "every") every = int.Parse(kv[1]);`,
    `            if (kv[0] == "ct") CT = kv[1]; else if (kv[0] == "every") every = int.Parse(kv[1]); else if (kv[0] == "mode") modeOnly = int.Parse(kv[1]);`);
rep(`    static int npos = 0, every = 1;`, `    static int npos = 0, every = 1, modeOnly = -1;`);
rep(`                for (int mode = 0; mode < 2; mode++)
                    for (int dir = 0; dir < 2; dir++) {
                        long nodes, hc; ulong hh;
                        SearchOne(w, dir, mode, threads, outdir, false, out nodes, out hc, out hh);`,
    `                for (int mode = 0; mode < 2; mode++)
                    for (int dir = 0; dir < 2; dir++) {
                        long nodes, hc; ulong hh;
                        if (modeOnly >= 0 && mode != modeOnly) continue;
                        SearchOne(w, dir, mode, threads, outdir, false, out nodes, out hc, out hh);`);
fs.writeFileSync('p1.cs', s); console.log('patch OK');
