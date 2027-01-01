from sq import *
import collections
for v in [("4free","xy",0,5),("4free","yx",0,5),("4free","xy",0,6),("4free","yx",0,6),("4free","xy",1,5)]:
    kind,order,phase,R=v
    T,fixed,req,eqs=build(CTS,KNOWN,kind,order,phase,R)
    vars_=set()
    par={}
    def f(x):
        par.setdefault(x,x)
        while par[x]!=x:
            par[x]=par[par[x]]; x=par[x]
        return x
    for a,b in eqs:
        vars_.add(a); vars_.add(b); par[f(a)]=f(b)
    cl=len(set(f(x) for x in vars_))
    per=collections.Counter(x[0] for x in vars_)
    syms=collections.Counter()
    for t in range(T):
        syms[t]=len(set(x[1] for x in vars_ if x[0]==t))
    print(v,"eqs",len(eqs),"vars",len(vars_),"classes",cl,"lettres engagees par table",dict(syms),"coords totales",T*26*2)
