// ---------- saha mini kartı: sahanın göründüğü her yerde aynı kart ----------
// Üstte forma rengi + reyting, altta koyu zeminde SADECE SOYAD, altında küçük mevki etiketi. Boyut sahaya bağlıdır (CSS: --sw, cqw), sabit px yok.
// Kenar halkası tek renk skalası: 92+ altın, 88-91 mor, 84-87 yeşil, altı soluk (tier() ile liste ve saha aynı).
const sur = n => { const q = String(n==null?"":n).trim().split(/\s+/); return q.length>1 ? q.slice(1).join(" ") : q[0]; };
const nmLen = s => s.length<=6 ? 1 : s.length<=8 ? 2 : s.length<=10 ? 3 : 4;
function inkOn(c){
  let h = String(c||"").replace("#",""); if (h.length===3) h = h.split("").map(x=>x+x).join("");
  const n = parseInt(h,16); if (!/^[0-9a-fA-F]{6}$/.test(h)) return "#fff";
  const r=(n>>16)&255, g=(n>>8)&255, b=n&255;
  return (r*299+g*587+b*114)/1000 > 150 ? "#1d1200" : "#fff";
}
// o: {r: gösterilen reyting, rt: reyting yerine yazılacak metin (quiz), c: forma renkleri, drop: mevki dışı (kırmızı), pre: isim önü simge}
function miniKart(p, o){
  o = o || {};
  const c = o.c || kitC(p.team), r = o.r!=null ? o.r : p.r, sn = sur(p.n);
  return `<div class="mk ${o.rt!=null ? "rq" : tier(r)}" style="--c1:${c[0]};--c2:${c[1]};--ink:${inkOn(c[0])}"><div class="mk-top"><span class="mk-r ${o.drop?"drop":""}">${o.rt!=null ? esc(o.rt) : showR(r)}</span>${o.pre?`<span class="mk-bd">${o.pre}</span>`:""}</div><div class="mk-nm mk-l${nmLen(sn)}" title="${esc(p.n)}">${esc(sn)}</div></div>`;
}
const mkPos = (label, extra) => `<div class="mk-pos">${esc(label)}${extra||""}</div>`;

// skorbord takım adı: kelime ortasından kırılmaz; uzun tek kelime küçülür, çok uzunsa tek satırda ellipsis
function tnName(n){
  const w = String(n==null?"":n).trim().split(/\s+/), mx = Math.max(...w.map(x=>x.length));
  return `<span class="tn-n tn-s${mx>18?3:mx>14?2:mx>10?1:0} ${w.length>1 && mx<=14?"":"tn-1w"}">${esc(n)}</span>`;
}
