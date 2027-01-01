// W9-D reprise : fabrique d2r.cs a partir de ../d2.cs (copie deja faite) par remplacements exacts ; echoue si un motif manque.
const fs=require('fs'); let s=fs.readFileSync('d2r.cs','utf8');
function rep(a,b){ if(!s.includes(a)) throw new Error('motif absent: '+a.slice(0,60)); s=s.split(a).join(b); }
rep('// W9-D / D2 :','// W9-D reprise 17/12 : COPIE MODIFIEE de ../d2.cs (d2.cs inchange). Changements : (R1) famille c : tous les pas d du masque sont dechiffres et notes ;\n//   (R2) fichier d\'alphabets en argument (format W9-Q : MOT<TAB>construction<TAB>ALPHABET, construction 2 seulement, ou format W9-L MOT ALPHABET) ;\n//   (R3) famille d : autocle par le clair, lettre de cle lue dans l\'alphabet du CHIFFRE (dispositions QI, QII ; QIII identique a la famille a).\n//   Lancer : d2r.exe cribs textes famille(a|b|c|d) mode a0 a1 fils sortie avancement fichier_alphabets\n// W9-D / D2 :');
rep('Path.Combine("..", "W2-P4", "quadgrams.txt")','Path.Combine("..","..", "W2-P4", "quadgrams.txt")');
rep('progF = a[8];','progF = a[8]; alphF = a[9];');
rep('static int fam; static string mode;','static string alphF; static int fam; static string mode;');
rep('foreach (string l in File.ReadAllLines(Path.Combine("..", "W9-L", "alphabets.txt")))\n        {\n            int sp = l.IndexOf(\' \'); if (sp < 0) continue; string al = l.Substring(sp + 1).Trim(); if (al.Length != 26) continue;\n            for (int i = 0; i < 26; i++) b.Add((byte)(al[i] - \'A\')); kw.Add(l.Substring(0, sp));\n        }',
'foreach (string l in File.ReadAllLines(alphF))\n        {\n            string w, al;\n            if (l.IndexOf(\'\\t\') >= 0) { string[] f = l.Split(\'\\t\'); if (f.Length < 3 || f[1] != "2") continue; w = f[0]; al = f[2].Trim(); }\n            else { int sp = l.IndexOf(\' \'); if (sp < 0) continue; w = l.Substring(0, sp); al = l.Substring(sp + 1).Trim(); }\n            if (al.Length != 26) continue;\n            for (int i = 0; i < 26; i++) b.Add((byte)(al[i] - \'A\')); kw.Add(w);\n        }');
// R3 : famille d
rep('if (fam == 0)\n                        {\n                            for (int k = 0; k < 24; k++) { fa.ra[k] = rc[k] - rp[k]; fa.rb[k] = rp[k]; }',
'if (fam == 0 || fam == 3)\n                        {\n                            if (fam == 3 && cb == 0) continue;\n                            for (int k = 0; k < 24; k++) { fa.ra[k] = rc[k] - rp[k]; fa.rb[k] = fam == 3 ? rcs[K.CL[k]] : rp[k]; }');
rep('if (fam == 0) { int np = 0;','if (fam == 0 || fam == 3) { int np = 0;');
// R1 + R3 dans Hit : boucle sur tous les parametres du masque
rep('// premier parametre libre (c ou d)\n            int par = 0; while (((m >> par) & 1) == 0) par++;','for (int par = 0; par < 26; par++) { if (((m >> par) & 1) == 0) continue;\n            if (lineCnt[x] >= 3000) break; lineCnt[x]++;');
rep('if (lineCnt[x] >= 1200) continue; lineCnt[x]++;\n','');
rep('if (fam == 0)\n            {\n                for (int k = 0; k < 24; k++) if (k != rem) P[K.CP[k]] = K.CL[k];','if (fam == 0 || fam == 3)\n            {\n                for (int k = 0; k < 24; k++) if (k != rem) P[K.CP[k]] = K.CL[k];');
rep('if (i + L < 97 && P[i + L] < 0) { int v = K.Mod(rcs[C[i + L]] - c - e * rps[P[i]]); P[i + L] = rpi[v]; ch = true; }\n                            if (i - L >= 0 && P[i - L] < 0) { int v = K.Mod(e * (rcs[C[i]] - rps[P[i]] - c)); P[i - L] = rpi[v]; ch = true; }',
'if (fam == 0) {\n                            if (i + L < 97 && P[i + L] < 0) { int v = K.Mod(rcs[C[i + L]] - c - e * rps[P[i]]); P[i + L] = rpi[v]; ch = true; }\n                            if (i - L >= 0 && P[i - L] < 0) { int v = K.Mod(e * (rcs[C[i]] - rps[P[i]] - c)); P[i - L] = rpi[v]; ch = true; } }\n                            else {\n                            if (i + L < 97 && P[i + L] < 0) { int v = K.Mod(rcs[C[i + L]] - c - e * rcs[P[i]]); P[i + L] = rpi[v]; ch = true; }\n                            if (i - L >= 0 && P[i - L] < 0) { int v = K.Mod(e * (rcs[C[i]] - rps[P[i]] - c)); P[i - L] = rci[v]; ch = true; } }');
// fin de la boucle par : avant la fermeture de la boucle sur q, apres l'append
rep('+ "\\tclair=" + K.Str(P) + "\\n");\n        }','+ "\\tclair=" + K.Str(P) + "\\n");\n            }\n        }');
fs.writeFileSync('d2r.cs',s); console.log('ok');
