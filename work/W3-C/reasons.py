import random, collections
from hill import *
rng=random.Random(1)
alph={"std":STD,"KA":KA}
c=collections.Counter()
for n in (2,3):
  for pn,cn in [("std","std"),("KA","KA"),("std","KA"),("KA","std")]:
    for ph in range(n):
      for aff in (False,True):
        r=test_system(CT,n,ph,alph[pn],alph[cn],aff,rng)
        c[(n,r["reason"].split(" (")[0])]+=1
print(c)
