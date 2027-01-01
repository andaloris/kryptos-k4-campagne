// work/W21-V/d2_verif.js : session principale, vague 21. Recomptage A PART de la seconde partie de W21-A
// (classe D2 de la carte : cle a RETROACTION), ecrit sans lire le programme du sous-agent.
// Hypothese (declaree au journal, vague 21) : lettre i en face de lettre i ; valeur de cle aux 24 positions connues
//   kappa_i = A(C_i) - A(P_i) (forme C-P) ou A(C_i) + A(P_i) (forme C+P), tableau std ou KRYPTOS (4 flux).
//   R1 : kappa_i = a*kappa_(i-1) + b*x_(i-L) + e, b de 1 a 25, L de 1 a 96, x = A(C) (retro C, i >= L) ou A(P) (retro P,
//        i-L connu) ; transition utilisable si i et i-1 connus et x_(i-L) defini.
//   R1b0 : b = 0 (kappa_i = a*kappa_(i-1) + e), compte une seule fois par flux.
//   R2 : kappa_i = a*kappa_(i-1) + b*kappa_(i-2) + e (i, i-1, i-2 connus), a, b, e de 0 a 25.
//   R3 : kappa_i = a*kappa_(i-L) + e, L de 2 a 12 et de 30 a 52 (i et i-L connus).
//   Un reglage est COHERENT si toutes ses transitions utilisables sont justes (au moins une) ; TESTABLE si
//   transitions - parametres >= 6 (parametres : 3 pour R1 et R2, 2 pour R1b0 et R3).
// Usage   : node work/W21-V/d2_verif.js <fichier de textes « id TAB texte »> <prefixe de sortie>
// Entrees : work/W6-F/jeux.json (positions et lettres connues, jeu de base).
// Sorties : <prefixe>_cnt.tsv (modele, texte, transitions, marge, reglages testes, reglages coherents),
//           <prefixe>_liste.tsv (tous les reglages coherents : texte, modele, flux, retro, L, a, b, e, transitions, marge),
//           <prefixe>_log.txt (totaux par modele et par texte, testables a part).
'use strict';
const fs = require('fs');
const [fTextes, PRE] = process.argv.slice(2);
if (!fTextes || !PRE) { console.error('usage : node d2_verif.js <textes> <prefixe>'); process.exit(2); }
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const AL = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', kry: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
const textes = fs.readFileSync(fTextes, 'utf8').trim().split(/\r?\n/).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1] }; });
const connu = new Map(J.pairs.map(pr => [pr.pos, pr.p]));
const m = x => ((x % 26) + 26) % 26;
const cnt = new Map(), liste = [];
function note(modele, id, n, marge, testes, coh) { const k = [modele, id, n, marge].join('\t'); const c = cnt.get(k) || [0, 0]; c[0] += testes; c[1] += coh; cnt.set(k, c); }
for (const { id, t } of textes) {
  for (const tab of ['std', 'kry']) for (const forme of ['C-P', 'C+P']) {
    const al = AL[tab], flux = tab + ' ' + forme, kap = new Map();
    for (const [pos, p] of connu) kap.set(pos, m(al.indexOf(t[pos]) + (forme === 'C-P' ? -1 : 1) * al.indexOf(p)));
    // R1 (b non nul)
    for (const retro of ['C', 'P']) for (let L = 1; L <= 96; L++) {
      const tr = [];
      for (const [pos] of connu) {
        if (!connu.has(pos - 1)) continue;
        let x;
        if (retro === 'C') { if (pos - L < 0) continue; x = al.indexOf(t[pos - L]); } else { if (!connu.has(pos - L)) continue; x = al.indexOf(connu.get(pos - L)); }
        tr.push([kap.get(pos - 1), x, kap.get(pos)]);
      }
      const n = tr.length; if (n === 0) continue;
      let coh = 0;
      for (let a = 0; a < 26; a++) for (let b = 1; b < 26; b++) {
        const e = m(tr[0][2] - a * tr[0][0] - b * tr[0][1]); let ok = true;
        for (let j = 1; j < n; j++) if (m(a * tr[j][0] + b * tr[j][1] + e) !== tr[j][2]) { ok = false; break; }
        if (ok) { coh++; liste.push([id, 'R1', flux, retro, L, a, b, e, n, n - 3].join('\t')); }
      }
      note('R1', id, n, n - 3, 26 * 25 * 26, coh);
    }
    // R1b0 et R2
    {
      const tr1 = [], tr2 = [];
      for (const [pos] of connu) {
        if (connu.has(pos - 1)) tr1.push([kap.get(pos - 1), kap.get(pos)]);
        if (connu.has(pos - 1) && connu.has(pos - 2)) tr2.push([kap.get(pos - 1), kap.get(pos - 2), kap.get(pos)]);
      }
      let coh = 0;
      for (let a = 0; a < 26; a++) { const e = m(tr1[0][1] - a * tr1[0][0]); let ok = true;
        for (let j = 1; j < tr1.length; j++) if (m(a * tr1[j][0] + e) !== tr1[j][1]) { ok = false; break; }
        if (ok) { coh++; liste.push([id, 'R1b0', flux, '-', 0, a, 0, e, tr1.length, tr1.length - 2].join('\t')); } }
      note('R1b0', id, tr1.length, tr1.length - 2, 26 * 26, coh);
      coh = 0;
      for (let a = 0; a < 26; a++) for (let b = 0; b < 26; b++) { const e = m(tr2[0][2] - a * tr2[0][0] - b * tr2[0][1]); let ok = true;
        for (let j = 1; j < tr2.length; j++) if (m(a * tr2[j][0] + b * tr2[j][1] + e) !== tr2[j][2]) { ok = false; break; }
        if (ok) { coh++; liste.push([id, 'R2', flux, '-', 0, a, b, e, tr2.length, tr2.length - 3].join('\t')); } }
      note('R2', id, tr2.length, tr2.length - 3, 26 * 26 * 26, coh);
    }
    // R3
    for (let L = 2; L <= 52; L++) {
      if (L > 12 && L < 30) continue;
      const tr = [];
      for (const [pos] of connu) if (connu.has(pos - L)) tr.push([kap.get(pos - L), kap.get(pos)]);
      const n = tr.length; if (n === 0) continue;
      let coh = 0;
      for (let a = 0; a < 26; a++) { const e = m(tr[0][1] - a * tr[0][0]); let ok = true;
        for (let j = 1; j < n; j++) if (m(a * tr[j][0] + e) !== tr[j][1]) { ok = false; break; }
        if (ok) { coh++; liste.push([id, 'R3', flux, '-', L, a, 0, e, n, n - 2].join('\t')); } }
      note('R3', id, n, n - 2, 26 * 26, coh);
    }
  }
}
const lignes = [...cnt.entries()].map(([k, c]) => k + '\t' + c[0] + '\t' + c[1]);
fs.writeFileSync(PRE + '_cnt.tsv', 'modele\ttexte\ttransitions\tmarge\ttestes\tcoherents\n' + lignes.join('\n') + '\n');
fs.writeFileSync(PRE + '_liste.tsv', 'texte\tmodele\tflux\tretro\tL\ta\tb\te\ttransitions\tmarge\n' + liste.join('\n') + '\n');
let log = 'fichier=' + fTextes + ' textes=' + textes.length + ' fin=' + new Date().toLocaleString('fr-FR') + '\n';
for (const modele of ['R1', 'R1b0', 'R2', 'R3']) {
  let ligne = modele + ' :';
  for (const { id } of textes) { let tot = 0, tst = 0, cohT = 0, coh = 0;
    for (const [k, c] of cnt) { const f = k.split('\t'); if (f[0] !== modele || f[1] !== id) continue; tot += c[0]; coh += c[1]; if (+f[3] >= 6) { tst += c[0]; cohT += c[1]; } }
    ligne += ' ' + id + '=' + coh + '/' + tot + ' (testables ' + cohT + '/' + tst + ')'; }
  log += ligne + '\n';
}
fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log);
