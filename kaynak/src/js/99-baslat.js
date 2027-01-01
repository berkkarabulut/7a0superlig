// ---------- açılış ----------
applyTheme();
applyI18nData();
readChallengeFromUrl();
kadroLinkOku();
if (myTeamBad()){ store.set("team", null); S.badNameMsg = "Takım adın kurallarımıza uymadığı için silindi, yeni bir ad seç."; renderNameScreen(false); }
else { renderStart(); kadroAc(); } // ilk gelen de doğrudan ana sayfayı (ya da linkteki ekranı) görür; ad sonuç ekranında sorulur
updateHeaderName();
paintSoundBtn();
startI18n();
setTimeout(()=>showConsent(false), 1200);
if (typeof location!=="undefined" && location.protocol.startsWith("http")) { setTimeout(startPresence, 300); if (IS_WEB){ setTimeout(trackVisit, 900); registerPWA(); } }
if (typeof location!=="undefined" && /[?&]istatistik/.test(location.search)) setTimeout(()=>renderStats(), 400);
try { if (typeof sessionStorage!=="undefined" && sessionStorage.getItem("sl70:bn")) document.getElementById("betanote")?.remove(); } catch(e){}
// telefonda menü sekmeleri yana kayar: kenarlarda solma ipucu (sağda devamı var / solda geri dön), tüm sekmeler kaydırınca görünür
if (typeof document!=="undefined") try { const nv = document.querySelector("header nav"); if (nv){
  const upd = () => { const m = nv.scrollWidth - nv.clientWidth; nv.classList.toggle("nv-r", m>2 && nv.scrollLeft < m-2); nv.classList.toggle("nv-l", m>2 && nv.scrollLeft > 2); };
  nv.addEventListener("scroll", upd, {passive:true}); window.addEventListener("resize", upd); setTimeout(upd, 50); setTimeout(upd, 600);
  new MutationObserver(upd).observe(nv, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:["class"]});
} } catch(e){}
