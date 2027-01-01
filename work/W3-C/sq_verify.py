from sq import *
for v in [("4free","xy",0,5),("4free","yx",0,6)]:
    kind,order,phase,R=v
    (status,info,tab),(T,fixed,req,eqs)=run(CTS,KNOWN,v)
    print(v,status,info)
    # tables completes: lettres requises seulement ; verification directe des digrammes entierement connus
    inv=[{c:s for s,c in tab[t].items()} for t in range(4)]
    bad=0; n=0
    for (u,w) in pairs(97,phase):
        if u in KNOWN and w in KNOWN:
            n+=1
            a,b=KNOWN[u],KNOWN[w]
            ra,ca=tab[0][a]; rb,cb=tab[1][b]
            e1=inv[2].get((ra,cb)); e2=inv[3].get((rb,ca))
            out=(e1,e2) if order=="xy" else (e2,e1)
            if out!=(CTS[u],CTS[w]): bad+=1
    print(" digrammes entierement connus:",n,"faux:",bad)
    for t in range(4):
        print(" T%d lettres placees: %d"%(t,len(tab[t])))
