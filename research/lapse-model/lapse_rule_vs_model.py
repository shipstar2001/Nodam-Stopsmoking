#!/usr/bin/env python3
# Claude Science — the python cells of one conversation, exported 2026-12-29 10:02 UTC
# assembled by Claude Science from its record of each cell (the cell's code as read back after it ran) — the code that RAN, nothing re-derived but for ACCOUNT-ID-REMOVED, which stands for an account's folder in a path, and for a cell marked kept, which stands indented inside try/except and ends with the statement that failed; run it top to bottom in one interpreter

# ── cell 1 · run_ztgvvt22da9s12n21wmnam5hhe · succeeded ─────────────────────────────────────────────
import os, warnings, subprocess, hashlib, numpy as np, pandas as pd, rdata
W=os.environ['CS_WORKDIR']; print(W, os.getcwd(), os.cpu_count())
os.makedirs(W+'/.cache',exist_ok=True)
R=W+'/.cache/lapses_repo'
if not os.path.exists(R):
    if os.path.exists('/tmp/lapses/repo/data/clean_data.rds'): R='/tmp/lapses/repo'
    else:
        r=subprocess.run(['git','clone','--depth','1','https://github.com/OlgaPerski/lapses_smokefree_ml',R],capture_output=True,text=True); print(r.returncode,r.stderr[-400:])
print(R, hashlib.sha256(open(R+'/data/clean_data.rds','rb').read()).hexdigest()[:16])
# rdata is a pure-Python reader: it decodes the values and evaluates no R code
with warnings.catch_warnings():
    warnings.simplefilter('ignore')
    raw = rdata.conversion.convert(rdata.parser.parse_file(R+'/data/clean_data.rds'))
d = raw.copy()
d['y'] = (d.craving_did_smoke.astype(str)=='true').astype(int)
print(d.craving_did_smoke.value_counts(dropna=False).to_dict())
print('users',d.account_id.nunique(),'records',len(d),'smoked rate',round(d.y.mean(),4))
print('missing:', d.isna().sum()[lambda s:s>0].to_dict())
g=d.groupby('account_id',observed=True).y.agg(['size','sum'])
print(g['size'].describe(percentiles=[.25,.5,.75,.9,.95,.99]).round(2).to_dict())
for k in (1,5,10,20): 
    s=g[g['size']>=k]; print(f'>= {k}: users {len(s)}, records {s["size"].sum()}, lapses {s["sum"].sum()}, rate {s["sum"].sum()/s["size"].sum():.4f}, users with 0 lapse {(s["sum"]==0).sum()}, all lapse {(s["sum"]==s["size"]).sum()}, both {((s["sum"]>0)&(s["sum"]<s["size"])).sum()}')
print('severity', d.groupby('craving_severity').y.agg(['size','mean']).round(3).T.to_string())
print('cpd', d.groupby('account_id',observed=True).cigs_per_day.first().describe().round(1).to_dict())
print('ttfc', d.groupby('time_to_first_cig',observed=False).y.agg(['size','mean']).round(3).to_dict())
print('days', d.days_since_qd.describe().round(1).to_dict())
q=pd.cut(d.days_since_qd,[-1,0,1,2,3,7,14,28,56,90]); print(d.groupby(q,observed=False).y.agg(['size','mean']).round(3).T.to_string())
print('prior', d.groupby('prior_event_lapse',observed=False).y.agg(['size','mean']).round(3).to_dict())
m=d.mins_since_prev_rep; print('gap quantiles', m.quantile([.01,.05,.1,.25,.5,.75,.9]).round(1).to_dict(), 'share<=5min', round((m<=5).mean(),3), 'share<=1', round((m<=1).mean(),3))
bins=[c for c in d.columns if c.startswith(('craving_env','craving_occ','craving_feel'))]
print('levels', {tuple(d[c].cat.categories) for c in bins})
t=pd.DataFrame({c:[(d[c].astype(str)=='true').mean(), d.loc[d[c].astype(str)=='true','y'].mean()] for c in bins},index=['share','smoked rate']).T.round(3); print(t.to_string())
ts=pd.to_datetime(d.adjusted_craving_record_created,unit='s'); print(ts.min(),ts.max()); d['hour']=ts.dt.hour
print(pd.crosstab(d.hour,d.time_of_day.astype(str)).T.to_string())
print(d.groupby('hour').y.mean().round(3).to_dict())
print('dups', d.duplicated(['account_id','adjusted_craving_record_created']).sum())

# ── cell 2 · run_4gxv2wh31ksdrqf70va2003mrd · succeeded ─────────────────────────────────────────────
B=(d[bins].astype(str)=='true')
env=[c for c in bins if 'env' in c]; occ=[c for c in bins if 'occupation' in c]; feel=[c for c in bins if 'feeling' in c]
d['n_env']=B[env].sum(axis=1); d['n_occ']=B[occ].sum(axis=1); d['n_feel']=B[feel].sum(axis=1)
d['blank']=(d.n_env+d.n_occ+d.n_feel==0)
print('blank context', d.blank.mean().round(4), d.groupby('blank').y.agg(['size','sum','mean']).round(4).to_dict('index'))
print(d[['n_env','n_occ','n_feel']].apply(lambda s:s.value_counts(normalize=True).sort_index().round(3)).to_string())
d['sev']=d.craving_severity.astype(int)
print(d.pivot_table(index='sev',columns='blank',values='y',aggfunc=['size','sum','mean']).round(3).to_string())
ok=d[~d.blank]
print('non-blank: users',ok.account_id.nunique(),'records',len(ok),'rate',ok.y.mean().round(4))
# does the blank/default pattern change over calendar time or by missing piece
print(ok.assign(ne=ok.n_env==0,no=ok.n_occ==0,nf=ok.n_feel==0).groupby(['ne','no','nf']).y.agg(['size','mean']).round(3).to_string())
d['month']=pd.to_datetime(d.adjusted_craving_record_created,unit='s').dt.to_period('M').astype(str)
print(d.groupby('month').agg(n=('y','size'),rate=('y','mean'),blank=('blank','mean'),sev0=('sev',lambda s:(s==0).mean()),sev5=('sev',lambda s:(s==5).mean())).round(3).to_string())
print('sev0 and y, blank', pd.crosstab([d.sev==0,d.blank],d.y).to_string())
sm=d[d.y==1]; print('among smoked: sev5&blank', ((sm.sev==5)&sm.blank).mean().round(3), 'blank', sm.blank.mean().round(3))
gap=d.mins_since_prev_rep; print('blank smoked gap', gap[(d.y==1)&d.blank].describe().round(0).to_dict())

