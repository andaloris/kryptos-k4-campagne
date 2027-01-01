# W3-M plan (declared BEFORE computing)

## Sources (research done first, see report)
Wired 21 Jan 2005 Scheidt interview (Zetter), via transcript at kryptools; NPR 9 Jun 2005; Orlando Sentinel 1 Feb 2020;
Dunin notes 2019 via Schmeh (Cipherbrain 15 Mar 2019). Core claim: a "masking" step hides English letter statistics; "solve the technique first".

## Constraints derived
- Length preserved (97 -> 97), crib positions are plaintext positions -> no nulls, no fractionation that changes length.
- A monoalphabetic mask alone preserves IoC; flat IoC (0.036) + no period (E11) => the frequency-flattening layer is polyalphabetic.
- A transposition does not hide letter frequencies -> not by itself "the masking".
- Per-word single-alphabet mask: dead by hand (NORTHEAST: T->R at 29, T->S at 34; CLOCK: C->M at 70, C->P at 73).
- Digit conversion (A=01..26 or Polybius) + digitwise addition: either not closed on 26 letters (results 00-99 / 5x5 has 25 letters while
  ciphertext uses 26), or it reduces to a positional substitution group acting per position (periodic key -> E2/E3; non-periodic digit key -> E12).
  Declared NOT computed (reduction argument).

## Unified linear framework (exact, Z26 = Z2 x Z13)
Unknowns: Q_j (masked plaintext value) for the 73 non-crib positions; M(x) for the 13 distinct crib letters (mask) or constants (no mask);
key unknowns. All 97 equations. Consistency by Gaussian elimination mod 2 and mod 13. False-positive rate per test =
2^-(n-r2) * 13^-(n-r13) (n=97 equations, r = rank). Post check: mask injective (no two crib letters forced equal).
Index of ciphertext letters: std (A=0) or KRYPTOS alphabet. With an arbitrary mask, Vig/Beaufort/Variant collapse to C = Q + k.

## Closed model list
M1 mono mask (arbitrary 26! alphabet) + periodic additive key, period p=1..48, C index std or KRYPTOS. 96 tests.
   (E3 already kills it at p in E3 list; E5 did p<=6; new: other periods.) dof = 12 + p.
M2 same tableau twice, no mask, periods p1<p2<=48 with lcm>52 (lcm<=52 = E2), C = s*P + a[i%p1] + b[i%p2], s=+-1, std or KRYPTOS
   (P and C both on that alphabet). dof = p1+p2-1. Tests counted at run time.
M3 progressive key, no mask: C = s*P + k[i%p] + d*floor(i/p), d unknown, p=17..48 (E5 did p<=16), s=+-1, std/KRYPTOS. 128 tests.
M4 mono mask + progressive key: C = Q + k[i%p] + d*floor(i/p), p=1..48, std/KRYPTOS. 96 tests.
M5 mono mask + ciphertext autokey: C_i = Q_i + s*C_{i-L}, L=1..96, s=+-1, std/KRYPTOS. 384 tests.
M6 mono mask + plaintext autokey: C_i = Q_i + s*Q_{i-L} (primer free), L=1..96, s=+-1, std/KRYPTOS. 384 tests.
A model/parameter set is reported NOT TESTABLE when its FP rate > 1e-2 (24 letters cannot constrain it).
Consistent + injective cases with FP small = chance hits to examine; full decrypt by quadgram hill-climb only if the key is fully
determined and the remaining freedom is the mask alone.

## Controls
For each model family, a planted 97-letter ciphertext built with a random mask/key and a random English-like plaintext carrying the
24 cribs at 22-34, 64-74; solver must declare it consistent.
