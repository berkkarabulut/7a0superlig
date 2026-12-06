// ---------- Paket A: ilk izlenim, terim baloncukları, küçük yardımcılar ----------
// Dil: sabit metinler 34-dil.js sözlüğünde; sayı içeren cümleler I3() ile doğrudan seçilen dilde üretilir.
const I3 = (tr, en, es) => (typeof LANG!=="undefined" && LANG==="en") ? en : (typeof LANG!=="undefined" && LANG==="es") ? es : tr;
const AM_GOAL = "Her sezondan bir oyuncu çek, efsane 11'ini kur, 7 maçta 7 galibiyet al.";
// draft / kurulum ekranlarının üstündeki tek satırlık turnuva özeti
const flowLineHTML = () => `<p class="am-flow">11'ini kur → 7 maçlık turnuva (grup + eleme). Hedef 7'de 7.</p>`;
// ana menüdeki OYNA sekmesi: sonuç ekranı açıksa ana menüye döner (yoksa eskisi gibi sadece oyna sekmesini gösterir)
function navPlay(){
  try {
    const on = !$("play").classList.contains("hidden"), res = $("play").querySelector && $("play").querySelector(".am-result");
    if (on && res){ show("play"); S.homePick=false; S.challenge=null; S.sl=false; S.santraOn=false; return renderStart(); }
  } catch(e){}
  show("play");
}

// ---------- terim baloncukları (?) ----------
// Her terim ilk göründüğü yerde küçük "?" düğmesi alır. Dokununca/Enter ile açılır, dışarı dokununca/Esc/kaydırınca kapanır.
// Tek bir yüzen kutu (#am-tip) kullanılır, ekran kenarlarına göre konumlanır; yeri 320 px'te bile taşmaz.
const TIPS = {
  guc: () => [I3("Takım sayıları","Team numbers","Números del equipo"), [
    I3("Genel: 11 oyuncunun reyting ortalaması.","Overall: the average rating of your 11 players.","General: la media de valoración de tus 11 jugadores."),
    I3("Hücum / Savunma: takımın gol atma ve gol yememe gücü. Oyuncu reytingleri, oyun tarzı ve kimyadan çıkar, mevki dışı oyuncu ikisini de düşürür.","Attack / Defence: how well your team scores and keeps clean sheets. It comes from player ratings, style and chemistry; an out-of-position player lowers both.","Ataque / Defensa: lo bien que tu equipo marca y evita goles. Sale de las valoraciones, el estilo y la química; un jugador fuera de posición baja ambos."),
    I3("Kimya: aynı kulüpten 3+ oyuncu ya da efsane ikililer bonus verir (en fazla +5).","Chemistry: 3+ players from one club or legendary duos give a bonus (max +5).","Química: 3+ jugadores del mismo club o dúos legendarios dan un bonus (máx. +5).")]],
  pre: () => [I3("Maç önü sayıları","Pre-match numbers","Números de la previa"), [
    I3("Hücumun / Savunman: takımının bu maçtaki gücü. Rakip hücum / savunma: rakibin gücü. Büyük sayı iyidir.","Your attack / defence: your team's strength in this match. Opponent attack / defence: theirs. Bigger is better.","Tu ataque / defensa: la fuerza de tu equipo en este partido. Ataque / defensa rival: la suya. Más alto es mejor."),
    I3("Oyun tarzı yanındaki ✓ rakibe karşı avantajlı, ⚠ rakip avantajlı demektir.","A ✓ next to a style means it beats the opponent's style; ⚠ means their style beats yours.","Un ✓ junto al estilo significa ventaja sobre el rival; ⚠, que el rival tiene ventaja.")]],
  atak: () => [I3("ATAK çubuğu","ATTACK bar","Barra de ATAQUE"), [
    I3("Son dakikalardaki baskıyı gösterir. Sarı kısım büyüdükçe sen baskınsın, küçüldükçe rakip baskın. Gol çubuğu hemen kaydırır.","Shows the pressure of the last few minutes. The bigger the yellow part, the more you dominate; the smaller, the more the opponent does. A goal swings it at once.","Muestra la presión de los últimos minutos. Cuanto más amarillo, más dominas tú; cuanto menos, más domina el rival. Un gol la mueve al instante.")]],
  renk: () => [I3("Renkler ve ★","Colours and ★","Colores y ★"), [
    I3("Kartın halka rengi reyting seviyesini gösterir: altın 92+, mor 88-91, yeşil 84-87, soluk 83 altı.","The ring colour shows the rating level: gold 92+, purple 88-91, green 84-87, faded below 84.","El color del aro muestra el nivel: dorado 92+, morado 88-91, verde 84-87, apagado por debajo de 84."),
    I3("★ 88 ve üstü reytingli efsane oyuncuyu işaretler.","★ marks a legend, a player rated 88 or higher.","★ marca a una leyenda, un jugador con 88 o más.")]],
  butce: () => [I3("Bütçe: M nedir?","Budget: what is M?","Presupuesto: ¿qué es M?"), [
    I3("M, oyun içi para birimi (milyon). Günün meydan okumasında her oyuncunun reytingine göre bir fiyatı var; 11 oyuncuya toplam "+DAILY_BUDGET+" M harcayabilirsin. Yedekler bütçeye girmez.","M is the in-game currency (millions). In the daily challenge every player has a price based on rating; you can spend "+DAILY_BUDGET+" M on your 11 in total. Subs don't count toward the budget.","M es la moneda del juego (millones). En el reto del día cada jugador tiene un precio según su valoración; puedes gastar "+DAILY_BUDGET+" M en tus 11. Los suplentes no cuentan.")]],
  rec: () => [I3("Sonuç: 6-1 ne demek?","Result: what does 6-1 mean?","Resultado: ¿qué es 6-1?"), [
    I3("Skor değil, maç sayısı: ilk sayı kazandığın maç, ikinci sayı 7'ye kalan (kazanamadığın ya da oynayamadığın) maç. 6-1 = 7 maçın 6'sını kazandın. Hedef 7-0.","Not a score, a match count: the first number is matches won, the second is what's left of 7 (not won or not played). 6-1 = you won 6 of 7. The goal is 7-0.","No es un marcador, es un recuento: el primer número son los partidos ganados, el segundo lo que falta hasta 7 (no ganados o no jugados). 6-1 = ganaste 6 de 7. El objetivo es 7-0.")]],
};
const tip = key => TIPS[key]
  ? `<button type="button" class="am-q" data-tip="${key}" aria-haspopup="true" aria-expanded="false" aria-label="${esc(I3("Açıklama","Explanation","Explicación")+": "+TIPS[key]()[0])}" onclick="tipToggle(this,event)">?</button>` : "";