# ── cell 3 · run_bwag8z3ca8kmk7eqpdv5t9a86v · succeeded ─────────────────────────────────────────────
# ---- Definitions fixed BEFORE any model score was computed ----
# Unit: one craving record. Outcome: smoked (1) / resisted (0). Split: by user.
# Analysed records: at least one context/feeling/company ticked (empty entries leak the outcome through the way they are logged)
#   and more than 5 min after the same user's previous record (rapid re-entries). Dropped records still count as history.
# Adopt a model over the hand rule only if: AUC gain >= 0.03 with 95% CI above 0, AND share of smoked records caught
#   in the top 20% of scores rises >= 5 points with 95% CI above 0, AND same direction in the later-users test.
SEED=20261229; rng=np.random.default_rng(SEED)
d=d.sort_values(['account_id','adjusted_craving_record_created']).reset_index(drop=True)
T=lambda c:(d[c].astype(str)=='true').to_numpy()
trig=pd.DataFrame({'meal':T('craving_occupation_just_eaten'),'coffee':T('craving_occupation_coffee_or_tea'),
  'alcohol':T('craving_occupation_drinking')|T('craving_occupation_at_bar_or_event'),'stress':T('craving_feeling_stressed'),
  'morning':T('craving_occupation_waking_up'),'bored':T('craving_feeling_bored')})
r=rng.random(trig.shape)*trig.to_numpy()      # Nodaam lets the user tap one: pick one of the ticked ones at random
one=np.where(trig.any(axis=1), np.array(trig.columns)[r.argmax(axis=1)], 'other')
d['trig']=one
print('ticked per record', trig.sum(axis=1).value_counts(normalize=True).sort_index().round(3).to_dict())
gr=d.groupby('account_id',observed=True)
t=d.adjusted_craving_record_created
d['n_prev']=gr.cumcount(); d['l_prev']=gr.y.cumsum()-d.y
d['prev_y']=gr.y.shift(1).fillna(0)
d['h_since_prev']=(t-gr.adjusted_craving_record_created.shift(1))/3600
last=t.where(d.y==1); d['_l']=last.groupby(d.account_id,observed=True).ffill().groupby(d.account_id,observed=True).shift(1)
d['h_quit']=(t-d.adjusted_quit_date)/3600
d['h_clean']=((t-d['_l'])/3600).fillna(d.h_quit).clip(lower=0)
base=0.07; d['rate_prev']=(d.l_prev+base*2)/(d.n_prev+2)
d['wk']=pd.to_datetime(t,unit='s').dt.dayofweek; d['wkend']=(d.wk>=5).astype(int)
assert (d.prev_y==(d.prior_event_lapse.astype(str)=='yes').astype(int)).mean()>0.99, 'history does not match the authors column'
rapid=(d.h_since_prev*60<=5)
print('rapid', rapid.mean().round(4), 'P(same outcome as previous) rapid/other', (d.y==d.prev_y)[rapid].mean().round(3), (d.y==d.prev_y)[~rapid&(d.n_prev>0)].mean().round(3))
keep=(~d.blank)&(~rapid)
a=d[keep].reset_index(drop=True)
print('analysed: users',a.account_id.nunique(),'records',len(a),'smoked',a.y.sum(),'rate',a.y.mean().round(4))
print(a.groupby('trig').y.agg(['size','mean']).round(3).T.to_string())
print('prev', a.groupby('prev_y').y.agg(['size','mean']).round(3).to_dict('index'))
# hand rules, points chosen in advance
alc=(a.trig=='alcohol').astype(int); w1=(a.h_quit<=7*24).astype(int)
a['r_ctx']=alc+w1
a['r_prev']=a.prev_y
a['r_pts']=2*a.prev_y+alc+w1
a['r_pts_sev']=a.r_pts+(a.sev>=8).astype(int)
for c in ['r_ctx','r_prev','r_pts','r_pts_sev']: print(c, a.groupby(c).y.agg(['size','mean']).round(3).to_dict('index'))
d.drop(columns=['account_id']).shape
a.to_pickle(W+'/.cache/analysed.pkl')

