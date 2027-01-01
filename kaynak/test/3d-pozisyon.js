// 3D pozisyon kitabı: her pozisyon x sonuç, 200'er deneme. Oyuncu hızları insan sınırında, süreler artan, top yolu sağlam, gol içeride, aut dışarıda.
const fs=require("fs"),path=require("path"); const src=fs.readFileSync(path.join(__dirname,"../src/js/52c-3d-pozisyon.js"),"utf8"); const M=new Function(src+";return M3_POZ")();
let bad=new Set(),n=0; const L=52.5;
for (const id of [...M.liste,"ortakes","korneral","ofsayt","calimat","faul","kart","sakat"]) for (const k of ["goal","save","post","wide"]) { if (((M.KITAP[id]||{}).yok||[]).includes(k)) continue; for (let i=0;i<200;i++){ n++; const s=M.kur(id,k,Math.random);
  for (const w in s.P) for (let j=1;j<s.P[w].length;j++){ const a=s.P[w][j-1],b=s.P[w][j],d=b[0]-a[0]; if (d<=0) bad.add(`${id} ${w} süre sıfır`); else if (Math.hypot(b[1]-a[1],b[2]-a[2])/d>11) bad.add(`${id} ${w} çok hızlı`); }
  for (const b of s.B) if (!(b.t1>b.t0) || [...(b.a||[]),...(b.b||[])].some(x=>!isFinite(x))) bad.add(`${id} top yolu`);
  if (s.te>6) bad.add(`${id} uzun ${s.te}`);
  if (s.sut){ const [x,y,z]=s.to, ic=Math.abs(z)<3.66&&y<2.44; if (k==="goal"&&!(ic&&x>L)) bad.add(`${id} gol kalede değil`); if (k==="wide"&&ic&&x>=L) bad.add(`${id} aut kalede`); if (k==="save"&&!ic) bad.add(`${id} kurtarış kale dışında`); } } }
const q=()=>Math.random(); for (const t of ["GOL! X ağları sarstı","Kanattan ortayı yaptılar, X kafayı vurdu: GOL!","X uzaktan denedi, top dışarıda","X vole vurdu, top yandan auta"]){ const o={}; for (let i=0;i<300;i++) o[M.sec("wide",t,[],q)]=1; if (/kafa/.test(t)&&Object.keys(o).some(x=>!M.KITAP[x].kafa)) bad.add("kafa cümlesine ayakla vuruş"); if (/uzaktan/.test(t)&&Object.keys(o).join()!=="uzak") bad.add("uzak cümlesi"); if (/vole/.test(t)&&Object.keys(o).join()!=="vole") bad.add("vole cümlesi"); }
console.log(`${n} pozisyon denendi, sorun: ${bad.size}`); if (bad.size) console.log("HATA",[...bad].slice(0,20).join(" | "));
