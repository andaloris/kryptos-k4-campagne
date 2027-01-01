// W10-P temoins_liste.js : liste des temoins plantes (lue par chiffre.js et verif_temoins.js).
// fam A = periodique p ; B = autocle par le clair L ; group std | KRY | BIG (alphabet tire de la liste) ; constr std | QI | QII | QIII ;
// form V (Vigenere) B (Beaufort) W (Variant) ; delta 0/-1/+1 ; err = position d une lettre connue fausse ; kconv P ou C.
module.exports = [
  { id: 'T01', fam: 'A', group: 'std', constr: 'std', form: 'V', p: 27 },
  { id: 'T02', fam: 'A', group: 'KRY', constr: 'QIII', form: 'B', p: 28 },
  { id: 'T03', fam: 'A', group: 'BIG', constr: 'QIII', form: 'V', p: 29 },
  { id: 'T04', fam: 'A', group: 'BIG', constr: 'QI', form: 'W', p: 31 },
  { id: 'T05', fam: 'A', group: 'BIG', constr: 'QII', form: 'B', p: 51 },
  { id: 'T06', fam: 'B', group: 'BIG', constr: 'QIII', form: 'V', L: 11, kconv: 'P' },
  { id: 'T07', fam: 'B', group: 'BIG', constr: 'QII', form: 'V', L: 31, kconv: 'P' },
  { id: 'T08', fam: 'A', group: 'std', constr: 'std', form: 'V', p: 27, err: 27 },
  { id: 'T09', fam: 'A', group: 'KRY', constr: 'QI', form: 'B', p: 30 },
  { id: 'T10', fam: 'A', group: 'KRY', constr: 'QII', form: 'V', p: 52 },
  { id: 'T11', fam: 'A', group: 'BIG', constr: 'QIII', form: 'V', p: 26, delta: -1 },
  { id: 'T12', fam: 'A', group: 'std', constr: 'std', form: 'B', p: 28, delta: 1 },
  { id: 'T13', fam: 'B', group: 'std', constr: 'std', form: 'V', L: 10, kconv: 'P' },
  { id: 'T14', fam: 'B', group: 'KRY', constr: 'QIII', form: 'W', L: 33, kconv: 'P' },
  { id: 'T15', fam: 'B', group: 'BIG', constr: 'QI', form: 'B', L: 50, kconv: 'C' },
  { id: 'T16', fam: 'B', group: 'BIG', constr: 'QIII', form: 'V', L: 12, kconv: 'P', delta: -1 },
  { id: 'T17', fam: 'B', group: 'BIG', constr: 'QII', form: 'W', L: 49, kconv: 'C' },
  { id: 'T18', fam: 'A', group: 'std', constr: 'std', form: 'V', p: 25 },
  { id: 'T19', fam: 'B', group: 'BIG', constr: 'QIII', form: 'B', L: 27, kconv: 'P' },
  { id: 'T20', fam: 'B', group: 'KRY', constr: 'QI', form: 'V', L: 52, kconv: 'P', delta: 1 },
  { id: 'T21', fam: 'A', group: 'std', constr: 'std', form: 'B', p: 26, delta: 1 },
  { id: 'T22', fam: 'A', group: 'BIG', constr: 'QII', form: 'B', p: 32 },
];
