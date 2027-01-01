// ---------- takım adı ----------
const SUFFIXES = [
 ["SK","Türkiye"],["JK","Türkiye"],["Spor","Türkiye"],["Gücü","Türkiye"],["Belediyespor","Türkiye"],["İdmanyurdu","Türkiye"],["A.Ş.","Türkiye"],["Kulübü","Türkiye"],
 ["FC","İngiltere / dünya"],["AFC","İngiltere"],["United","İngiltere"],["City","İngiltere"],["Athletic","İngiltere"],["Rovers","İngiltere"],["Wanderers","İngiltere"],["Albion","İngiltere"],["Town","İngiltere"],
 ["SV","Almanya"],["VfB","Almanya"],["VfL","Almanya"],["TSV","Almanya"],["TSG","Almanya"],["SC","Almanya / dünya"],["BSC","Almanya"],["SG","Almanya"],["1. FC","Almanya"],["Borussia","Almanya"],
 ["AC","İtalya"],["AS","İtalya"],["SS","İtalya"],["US","İtalya"],["SSC","İtalya"],["ACF","İtalya"],["Calcio","İtalya"],
 ["CF","İspanya"],["CD","İspanya"],["UD","İspanya"],["SD","İspanya"],["RCD","İspanya"],["Real","İspanya"],["Atlético","İspanya"],
 ["OGC","Fransa"],["AJ","Fransa"],["RC","Fransa"],["Olympique","Fransa"],["Stade","Fransa"],["FCO","Fransa"],
 ["SL","Portekiz"],["SC Braga","Portekiz"],["CS","Portekiz"],["GD","Portekiz"],
 ["PSV","Hollanda"],["AFC Ajax","Hollanda"],["SBV","Hollanda"],["KV","Belçika"],["KRC","Belçika"],["RSC","Belçika"],["KAA","Belçika"],
 ["IF","İsveç"],["IK","İsveç"],["AIK","İsveç"],["IFK","İsveç"],["BK","Danimarka"],["FF","İsveç"],["SK Brann","Norveç"],
 ["FK","Sırbistan / Rusya"],["PFC","Bulgaristan / Rusya"],["NK","Hırvatistan"],["HNK","Hırvatistan"],["GNK","Hırvatistan"],["KS","Polonya"],["MKS","Polonya"],["FCSB","Romanya"],["ACS","Romanya"],
 ["CA","Arjantin"],["CR","Brezilya"],["SE","Brezilya"],["EC","Brezilya"],["CSD","Arjantin"],["Club","Güney Amerika"],
 ["SC Corinthians","Brezilya"],["Deportivo","Latin Amerika"],["Esporte Clube","Brezilya"],["Sporting","Portekiz / dünya"],["Dinamo","Doğu Avrupa"],["Spartak","Rusya"],["Lokomotiv","Rusya"],["Galaxy","ABD"],["FC Inter","dünya"]
];
const getTeam = () => store.get("team", null);
// ad verilmemişse ekranlarda geçici ad görünür; bu adla sıralamaya sonuç gönderilmez (bkz. 17, 21, 40)
const myName = () => { const t=getTeam(); if (!t) return I3("Takımım","My Team","Mi equipo"); const n = t.suffix ? `${t.name} ${t.suffix}` : t.name; return badName(n) ? "Adsız Takım" : n; };
const myTeamBad = () => { const t=getTeam(); return !!t && badName(t.suffix ? `${t.name} ${t.suffix}` : t.name); };
const NAME_RE = /^[A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû0-9 .'-]{4,20}$/;
const sufOptions = (cur, kisa) => SUFFIXES.map(([s,c])=>`<option value="${esc(s)}" ${s===cur?"selected":""}>${esc(s)}${kisa?"":` · ${esc(c)}`}</option>`).join("")+`<option value="" ${cur===""?"selected":""}>Uzantısız</option>`;
// yazılan ad uygun mu, değilse ne söyleyelim (ad ekranı ve sonuç ekranındaki küçük kutu aynı kuralı kullanır)
function adKontrol(n, s, bosMsg){
  const bad = badName(s?`${n} ${s}`:n), ok = NAME_RE.test(n) && !bad;
  const msg = !n ? bosMsg : bad ? "Bu ad kullanılamaz. Küfür, hakaret ya da ırk/din/etnik köken içeren adlara izin vermiyoruz." : ok ? "" : n.length<4 ? `En az 4 karakter (${n.length}/4)` : "Sadece harf, rakam, boşluk, nokta ve tire kullanabilirsin";
  return {ok, msg};
}
// adı ayırtır; alınmışsa uyarıyı yazar ve false döner
async function adAyir(full, err, btn){
  $(btn).disabled=true; $(err).textContent="Kontrol ediliyor…";
  try { const ok = await Promise.race([reserveName(full), new Promise((_,no)=>setTimeout(()=>no("zaman"),6000))]);
    if (!ok){ $(err).textContent=`"${full}" adı başka biri tarafından alınmış, başka bir ad ya da uzantı dene.`; $(btn).disabled=false; return false; } }
  catch(e){ /* sunucuya ulaşılamazsa adı yine kaydet */ }
  return true;
}
// turnuva içindeki tablo ve eleme ağacı takım adına göre tutulur: ad değişince oradaki eski adı da değiştir
function adEsitle(){
  const T=S.T; if (!T || !T.table || !T.ad) return;
  const yeni=myName(), eski=T.ad; if (yeni===eski) return;
  if (T.table[eski]){ T.table[yeni]=T.table[eski]; T.table[yeni].n=yeni; delete T.table[eski]; }
  if (T.R) T.R.forEach(r=>r.forEach(x=>{ if (x && x.me) x.name=yeni; }));
  T.ad=yeni;
}
// ad kaydı: başlık güncellenir, süren turnuva eşitlenir, ad bekleyen son sonuç sıralamaya bir kez gönderilir
function adUygula(n, s){
  store.set("team", {name:n, suffix:s}); updateHeaderName(); adEsitle(); bekleyenGonder();
}
function renderNameScreen(edit){
  const cur = getTeam() || {name:"", suffix:"FC"};
  edit = edit && !!getTeam(); // adı olmayana "değiştir" değil "kur" ekranı
  $("play").innerHTML = `
    <div class="card" style="max-width:520px;margin:30px auto;text-align:center">
      <h1 style="margin-top:0">${edit?"Takımının adını değiştir":"Takımını kur ⚽"}</h1>
      ${edit?"":`<p class="am-goal am-goal-sm">Her sezondan bir oyuncu çek, efsane 11'ini kur, 7 maçta 7 galibiyet al.</p>`}
      <p class="mut">Takımının adını yaz, yanından uzantısını seç. Bütün maçlarda, tabloda ve paylaşım görselinde bu ad yazacak.</p>
      <div class="namebox">
        <input id="tname" maxlength="20" placeholder="Örn: BERKO" value="${esc(cur.name)}" autocomplete="off">
        <select id="tsuf">${sufOptions(cur.suffix)}</select>
      </div>
      <div class="preview" id="tprev"></div>
      <p class="mut" id="terr" style="font-size:13px;min-height:18px"></p>
      <div class="row" style="justify-content:center"><button class="btn" id="tgo" onclick="saveName()">${edit?"Kaydet":S.badNameMsg?"Oynamaya başla":"Adı kaydet"}</button>${edit||!S.badNameMsg?`<button class="btn ghost" onclick="renderStart()">Vazgeç</button>`:""}</div>
    </div>`;
  const upd = () => { const n=($("tname").value||"").trim(), s=$("tsuf").value||"", k=adKontrol(n, s, S.badNameMsg||"En az 4 karakter");
    $("tprev").textContent = n ? (s?`${n} ${s}`:n) : "";
    $("terr").textContent = k.msg;
    $("tgo").disabled = !k.ok; };
  $("tname").oninput = upd; $("tsuf").onchange = upd; $("tname").onkeydown = e=>{ if(e.key==="Enter" && !$("tgo").disabled) saveName(); };
  upd(); try{ $("tname").focus(); }catch(e){}
}
async function saveName(){
  const n=$("tname").value.trim().replace(/\s+/g," "), s=$("tsuf").value;
  const full = s ? `${n} ${s}` : n;
  if (!NAME_RE.test(n) || badName(full)) return;
  if (!await adAyir(full, "terr", "tgo")) return;
  adUygula(n, s); renderStart(); kadroAc();
}
function updateHeaderName(){ const el=$("myteam"); if(!el) return; const t=getTeam(); el.textContent = t ? "🛡️ "+myName() : "🛡️ Ad ver"; el.title = t ? "Takım adını değiştir" : "Takımına ad ver"; el.classList.toggle("hidden", false); }

