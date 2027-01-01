import random, sys, bisect
from collections import Counter
CT="OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR"
PT_W="INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE"
KA="KRYPTOSABCDEFGHIJLMNQUVWXZ"
CRIB={}
for s,w in ((21,"EASTNORTHEAST"),(63,"BERLINCLOCK")):
    for i,ch in enumerate(w): CRIB[s+i]=ch
POS=sorted(CRIB)
WORDS=[(21,25),(25,30),(30,34),(63,69),(69,74)]  # EAST NORTH EAST BERLIN CLOCK (0-idx, end excl)
WIDX=[[POS.index(p) for p in range(a,b)] for a,b in WORDS]
ADJ=[(i,i+1) for i in range(23) if POS[i+1]==POS[i]+1]
STD={c:ord(c)-65 for c in map(chr,range(65,91))}; KAI={c:i for i,c in enumerate(KA)}
def streams(cl):  # cl = list of 24 ct letters at POS
    out=[]
    for tab in (STD,KAI):
        for sg in (-1,1):
            out.append([(tab[c]+sg*tab[CRIB[p]])%26 for c,p in zip(cl,POS)])
    return out
def win(cnt,w): return max(sum(cnt[(k+j)%26] for j in range(w)) for k in range(26))
def stats(v):
    c=Counter(v); cnt=[c.get(k,0) for k in range(26)]; f=sorted(cnt,reverse=True)
    co=sum(n*(n-1)//2 for n in cnt)
    slow=sum(1 for i,j in ADJ if min((v[i]-v[j])%26,(v[j]-v[i])%26)<=1)
    w0=w1=0
    for idx in WIDX:
        cc=Counter(v[i] for i in idx); w0+=max(cc.values())
        w1+=max(sum(cc.get((k+d)%26,0) for d in (-1,0,1)) for k in range(26))
    return [co,f[0]+f[1],sum(f[:3]),sum(f[:5]),win(cnt,3),win(cnt,5),win(cnt,9),slow,w0,w1]
NAMES=["COINC","COV2","COV3","COV5","WIN3","WIN5","WIN9","SLOW","WORD0","WORD1"]
SNAMES=["std C-P","std C+P","KA C-P","KA C+P"]
def allstats(cl): return [x for v in streams(cl) for x in stats(v)]
if __name__=="__main__":
    N=int(sys.argv[1]); rng=random.Random(12345)
    obs=allstats([CT[p] for p in POS])
    v=streams([CT[p] for p in POS])[1]; print("std C+P:",''.join(chr(65+x) for x in v),"stats",stats(v))
    # exact checks on std C+P
    cnt=[v.count(k) for k in range(26)]
    print("X1 const/word exact:",all(len(set(v[i] for i in idx))==1 for idx in WIDX))
    print("X2 max window12 =",win(cnt,12),"window24 =",win(cnt,24),"(need 24)")
    print("X3 max |delta| adj =",max(min((v[i]-v[j])%26,(v[j]-v[i])%26) for i,j in ADJ))
    print("X4 K0+{0,1,-1,4,-4} max cover =",max(sum(cnt[(k+d)%26] for d in (0,1,-1,4,-4)) for k in range(26)))
    for nul in ("N1","N2"):
        L=[]; letters=list(CT)
        for t in range(N):
            if nul=="N1": cl=[chr(65+rng.randrange(26)) for _ in POS]
            else:
                rng.shuffle(letters); cl=[letters[p] for p in POS]
            L.append(allstats(cl))
        cols=[sorted(r[k] for r in L) for k in range(len(obs))]
        def pv(k,x): return (N-bisect.bisect_left(cols[k],x)+1)/(N+1)
        pobs=[pv(k,x) for k,x in enumerate(obs)]
        print("==",nul,"N=",N)
        for s in range(4):
            print(" ",SNAMES[s]," ".join("%s=%d(p%.4f)"%(NAMES[j],obs[s*10+j],pobs[s*10+j]) for j in range(10)))
        mean_co=sum(r[10] for r in L)/N; print("  mean COINC std C+P under null = %.2f"%mean_co)
        pmin=min(pobs); kmin=pobs.index(pmin)
        mins=sorted(min(pv(k,x) for k,x in enumerate(r)) for r in L)
        g=bisect.bisect_right(mins,pmin)/N
        print("  min p = %.5f (%s %s) ; global p over 40 tests = %.4f ; x2 for 8 variants ~ %.4f"%(pmin,SNAMES[kmin//10],NAMES[kmin%10],g,min(1,2*g)))
    # conditional test (added after looking, counted): does position structure matter beyond the multiset?
    v=streams([CT[p] for p in POS])[1]; so=stats(v); ge=[0,0,0]; M=100000
    for t in range(M):
        w=v[:]; rng.shuffle(w); s2=stats(w)
        for a,k in enumerate((7,8,9)): ge[a]+= s2[k]>=so[k]
    print("conditional (values permuted among positions) p SLOW=%.4f WORD0=%.4f WORD1=%.4f"%tuple((g+1)/(M+1) for g in ge))
    # planted control: Beaufort std, key K w.p. .5 else K+-1,K+-4
    kv=[10 if rng.random()<.5 else (10+rng.choice((1,-1,4,-4)))%26 for _ in range(97)]
    pc=''.join(chr(65+(kv[i]-STD[PT_W[i]])%26) for i in range(97))
    st=stats(streams([pc[p] for p in POS])[1]); print("planted std C+P stats",st)
