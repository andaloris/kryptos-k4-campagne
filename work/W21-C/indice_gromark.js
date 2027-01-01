// W21-C indice_gromark.js : indice (dans l'ordre de w21c.exe : regles 1 puis 2, amorces de 2 a 5 chiffres, doublons fusionnes sur 97 termes) des flux Gromark des temoins TG01-TG03. Usage : node indice_gromark.js
'use strict'; const seen = new Map(); const idx = {}; let n = 0;
const targets = { TG01: [1, '31415'], TG02: [2, '82'], TG03: [1, '271'] };
for (const rule of [1, 2]) for (let Lp = 2; Lp <= 5; Lp++) for (let z = 0; z < Math.pow(10, Lp); z++) {
  const g = []; let q = z; for (let i = 0; i < Lp; i++) { g.unshift(q % 10); q = Math.floor(q / 10); }
  while (g.length < 97) { const m = g.length; g.push(rule === 1 ? (g[m - Lp] + g[m - Lp + 1]) % 10 : (g[m - 1] + g[m - Lp]) % 10); }
  const key = g.join(''); let id; if (seen.has(key)) id = seen.get(key); else { id = n++; seen.set(key, id); }
  for (const [t, [r, p]] of Object.entries(targets)) if (r === rule && p.length === Lp && Number(p) === z) idx[t] = id; }
console.log(JSON.stringify(idx) + ' total ' + n);