# ── cell 4 · run_b34qgvdp9a5q6redvkd41fsn5y · succeeded ─────────────────────────────────────────────
import lightgbm as lgb, time
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.metrics import roc_auc_score, average_precision_score
a['hour_f']=(pd.to_datetime(a.adjusted_craving_record_created,unit='s').dt.hour+pd.to_datetime(a.adjusted_craving_record_created,unit='s').dt.minute/60)
def feats(a,hist=False,sev=False,full=False,linear=False):
    X=pd.DataFrame(index=a.index)
    if full:
        for c in bins: X[c]=(a[c].astype(str)=='true').astype(int)
        X['ttfc']=a.time_to_first_cig.cat.codes
    else:
        for k in ['meal','coffee','alcohol','stress','morning','bored']: X['t_'+k]=(a.trig==k).astype(int)
    X['cpd']=a.cigs_per_day.astype(float).clip(0,60); X['wkend']=a.wkend
    X['log_quit']=np.log1p(a.h_quit)
    if linear:
        for k in (1,2): X[f's{k}']=np.sin(2*np.pi*k*a.hour_f/24); X[f'c{k}']=np.cos(2*np.pi*k*a.hour_f/24)
        X['log_quit2']=X.log_quit**2
    else: X['hour']=a.hour_f
    if hist:
        X['prev_y']=a.prev_y; X['log_n']=np.log1p(a.n_prev); X['rate_prev']=a.rate_prev
        X['log_clean']=np.log1p(a.h_clean); X['log_gap']=np.log1p(a.h_since_prev.fillna(a.h_quit)); X['first']=(a.n_prev==0).astype(int)
    if sev: X['sev']=a.sev
    return X
P=dict(objective='binary',learning_rate=0.03,num_leaves=15,min_child_samples=100,subsample=0.8,subsample_freq=1,colsample_bytree=0.8,reg_lambda=5,verbosity=-1,n_jobs=4,seed=SEED,deterministic=True,force_col_wise=True)
def fit_gbm(X,y,g,mono=None):
    p=dict(P); 
    if mono: p['monotone_constraints']=[1 if c in mono else 0 for c in X.columns]
    ds=lgb.Dataset(X,y,free_raw_data=False)
    inner=list(StratifiedGroupKFold(4,shuffle=True,random_state=SEED).split(X,y,g))
    cv=lgb.cv(p,ds,num_boost_round=1000,folds=inner,callbacks=[lgb.early_stopping(50,verbose=False)])
    n=len(cv['valid binary_logloss-mean']); return lgb.train(p,ds,num_boost_round=n),n
def fit_lr(X,y): return make_pipeline(StandardScaler(),LogisticRegression(C=1.0,max_iter=2000)).fit(X,y)
SPEC={'lr_A':dict(),'lr_B':dict(hist=True),'lr_C':dict(hist=True,sev=True),'gb_A':dict(),'gb_B':dict(hist=True),'gb_C':dict(hist=True,sev=True),'gb_Csev_only_A':dict(sev=True),'gb_D':dict(hist=True,sev=True,full=True)}
y=a.y.to_numpy(); g=a.account_id.astype(str).to_numpy()
outer=list(StratifiedGroupKFold(10,shuffle=True,random_state=SEED).split(a,y,g))
assert all(not set(g[tr])&set(g[te]) for tr,te in outer)
oof={}; rounds={}; t0=time.time()
def run(name,tr,te):
    s=SPEC[name]; lin=name.startswith('lr'); X=feats(a,linear=lin,**s)
    if lin: return fit_lr(X.iloc[tr],y[tr]).predict_proba(X.iloc[te])[:,1],None
    m,n=fit_gbm(X.iloc[tr],y[tr],g[tr],mono=['sev'] if s.get('sev') and not s.get('full') else None); return m.predict(X.iloc[te]),n
for name in SPEC:
    p=np.zeros(len(a)); ns=[]
    for tr,te in outer: p[te],n=run(name,tr,te); ns.append(n)
    oof[name]=p; rounds[name]=ns; print(name,round(roc_auc_score(y,p),4),ns if ns[0] else '',round(time.time()-t0),'s',flush=True)
pd.DataFrame(oof).to_pickle(W+'/.cache/oof.pkl')

# ── cell 5 · run_hr2b5y1rf3v362b5h00cb0bj5b · succeeded ─────────────────────────────────────────────
S={**{c:a[c].to_numpy(float) for c in ['r_ctx','r_prev','r_pts','r_pts_sev']},**oof}
uid,_=pd.factorize(g); nu=uid.max()+1
prep={}
for k,s in S.items():
    u,inv=np.unique(s,return_inverse=True); prep[k]=(inv,len(u))
def stats(k,w,frac=0.2):
    inv,m=prep[k]; p=np.bincount(inv,w*y,m); n=np.bincount(inv,w*(1-y),m); P_,N_=p.sum(),n.sum()
    auc=((np.cumsum(n)-n+0.5*n)*p).sum()/(P_*N_)
    tot=(p+n)[::-1]; c=np.cumsum(tot); B_=frac*c[-1]; before=c-tot
    take=np.clip((B_-before)/np.where(tot>0,tot,1),0,1); cap=(take*p[::-1]).sum()
    return auc,cap/P_,cap/B_
ones=np.ones(len(a)); point={k:stats(k,ones) for k in S}
nb=1000; bs={k:np.zeros((nb,3)) for k in S}; rb=np.random.default_rng(SEED)
for b in range(nb):
    w=np.bincount(rb.integers(0,nu,nu),minlength=nu)[uid].astype(float)
    for k in S: bs[k][b]=stats(k,w)
ci=lambda v:np.percentile(v,[2.5,97.5])
def within(k,minrec=2):
    df=pd.DataFrame({'u':uid,'s':S[k],'y':y}); o=[]; wt=[]
    for _,q in df.groupby('u'):
        if len(q)>=minrec and 0<q.y.sum()<len(q): o.append(roc_auc_score(q.y,q.s)); wt.append(q.y.sum()*(len(q)-q.y.sum()))
    return np.array(o),np.array(wt)
rows=[]
for k in S:
    A,C_,V=point[k]; w2,_=within(k,2); w20,_=within(k,20)
    rows.append(dict(score=k,auc=A,lo=ci(bs[k][:,0])[0],hi=ci(bs[k][:,0])[1],caught20=C_,c_lo=ci(bs[k][:,1])[0],c_hi=ci(bs[k][:,1])[1],ppv20=V,pr_auc=average_precision_score(y,S[k]),within_mean=w2.mean(),within_n=len(w2),within20_median=np.median(w20),within20_n=len(w20)))
