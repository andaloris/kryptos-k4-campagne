// W9-W : CHIFFREURS (code de chiffrement, ecrit a part des solveurs) pour les 4 familles. Sert aux temoins plantes.
// Usage : require('./enc.js'). Lettres = chaines A-Z. Aucun calcul lourd. Date : 16/12/2026.
'use strict';
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const mod = (a, m) => ((a % m) + m) % m;

// ---------- W1 : cryptographe de Wheatstone, simulation physique des deux aiguilles ----------
// ringO : alphabet de 26 lettres (couronne claire). I : couronne chiffree (chaine de 26 lettres, ou tableau de 27 avec '_' = blanc si inverse).
// opts : {inverse:false, pass:[indices i ou le passage par le blanc a lieu entre p[i-1] et p[i]], s0, fullTurn:27}
function wheatstone(plain, ringO, I, opts) {
  opts = opts || {}; const pass = new Set(opts.pass || []);
  const out = []; let sm = opts.s0 || 0;
  if (!opts.inverse) {
    const ring = ['_'].concat(ringO.split('')); // 27 cases, blanc en 0
    let big = 0;
    const move = (to) => { let st = mod(to - big, 27); if (st === 0) st = 27; sm = (sm + st) % 26; big = to; };
    for (let i = 0; i < plain.length; i++) {
      const target = ring.indexOf(plain[i]);
      if (pass.has(i)) { let st = mod(0 - big, 27); if (st === 0) st = 27; sm = (sm + st) % 26; big = 0; }
      move(target); out.push(I[sm]);
    }
  } else {
    // roles inverses : aiguille sur la couronne de 26 (clair), la petite avance sur la couronne de 27 (chiffre, blanc compris)
    const ring = ringO.split(''); let big = 0; // la premiere lettre : depart en case 0
    for (let i = 0; i < plain.length; i++) {
      const target = ring.indexOf(plain[i]);
      let st = mod(target - big, 26); if (st === 0) st = 26; sm = (sm + st) % 27; big = target;
      out.push(I[sm] === '_' ? (opts.onBlank || null) : I[sm]); if (out[out.length - 1] === null) return null;
    }
  }
  return out.join('');
}

// ---------- W2 : slidefair ----------
// Tableau : T(k,x) = x+k (Vig), x-k (Var), k-x (Beau), en rangs de l'alphabet alpha.
// Paire (a,b), cle k : c = T^-1_k(b), d = T_k(a) ; si c == a : c = a+1, d = b+1.
function slidefair(plain, keyRanks, alpha, form, parity) {
  const A = (ch) => alpha.indexOf(ch), L = (r) => alpha[mod(r, 26)];
  const T = (k, x) => form === 'Vig' ? x + k : form === 'Var' ? x - k : k - x;
  const Tinv = (k, y) => form === 'Vig' ? y - k : form === 'Var' ? y + k : k - y;
  const out = plain.split('');
  let m = 0;
  for (let i = parity; i + 1 < plain.length; i += 2, m++) {
    const k = keyRanks[m % keyRanks.length], a = A(plain[i]), b = A(plain[i + 1]);
    let c = mod(Tinv(k, b), 26), d = mod(T(k, a), 26);
    if (c === a) { c = mod(a + 1, 26); d = mod(b + 1, 26); }
    out[i] = L(c); out[i + 1] = L(d);
  }
  return out.join('');
}

// ---------- W3 : Portax, avec une vraie table physique de 4 rangees glissante ----------
function portax(plain, key, shift0) {
  // shift0 : decalage de bloc 2 (pour tester delta), 0 sinon
  const p = key.length, R1 = 'ABCDEFGHIJKLM', R2s = 'NOPQRSTUVWXYZ', R3s = 'ACEGIKMOQSUWY', R4s = 'BDFHJLNPRTVXZ';
  const rot = (s, n) => s.slice(n) + s.slice(0, n);
  const out = plain.split('');
  const nb = Math.floor(plain.length / (2 * p));
  for (let b = 0; b < nb; b++) for (let c = 0; c < p; c++) {
    const i = b * 2 * p + c, j = i + p;
    const kc = key[c]; const k = STD.indexOf(kc); const s = Math.floor(k / 2); // la colonne de la lettre de cle (rangee 3 ou 4) vient sous A
    const R2 = rot(R2s, s), R3 = rot(R3s, s), R4 = rot(R4s, s);
    const a = plain[i], bb = plain[j];
    let topRow, ca; if (R1.indexOf(a) >= 0) { topRow = 1; ca = R1.indexOf(a); } else { topRow = 2; ca = R2.indexOf(a); }
    let botRow, cb; if (R3.indexOf(bb) >= 0) { botRow = 3; cb = R3.indexOf(bb); } else { botRow = 4; cb = R4.indexOf(bb); }
    const rows = { 1: R1, 2: R2, 3: R3, 4: R4 };
    let c1, c2;
    if (ca === cb) { c1 = rows[topRow === 1 ? 2 : 1][ca]; c2 = rows[botRow === 3 ? 4 : 3][ca]; }
    else { c1 = rows[topRow][cb]; c2 = rows[botRow][ca]; }
    out[i] = c1; out[j] = c2;
  }
  return out.join('');
}

// ---------- W4 : cle interrompue ----------
// word : tableau de rangs de cle (longueur L) ; X : lettre d'interruption ; side 'P' (clair) ou 'C' (chiffre) ;
// variant 'after' (indice 0 juste apres X) ; form Vig/Beau/Var ; alphaP, alphaC : alphabets des rangs.
function interrupted(plain, word, X, side, form, alphaP, alphaC) {
  const L = word.length, out = []; let idx = 0, prevTrigger = false;
  for (let i = 0; i < plain.length; i++) {
    if (i > 0 && prevTrigger) idx = 0; else if (i > 0) idx = (idx + 1) % L;
    const k = word[idx], p = alphaP.indexOf(plain[i]);
    let c = form === 'Vig' ? p + k : form === 'Var' ? p - k : k - p;
    const ch = alphaC[mod(c, 26)]; out.push(ch);
    prevTrigger = side === 'P' ? plain[i] === X : ch === X;
  }
  return out.join('');
}

module.exports = { wheatstone, slidefair, portax, interrupted, STD, KA };
