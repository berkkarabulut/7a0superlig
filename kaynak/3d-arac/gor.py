import sys; from bvh import *; from PIL import Image,ImageDraw
def sheet(items,out,cols=12,W=150,H=170):
    im=Image.new('RGB',(cols*W,len(items)*H),'white'); d=ImageDraw.Draw(im)
    for r,(n,a,b) in enumerate(items):
        c=load(n);P=c['P'];b=min(b,c['n']-1); h0=P['Hips'][a]
        f=P['Hips'][min(b,c['n']-1)]-h0; 
        # yandan: kalçanın ilk bakış yönüne dik
        fw=c['G']['Hips'][a].apply([0,0,1]); fw[1]=0; fw/=np.linalg.norm(fw); rt=np.array([fw[2],0,-fw[0]])
        for k in range(cols):
            t=int(a+(b-a)*k/(cols-1)); h=P['Hips'][t]
            for j,p in c['par'].items():
                if not p or 'Thumb' in j or 'Finger' in j or 'Hand' in j and 'Index' in j: continue
                q=[]
                for z in(p,j):
                    e=P[z][t]-h; q.append((k*W+W/2+(e@fw)*4+(e@rt)*1.5, r*H+H-10-P[z][t][1]*4))
                d.line(q,fill='red' if j.startswith('Right') or j.startswith('RH') else 'blue' if j.startswith('Left') else 'black',width=3)
            d.text((k*W+3,r*H+3),'%s %d'%(n,t),fill='black')
    im.save(out)
if __name__=='__main__':
    sheet([('10_01',125,165),('10_02',62,102),('10_03',8,48),('10_05',50,90),('10_06',78,118),('11_01',76,120),('74_05',20,60)],'/tmp/s1.png')
    sheet([('75_16',35,80),('13_39',35,80),('16_03',35,80),('127_23',20,70),('127_13',5,46),('127_19',20,95),('16_57',0,60)],'/tmp/s2.png')
    sheet([('90_16',80,180),('111_06',30,300),('49_04',15,62),('104_53',0,74),('104_56',0,90),('124_12',100,300),('78_02',0,69)],'/tmp/s3.png')
