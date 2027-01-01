// W9-E partie C : famille F1 de W9-I. Clé périodique lue dans un ordre mélangé, alignement gardé :
//   c_i = p_i (+/-) mot[pi(i) mod L], mot libre, L = 2..26, 4 flux (std C-P, std C+P, KRY C-P, KRY C+P).
// pi : (1) décimation (a*i+b) mod n, n = 97, 98, 99, a premier avec n, b = 0..n-1 ;
//      (2) double rotation de grilles (K3) w1, w2 = 2..48, grilles incomplètes permises, et sa réciproque ;
//      (3) rotation simple w = 2..48 et réciproque (recouvre W6-O D2, gardée pour contrôle).
// Test exact : lettres connues de même indice -> même clé. Vérifications = n lettres - indices distincts.
// Compiler : C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /optimize+ /platform:x64 /out:f1.exe f1.cs
// Lancer   : f1.exe <textes> <nBase> <nAutres> <sortie> [jeux.txt]
//   textes : une ligne par chiffré (ligne 1 = celui qu'on étudie) ; jeu 0 sur nBase textes, autres jeux sur nAutres.
//   sortie : <sortie>_comptes.tsv (jeu, texte, verifs 1..5, 6+ : systèmes cohérents), <sortie>_systemes.tsv (texte 0,
//   systèmes cohérents à 3+ vérifications), <sortie>_fait.txt (une ligne par jeu fini = compteur).
using System; using System.IO; using System.Collections.Generic; using System.Text;
class F1 {
  const string KRYS = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
  static int[] Rot(int[] x, int w) { int N = x.Length, R = (N + w - 1) / w; var y = new int[N]; int t = 0;
    for (int j = 0; j < w; j++) for (int r = R - 1; r >= 0; r--) { int s = r * w + j; if (s < N) y[t++] = x[s]; } return y; }
  static int Gcd(int a, int b) { while (b != 0) { int t = a % b; a = b; b = t; } return a; }
  static void Main(string[] args) {
    string[] texts = File.ReadAllLines(args[0]); int nBase = int.Parse(args[1]), nOther = int.Parse(args[2]); string outp = args[3];
    string jf = args.Length > 4 ? args[4] : "jeux.txt";
    var kri = new int[26]; for (int j = 0; j < 26; j++) kri[KRYS[j] - 'A'] = j;
    // permutations : rang de la position i (0..96) dans l'ordre mélangé
    var perms = new List<int[]>(); var names = new List<string>();
    foreach (int n in new int[] { 97, 98, 99 }) for (int a = 1; a < n; a++) { if (Gcd(a, n) != 1) continue;
      for (int b = 0; b < n; b++) { var p = new int[97]; for (int i = 0; i < 97; i++) p[i] = (int)(((long)a * i + b) % n); perms.Add(p); names.Add("dec n" + n + " a" + a + " b" + b); } }
    var id = new int[97]; for (int i = 0; i < 97; i++) id[i] = i;
    for (int w1 = 2; w1 <= 48; w1++) {
      var y1 = Rot(id, w1);
      { var p = new int[97]; var q = new int[97]; for (int t = 0; t < 97; t++) { p[y1[t]] = t; q[t] = y1[t]; }
        perms.Add(p); names.Add("rot w" + w1); perms.Add(q); names.Add("rot w" + w1 + " inv"); }
      for (int w2 = 2; w2 <= 48; w2++) { var y = Rot(y1, w2); var p = new int[97]; var q = new int[97];
        for (int t = 0; t < 97; t++) { p[y[t]] = t; q[t] = y[t]; }
        perms.Add(p); names.Add("rot2 w" + w1 + "," + w2); perms.Add(q); names.Add("rot2 w" + w1 + "," + w2 + " inv"); } }
    // jeux
    var jl = File.ReadAllLines(jf); int ns = int.Parse(jl[0]); int li = 1;
    var setId = new int[ns]; var setDelta = new int[ns]; var setPos = new int[ns][]; var setPl = new int[ns][];
    for (int s = 0; s < ns; s++) { var h = jl[li++].Split(' '); setId[s] = int.Parse(h[0]); setDelta[s] = int.Parse(h[1]); int m = int.Parse(h[2]);
      setPos[s] = new int[m]; setPl[s] = new int[m];
      for (int k = 0; k < m; k++) { var q = jl[li++].Split(' '); setPos[s][k] = int.Parse(q[0]); setPl[s][k] = int.Parse(q[1]); } }
    var sw = new StreamWriter(outp + "_comptes.tsv"); sw.WriteLine("jeu\ttexte\tv1\tv2\tv3\tv4\tv5\tv6plus\tcases_v3plus");
    var sy = new StreamWriter(outp + "_systemes.tsv"); sy.WriteLine("jeu\tpermutation\tL\tflux\tverifs\tcle(indice:lettre)");
    File.WriteAllText(outp + "_fait.txt", "");
    string[] fl = { "std C-P", "std C+P", "KRY C-P", "KRY C+P" };
    long systems = 0;
    var stamp = new int[27]; var val = new int[27]; int stampC = 0; var idx = new int[24]; var v = new int[24];
    for (int s = 0; s < ns; s++) {
      int nt = s == 0 ? nBase : nOther; int m = setPos[s].Length;
      // indice évalué en i + delta pour le bloc 2
      var ev = new int[m]; for (int k = 0; k < m; k++) ev[k] = setPos[s][k] + (setPos[s][k] >= 63 ? setDelta[s] : 0);
      int nst = 0;
      for (int t = 0; t < nt && t < texts.Length; t++) {
        string C = texts[t].Trim(); var cnt = new long[7]; long v3 = 0;
        for (int f = 0; f < 4; f++) {
          for (int k = 0; k < m; k++) { int c = C[setPos[s][k]] - 'A', p = setPl[s][k];
            if (f == 0) v[k] = (c - p + 26) % 26; else if (f == 1) v[k] = (c + p) % 26;
            else if (f == 2) v[k] = (kri[c] - kri[p] + 26) % 26; else v[k] = (kri[c] + kri[p]) % 26; }
          for (int pi = 0; pi < perms.Count; pi++) { var P = perms[pi];
            for (int L = 2; L <= 26; L++) {
              systems++; stampC++; int distinct = 0; bool ok = true;
              for (int k = 0; k < m; k++) { int g = P[ev[k]] % L; idx[k] = g;
                if (stamp[g] != stampC) { stamp[g] = stampC; val[g] = v[k]; distinct++; } else if (val[g] != v[k]) { ok = false; break; } }
              if (!ok) continue;
              int chk = m - distinct; if (chk <= 0) continue;
              cnt[Math.Min(chk, 6)]++; if (chk >= 3) v3++;
              if (t == 0 && chk >= 3) { var sb = new StringBuilder();
                var seen = new bool[27]; for (int k = 0; k < m; k++) if (!seen[idx[k]]) { seen[idx[k]] = true; sb.Append(idx[k]).Append(':').Append((char)('A' + v[k])).Append(' '); }
                sy.WriteLine(setId[s] + "\t" + names[pi] + "\t" + L + "\t" + fl[f] + "\t" + chk + "\t" + sb.ToString().Trim()); nst++; }
            } } }
        sw.WriteLine(setId[s] + "\t" + t + "\t" + cnt[1] + "\t" + cnt[2] + "\t" + cnt[3] + "\t" + cnt[4] + "\t" + cnt[5] + "\t" + cnt[6] + "\t" + v3);
      }
      sw.Flush(); sy.Flush(); File.AppendAllText(outp + "_fait.txt", "jeu " + setId[s] + "\n");
    }
    sw.Close(); sy.Close();
    File.WriteAllText(outp + "_info.txt", "permutations " + perms.Count + " ; systemes testes " + systems + "\n");
    Console.WriteLine("permutations " + perms.Count + " systemes " + systems);
  }
}
