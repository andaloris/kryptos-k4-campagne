// T.cs - W8-B : generateur de chiffres-temoins plantes (code de CHIFFREMENT, separe du code de recherche B.cs).
// But   : pour chaque famille B1..B7, fabriquer un faux chiffre de 97 lettres avec le meme clair connu aux memes positions
//         (positions 0-indexees 21..33 EASTNORTHEAST, 63..73 BERLINCLOCK), sans erreur (base) et avec UNE lettre chiffree connue fausse (err).
// Entree: aucune. Sortie: temoins.txt, une ligne par temoin : FAMILLE;type;pos_erreur;chiffre;flux;parametres
// Date  : 14/12/2026
using System;
using System.IO;
using System.Text;
class T {
  static string STD="ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA="KRYPTOSABCDEFGHIJLMNQUVWXZ";
  static string filler="ITWASTHEBESTOFTIMESITWASTHEWORSTOFTIMESITWASTHEAGEOFWISDOMITWASTHEAGEOFFOOLISHNESSITWASTHEEPOCHOFBELIEF";
  static string Plain(){
    char[] p=new char[97]; for(int i=0;i<97;i++)p[i]=filler[i%filler.Length];
    string a="EASTNORTHEAST", b="BERLINCLOCK";
    for(int i=0;i<13;i++)p[21+i]=a[i]; for(int i=0;i<11;i++)p[63+i]=b[i];
    return new string(p);
  }
  static int md(int x,int m){ x%=m; if(x<0)x+=m; return x; }
  // chiffrement par flux : k(i) donne ; forme 0 C=P+k ; 1 C=k-P ; 2 C=P-k
  static string Enc(string P,int[] k,int pa,int ca,int form){
    string AP=pa==0?STD:KA, AC=ca==0?STD:KA; StringBuilder sb=new StringBuilder();
    for(int i=0;i<97;i++){ int pi=AP.IndexOf(P[i]); int ci;
      if(form==0) ci=pi+k[i]; else if(form==1) ci=k[i]-pi; else ci=pi-k[i];
      sb.Append(AC[md(ci,26)]); }
    return sb.ToString();
  }
  static string Err(string C,int pos){ char[] c=C.ToCharArray(); c[pos]=(char)('A'+((c[pos]-'A'+5)%26)); return new string(c); }
  static StringBuilder o=new StringBuilder();
  static void Emit(string fam,string C,int pos,int flux,string par){
    o.AppendLine(fam+";"+(pos<0?"base":"err")+";"+pos+";"+C+";"+flux+";"+par);
  }
  static void Both(string fam,string P,int[] k,int pa,int ca,int form,string par){
    string C=Enc(P,k,pa,ca,form); int flux=pa*6+ca*3+form;
    Emit(fam,C,-1,flux,par); Emit(fam,Err(C,28),28,flux,par);
  }
  static void Main(){
    string P=Plain(); int[] k=new int[97];
    // B1 polynome a3=3 a2=5 a1=7 a0=11, flux KA/std C-P (form0), 2e temoin meme flux
    for(int i=0;i<97;i++) k[i]=md(((3*i+5)*i+7)*i+11,26);
    Both("B1",P,k,1,0,0,"a3=3 a2=5 a1=7 a0=11");
    // B2 dents de scie lineaire m=71 a=13 b=29 flux std/KA form1 ; quadratique m=47 a=5 b=9 c=3 flux KA/KA form2
    for(int i=0;i<97;i++) k[i]=((13*i+29)%71)%26; Both("B2a",P,k,0,1,1,"m=71 a=13 b=29");
    for(int i=0;i<97;i++) k[i]=((5*i*i+9*i+3)%47)%26; Both("B2b",P,k,1,1,2,"m=47 a=5 b=9 c=3");
    // B3 puissance m=101 g=6 s=17 flux std/std form2
    { int x=17; for(int i=0;i<97;i++){ k[i]=(x%101)%26; x=(x*6)%101; } Both("B3",P,k,0,0,2,"m=101 g=6 s=17"); }
    // B4 congruence m=89 a=37 c=11 x0=23 flux KA/std form0
    { int x=23; for(int i=0;i<97;i++){ k[i]=x%26; x=(37*x+11)%89; } Both("B4",P,k,1,0,0,"m=89 a=37 c=11 x0=23"); }
    // B5 Fibonacci m=113 graines 9,50 flux std/KA form1
    { int a=9,b=50; for(int i=0;i<97;i++){ k[i]=a%26; int c=(a+b)%113; a=b; b=c; } Both("B5",P,k,0,1,1,"m=113 x0=9 x1=50"); }
    // B6 partie entiere c=17 a=40 b=5 flux KA/KA form0
    for(int i=0;i<97;i++) k[i]=((40*i+5)/17)%26; Both("B6",P,k,1,1,0,"c=17 a=40 b=5");
    // B7 polynome degre 2 : 3 i^2 + 8 i + 5 ; masque aleatoire (graine fixe)
    {
      Random r=new Random(8888); int[] s=new int[26]; for(int i=0;i<26;i++)s[i]=i;
      for(int i=25;i>0;i--){ int j=r.Next(i+1); int t=s[i];s[i]=s[j];s[j]=t; }
      StringBuilder sm=new StringBuilder(); for(int i=0;i<26;i++)sm.Append((char)('A'+s[i]));
      // masque avant, chiffre KA : C = sigma(P)+k
      StringBuilder c1=new StringBuilder(); StringBuilder c2=new StringBuilder();
      for(int i=0;i<97;i++){ int kk=md(3*i*i+8*i+5,26);
        c1.Append(KA[md(s[STD.IndexOf(P[i])]+kk,26)]);
        c2.Append(STD[s[md(STD.IndexOf(P[i])+kk,26)]]); }
      Emit("B7",c1.ToString(),-1,1,"avant,chiffre KA, sigma="+sm+" poly 3 8 5");
      Emit("B7",Err(c1.ToString(),28),28,1,"avant,chiffre KA, sigma="+sm+" poly 3 8 5");
      Emit("B7",c2.ToString(),-1,2,"apres,clair std, sigma="+sm+" poly 3 8 5");
      Emit("B7",Err(c2.ToString(),28),28,2,"apres,clair std, sigma="+sm+" poly 3 8 5");
    }
    File.WriteAllText("temoins.txt",o.ToString());
    Console.WriteLine("ok");
  }
}
