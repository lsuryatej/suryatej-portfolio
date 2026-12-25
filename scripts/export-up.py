"""Makes public/media/up.dat. Run inside market-etl after scripts/agent_eval.py: eval.db is its log, close.pkl the same daily closes."""
import sqlite3,pandas as pd,numpy as np,struct,sys
c=sqlite3.connect('eval.db');d=pd.read_sql("select ticker,as_of,direction,analyst_name,realized_return,correct from theses where correct is not null",c)
P=pd.read_pickle('close.pkl')
print(d.groupby('analyst_name').correct.agg(['mean','size']))
up=d[d.analyst_name=='AlwaysUpAnalyst'].set_index(['ticker','as_of']);rule=d[d.analyst_name=='MockLLMAnalyst'].set_index(['ticker','as_of'])
T="AAPL MSFT JNJ XOM KO JPM PG V HD PFE".split()
B=60;F=5;ok=[];bad=0
for (t,a),r in up.iterrows():
    i=P.index.get_loc(pd.Timestamp(a[:10]))
    if i<B or i+F>=len(P): continue
    s=P[t].iloc[i-B:i+F+1].values
    ret=s[-1]/s[B]-1
    if (ret>0)!=bool(r.correct): bad+=1; continue
    if abs(ret)<0.001: continue
    ok.append((t,i,s,ret,rule.loc[(t,a),'direction']=='up'))
print('usable',len(ok),'disagree with log',bad)
rng=np.random.default_rng(20261225);ups_=np.array([o[3]>0 for o in ok]);rs_=np.array([(o[3]>0)==o[4] for o in ok])
# 200 weeks with the same mix as the full test: 'up' right 55.6% of the time, the rule 50.9%.
g=[(u,r,np.flatnonzero((ups_==u)&(rs_==r))) for u in (True,False) for r in (True,False)]
a=round(200*np.mean(ups_[rs_])*.509);n=[a,111-a,102-a,200-111-102+a]
pick=np.concatenate([rng.choice(x,k,replace=False) for (_,_,x),k in zip(g,n)]);rng.shuffle(pick);print(n)
out=b'';ups=0;rr=0
epoch=pd.Timestamp('2015-01-01')
for k in pick:
    t,i,s,ret,ru=ok[k];lo,hi=s.min(),s.max();q=np.round((s-lo)/(hi-lo)*255).astype('uint8')
    assert (q[-1]>q[B])==(ret>0) or q[-1]==q[B],(q[B],q[-1],ret)
    days=(P.index[i]-epoch).days
    out+=struct.pack('<BBHh',T.index(t),int(ru),days,int(round(ret*1000)))+q.tobytes()
    ups+=ret>0;rr+=(ret>0)==ru
print(len(out),'up share',ups/200,'rule right',rr/200, 'rec',6+B+F+1)
open('up.dat','wb').write(out)