res=pd.DataFrame(rows).set_index('score'); pd.set_option('display.width',220); print(res.round(3).to_string())
print('--- differences: AUC, caught in top 20%')
D=[('gb_A','r_ctx'),('lr_B','r_pts'),('gb_B','r_pts'),('gb_B','lr_B'),('lr_C','lr_B'),('gb_C','gb_B'),('r_pts_sev','r_pts'),('lr_C','r_pts_sev'),('gb_C','r_pts_sev'),('gb_Csev_only_A','gb_A'),('gb_D','gb_C')]
diff=[]
for m1,m0 in D:
    da=bs[m1]-bs[m0]; dp=np.array(point[m1])-np.array(point[m0]); diff.append(dict(a=m1,b=m0,dAUC=dp[0],lo=ci(da[:,0])[0],hi=ci(da[:,0])[1],dCaught=dp[1],c_lo=ci(da[:,1])[0],c_hi=ci(da[:,1])[1]))
diff=pd.DataFrame(diff); print(diff.round(3).to_string())
print('--- by amount of history (AUC)')
for lab,mk in {'first record':a.n_prev==0,'2nd-5th':a.n_prev.between(1,4),'6th+':a.n_prev>=5,'prev resisted or none':a.prev_y==0}.items():
    mk=mk.to_numpy(); print(lab,mk.sum(),int(y[mk].sum()),{k:round(roc_auc_score(y[mk],S[k][mk]),3) for k in ['r_ctx','r_pts','r_pts_sev','lr_A','gb_A','lr_B','gb_B','lr_C','gb_C']})
from sklearn.metrics import brier_score_loss
print('Brier',{k:round(brier_score_loss(y,oof[k]),4) for k in oof},'base',round(y.mean()*(1-y.mean()),4))
for k in ['lr_B','gb_B','gb_C']:
    q=pd.qcut(oof[k],10,labels=False,duplicates='drop'); print('calib',k,[(round(oof[k][q==i].mean(),3),round(y[q==i].mean(),3)) for i in range(q.max()+1)])
res.to_pickle(W+'/.cache/res.pkl'); diff.to_pickle(W+'/.cache/diff.pkl')

# ── cell 6 · run_fcceqtgndh0hwxr2wk8b75d1m8 · succeeded ─────────────────────────────────────────────
warnings.filterwarnings('ignore',category=FutureWarning)
def auc_ci(yv,scores,u,pairs,nb=1000,frac=.2):
    global y,prep
    keep_y,keep_p=y,prep; y=yv; prep={}
    for k,s in scores.items(): q,inv=np.unique(s,return_inverse=True); prep[k]=(inv,len(q))
    ui,_=pd.factorize(u); n=ui.max()+1; pt={k:np.array(stats(k,np.ones(len(yv)),frac)) for k in scores}; B_={k:np.zeros((nb,3)) for k in scores}; rr=np.random.default_rng(SEED)
    for b in range(nb):
        w=np.bincount(rr.integers(0,n,n),minlength=n)[ui].astype(float)
        for k in scores: B_[k][b]=stats(k,w,frac)
    y,prep=keep_y,keep_p
    f=lambda v:[round(float(z),3) for z in v]
    for k in scores: print('  ',k,'AUC',f([pt[k][0],*ci(B_[k][:,0])]),'caught20',f([pt[k][1],*ci(B_[k][:,1])]))
    for m1,m0 in pairs: print('   diff',m1,'-',m0,'AUC',f([pt[m1][0]-pt[m0][0],*ci(B_[m1][:,0]-B_[m0][:,0])]),'caught20',f([pt[m1][1]-pt[m0][1],*ci(B_[m1][:,1]-B_[m0][:,1])]))
rules=['r_ctx','r_pts','r_pts_sev']; prs=[('lr_B','r_pts'),('gb_B','r_pts'),('r_pts_sev','r_pts'),('lr_C','lr_B'),('gb_C','gb_B'),('gb_C','r_pts_sev')]
# 1) later users: train on users with earlier quit dates, test on the latest quarter
uq=a.groupby(g).adjusted_quit_date.first(); cut=uq.quantile(.75); late=(a.adjusted_quit_date>cut).to_numpy(); tr,te=np.where(~late)[0],np.where(late)[0]
print('later-users test: cut',pd.to_datetime(cut,unit='s').date(),'train users',len(set(g[tr])),'test users',len(set(g[te])),'test records',len(te),'smoked',y[te].sum(),round(y[te].mean(),4))
sc={k:S[k][te] for k in rules}; 
for k in ['lr_B','gb_B','lr_C','gb_C']: sc[k]=run(k,tr,te)[0]
auc_ci(y[te],sc,g[te],prs)
# 2) severity without the likely default (5) and the zeros
def cv_sub(names,mask,seed=SEED,k=5):
    idx=np.where(mask)[0]; out={n:np.zeros(len(idx)) for n in names}
    for a1,b1 in StratifiedGroupKFold(k,shuffle=True,random_state=seed).split(idx,y[idx],g[idx]):
        for n in names: out[n][b1]=run(n,idx[a1],idx[b1])[0]
    return idx,out
