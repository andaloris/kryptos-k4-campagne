CT="OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR"
CRIB={}
for s,w in ((21,"EASTNORTHEAST"),(63,"BERLINCLOCK")):
    for i,ch in enumerate(w): CRIB[s+i]=ch
POS=sorted(CRIB)
A=lambda c:ord(c)-65
def vals(ct=CT,form=0):
    out=[]
    for p in POS:
        c,q=A(ct[p]),A(CRIB[p])
        out.append([(c-q)%26,(c+q)%26,(q-c)%26][form])
    return out
def coinc(v):
    from collections import Counter
    return sum(n*(n-1)//2 for n in Counter(v).values())
if __name__=="__main__":
    v=vals(form=1); print(''.join(chr(65+x) for x in v), coinc(v))
    for f in (0,2): v=vals(form=f); print(''.join(chr(65+x) for x in v), coinc(v))
