# quins.py mapa|hero f.jsonl… : quant guanya cada mapa, o cada heroi, comparat amb el que tocaria pel seu poder
import json,sys,math,collections
L=[json.loads(x) for f in sys.argv[2:] for x in open(f)]
G=collections.defaultdict(list)
for x in L: G[(x['g'],x['fons'])].append(x)
P={}
for k,Q in G.items():
    best=None
    for i in range(55,125):
        m=math.exp(i/10)
        for s in (0.7,1.1,1.5):
            ll=-0.5*((s-1.1)/0.4)**2+sum(math.log(1/(1+math.exp(-s*math.log(x['pw']/m)*(1 if x['won'] else -1)))+1e-9) for x in Q)
            if best is None or ll>best[0]: best=(ll,m,s)
    P[k]=best
R=collections.defaultdict(lambda:[0,0,0])
for x in L:
    _,m,s=P[(x['g'],x['fons'])]; p=1/(1+math.exp(-s*math.log(x['pw']/m)))
    r=R[x[sys.argv[1]]]; r[0]+=x['won']; r[1]+=p; r[2]+=1
for k,(w,e,n) in sorted(R.items(),key=lambda q:(q[1][0]-q[1][1])/q[1][2]): print(f"{k:11} {w:3}/{n:3}  esperat {e:5.1f}  {100*(w-e)/n:+.0f}  ({(w-e)/max(0.1,math.sqrt(n*0.2)):+.1f} sigmes)")