idx,o2=cv_sub(['lr_B','gb_B','lr_C','gb_C'],~a.sev.isin([0,5]).to_numpy())
print('severity 5 and 0 removed: records',len(idx),'smoked',y[idx].sum()); sc={**{k:S[k][idx] for k in rules},**o2}; auc_ci(y[idx],sc,g[idx],prs)
# 3) what carries the signal: history alone vs history + situation/time
Xh=feats(a,hist=True); Hcols=['prev_y','log_n','rate_prev','log_clean','log_gap','first']; h=np.zeros(len(a))
for a1,b1 in outer: h[b1]=fit_gbm(Xh.iloc[a1][Hcols],y[a1],g[a1])[0].predict(Xh.iloc[b1][Hcols])
S['gb_hist']=h; S['rate_prev']=a.rate_prev.to_numpy()
print('history only'); auc_ci(y,{k:S[k] for k in ['r_pts','rate_prev','gb_hist','gb_B']},g,[('gb_hist','r_pts'),('gb_B','gb_hist'),('rate_prev','r_pts')])
# 4) how much a record-level split flatters the full model
from sklearn.model_selection import StratifiedKFold
XD=feats(a,hist=True,sev=True,full=True); p=np.zeros(len(a))
for a1,b1 in StratifiedKFold(5,shuffle=True,random_state=SEED).split(XD,y): p[b1]=lgb.train(P,lgb.Dataset(XD.iloc[a1],y[a1]),500).predict(XD.iloc[b1])
print('full model, record-level split AUC',round(roc_auc_score(y,p),4),'user-level',round(roc_auc_score(y,oof['gb_D']),4))

# ── added by Claude Science, not run in the chat ──
# These cells ran in separate Python sessions. Each __variables__ call simulates a session switch by saving, clearing or restoring variables (keep and back are cell numbers).
# If you re-run this file, the working directory, global random seeds, open figures and library settings will still carry over between cells.
def __variables__(keep, names, back, saved={}):
    now = __import__("sys")._getframe(1).f_locals
    if keep:
        saved[keep] = {**now}
    for n in names.split():
        now.pop(n, None)
    now.update({**saved.pop(back, {}), **now})

# ── A separate Python from here: the variables above aren't in it ──
__variables__(keep=0, names="A W _ a b k lab m n oof p q r rb s u within y", back=0)

# ── cell 7 · run_vch4hzeqdcrpqvemw3xe05z31t · succeeded ─────────────────────────────────────────────
import os, numpy as np, pandas as pd
from scipy.stats import rankdata
W=os.environ['CS_WORKDIR']; a=pd.read_pickle(W+'/.cache/analysed.pkl'); o=pd.read_pickle(W+'/.cache/oof.pkl')
u=pd.factorize(a.account_id.astype(str))[0]; y=a.y.to_numpy()
def wauc(s,y,u):   # AUC inside each user who has both outcomes
    df=pd.DataFrame({'u':u,'s':s,'y':y}); df['r']=df.groupby('u').s.rank(); q=df.groupby('u').agg(n=('y','size'),p=('y','sum')); q['rs']=df[df.y==1].groupby('u').r.sum()
    q=q[(q.p>0)&(q.p<q.n)]; return ((q.rs-q.p*(q.p+1)/2)/(q.p*(q.n-q.p)))
rb=np.random.default_rng(1)
def line(lab,s,m=None):
    m=np.ones(len(a),bool) if m is None else m; v=wauc(np.asarray(s)[m],y[m],u[m]).to_numpy(); b=[rb.choice(v,len(v)).mean() for _ in range(2000)]
    print(f'{lab:42s} mean within-user AUC {v.mean():.3f} ({np.percentile(b,2.5):.3f}-{np.percentile(b,97.5):.3f}) users {len(v)}'); return v
no05=~a.sev.isin([0,5]).to_numpy()
line('situation+time, logistic',o.lr_A); line('situation+time, trees',o.gb_A); line('situation+time+severity, trees',o.gb_Csev_only_A)
line('severity alone',a.sev); line('severity alone, without 0 and 5',a.sev,no05); line('trees A, without 0 and 5',o.gb_A,no05); line('trees A+severity, without 0 and 5',o.gb_Csev_only_A,no05)
line('history+situation, trees',o.gb_B); line('history+situation+severity, trees',o.gb_C); line('past smoked share',a.rate_prev)
va=wauc(o.gb_A,y,u); vs=wauc(o.gb_Csev_only_A,y,u); dd=(vs-va).to_numpy(); b=[rb.choice(dd,len(dd)).mean() for _ in range(2000)]; print('severity gain within user',dd.mean().round(3),np.percentile(b,[2.5,97.5]).round(3))
# is ~0.48 for history the "no signal" value? shuffle outcomes inside each user, rebuild the past share, score again
nul=[]
for k in range(20):
    z=pd.DataFrame({'u':u,'y':y,'k':rb.random(len(y))}).sort_values(['u','k']).y.to_numpy(); dfz=pd.DataFrame({'u':np.sort(u),'y':z}); gz=dfz.groupby('u').y; n=gz.cumcount(); l=gz.cumsum()-dfz.y
    nul.append(wauc((l+.14)/(n+2),dfz.y.to_numpy(),dfz.u.to_numpy()).mean())
print('past share, outcomes shuffled inside user: within-user AUC',np.mean(nul).round(3))
# severity vs smoked rate, analysed records, and share of users' own smoked records
print(a.groupby('sev').y.agg(['size','mean']).round(3).T.to_string())
print(a[a.n_prev>0].assign(low=lambda x:x.sev<=4).groupby(['prev_y','low']).y.agg(['size','mean']).round(3).to_string())
# who holds the smoked records
s=a.groupby(u).y.agg(['size','sum']).sort_values('sum',ascending=False); print('top 1%/5% of users hold',(s['sum'].head(int(len(s)*.01)).sum()/s['sum'].sum()).round(3),(s['sum'].head(int(len(s)*.05)).sum()/s['sum'].sum()).round(3),'users with any smoked',(s['sum']>0).mean().round(3))

# ── A separate Python from here: the variables above aren't in it ──
__variables__(keep=0, names="W _ a bs cut diff k lab late m n nu o oof rb s t u vs w y", back=0)

