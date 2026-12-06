// ---------- saha mini kartı: sahanın göründüğü her yerde aynı kart ----------
// Üstte forma rengi + reyting, altta koyu zeminde SADECE SOYAD, altında küçük mevki etiketi. Boyut sahaya bağlıdır (CSS: --sw, cqw), sabit px yok.
// Kenar halkası tek renk skalası: 92+ altın, 88-91 mor, 84-87 yeşil, altı soluk (tier() ile liste ve saha aynı).
const sur = n => { const q = String(n==null?"":n).trim().split(/\s+/); return q.length>1 ? q.slice(1).join(" ") : q[0]; };
// aynı kadroda (aynı takım) aynı soyada sahip iki oyuncu: sahada baş harfle ayrılır ("Ş. Güneş" / "B. Güneş")
const dupSur = list => { const m = {}, d = new Set(); (list||[]).forEach(p=>{ if(!p||!p.n) return; const k = sur(p.n).toLowerCase(); (m[k] = m[k]||new Set()).add(p.n); }); Object.keys(m).forEach(k=>{ if (m[k].size>1) d.add(k); }); return d; };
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
  const c = o.c || kitC(p.team), r = o.r!=null ? o.r : p.r;
  let sn = sur(p.n); if (o.dup && o.dup.has(sn.toLowerCase()) && /\s/.test(String(p.n).trim())) sn = short(String(p.n).trim());
  return `<div class="mk ${o.rt!=null ? "rq" : tier(r)}" style="--c1:${c[0]};--c2:${c[1]};--ink:${inkOn(c[0])}"><div class="mk-top"><span class="mk-r ${o.drop?"drop":""}">${o.rt!=null ? esc(o.rt) : showR(r)}</span>${o.pre?`<span class="mk-bd">${o.pre}</span>`:""}</div><div class="mk-nm mk-l${nmLen(sn)}" title="${esc(p.n)}">${esc(sn)}</div></div>`;
}
// cezalı (mevki dışı) kartta etiket kısalır ("SLB/O −4" yerine "SLB −4"): kart genişliğini aşmasın; tam ad title'da
const mkPos = (label, extra) => `<div class="mk-pos"${extra&&/\//.test(label)?` title="${esc(label)}"`:""}>${esc(extra ? String(label).split("/")[0] : label)}${extra||""}</div>`;

// skorbord takım adı: kelime ortasından kırılmaz; uzun tek kelime küçülür, çok uzunsa tek satırda ellipsis
function tnName(n){
  const w = String(n==null?"":n).trim().split(/\s+/), mx = Math.max(...w.map(x=>x.length));
  return `<span class="tn-n tn-s${mx>18?3:mx>14?2:mx>10?1:0} ${w.length>1 && mx<=14?"":"tn-1w"}">${esc(n)}</span>`;
}
