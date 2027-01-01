# Gerçek boylar: Wikidata (CC0), 1 Ocak 2027'de çekildi. Ada göre sıralı listedeki her harf bir boy (A=155), - bilinmiyor.
import json,os
K=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V=r'''V-^`RS^\-SVNd-\-_-dZW--U[-W--b^------]JgSb-N[
U\ghcX---W^--`U``--[]ST-bWl--eY][bZgda-Zc_\`Q
_--^-YdXVa]UX-^-`--YadfjX^--VSaTY`-----a-\-U`
Ze--]-U^Ka`VTdZeS-`----ZUScWf--b--[X-\-[--U`\
---NQ----Sd]dZ-f-gcSe-]^Z]_]b-a--]Z\^[^dNfbYS
U-b-c^gdchWN--cYYbSP--b]-UX-^-^`-TZcO-X[d^-Yb
VgR_a_]V-jTdXVZ-__Wf-aefX\Ua]P\TMNVV--R_T^-a-
`P--UeZ--X-----\ZV]-_ji-_e--]-bZ---U[---eZXR-
--YZ]T-e]-Z---\-^--[-h[_^^-^WP[\OXV--ad-WSQgV
Z[S-Tb-XacR\----Y-TUgP^ObT\--Vh^]V-_-^Vf^--Xe
Z`]-----X]-^^-`XZa^_----_W----ZU]`e^]-a--\U_X
U`_-[^KaU`W-Zie^---m^gUcaZXh^-X_bWbbZb^a]U`R-
P-[_T-R^We----\^---V-----X\---b-gUS_-Q---dZ-_
--U\--\--d-_VRV-Yb]Ze--V--V\ab_NRaj--aX----X-
]-X_QVh_-_eR\c^]b]Wcb^dZZfQWe[Y-\M-_\V[g]-Xi-
----cZ-[]_M---U---jT-b]SZ-`------c-U_`X^\bW--
cNY[-a-a--YU[_cZf--U--^^R-XZ-U-V-\a--e-c---Y-
^-P--Q\-UZS_-\--Z-X--_]d-U-U[O^_--WV[]Oa-d\-S
W[UZf_[_-a--Y--Z-U]----bf--`\ZX]-]ZP-]`pZ--Z-
[gR]UY\W-b--\_-S---Z\f\-P-]--gcVU__VT_-N\Y]Re
Pb]dVRde`-[_f`-T-R-PX---bZ-dY^X\---XT-----^-\
a\X-]\^NdS`^]WWV-S-S_Ue[\[-Vd^-`Ra--\-X]_Z-Y-
Z---ZabWX-aP-[X----P\-^Z-Z-b-XVdf-da-__afYbX_
][_U--ZV-\-d----WZ-T--ch-X^XeXW-Z]eZUh-_X`_`-
^UaYb-ee--T-X^Z-PbdZ[kZhf`-]Yd----W-]W^bYS_--
N-bP----Y----\---Va-]_-`_USeb`---V------\-[`[
`[--]Y--Z-_U-d-^ZX--gU------VX-]----[-XY-----'''.replace('\n','')
N=set()
def y(o):
    if isinstance(o,dict):
        if 'n' in o and (o.get('r') or o.get('p')): N.add(o['n'])
        for v in o.values(): y(v)
    elif isinstance(o,list):
        for v in o: y(v)
for f in('data4.json','guncel.json'): y(json.load(open(os.path.join(K,f))))
N=sorted(N)
if __name__=='__main__':
    assert len(N)==len(V)==1215,(len(N),len(V)); G={}
    for n,c in zip(N,V):
        if c!='-': G.setdefault(ord(c)-65+155,[]).append(n)
    s=';'.join(f"{b}:{'|'.join(G[b])}" for b in sorted(G))
    open(os.path.join(K,'src/js/52d-3d-boylar.js'),'w').write('// ---------- 3D maç: topçuların gerçek boyları (Wikidata, CC0; 3d-arac/boylar.py üretir, elle düzenlenmez) ----------\nconst M3_BOY = (() => { const o = {}; '+json.dumps(s,ensure_ascii=False)+'.split(";").forEach(g=>{ const i = g.indexOf(":"); g.slice(i+1).split("|").forEach(n=>{ o[n] = +g.slice(0,i); }); }); return o; })();\n')
    for b in (min(G),max(G)-1,max(G)): print(b,G.get(b))
    d=dict(zip(N,V)); print(sum(c!='-' for c in V),{n:ord(d[n])+90 for n in('Hakan Şükür','Wesley Sneijder','Victor Osimhen','Gheorghe Hagi','Roberto Carlos','Fernando Muslera') if d[n]!='-'})