# ── cell 8 · run_rt0mjvrg6jffyb2n6ytmf297rd · succeeded ─────────────────────────────────────────────
import os, numpy as np, pandas as pd
W=os.environ['CS_WORKDIR']; a=pd.read_pickle(W+'/.cache/analysed.pkl'); o=pd.read_pickle(W+'/.cache/oof.pkl')
u=pd.factorize(a.account_id.astype(str))[0]; y=a.y.to_numpy(); nu=u.max()+1
# three-step rule read off the data after the first comparison (so its own figures are not a blind test)
hi=((a.prev_y==1)|(a.sev>=8)).to_numpy(); lo=((a.prev_y==0)&(a.sev<=4)).to_numpy()
cut=a.groupby(u).adjusted_quit_date.first().quantile(.75); late=(a.adjusted_quit_date>cut).to_numpy()
for lab,m in {'all':np.ones(len(a),bool),'later users':late}.items():
    print(lab,'records',m.sum(),'smoked',y[m].sum())
    for t,k in {'strong':hi,'middle':~hi&~lo,'light':lo}.items(): print('  ',t,'share of records',(k&m).sum()/m.sum().round(3),'smoked rate',y[k&m].mean().round(4),'share of smoked',(y[k&m].sum()/y[m].sum()).round(3))
rb=np.random.default_rng(5); ks=['lr_A','gb_A','lr_B','gb_B','lr_C','gb_C']
sh=hi.mean(); shl=lo.mean(); H=np.column_stack([hi]+[o[k].to_numpy()>=np.quantile(o[k],1-sh) for k in ks]); L=np.column_stack([lo]+[o[k].to_numpy()<=np.quantile(o[k],shl) for k in ks])
names=['rule']+ks; U1=np.zeros((nu,len(names)));U2=U1.copy(); np.add.at(U1,u,H*y[:,None]); np.add.at(U2,u,L*y[:,None]); Yu=np.bincount(u,y,nu)
bs=np.array([(lambda w:np.r_[(w@U1)/(w@Yu),(w@U2)/(w@Yu)])(np.bincount(rb.integers(0,nu,nu),minlength=nu)) for _ in range(2000)]); pt=np.r_[U1.sum(0)/Yu.sum(),U2.sum(0)/Yu.sum()]; n=len(names)
print('same number of strong moments',round(sh,3),'and light moments',round(shl,3))
for i,k in enumerate(names):
    d1=np.percentile(bs[:,i]-bs[:,0],[2.5,97.5]).round(3); print(f'  {k:6s} smoked caught by strong {pt[i]:.3f} (diff vs rule {pt[i]-pt[0]:+.3f} {d1})  smoked missed in light {pt[n+i]:.4f} {np.percentile(bs[:,n+i],[2.5,97.5]).round(4)}')
print('strong moments per user with >=5 records: median share',pd.Series(hi).groupby(u).mean()[pd.Series(u).value_counts().sort_index()>=5].median())
g5=a.n_prev==0; print('first record only: rule strong share',hi[g5].mean().round(3),'caught',(y[g5&hi].sum()/y[g5].sum()).round(3), 'smoked rate strong/other', y[g5&hi].mean().round(3), y[g5&~hi].mean().round(3))

# ── A separate Python from here: the variables above aren't in it ──
__variables__(keep=0, names="V W _ a b c cut d g hi k late m n nu p q r raw rb s te tr u w within y", back=0)

# ── cell 9 · run_259r7fj4ywasvkfryxxggpta2c · succeeded ─────────────────────────────────────────────
import os, warnings, numpy as np, pandas as pd
warnings.filterwarnings('ignore',category=FutureWarning)
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.metrics import roc_auc_score
W=os.environ['CS_WORKDIR']; a=pd.read_pickle(W+'/.cache/analysed.pkl'); y=a.y.to_numpy(); g=a.account_id.astype(str).to_numpy(); u=pd.factorize(g)[0]; nu=u.max()+1
hr=pd.to_datetime(a.adjusted_craving_record_created,unit='s').dt.hour
X=pd.DataFrame({'prev_y':a.prev_y,'rate_prev':a.rate_prev,'log_clean':np.log1p(a.h_clean),'alcohol':(a.trig=='alcohol')*1,'stress':(a.trig=='stress')*1,'sev_mid':a.sev.between(5,7)*1,'sev_high':(a.sev>=8)*1,'sev':a.sev,
 'meal':(a.trig=='meal')*1,'coffee':(a.trig=='coffee')*1,'morning':(a.trig=='morning')*1,'bored':(a.trig=='bored')*1,'cpd':a.cigs_per_day.astype(float).clip(0,60),'wkend':a.wkend,'log_quit':np.log1p(a.h_quit),'log_quit2':np.log1p(a.h_quit)**2,
 'log_n':np.log1p(a.n_prev),'log_gap':np.log1p(a.h_since_prev.fillna(a.h_quit)),'first':(a.n_prev==0)*1,'s1':np.sin(2*np.pi*hr/24),'c1':np.cos(2*np.pi*hr/24),'s2':np.sin(4*np.pi*hr/24),'c2':np.cos(4*np.pi*hr/24)}).astype(float)
sit=['alcohol','stress','meal','coffee','morning','bored','cpd','wkend','log_quit','log_quit2','s1','c1','s2','c2']; his=['prev_y','rate_prev','log_clean','log_n','log_gap','first']
V={'situation':sit,'situation+sev 0-10':sit+['sev'],'situation+sev 3 steps':sit+['sev_mid','sev_high'],'full':sit+his,'full+sev 0-10':sit+his+['sev'],'full+sev 3 steps':sit+his+['sev_mid','sev_high'],
   'small':['prev_y','rate_prev','log_clean','alcohol','stress'],'small+sev 3 steps':['prev_y','rate_prev','log_clean','alcohol','stress','sev_mid','sev_high']}