let AM_TB = null, AM_T0 = 0;
function tipClose(back){
  const el = typeof document!=="undefined" && document.getElementById ? document.getElementById("am-tip") : null;
  if (el && el.remove) el.remove();
  const lv = typeof document!=="undefined" && document.getElementById ? document.getElementById("am-live") : null; if (lv) lv.textContent = "";
  if (AM_TB){ try { AM_TB.setAttribute("aria-expanded","false"); AM_TB.removeAttribute("aria-describedby"); if (back) AM_TB.focus(); } catch(e){} }
  AM_TB = null;
}
function tipToggle(btn, ev){
  if (ev){ ev.stopPropagation(); }
  if (AM_TB === btn){ tipClose(true); return; }
  tipClose(false);
  const d = TIPS[btn.getAttribute("data-tip")]; if (!d) return;
  const [title, lines] = d();
  const el = document.createElement("div");
  el.id = "am-tip"; el.className = "am-tip"; el.setAttribute("role","dialog"); el.setAttribute("aria-label", title);
  el.innerHTML = `<b class="am-tip-t">${esc(title)}</b>${lines.map(l=>`<p>${esc(l)}</p>`).join("")}<button type="button" class="am-tip-x" aria-label="${esc(I3("Kapat","Close","Cerrar"))}">✕</button>`;
  el.style.visibility = "hidden"; document.body.appendChild(el);
  el.querySelector(".am-tip-x").addEventListener("click", e => { e.stopPropagation(); tipClose(true); });
  el.addEventListener("click", e => e.stopPropagation());
  btn.setAttribute("aria-expanded","true"); btn.setAttribute("aria-describedby","am-tip"); AM_TB = btn; AM_T0 = Date.now();
  // ekran okuyucu: açıklama ayrı bir canlı bölgeden okunur (sonradan eklenen kutu tek başına okunmayabilir)
  let lv = document.getElementById("am-live");
  if (!lv){ lv = document.createElement("div"); lv.id = "am-live"; lv.className = "am-sr"; lv.setAttribute("aria-live","polite"); document.body.appendChild(lv); }
  lv.textContent = title + ". " + lines.join(" ");
  tipPlace();
  el.style.visibility = "";
}
function tipPlace(){
  const el = document.getElementById("am-tip"); if (!el || !AM_TB) return;
  const vw = document.documentElement.clientWidth || innerWidth, vh = innerHeight, m = 8;
  const b = AM_TB.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
  let left = b.left + b.width/2 - w/2; left = Math.max(m, Math.min(left, vw - w - m));
  let top = b.bottom + 8; if (top + h > vh - m) top = b.top - h - 8; if (top < m) top = Math.max(m, Math.min(vh - h - m, top));
  el.style.left = Math.round(left)+"px"; el.style.top = Math.round(top)+"px";
}
if (typeof document!=="undefined" && document.addEventListener){
  document.addEventListener("click", () => { if (AM_TB) tipClose(false); });
  document.addEventListener("keydown", e => { if (e.key==="Escape" && AM_TB) tipClose(true); });
  window.addEventListener("scroll", () => { if (AM_TB && Date.now()-AM_T0>300) tipClose(false); }, {passive:true, capture:true}); // açılırken kendiliğinden gelen kaydırma kapatmasın
  window.addEventListener("resize", () => { if (AM_TB) tipPlace(); });
}

