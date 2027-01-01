from bvh import *; import json,base64
# kendi iskeletim (52b ile aynı)
BN=[[0,.95,0,-1],[0,1.03,0,0],[0,1.5,0,1],[.215,1.42,0,1],[.245,1.14,0,3],[-.215,1.42,0,1],[-.245,1.14,0,5],[.1,.9,0,0],[.1,.5,0,7],[-.1,.9,0,0],[-.1,.5,0,9],[.1,.1,0,8],[-.1,.1,0,10]]
MC=['Hips','Spine1','Head','LeftArm','LeftForeArm','RightArm','RightForeArm','LeftUpLeg','LeftLeg','RightUpLeg','RightLeg','LeftFoot','RightFoot']
CH={3:('LeftForeArm',(.03,-.28,0)),4:('LeftHand',(.0,-1,0)),5:('RightForeArm',(-.03,-.28,0)),6:('RightHand',(0,-1,0)),7:('LeftLeg',(0,-1,0)),8:('LeftFoot',(0,-1,0)),9:('RightLeg',(0,-1,0)),10:('RightFoot',(0,-1,0)),11:('LeftToeBase',(0,-.05,.12)),12:('RightToeBase',(0,-.05,.12))}
def al(a,b):
    a=np.array(a,float);b=np.array(b,float);a/=np.linalg.norm(a);b/=np.linalg.norm(b);v=np.cross(a,b);s=np.linalg.norm(v);c=a@b
    return Rt.identity() if s<1e-6 else Rt.from_rotvec(v/s*np.arctan2(s,c))
def glob(c,a,b,step=1):
    ix=np.arange(a,b+1e-6,step); i0=np.floor(ix).astype(int)
    G=[]
    for k,m in enumerate(MC):
        C=al(CH[k][1],c['off'][CH[k][0]]) if k in CH else Rt.identity()
        G.append(c['G'][m][ix.round().astype(int)]*C)
    P=c['P']; rt=P['Hips'][ix.round().astype(int)]*S
    low=np.min([P[x][ix.round().astype(int)][:,1]*S for x in('LeftToeBase','RightToeBase')]+[P[x][ix.round().astype(int)][:,1]*S-.05 for x in('LeftFoot','RightFoot')],axis=0)
    return G,rt,low
def fk(G):
    n=len(G[0]); Q=[None]*13; off=np.array([[b[j]-(BN[b[3]][j] if b[3]>=0 else 0) for j in range(3)] for b in BN]); Q[0]=np.zeros((n,3))
    for k in range(1,13): p=BN[k][3]; Q[k]=Q[p]+G[p].apply(np.tile(off[k],(n,1)))
    toe=[Q[11]+G[11].apply([0,-.07,.13]),Q[12]+G[12].apply([0,-.07,.13])]; heel=[Q[11]+G[11].apply([0,-.085,-.05]),Q[12]+G[12].apply([0,-.085,-.05])]
    return Q,toe,heel
def yaw(G,rt,d):
    a=np.arctan2(d[0],d[2]); R=Rt.from_euler('y',-a); return [R*g for g in G],R.apply(rt)
def smooth(x,k=1): return x
out={}
def yaz(name,G,rt,low,ct=None,loop=False,stride=None):
    Q,toe,heel=fk(G); mn=np.min([toe[0][:,1],toe[1][:,1],heel[0][:,1],heel[1][:,1]],axis=0)
    base=np.percentile(low,8) if name not in('dus','kalk') else 0
    y=np.maximum(0,low-base)*.95-mn
    if name in('dus','kalk'): y=np.where(mn<-.45, y, rt[:,1]*.95+.03)
    n=len(G[0]); L=[]
    for k in range(13): p=BN[k][3]; q=(G[p].inv()*G[k] if p>=0 else G[k]).as_quat(); q*=np.where(q[:,3:]<0,-1,1); L.append(q)
    L=np.array(L).transpose(1,0,2); i=ct if ct is not None else 0
    r=np.stack([rt[:,0]-rt[i,0],y,rt[:,2]-rt[i,2]],1)
    o=dict(n=n,q=base64.b64encode((L[:,:,:3]*32767).round().astype('<i2').tobytes()).decode(),r=base64.b64encode((r*1000).round().astype('<i2').tobytes()).decode())
    if ct is not None: f=(Q[12]+G[12].apply([0,-.03,.1]))[ct]; o.update(c=ct,f=[round(float(f[0]),3),round(float(f[1]+y[ct]),3),round(float(f[2]),3)])
    if stride: o['s']=round(float(stride),3)
    out[name]=o; print(name,n,'temas',o.get('c'),o.get('f'),'adım',stride,'y %.2f-%.2f'%(y.min(),y.max()),'yol z %.2f..%.2f x %.2f..%.2f'%(r[:,2].min(),r[:,2].max(),r[:,0].min(),r[:,0].max()))