m=lambda:make_pipeline(StandardScaler(),LogisticRegression(max_iter=2000))
folds=list(StratifiedGroupKFold(10,shuffle=True,random_state=20261229).split(a,y,g)); cut=a.groupby(g).adjusted_quit_date.first().quantile(.75); late=(a.adjusted_quit_date>cut).to_numpy()
def within(s):
    df=pd.DataFrame({'u':u,'s':s,'y':y}); df['r']=df.groupby('u').s.rank(); q=df.groupby('u').agg(n=('y','size'),p=('y','sum')); q['rs']=df[df.y==1].groupby('u').r.sum(); q=q[(q.p>0)&(q.p<q.n)]; return ((q.rs-q.p*(q.p+1)/2)/(q.p*(q.n-q.p))).mean()
O={}
hi=((a.prev_y==1)|(a.sev>=8)).to_numpy()
for k,c in V.items():
    p=np.zeros(len(a))
    for tr,te in folds: p[te]=m().fit(X.iloc[tr][c],y[tr]).predict_proba(X.iloc[te][c])[:,1]
    O[k]=p; pl=m().fit(X[~late][c],y[~late]).predict_proba(X[late][c])[:,1]
    st=p>=np.quantile(p,1-hi.mean()); t20=p>=np.quantile(p,.8)
    print(f"{k:24s} AUC {roc_auc_score(y,p):.3f} later users {roc_auc_score(y[late],pl):.3f} caught top20% {y[t20].sum()/y.sum():.3f} caught top40% {y[st].sum()/y.sum():.3f}"+(f" within-user {within(p):.3f}" if 'situation' in k else '')+f"  first record {roc_auc_score(y[a.n_prev==0],p[a.n_prev==0]):.3f}")
c=V['small+sev 3 steps']; f=m().fit(X[c],y); b=f[-1].coef_[0]/f[0].scale_; b0=f[-1].intercept_[0]-(b*f[0].mean_).sum(); print('small model, raw-unit weights',dict(zip(c,b.round(3))),'intercept',b0.round(3))
rb=np.random.default_rng(3); W_=[np.bincount(rb.integers(0,nu,nu),minlength=nu)[u] for _ in range(300)]
def d(k1,k0): v=[roc_auc_score(y,O[k1],sample_weight=w)-roc_auc_score(y,O[k0],sample_weight=w) for w in W_]; print('AUC',k1,'-',k0,round(roc_auc_score(y,O[k1])-roc_auc_score(y,O[k0]),4),np.percentile(v,[2.5,97.5]).round(4))
d('full+sev 3 steps','full'); d('full+sev 3 steps','small+sev 3 steps'); d('full+sev 0-10','full+sev 3 steps')
pd.DataFrame(O).to_pickle(W+'/.cache/oof_lr.pkl')

# ── A separate Python from here: the variables above aren't in it ──
__variables__(keep=0, names="A T W _ a b c f hi inv k last lo m n nu o oof p q r rb s sc st t u v w wauc y", back=0)

# ── cell 10 · run_qcabb2tg6p7qcaz8we0tf4q2w7 · succeeded ────────────────────────────────────────────
import os, numpy as np, pandas as pd, subprocess
print(subprocess.run("fc-list :lang=ko family file | head; ls /usr/share/fonts | head", shell=True, capture_output=True, text=True).stdout)
W=os.environ['CS_WORKDIR']; a=pd.read_pickle(W+'/.cache/analysed.pkl'); o=pd.read_pickle(W+'/.cache/oof.pkl'); o3=pd.read_pickle(W+'/.cache/oof_lr.pkl')
u=pd.factorize(a.account_id.astype(str))[0]; nu=u.max()+1; y=a.y.to_numpy()
# r_ctx/r_pts: points fixed in advance; others: out-of-fold scores of users the model never saw
sc={'rule: drinking + first week':a.r_ctx,'rule: + smoked last time':a.r_pts,'past smoked share only':a.rate_prev,'logistic, now available':o3['full'],'logistic + 3-step severity':o3['full+sev 3 steps'],'trees + severity':o.gb_C}
def cap(inv,m,w,f=.2):
    p=np.bincount(inv,w*y,m); t=np.bincount(inv,w,m)[::-1]; c=np.cumsum(t); take=np.clip((f*c[-1]-(c-t))/np.where(t>0,t,1),0,1); return (take*p[::-1]).sum()/p.sum()
rb=np.random.default_rng(11); Ws=[np.bincount(rb.integers(0,nu,nu),minlength=nu)[u].astype(float) for _ in range(1000)]
A=[]
for k,s in sc.items():
    q,inv=np.unique(np.asarray(s,float),return_inverse=True); b=[cap(inv,len(q),w) for w in Ws]; A.append((k,cap(inv,len(q),np.ones(len(y))),*np.percentile(b,[2.5,97.5])))
A=pd.DataFrame(A,columns=['score','v','lo','hi']); print(A.round(3).to_string())
def wauc(s):
    df=pd.DataFrame({'u':u,'s':np.asarray(s,float),'y':y}); df['r']=df.groupby('u').s.rank(); q=df.groupby('u').agg(n=('y','size'),p=('y','sum')); q['rs']=df[df.y==1].groupby('u').r.sum(); q=q[(q.p>0)&(q.p<q.n)]; return ((q.rs-q.p*(q.p+1)/2)/(q.p*(q.n-q.p))).to_numpy()
