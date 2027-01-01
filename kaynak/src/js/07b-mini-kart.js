// ---------- saha mini kartı: sahanın göründüğü her yerde aynı kart ----------
// Üstte forma rengi + reyting, altta koyu zeminde SADECE SOYAD, altında küçük mevki etiketi. Boyut sahaya bağlıdır (CSS: --sw, cqw), sabit px yok.
// Kenar halkası tek renk skalası: 92+ altın, 88-91 mor, 84-87 yeşil, altı soluk (tier() ile liste ve saha aynı).
const sur = n => { const q = String(n==null?"":n).trim().split(/\s+/); return q.length>1 ? q.slice(1).join(" ") : q[0]; };
// aynı kadroda (aynı takım) aynı soyada sahip iki oyuncu: sahada baş harfle ayrılır ("Ş. Güneş" / "B. Güneş")
const dupSur = list => { const m = {}, d = new Set(); (list||[]).forEach(p=>{ if(!p||!p.n) return; const k = sur(p.n).toLowerCase(); (m[k] = m[k]||new Set()).add(p.n); }); Object.keys(m).forEach(k=>{ if (m[k].size>1) d.add(k); }); return d; };
const nmLen = s => s.length<=6 ? 1 : s.length<=8 ? 2 : s.length<=10 ? 3 : 4;
// iki forma rengi sahada karışacak kadar yakın mı
function renkYakin(a, b){ const q = h => { const n = parseInt(String(h).replace("#",""),16); return [n>>16&255, n>>8&255, n&255]; }, [x,y] = [q(a),q(b)];
  return Math.hypot((x[0]-y[0])*.55, (x[1]-y[1])*.77, (x[2]-y[2])*.33) < 32; }
function inkOn(c){
  let h = String(c||"").replace("#",""); if (h.length===3) h = h.split("").map(x=>x+x).join("");
  const n = parseInt(h,16); if (!/^[0-9a-fA-F]{6}$/.test(h)) return "#fff";
  const r=(n>>16)&255, g=(n>>8)&255, b=n&255;
  return (r*299+g*587+b*114)/1000 > 130 ? "#1d1200" : "#fff";
}
// AD ÜSTTE, SOYAD ALTTA: "Halil İbrahim / Akçay", "Pierre / van Hooijdonk". Soyad son kelime; önündeki van/de/el/aït gibi ekler soyada katılır.
const MK_EK = new Set(["van","von","de","da","das","do","dos","di","du","del","della","der","den","ter","le","la","el","al","bin","ben","aït","ait","mac"]);
const adSoyad = n => { const t = String(n==null?"":n).trim().split(/\s+/); if (t.length<2) return ["", t[0]||""];
  let i = t.length-2, s = t[t.length-1]; while (i>=1 && MK_EK.has(t[i].toLowerCase())){ s = t[i]+" "+s; i--; } return [t.slice(0,i+1).join(" "), s]; };
// sn: aynı soyadlı iki oyuncu varsa dışarıdan gelen ayırt edici ad ("Ş. Güneş"); ad satırı zaten tam adı gösterdiği için soyad satırı soyad kalır
function mkNm(n, sn){
  const [a, s] = adSoyad(n);
  return `<div class="mk-nm mk-2s" style="--la:${a.length};--ls:${s.length}" title="${esc(n)}">${a?`<span class="mk-ad">${esc(a)}</span>`:""}<span class="mk-sy">${esc(s)}</span></div>`;
}
// her satır kart genişliğine sığana kadar küçülür (en az 6,5px; sadece çok uzun soyadlarda); yazı tipi cihazdan cihaza değiştiği için ölçerek yapılır.
// sadece yeni eklenen kartlar ölçülür (maç ekranında her karede tüm kartları ölçmemek için), ekran dönünce/boyut değişince hepsi yeniden.
function mkFit(all){
  if (typeof document==="undefined" || typeof document.querySelectorAll!=="function") return;
  document.querySelectorAll(all ? ".mk-2s>span" : ".mk-2s>span:not([data-f])").forEach(e=>{
    const w = e.clientWidth; if (!w) return;            // görünmüyorsa sonra
    e.style.fontSize = ""; let fs = parseFloat(getComputedStyle(e).fontSize), k = 0;
    while (e.scrollWidth > w + 0.5 && fs > 6.5 && k++ < 10){ fs = Math.max(6.5, fs * Math.min(0.97, w / e.scrollWidth)); e.style.fontSize = fs.toFixed(2)+"px"; }
    e.setAttribute("data-f", "1");
  });
}
let MK_RAF = 0;
const mkFitSoon = all => { if (typeof requestAnimationFrame!=="function"){ mkFit(all); return; } if (MK_RAF) return; MK_RAF = requestAnimationFrame(()=>{ MK_RAF = 0; mkFit(all); }); };
if (typeof MutationObserver==="function" && typeof document!=="undefined" && document.body){
  new MutationObserver(()=>mkFitSoon(false)).observe(document.body, {childList:true, subtree:true});
  try { addEventListener("resize", ()=>{ MK_RAF && cancelAnimationFrame(MK_RAF); MK_RAF = 0; setTimeout(()=>mkFit(true), 60); }); } catch(e){}
  try { document.fonts && document.fonts.ready.then(()=>mkFit(true)); } catch(e){}
}
// o: {r: gösterilen reyting, rt: reyting yerine yazılacak metin (quiz), c: forma renkleri, drop: mevki dışı (kırmızı), pre: isim önü simge}
function miniKart(p, o){
  o = o || {};
  const c = o.c || kitC(p.team), r = o.r!=null ? o.r : p.r;
  let sn = sur(p.n); if (o.dup && o.dup.has(sn.toLowerCase()) && /\s/.test(String(p.n).trim())) sn = short(String(p.n).trim());
  return `<div class="mk ${o.rt!=null ? "rq" : tier(r)}" style="--c1:${c[0]};--c2:${c[1]};--ink:${inkOn(c[0])}"><div class="mk-top"><span class="mk-r ${o.drop?"drop":""}">${o.rt!=null ? esc(o.rt) : showR(r)}</span>${o.pre?`<span class="mk-bd">${o.pre}</span>`:""}</div>${mkNm(p.n, sn)}</div>`;
}
// cezalı (mevki dışı) kartta etiket kısalır ("SLB/O −4" yerine "SLB −4"): kart genişliğini aşmasın; tam ad title'da
const mkPos = (label, extra) => `<div class="mk-pos"${extra&&/\//.test(label)?` title="${esc(label)}"`:""}>${esc(extra ? String(label).split("/")[0] : label)}${extra||""}</div>`;

// skorbord takım adı: kelime ortasından kırılmaz; uzun tek kelime küçülür, çok uzunsa tek satırda ellipsis
function tnName(n){
  const w = String(n==null?"":n).trim().split(/\s+/), mx = Math.max(...w.map(x=>x.length));
  return `<span class="tn-n tn-s${mx>18?3:mx>14?2:mx>10?1:0} ${w.length>1 && mx<=14?"":"tn-1w"}">${esc(n)}</span>`;
}
