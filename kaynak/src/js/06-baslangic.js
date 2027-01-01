// ---------- başlangıç ----------
let S = { mode:"solo", form:"4-3-3", style:"Dengeli", almanac:false, speed:"Normal" };
function renderStart(){
  if (S.sl) return renderSLSetup(); // SL modunda "baştan kur / yeni kadro" SL kurulum ekranına döner
  if (S.homePick || S.challenge) return renderSetupPage(); // mod seçildiyse kurulum ayrı sayfa
  NAV.length = 0; navPush("home", () => { S.homePick=false; S.challenge=null; S.sl=false; S.santraOn=false; renderStart(); });
  RNG = Math.random;
  const seasons = Object.keys(DATA);
  const daily = store.get("daily:"+todayKey(), null);
  const sum = I3(`${seasons.length} sezon · ${POOL.length} takım · ${POOL.reduce((a,t)=>a+t.players.length,0)} oyuncu`, `${seasons.length} seasons · ${POOL.length} teams · ${POOL.reduce((a,t)=>a+t.players.length,0)} players`, `${seasons.length} temporadas · ${POOL.length} equipos · ${POOL.reduce((a,t)=>a+t.players.length,0)} jugadores`);
  $("play").innerHTML = `
    ${kayitBanner()}
    <section class="am-hero">
      <h1>${getTeam()?`${esc(myName())}, efsane 11'ini kur, 7-0 yap.`:"Efsane 11'ini kur, 7-0 yap."}</h1>
      <p class="am-goal">Her sezondan bir oyuncu çek, efsane 11'ini kur, 7 maçta 7 galibiyet al.</p>
      <button class="mode am-start ${S.homePick&&S.mode==="solo"?"on":""}" onclick="pickMode('solo')"><span class="am-go">BAŞLA</span><span class="am-sub"><span>Efsaneler Draft'ı</span><span class="am-un">Sınırsız oyna</span></span></button>
      <p class="am-meta mut">1980–2026 · ${sum}</p>
    </section>
    ${challengeBanner()}
    <div id="installbox" class="row" style="margin:6px 0">${installHTML()}</div>
    <h2 class="am-sec">Diğer modlar</h2>
    <div class="modes am-list">
      <button class="card mode am-row ${S.homePick&&S.mode==="daily"?"on":""}" onclick="pickMode('daily')"><b><span class="mi">🗓️</span> Günün Meydan Okuması</b><span class="mut">Herkese bugün aynı takımlar ve ${DAILY_BUDGET} M bütçe. Her oyuncunun bir fiyatı var. Günde bir kez sayılır.${daily?` <br>Bugünkü sonucun: <b style="color:var(--gold)">${esc(daily.title)}</b>`:""}<br>${streakHTML()}</span></button>
      <button class="card mode am-row realcard" onclick="renderRealPicker()"><b><span class="mi">🏟️</span> Gerçek takımla oyna</b><span class="mut">Bir sezonun gerçek kadrosunu seç, onunla turnuvaya çık. 1998-99 Galatasaray ile 7-0 yapabilir misin?</span></button>
      <button class="card mode am-row" onclick="startQuiz(false)"><b><span class="mi">🧠</span> Bu kadro hangi sezon?</b><span class="mut">Günlük bilgi yarışması: 11'i gör, hangi sezonun hangi takımı olduğunu bil. 5 soru.${store.get("quiz:"+todayKey(),null)?` <br>Bugünkü skorun: <b style="color:var(--gold)">${store.get("quiz:"+todayKey()).score}/5</b>`:""}</span></button>
      <button class="card mode am-row slcard ${S.sl?"on":""}" onclick="renderSL()"><b><span class="mi">🏆</span> ${GUNCEL.sezon} Süper Lig turnuvası</b><span class="mut">Rakiplerin bu sezonun ${CUR.length} Süper Lig takımı. Kendi 11'ini kur ya da güncel bir takımla gir.</span></button>
      <button class="card mode am-row sacard" onclick="renderSantra()"><b><span class="mi">⚽</span> Santra</b><span class="mut">İstediğin takımla istediğin takıma karşı tek maç oyna. 2000 Galatasaray mı, 2026-27 Fenerbahçe mi? Sen seç, maçı sen yönet.</span></button>
      <button class="card mode am-row invcard" onclick="openInvite()"><b><span class="mi">📨</span> Arkadaşını davet et</b><span class="mut">Linki WhatsApp'tan at, bakalım o 7-0 yapabilecek mi.</span></button>
    </div>
    <p class="am-how"><button class="chip am-howbtn" onclick="show('how')">❓ Nasıl oynanır?</button></p>
    `;
}
function pickMode(m){
  S.mode = m; S.homePick = true; S.sl = false; S.santraOn = false; renderStart();
}
// Efsaneler Draft'ı / Günün Meydan Okuması kurulumu: ayrı sayfa, üstte geri tuşu
function renderSetupPage(){
  { const m=S.mode, ch=S.challenge; navPush("setup:"+m+(ch?":ch":""), () => { S.mode=m; S.challenge=ch; S.homePick=true; S.sl=false; S.santraOn=false; renderStart(); }); }
  RNG = Math.random;
  const daily = store.get("daily:"+todayKey(), null);
  const title = S.challenge ? "⚔️ Meydan okuma" : S.mode==="daily" ? "🗓️ Günün Meydan Okuması" : "🎮 Efsaneler Draft'ı";
  const desc = S.challenge ? "" : S.mode==="daily" ? `Herkese bugün aynı takımlar ve ${DAILY_BUDGET} M bütçe. Her oyuncunun bir fiyatı var. Günde bir kez sayılır.` : "1980'den 2026'ya her sezonun ilk 3'ünden takım çek, her takımdan bir oyuncu al, efsane 11'ini kur.";
  $("play").innerHTML = `${topBar("")}
    <h1>${title}</h1>${desc?`<p class="mut">${desc}${S.mode==="daily"&&!S.challenge?tip("butce"):""}</p>`:""}
    ${flowLineHTML()}
    ${challengeBanner()}
    ${`<div class="card" id="setupcard">
      ${S.challenge?"":`<p class="mut am-defhint">Bilmiyorsan olduğu gibi bırak: 4-3-3 · Dengeli iyi bir başlangıç.</p>`}
      <h3>Diziliş</h3>
      <div class="row">${Object.keys(FORMATIONS).map(f=>`<button class="chip ${f===S.form?"on":""}" onclick="S.form='${f}';renderStart()">${f}</button>`).join("")}</div>
      <h3 style="margin-top:16px">Oyun tarzı</h3>
      <div class="row">${Object.entries(STYLES).map(([k,v])=>`<button class="chip ${k===S.style?"on":""}" onclick="S.style='${k}';renderStart()">${v.e} ${k} <span class="mut" style="font-weight:400">· ${v.d}</span></button>`).join("")}</div>
      <h3 style="margin-top:16px">Ayarlar</h3>
      <div class="row">
        <label class="toggle"><input type="checkbox" ${S.almanac?"checked":""} onchange="S.almanac=this.checked"> <b>Almanak modu</b> <span class="mut">· reytingler gizli, sadece isim ve mevki</span></label>
      </div>
      <div style="margin-top:20px" class="row">
        <button class="btn" onclick="startDraft()">${S.mode==="daily"?(daily?"Tekrar oyna (sayılmaz)":"Günün meydan okumasına başla"):"Kuraya başla"}</button>
      </div>
    </div>`}`;
  toTop();
}

