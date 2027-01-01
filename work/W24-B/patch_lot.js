// patch_lot.js : OUTIL de fabrication (lance une fois) : derive lot24.js de lot21.js par remplacements de texte. Entree lot21.js, sortie lot24.js.
const fs = require('fs'); let s = fs.readFileSync('lot21.js', 'utf8');
function rep(a, b, all) { if (!s.includes(a)) throw new Error('absent: ' + a); s = all ? s.split(a).join(b) : s.replace(a, b); }
rep("// lot21.js (W21-B)", "// lot24.js (W24-B, derive de lot21.js par patch_lot.js : PMAX parametrable, flux progressifs pg / pgp)\n// lot21.js (W21-B)");
rep("C = require('./cells21.js')", "C = require('./cells24.js')");
rep("const NT = 21, NG = 28, HB = 14;", "const NT = 21, HB = 14; const PMAX = (() => { const a = process.argv.find((x) => x.startsWith('pmax=')); return a ? +a.slice(5) : 12; })(); const NG = 4 * PMAX;");
// flux
rep("function streams(src) {", `function pgFlux(q, d) { const v = new Int32Array(97); for (let i = 0; i < 97; i++) v[i] = (d * Math.floor(i / q)) % 26; return [v, v]; }
function streams(src) {
  if (src === 'pg') { const ids = []; for (let q = 1; q <= 26; q++) for (let d = 1; d <= 25; d++) ids.push('q' + q + 'd' + d); return { n: 650, ids, get: (i) => pgFlux(Math.floor(i / 25) + 1, (i % 25) + 1) }; }
  if (src === 'pgp') { const ids = []; for (let d = 1; d <= 25; d++) ids.push('qpd' + d); return { n: 25, ids, perP: true, get: (i, p) => pgFlux(p, i + 1) }; }`);
rep("new Int8Array(4 * 7 * 4 * 20)", "new Int8Array(4 * PMAX * 4 * 20)");
rep("new Int8Array(4 * 7 * 4 * NT)", "new Int8Array(4 * PMAX * 4 * NT)");
rep("const ctx = C.mkCtx(+js), T = X.loadTextsFile(tf), S = streams(src), td = C.prep(ctx, T.txt.slice(1))", "const ctx = C.mkCtx(+js, PMAX), T = X.loadTextsFile(tf), S = streams(src), td = C.prep(ctx, T.txt.slice(1))");
rep("const ctx = C.mkCtx(+js), T = X.loadTextsFile(tf), S = streams(src), td = C.prep(ctx, T.txt);", "const ctx = C.mkCtx(+js, PMAX), T = X.loadTextsFile(tf), S = streams(src), td = C.prep(ctx, T.txt);");
rep("C.streamCells(ctx, td, S.get(Math.floor(w * S.n / nb)), res);", "C.streamCells(ctx, td, S.get(Math.floor(w * S.n / nb), 1), res, 1, PMAX);");
rep("const tv = S.get(w); C.streamCells(ctx, td, tv, res);", "let tv = null; const tvs = []; if (S.perP) { for (let p = 1; p <= PMAX; p++) { tvs[p] = S.get(w, p); C.streamCells(ctx, td, tvs[p], res, p, p); } } else { tv = S.get(w); C.streamCells(ctx, td, tv, res, 1, PMAX); }");
rep("for (let kind = 0; kind < 4; kind++) for (let p = 1; p <= 7; p++) {\n      const g = G[kind * 7 + p - 1];", "for (let kind = 0; kind < 4; kind++) for (let p = 1; p <= PMAX; p++) {\n      if (S.perP) tv = tvs[p];\n      const g = G[kind * PMAX + p - 1];");
rep("const base = (((kind * 7 + (p - 1)) * 4) + q) * NT;", "const base = (((kind * PMAX + (p - 1)) * 4) + q) * NT;");
rep("let maxMin = 15, nsl = src === 'gr' ? 24 : 20;", "let maxMin = 15, nsl = src === 'gr' ? 24 : src === 'pg' ? 6 : src === 'pgp' ? 3 : 20;");
rep("for (let kind = 0; kind < 4; kind++) for (let p = 1; p <= 7; p++) { const g = Tt[kind * 7 + p - 1],", "for (let kind = 0; kind < 4; kind++) for (let p = 1; p <= PMAX; p++) { const g = Tt[kind * PMAX + p - 1],");
rep("String(k), String(nsl)]", "String(k), String(nsl), 'pmax=' + PMAX]");
fs.writeFileSync('lot24.js', s); console.log('lot24.js ecrit');
