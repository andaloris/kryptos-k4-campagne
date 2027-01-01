# W1-A result card: OSINT on the 2025-2026 K4 leak trail

Hypothesis: public 2025-2026 material contains hard constraints on K4's plaintext or method.
Exact scope: Paradigm write-up/about page, RR Auction lot 2001 + RR explainer, Sanborn open letter 12 Nov 2025 (via SciAm, Spektrum, numberworld), AFP (citizen.digital), Zona Motel interview (free excerpt only, rest paywalled), SciAm articles, Wikipedia talk, dearcipher.space, github akaalias/k4 (its prior-attempts report), ElodineOfficial/KryptosK4. NOT reached: elonka.com (fetch refused), NYT 16 Oct 2025 (paywall), kryptos.today, solvekryptos.com (no search hits).
Trials: 23 tool calls; 3 candidate plaintexts checked by code. Control: n/a (OSINT); the crib checker passes its own known-good input.

## 1. Sanborn's Nov 2025 clues (open letter, 12 Nov 2025, International Spy Museum talk)
PRIMARY via https://www.scientificamerican.com/article/cia-kryptos-puzzle-creator-releases-final-clues/ and https://www.spektrum.de/news/der-schoepfer-des-cia-kryptos-raetsels-veroeffentlicht-letzte-hinweise/2295903
1. Two events figure in the solution: his 1986 Egypt trip and the 1989 fall of the Berlin Wall.
2. BERLINCLOCK = the World Clock (Weltzeituhr) in Berlin.
3. The codes, from the opening Morse through K5, are about "delivering a message".
4. K5 is thematically connected to K2's "it's buried out there somewhere".
CORRECTION TO BRIEF: "creativity" for finding the key is advice from the talk, not one of the four clues; clue 4 is the K5/K2 link.
Also said (PRIMARY, same sources): may not be a mathematical solution ("who says it is even a math solution"); he is glad not to understand mathematics; any extra hidden clue at CIA had to survive security review.

## 2. Archive material
- PRIMARY (Sanborn via AFP, https://citizen.digital/article/auction-of-famed-cia-cipher-shaken-after-archive-reveals-code-n373254): five pieces of scrambled text accidentally put in archive boxes; plaintext found "without the coding method or the key".
- PRIMARY (RR, https://content.rrauction.com/kryptos-k4-discovered-not-solved-heres-what-actually-happened/): five pages, copies of 1990 documents made for CIA Dept of Historical Intelligence (check text was not offensive); sentences cut into strips and taped together out of order. Not the encryption materials.
- PRIMARY (Kobek, Zona Motel https://zonamotel.substack.com/p/interview-kryptos-k4-uncovered-jarett): poor handwriting, cut-up pieces pasted on sheets; the found remainder was "exactly the right length" and makes semantic sense; one fragment showed "Berlin clock". Byrne (AFP): photographed "all the coding stuff in the files".
- REPORTED (SciAm per numberworld): the material was requested via a folder tied to "coding charts"; no description of any chart, table or matrix anywhere.
- PRIMARY lot (https://www.rrauction.com/jim-sanborn-kryptos-k4-solution-auction/): (1) handwritten K4 plaintext + Scheidt letter; (2) "the original coding system for K4" (no description); (3) two handwritten plaintexts used for screen cutting; (4) coding charts K1-K3; (5) 1988 alternate K1 plaintext + chart; (6) 1988 alternate K4 plaintext + coding chart = K5; (7) scrambled texts for DHI. Items 1-7 unphotographed. Sold 20 Nov 2025, $962,500.

## 3. Method statements
- None from any party discloses the method (PRIMARY: RR, Paradigm, Kobek "no way on earth that this is a cryptographic solve").
- REPORTED (AFP): K5 coding system "similar but not identical" to K4. PRIMARY (SciAm): K5 97 chars, shares "some coded words in the same positions" as K4; numberworld rendering of the letter: BERLINCLOCK at the same position in K5. If the CIPHERTEXT of these words is identical in K5, encryption at a position does not depend on the rest of the message (against autokey/message-dependent transposition) - wording ambiguous.
- Implied by clue 1 + lot item 6 (SPECULATIVE inference): the 1988 K4 plaintext was replaced; the final plaintext references Nov 1989, so K4 was enciphered between Nov 1989 and 1990 installation.
- Older (REPORTED via akaalias report citing CNN 2005/elonka.com): Sanborn's notes involved "double matrixes and triple matrixes" before going back to a table; Scheidt's "masking technique" (brief). NYT 2010 (PRIMARY, Sanborn): he used a tableau slightly different from the carved one (about K1/K2 charts).
- Letter-for-letter positional mapping onto ciphertext: no statement found by anyone. Kobek's "exactly the right length" supports a 97-letter plaintext with cribs at the plaintext positions, nothing more.

## 4. Plaintext facts
Reads as meaningful English (Kobek, PRIMARY). Themes: Egypt 1986, Berlin Wall 1989, delivering a message (Sanborn, PRIMARY). No words, first/last words or positions beyond the 24 cribs were released by anyone credible.

## 5. Candidate plaintexts (data, not judged)
- Wikipedia Talk:Kryptos, Aug 2020, claimed "Beaufort autokey": INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE - 97 letters, 24/24 cribs. Saved with 6 key streams in /home/claude/k4/work/W1-A/candidates.json. Its key streams show no autokey relation (best lag agreement 12%, chance level), so the stated method does not reproduce it.
- dearcipher.space (Belanger 2025): 93 letters, 3/24 at position -> fails.
- Wikipedia talk 2019: 45 letters -> fails.
- akaalias/k4 97-letter strings are its own experiment outputs/controls, not reconstructions; excluded.

## 6. K5
97 chars, made 1988 with K4 (alternate K4 plaintext + chart); system similar not identical; shares coded words at same positions (BERLINCLOCK reportedly); linked to K2 "buried out there"; to be shown in a public place; Paradigm holds it and "plans to release" it, no date (PRIMARY https://www.paradigm.xyz/writing/kryptos). "K4 points in the direction of K5" (Sanborn via RR) - unexplained.

## 7. Paradigm verifier (PRIMARY https://www.paradigm.xyz/writing/kryptos)
Submit a candidate K4 answer (plaintext only; nothing about method; normalisation not stated), $1 per try. Sanborn's plaintext was SHA-256 hashed on a wiped offline laptop; the hash was HMAC'd by a Google Cloud KMS key. No hash or tag published; offline checking impossible (keyed HMAC). Paradigm says it never saw the plaintext. Nothing submitted.

Best result vs chance: no new method constraint; one fitted 97-letter candidate passes cribs by construction (no evidential value).
Verdict: DEAD in scope (no method disclosure exists publicly).
Follow-ups (speculative): (a) obtain exact wording of the letter's K5 sentence (DocumentCloud PDF) to decide whether CIPHERTEXT words repeat at the same positions; (b) check whether the Smithsonian finding aid (reported "open for research" May 2026) lists the coding-chart folders.
