# W1-C: known-plaintext kills of block / digraphic / fractionating ciphers (positional cribs)
Hypothesis: K4 = Hill / Bifid / Trifid / Playfair / two-square / four-square / Porta / Gronsfeld, alone or with a K1/K2-style layer (Vig/Beaufort/Variant, KRYPTOS or std alphabet, keys PALIMPSEST/ABSCISSA/KRYPTOS, all key phases, both orders), plaintext letter i carried at ciphertext position i.
Code: /home/claude/k4/work/W1-C (common.py hill.py frac.py digr.py run_*.py).

| System | Variants covered | Free params vs constraints | Verdict |
|---|---|---|---|
| Hill n=2 (lin/affine) | 2 numberings, offsets 0-1, both directions | 4(+2) vs 22 eq (11 blocks x2) | DEAD (all 16 cfgs inconsistent mod 2 or 13) |
| Hill n=3 | offsets 0-2, same | 9(+3) vs 18-21 eq | DEAD (24 cfgs) |
| Hill n=4 linear | offsets 0-3 | 16 vs 16-20 eq | DEAD (all 24 cfgs; inconsistent or singular) |
| Hill n=4 affine | offsets 0-3 | 20 vs 16-20 eq (4-5 blocks, 5 unknowns per row) | UNDERDETERMINED (6 of 24 cfgs consistent; not overdetermined) |
| Hill + K1/K2 layer | 300 layer cfgs x 72 Hill cfgs = 21600 | same | n=2,3 DEAD; n=4 non-affine mostly dead; n=4 affine 1900 consistent but E<=unknowns: UNDERDETERMINED |
| Bifid 6x6 and 7x7 (26 letters + filler cells), periods 2-20 all block offsets + whole message | 210 cfgs each | 52 coords vs 47-48 distinct equalities, collapse to < 26 distinct cells | DEAD (210/210 UNSAT by union-find + distinctness) |
| Bifid 5x5 | - | - | IMPOSSIBLE by alphabet: ct has all 26 letters incl. I and J |
| Trifid 3x3x3 (26 letters + 1 filler) | 210 cfgs | 78 coords, 3-valued, 70-71 equalities | DEAD (210/210) |
| Bifid / Trifid + layer | 6000 each (300 layers x 19 periods + whole, offset 0) | same | DEAD (12000/12000 UNSAT) |
| Playfair 6x6 (26 + 10 null cells), shift +/-1, pair parity 0/1 | 4 cfgs; doubled-letter variants change nothing (no doubled pairs in cribs; QQ at ct 27-28 kills even parity anyway) | 52 coords vs 11 pairs x4 | DEAD (z3 UNSAT) |
| Playfair + layer | 1200 | same | DEAD (1200/1200: 838 prefilter, 362 z3 UNSAT) |
| Two-square H and V (unknown squares) | 4 cfgs | 104 coords vs 44 eq | DEAD plain. With layer: 1200 cfgs, 1178 dead, 20 SAT, 2 UNKNOWN: UNDERDETERMINED there |
| Four-square (4 unknown squares) | 2 cfgs | 208 coords vs 44 eq | DEAD plain. With layer: 600 cfgs, 167 dead by UF, 433 z3 timeout UNKNOWN (none UNSAT): UNDERDETERMINED |
| Porta (any key, any period) | std and KRYPTOS halves | 0 free vs 24 constraints | DEAD: 16/24 pairs violate half-swap (chance 6e-8) |
| Gronsfeld (digit key 0-9) | 3 modes x 2 alphabets | 0 free vs 24 | DEAD: 11-16 of 24 shifts exceed 9 (chance 1e-10) |
| Nihilist | - | - | NOT TESTED (numeric output, N/A to letter ciphertext) |

Controls: Hill plain 216/216 accepted; Hill layered 300/300; Bifid6x6 6/6 (6 configs, larger p and 7x7 could not generate fakes); Trifid 11/11 plus 29 layered; Playfair, two-square, four-square plain fakes 10+ accepted per system, layered pf 7, sq 11, fs 2 (+3 UNKNOWN); Gronsfeld/Porta fake accepted. Inner-order layered controls were not built for the fractionating/digraphic solvers (outer order only), but inner-order plumbing was controlled in Hill.
Trials: ~21.8k Hill, 12.9k fractionating, ~3.0k digraphic, plus small checks.
Best result vs chance: no hit. The only survivors (Hill n=4 affine, two-square/four-square with layer) are underdetermined fits, expected by chance, no English check done.
Verdict: DEAD in scope for everything except the UNDERDETERMINED cases above (Hill n=4 affine, layered two-/four-square). Caveats: filler-cell model for 26 letters; positional crib assumption; keyed layers only with the 3 listed keys.
Follow-ups (speculative): (1) n=4 affine Hill / layered four-square need extra constraint (English scoring of the 73 other letters) via exact solution-space enumeration; (2) Bifid/Trifid with a transposition-shifted crib alignment (non-positional).