// ---------- ekran sonrası süsleme: başka dosyaların ürettiği yerlere "?" ve kısa yazılar ----------
// (08/12 başka çalışmada olduğu için o dosyalara dokunmadan: #play içeriği değişince bir kez taranır)
function amDecorate(){
  try {
    const root = document.getElementById("play"); if (!root || !root.querySelectorAll) return;
    root.querySelectorAll(".stats:not(.am-has-q)").forEach(st => {
      const lb = st.querySelector(".stat span"), t = lb ? lb.textContent.trim() : "";
      const key = t==="Genel" || t==="Overview" || t==="General" ? "guc" : /^(Hücumun|Your attack|Tu ataque)/.test(t) ? "pre" : "";
      if (!key) return;
      st.classList.add("am-has-q"); st.insertAdjacentHTML("beforeend", tip(key));
    });
    // hazır ekranı: uzun turnuva açıklaması kısalır
    if (S.phase==="ready" && !S.santraOn){
      const p = root.querySelector("h1 ~ p.mut");
      if (p && /^(Turnuva 7 maç|The tournament is 7|El torneo)/.test(p.textContent.trim()) && !p.classList.contains("am-short")){ p.classList.add("am-short"); p.textContent = I3("7 maçlık turnuva: 3 grup maçı, ilk 2'ye girersen Son 16, çeyrek final, yarı final ve final. Elemelerde beraberlik penaltıya gider.","7-match tournament: 3 group games, then, if you finish in the top 2, the Round of 16, quarter-final, semi-final and final. A draw in a knockout goes to penalties.","Torneo de 7 partidos: 3 de grupo y, si pasas entre los 2 primeros, octavos, cuartos, semifinal y final. Si hay empate en eliminatorias, penaltis."); }
    }
  } catch(e){}
}
function amReadyNote(msg){
  try { const h = document.querySelector("#play h1"); if (h) h.insertAdjacentHTML("afterend", `<div class="tacnote good am-note">✓ ${esc(msg)}</div>`); } catch(e){}
}
if (typeof document!=="undefined" && typeof MutationObserver!=="undefined" && document.getElementById && document.getElementById("play") && document.getElementById("play").nodeType===1){
  new MutationObserver(() => { amDecorate(); if (AM_TB && !document.body.contains(AM_TB)) tipClose(false); }).observe(document.getElementById("play"), {childList:true});
}