def blend(Ga,Gb,w): # iki dizi arası
    from scipy.spatial.transform import Slerp
    r=[]
    for a,b in zip(Ga,Gb): d=(a.inv()*b).as_rotvec(); r.append(a*Rt.from_rotvec(d*w[:,None]))
    return r
def loop(name,f,a0=0,N=24):
    c=load(f); P=c['P']; n=c['n']; fw=P['Hips'][-1]-P['Hips'][0]; fw[1]=0; u=fw/np.linalg.norm(fw)
    pk=[];sh=0
    for sh,ft in((0,'LeftFoot'),(N//2,'RightFoot')):
        if len(pk)>1: sh=0; break
        x=(P[ft]-P['Hips'])@u; pk=[i for i in range(1,n-1) if x[i]>=x[i-1] and x[i]>x[i+1] and x[i]>x.max()*.6]
        if len(pk)>1: break
    a,b=pk[0],pk[1]; T=b-a; G,rt,low=glob(c,a,b,T/N); G,rt=yaw(G,rt,P['Hips'][b]-P['Hips'][a])
    s=np.linalg.norm((P['Hips'][b]-P['Hips'][a])[[0,2]])*S
    # döngüyü kapat: farkı kareler boyunca dağıt
    w=np.linspace(0,1,N+1); G=[g*Rt.from_rotvec((g[-1].inv()*g[0]).as_rotvec()[None]*w[:,None]) for g in G]; low=low+(low[0]-low[-1])*w
    G=[g[:-1] for g in G]; G=[Rt.concatenate([g[sh:],g[:sh]]) if sh else g for g in G]; low=np.append(np.roll(low[:-1],-sh),0); rt=np.vstack([np.roll(rt[:-1],-sh,axis=0),rt[-1:]]); r=np.zeros((N,3)); r[:,1]=rt[:-1,1]; yaz(name,G,r,low[:-1],stride=s); print('   periyot',T/30,'hız',s/(T/30),pk)
def shot(name,f,a,b,ct=None,foot='RightFoot',yon=None,step=1):
    c=load(f); P=c['P']; G,rt,low=glob(c,a,b,step)
    if yon is None:
        d=P[foot][ct+4]-P[foot][ct-2]
    elif yon=='hips': d=P['Hips'][b]-P['Hips'][a]
    else: d=c['G']['Hips'][a].apply([0,0,1])
    G,rt=yaw(G,rt,d); yaz(name,G,rt,low,ct-a if ct is not None else None)
loop('yuru','35_01'); loop('tirisl','35_17'); loop('kos','16_45'); loop('depar','78_12')
c=load('113_21'); 
shot('dur','113_21',60,100,yon='bak',step=4); 
shot('vur1','10_05',60,94,75); shot('vur2','11_01',86,118,102); shot('vur3','10_02',74,104,88); shot('pas','10_01',140,166,150)
shot('vole','75_16',47,74,60); shot('kafa','13_39',33,70,46,yon='bak'); shot('kafa2','49_04',33,60,45,yon='hips'); shot('feyk','127_13',10,40,yon='hips'); shot('dus','127_23',10,64,yon='hips'); shot('kalk','111_06',195,330,yon='bak',step=3)
# kalkışı 3'te bire seyrelt
import sys
s=json.dumps(out,separators=(',',':')); open('hareket.json','w').write(s); print(len(s))
