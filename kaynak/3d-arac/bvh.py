import numpy as np,re
from scipy.spatial.transform import Rotation as Rt
def load(f):
    L=open('/home/claude/mocap/bvh/%s.bvh'%f).read().split('\n'); J=[];st=[];i=0
    while 'MOTION' not in L[i]:
        s=L[i].split()
        if s and s[0] in('ROOT','JOINT','End'): st.append(len(J)); J.append(dict(n=s[1] if s[0]!='End' else J[st[-2]]['n']+'_E',p=st[-2] if len(st)>1 else -1,ch=[]))
        elif s and s[0]=='OFFSET': J[st[-1]]['o']=np.array(list(map(float,s[1:4])))
        elif s and s[0]=='CHANNELS': J[st[-1]]['ch']=s[2:]
        elif s and s[0]=='}': st.pop()
        i+=1
    n=int(L[i+1].split()[1]); D=np.array([list(map(float,x.split())) for x in L[i+3:i+3+n]])[1:]  # ilk kare T duruşu
    D=D[::4]; fps=30.; G={};P={};c=0;off={};par={}
    for k,j in enumerate(J):
        m=len(j['ch']); d=D[:,c:c+m]; c+=m; off[j['n']]=j['o']; par[j['n']]=J[j['p']]['n'] if j['p']>=0 else None
        if m==6: pos=d[:,:3]; r=Rt.from_euler('ZYX',d[:,3:],degrees=True); G[j['n']]=r; P[j['n']]=pos
        else:
            q=J[j['p']]['n']; P[j['n']]=P[q]+G[q].apply(np.tile(j['o'],(len(D),1))); G[j['n']]=G[q]*Rt.from_euler('ZYX',d,degrees=True) if m==3 else G[q]
    return dict(G=G,P=P,off=off,par=par,n=len(D))
S=.0564*1.0 # cm ölçeği yaklaşık: 1 birim ~5.64 cm
