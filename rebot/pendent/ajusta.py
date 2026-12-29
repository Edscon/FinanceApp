# ajusta.py f.jsonl… : amb quin poder es guanya la meitat de les vegades, a cada dificultat, i què es fa de mitjana en guanyar i en perdre
import json,sys,math,collections
L=[json.loads(x) for f in sys.argv[1:] for x in open(f)]
G=collections.defaultdict(list)
for x in L: G[(x['g'],x['fons'])].append(x)
for k in sorted(G):
    Q=G[k]; best=None
    # regressió logística en log(poder), amb una mica de fre al pendent
    for i in range(30,140):
        m=math.exp(i/10)
        for s in (0.5,0.7,0.9,1.1,1.4,1.8,2.4):
            ll=-0.5*((s-1)/0.6)**2
            for x in Q:
                p=1/(1+math.exp(-s*math.log(x['pw']/m))); p=min(max(p,1e-6),1-1e-6)
                ll+=math.log(p if x['won'] else 1-p)
            if best is None or ll>best[0]: best=(ll,m,s)
    R=collections.defaultdict(list)
    for x in Q: R[tuple(map(str,x['punt']))].append(x)
    av=lambda w,c:(lambda A:round(sum(A)/len(A),1) if A else None)([x[c] for x in Q if x['won']==w])
    print(f"g{k[0]} fons {k[1]}: n={len(Q)} guanya {sum(x['won'] for x in Q)/len(Q):.0%}  meitat a {best[1]:.0f}  pendent {best[2]}")
    print('   ',' · '.join(f"{'/'.join(p)}: {sum(x['won'] for x in r)}/{len(r)} (poder {sum(x['pw'] for x in r)//len(r)})" for p,r in sorted(R.items(),key=lambda q:q[1][0]['pw'])))
    for w in (True,False): print('   ','si' if w else 'no',{c:av(w,c) for c in ('t','kills','elits','tranquils','lit','cofres','altars','foses','reaccions','compres','level','vida')})
