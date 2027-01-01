// W15-R patch_solver.js : fabrique w15r.cs a partir de work/W13-K/w13k.cs (copie) : remplace la generation interne GenAll par la lecture d'un fichier de permutations.
const fs=require('fs');let s=fs.readFileSync('w15r.cs','utf8');
function rep(a,b){ if(s.indexOf(a)<0) throw new Error('absent: '+a.slice(0,60)); s=s.replace(a,b); }
// en-tete
rep('// W13-K w13k.cs : "cle, transposition, cle" avec DEUX cles periodiques LIBRES. Test de COHERENCE EXACTE.',
`// W15-R w15r.cs : COPIE de work/W13-K/w13k.cs (solveur de E52). SEUL changement : la generation interne GenAll est remplacee par la lecture d'un
//   fichier de permutations (option perm=fichier) : une ligne = description TAB classe TAB 97 valeurs T[i] (T[i] = position dans le chiffre de la
//   lettre claire i ; separees par des espaces). La classe (0, 1 ou 2) fait partie de la cle de groupe comme dans w13k.cs (W5-C : colonnes w=7 -> 1, decimations a=19,38,59,78 -> 2 ;
//   toutes les autres familles : 0). Le reste (Group, test de coherence, lecture, sorties) est inchange.
// Usage W15-R : w15r.exe run <textes.txt> <prefixe> <jeux> perm=<fichier> [options de w13k]   |   w15r.exe struct <prefixe> perm=<fichier>
// ----- (en-tete d'origine de w13k.cs) -----
// W13-K w13k.cs : "cle, transposition, cle" avec DEUX cles periodiques LIBRES. Test de COHERENCE EXACTE.`);
// remplace le corps de GenAll
const i0=s.indexOf('  static void GenAll(bool onlyW7) {'); const i1=s.indexOf('  static List<byte[]> rr = new List<byte[]>();');
if(i0<0||i1<0) throw new Error('GenAll');
s=s.slice(0,i0)+`  static string PERMFILE = null;
  static void LoadPerms() {
    foreach (string line in File.ReadLines(PERMFILE)) { if (line.Trim() == "") continue; string[] f = line.Split('\\t'); if (f.Length != 3) throw new Exception("ligne de permutation mal formee");
      string[] v = f[2].Split(' '); if (v.Length != N) throw new Exception("longueur de permutation " + v.Length + " : " + f[0]);
      byte[] T = new byte[N]; bool[] seen = new bool[N]; for (int i = 0; i < N; i++) { int x = int.Parse(v[i]); if (x < 0 || x >= N || seen[x]) throw new Exception("pas une permutation : " + f[0]); seen[x] = true; T[i] = (byte)x; }
      Add(T, f[0], int.Parse(f[1])); }
  }
`+s.slice(i1);
rep('else if (o.StartsWith("nt=")) NT = int.Parse(o.Substring(3)); }','else if (o.StartsWith("nt=")) NT = int.Parse(o.Substring(3)); else if (o.StartsWith("perm=")) PERMFILE = o.Substring(5); }');
rep('GenAll(false); Group();','if (PERMFILE == null) throw new Exception("perm=fichier obligatoire"); LoadPerms(); Group();');
rep('    if (PMAX >= NP) throw new Exception("pmax trop grand");','    if (PMAX >= NP) throw new Exception("pmax trop grand");');
fs.writeFileSync('w15r.cs',s);
