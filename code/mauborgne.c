// Generalisation "facon Mauborgne" de la piste 1 : cle courante tiree d'un texte, mais passee par une
// table lettre-de-cle -> decalage INCONNUE. Test : sur les 24 positions connues, une meme lettre de cle
// doit toujours donner le meme decalage.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static const char *AL[2]={"ABCDEFGHIJKLMNOPQRSTUVWXYZ","KRYPTOSABCDEFGHIJLMNQUVWXZ"};
static const char *VN[4]={"std C-P","std C+P","KRYPTOS C-P","KRYPTOS C+P"};
int main(int argc,char**argv){
  int minc=atoi(argv[2]);
  FILE*f=fopen(argv[1],"r"); static char line[2000000];
  if(!fgets(line,sizeof line,f)) return 1;
  char CT[128]; sscanf(line,"%127s",CT);
  if(argc>3) strcpy(CT, argv[3]);
  int pos[24]; const char*PT="EASTNORTHEASTBERLINCLOCK"; int n=0;
  for(int p=21;p<34;p++)pos[n++]=p; for(int p=63;p<74;p++)pos[n++]=p;
  int sh[4][24];
  for(int a=0;a<2;a++){int idx[26];for(int i=0;i<26;i++)idx[AL[a][i]-'A']=i;
    for(int i=0;i<24;i++){int c=idx[CT[pos[i]]-'A'],p=idx[PT[i]-'A'];
      sh[a*2][i]=(c-p+26)%26; sh[a*2+1][i]=(c+p)%26;}}
  long long tot=0,pass=0,hist[25]={0};
  while(fgets(line,sizeof line,f)){
    char*tab=strchr(line,'\t'); if(!tab)continue; *tab=0; char*S=tab+1; S[strcspn(S,"\r\n")]=0;
    int L=strlen(S); if(L<24)continue;
    for(int v=0;v<4;v++)for(int o=0;o<L;o++){
      int t[26]; for(int i=0;i<26;i++)t[i]=-1; int ok=1,distinct=0;
      for(int i=0;i<24;i++){int k=S[(o+pos[i])%L]-'A'; if(k<0||k>25){ok=0;break;}
        if(t[k]<0){t[k]=sh[v][i];distinct++;} else if(t[k]!=sh[v][i]){ok=0;break;}}
      tot++;
      if(ok){int c=24-distinct; hist[c]++; if(c>=minc){pass++; printf("HIT contraintes=%d %s %s off=%d L=%d\n",c,line,VN[v],o,L);}}
    }
  }
  printf("alignements=%lld compatibles(contraintes>=%d)=%lld | compatibles par nb de contraintes:",tot,minc,pass);
  for(int s=0;s<25;s++)if(hist[s])printf(" %d:%lld",s,hist[s]); printf("\n");
  return 0;
}
