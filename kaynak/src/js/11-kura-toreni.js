// ---------- kura töreni ----------
function drawCeremony(title, note, items, doneTxt, onDone){
  toTop();
  let k=0, busy=false;
  const nm = t => esc(t.season.slice(2)+" "+t.team);
  const resHTML = r => Array.isArray(r) ? `${kit(r[0].team)}${nm(r[0])} <span class="mut">–</span> ${kit(r[1].team)}${nm(r[1])}` : `${kit(r.team)}${nm(r)}${coachOf(r)?`<div class="mut" style="font-size:12px;font-weight:500">TD: ${esc(coachOf(r))}</div>`:""}`;
  // Hızlı mod: ANINDA hızı, hareket azaltma tercihi, Son 16 (çok top) ya da kurayı daha önce görmüş oyuncu.
  // Sonuçlar (items[i].res) önceden belli: animasyon sadece görseldir, hiç rastgele sayı çekmez (kura/seed akışına dokunmaz).
  const seen = (typeof store!=="undefined" && store.get) ? +store.get("kura_say", 0) || 0 : 0;
  const reduced = (() => { try { return typeof matchMedia==="function" && matchMedia("(prefers-reduced-motion: reduce)").matches; } catch(e){ return false; } })();
  const quick = SPEEDS[S.speed]===0 || reduced || items.length>3 || seen>=1;
  const withJar = items.length<=3;   // grup kurası: üç torba
  if (withJar && typeof store!=="undefined" && store.set) store.set("kura_say", seen+1);
  const jar = it => `<div class="kz" aria-hidden="true"><div class="kz-jar">${[0,1,2,3,4].map(j=>{ const t = it.pool[(j*3+1)%it.pool.length], c = t ? kitC(t.team) : ["#c9a3e0","#5a2a7a"]; return `<i class="kz-b" style="--c:${c[0]};--l:${6+j*13}px;--d:${-j*.27}s"></i>`; }).join("")}</div></div>`;
  $("play").innerHTML = `<div class="pathbar">${exitBtn("Turnuvan başlamadan bitecek, kurduğun kadro kaybolur.")}</div><div class="card kura"><h1>🎱 ${esc(title)}</h1><p class="mut">${esc(note)}</p>
    <div class="pots">${items.map((it,i)=>`<div class="pot ${it.big?"big":""}"><div class="ph">${esc(it.label)}</div><div class="ball" id="ball${i}">${withJar?`${jar(it)}<div class="kz-name" id="kzn${i}">?</div>`:`<span class="q">?</span>`}</div></div>`).join("")}</div>
    <div class="row" style="margin-top:14px" id="kbtns"><button class="btn" id="kdraw">🎱 Top çek</button><button class="btn ghost" id="kskip">Kurayı atla</button></div></div>`;
  let skipNow = false;
  const reveal = async (i, fast) => { const b=$("ball"+i), it=items[i]; b.classList.add("spin");
    if (!fast && !skipNow){
      b.classList.add("kz-shake");   // torba sallanır, adlar akar: ilk seferde ~0,95 sn, hızlı modda ~0,35 sn
      const n = quick ? 7 : 15, nmEl = $("kzn"+i);
      for (let j=0;j<n && !skipNow;j++){ const t=it.pool[(i*5+j*7)%it.pool.length]; const h=`<span class="roll">${kit(t.team)}${nm(t)}</span>`; if (withJar && nmEl) nmEl.innerHTML=h; else b.innerHTML=h; await sleep(quick?50:62); }
      b.classList.remove("kz-shake");
    }
    b.classList.remove("spin"); b.classList.add("rev"); b.innerHTML = resHTML(it.res); };
  const done = () => { $("kbtns").innerHTML = `<button class="btn gold" id="kgo">${esc(doneTxt)} ▶</button>`; $("kgo").onclick = onDone; };
  const rest = async () => { while (k<items.length) await reveal(k++, true); done(); };
  $("kdraw").onclick = async () => { if (busy || skipNow) return; busy=true; await reveal(k++, false); busy=false; if (skipNow) return rest(); if (k>=items.length) done(); };
  // Atla: animasyon sürüyorsa hemen keser (sonuçlar zaten belli), kalan toplar anında açılır
  $("kskip").onclick = async () => { skipNow = true; if (busy) return; busy = true; await rest(); busy = false; };
}