Bv={'situation + time':wauc(o3['situation']),'+ 3-step severity':wauc(o3['situation+sev 3 steps'])}
Bt=pd.DataFrame([(k,v.mean(),*np.percentile([rb.choice(v,len(v)).mean() for _ in range(2000)],[2.5,97.5]),len(v)) for k,v in Bv.items()],columns=['score','v','lo','hi','users']); print(Bt.round(3).to_string())
dv=Bv['+ 3-step severity']-Bv['situation + time']; print('gain',dv.mean().round(3),np.percentile([rb.choice(dv,len(dv)).mean() for _ in range(2000)],[2.5,97.5]).round(3))
st=pd.cut(a.sev,[-1,4,7,10],labels=['0-4','5-7','8-10']); T=a.groupby(st,observed=True).y.agg(['size','sum','mean']); print(T.round(4).to_string())
A.to_csv(W+'/.cache/figA.csv',index=False); Bt.to_csv(W+'/.cache/figB.csv',index=False)

# ── A separate Python from here: the variables above aren't in it ──
__variables__(keep=0, names="A B W a c i k l lab o r raw rb s t y", back=0)

# ── cell 11 · run_bfzv9zfnpy42mahkgz6cvy5tm7 · succeeded ────────────────────────────────────────────
import os, pandas as pd, matplotlib as mpl, matplotlib.pyplot as plt
from matplotlib import font_manager as fm
try:  # load Claude Science's figure helpers
    exec(open(os.environ["CS_PLUGINS"] + "/claude-science/skills/sci-core-figure-style/kernel.py", "rb").read())
except (KeyError, OSError):
    print("figure helpers not loaded")
    apply_figure_style = set_frame = panel_letter = goodness_arrow = check_figure = render_check = panel_crops = lambda *a, **k: {}
W=os.environ['CS_WORKDIR']; F=W+'/.cache/NanumGothic-Regular.ttf'   # from github.com/google/fonts, ofl/nanumgothic
if not os.path.exists(F):
    import urllib.request; urllib.request.urlretrieve('https://raw.githubusercontent.com/google/fonts/main/ofl/nanumgothic/NanumGothic-Regular.ttf',F)
fm.fontManager.addfont(F)
apply_figure_style(sizes=(11,10,9)); mpl.rcParams['font.family']=fm.FontProperties(fname=F).get_name(); mpl.rcParams['axes.unicode_minus']=False
A=pd.read_csv(W+'/.cache/figA.csv'); B=pd.read_csv(W+'/.cache/figB.csv')
la=['규칙: 술자리, 금연 첫 주','규칙: 위 두 가지 + 직전에 피움','지난 기록 중 피운 비율 하나','로지스틱 회귀 (지금 받는 항목)','로지스틱 회귀 + 욕구 세기 3단계','트리 모델 + 욕구 세기']
lb=['상황과 시간','상황과 시간 + 욕구 세기 3단계']
G,BL='#6B6B6B','#0B63CE'
fig,ax=plt.subplots(2,1,figsize=(6.4,5.2),layout='constrained',gridspec_kw={'height_ratios':[6,2.3]})
def dots(x,t,lab,focal,scale,ref,reft):
    for i,r in t.iterrows():
        c=BL if i==focal else G; x.plot([r.lo*scale,r.hi*scale],[i,i],color=c,lw=2.4 if i==focal else 1.6,zorder=2); x.plot(r.v*scale,i,'o' if i==focal else 's',color=c,ms=8 if i==focal else 6,zorder=3)
    x.set_yticks(range(len(t)),lab); x.set_ylim(len(t)-.5,-.6); x.axvline(ref,color='#9A9A9A',lw=1,ls=(0,(4,3)),zorder=1); x.grid(axis='x',color='#E6E6E6',lw=.7,zorder=0); x.set_axisbelow(True); x.tick_params(axis='y',length=0)
    x.annotate(reft,(ref,len(t)-.5),xytext=(5,5),textcoords='offset points',fontsize=9,color=G)
dots(ax[0],A,la,4,100,20,'무작위')
ax[0].set_xlim(0,100); ax[0].set_xticks(range(0,101,20)); ax[0].set_xlabel('실제로 피운 기록 가운데 잡아낸 비율 (%, 가로선은 95% 신뢰구간)'); ax[0].set_title('도움을 전체 기록의 20%에만 줄 때, 모델이 규칙보다 많이 잡아냄')
dots(ax[1],B,lb,1,1,.5,'무작위')
ax[1].set_xlim(.45,.8); ax[1].set_xticks([.5,.6,.7,.8]); ax[1].set_xlabel('한 사람의 기록 안에서 계산한 AUC (평균, 가로선은 95% 신뢰구간)'); ax[1].set_title('같은 사람의 위험한 순간은 세기를 물어야 더 잘 가려짐')
for x,l in zip(ax,'ab'): panel_letter(x,l,dx=-0.62,dy=1.03)
# Shows: Rules versus models for flagging smoking: dot plots with 95% intervals, share of smoked records caught and within-person AUC across, scores down. Logistic with 3-step severity catches 73.9%, the hand rule 53.4%.
# Changed: axis labels now say that the lines are 95% intervals.
# Methods:
# 1. Public Smoke Free craving records, without empty entries and entries within 5 minutes of the previous one.
# 2. Each model was scored only on people it had not been fitted to (10-fold split by person); rules had fixed points.
# 3. Top panel: records were ranked by score and the top 20% flagged; the dot is the share of smoked records among them, ties shared evenly.
# 4. Bottom panel: AUC computed inside each person who had both smoked and resisted, then averaged.
# 5. Lines are 95% bootstrap intervals from resampling people.
os.makedirs('figures',exist_ok=True); fig.savefig('figures/rule_vs_model.png')
check_figure(fig,'figures/rule_vs_model.png',final_width_in=6.4,min_pt=8); plt.close(fig)

