// ---------- gol anı: skor tabelası vurgusu + golcü mini kartı (yaklaşık 1,3 sn) ----------
// Maç ekranında gol olunca (15-mac-ekrani-devre-arasi.js, goalFx'in yanında) çağrılır. ANINDA hızında ve DOM yokken hiçbir şey yapmaz.
// Mevcut gol sesi (sfx("goal")) ve "GOL!" yazısı (goalFx) aynen çalışır; bu sadece üstüne görsel bir an ekler. Rastgele sayı çekmez.
const GOL_ANI_MS = 1300;
function golAni(e, o){
  try {
    if (typeof document==="undefined" || typeof document.querySelector!=="function" || typeof document.createElement!=="function") return;
    if (!e || !e.p || !SPEEDS[S.speed]) return;
    const sc = document.querySelector("#play .score"), host = sc && sc.parentElement; if (!sc || !host) return;
    const mine = e.side===0, c = mine ? undefined : kitC(o.t.team);
    host.querySelectorAll(".ga").forEach(x=>x.remove());
    const d = document.createElement("div"); d.className = "ga "+(mine?"ga-me":"ga-op"); d.setAttribute("aria-hidden","true");
    d.innerHTML = `<div class="ga-k">${miniKart(e.p, {r:e.p.r, c})}</div><div class="ga-t"><b>${mine?"GOL!":"GOL…"}</b><span class="ga-n">${esc(short(e.p.n))}</span><small>${e.m>90?"U"+e.m:e.m}'${e.pen?" · ⚽":""}</small>${e.a?`<small class="ga-a"><span>Asist:</span> <span>${esc(short(e.a.n))}</span></small>`:""}</div>`;
    host.classList.add("ga-host"); host.appendChild(d);
    // skor tabelasının ve (varsa) atak barının ALTINA yerleş: hiçbirinin üstüne binmesin
    const hr = host.getBoundingClientRect(); let alt = sc.offsetHeight ? sc.getBoundingClientRect().bottom : hr.top; // 3D açıkken telefonda tabela gizli
    host.querySelectorAll(".atk, .am-q").forEach(x => { const r = x.getBoundingClientRect(); if (r.height && r.top < alt + 60) alt = Math.max(alt, r.bottom); });
    d.style.top = (alt - hr.top + 6) + "px";
    sc.classList.remove("ga-hl-me","ga-hl-op"); void sc.offsetWidth; sc.classList.add(mine?"ga-hl-me":"ga-hl-op");
    setTimeout(() => { d.remove(); sc.classList.remove("ga-hl-me","ga-hl-op"); }, GOL_ANI_MS);
  } catch(err){}
}
