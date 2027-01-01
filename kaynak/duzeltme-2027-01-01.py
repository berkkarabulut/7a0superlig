# 1 Ocak 2027 kadro düzeltmesi. Kaynaklar: national-football-teams.com sezon sayfaları (maç/gol), TFF TamSaha 194 ve 210. sayılar, Vikiveri kulüp yılları.
# Reytingler oyunun kendi ölçeğiyle, maç sayısı ve role göre verildi.   Kullanım: python3 duzeltme-2027-01-01.py (bir kez)
import json
D = json.load(open("data4.json", encoding="utf-8"))
G = {"GK":"GK","RB":"DF","CB":"DF","LB":"DF","DM":"MF","CM":"MF","AM":"MF","RM":"MF","LM":"MF","ST":"FW","LW":"FW","RW":"FW"}
def T(s, t): return next(x for x in D[s] if x["team"] == t)
def cik(s, t, *ns):
    pl = T(s, t)["players"]
    for n in ns:
        assert any(p["n"] == n for p in pl), (s, t, n); pl[:] = [p for p in pl if p["n"] != n]
def ekle(s, t, n, r, *d):
    pl = T(s, t)["players"]; assert all(p["n"] != n for p in pl), (s, t, n)
    pl.append({"n": n, "p": [G[d[0]]], "r": r, "d": list(d)})
def ayar(s, t, n, r=None, d=None):
    p = next(p for p in T(s, t)["players"] if p["n"] == n)
    if r: p["r"] = r
    if d: p["d"] = d; p["p"] = [G[d[0]]]
TS, BJ, GS = "Trabzonspor", "Beşiktaş", "Galatasaray"
cik("1980-81", TS, "Cemil Usta", "Hüseyin Tok", "Serdar Bali", "Necmi Perekli")
ekle("1980-81", TS, "Tuncay Soyak", 86, "ST", "AM"); ekle("1980-81", TS, "Hüsnü Özkara", 84, "CB", "LB"); ekle("1980-81", TS, "Mustafa Gedik", 82, "DM", "CB")
ekle("1980-81", TS, "Sinan Ünal", 78, "ST"); ekle("1980-81", TS, "Cemil Canalioğlu", 78, "CM"); ayar("1980-81", TS, "Ahmet Ceyhan", 81); ayar("1980-81", TS, "Bahaddin Güneş", 77)
cik("1981-82", TS, "Cemil Usta", "Hüseyin Tok", "Hasan Şengün", "Necmi Perekli")
ekle("1981-82", TS, "Tuncay Soyak", 82, "ST", "AM"); ekle("1981-82", TS, "Sinan Ünal", 79, "ST"); ekle("1981-82", TS, "Metin Yüce", 76, "CM")
ayar("1981-82", TS, "Hüsnü Özkara", 84, ["CB","LB"]); ayar("1981-82", TS, "Mustafa Gedik", 83, ["DM","CB"]); ayar("1981-82", TS, "Güngör Şahinkaya", 83)
cik("1982-83", TS, "Cemil Usta", "Hüseyin Tok", "Hasan Şengün", "Necmi Perekli"); cik("1982-83", GS, "Ahmet Ceyhan")
ekle("1982-83", TS, "Tuncay Soyak", 81, "ST", "AM"); ekle("1982-83", TS, "Ahmet Ceyhan", 78, "LB"); ayar("1982-83", TS, "Sinan Ünal", 79); ayar("1982-83", TS, "Mustafa Gedik", 79, ["DM","CB"])
cik("1983-84", TS, "Cemil Usta", "Hüseyin Tok", "Serdar Bali")
ekle("1983-84", TS, "Tuncay Soyak", 85, "ST", "AM"); ekle("1983-84", TS, "Osman Nuri Şahinoğlu", 80, "LB"); ekle("1983-84", TS, "Osman Denizci", 78, "CM"); ekle("1983-84", TS, "Sinan Ünal", 76, "ST"); ekle("1983-84", TS, "Mustafa Gedik", 75, "DM", "CB")
cik("1984-85", TS, "Cemil Usta", "Serdar Bali"); ekle("1984-85", TS, "Osman Denizci", 77, "CM")
cik("1989-90", TS, "Necati Özçağlayan", "Turgay Semercioğlu", "Bahaddin Güneş"); ekle("1989-90", TS, "Jean-Marie Pfaff", 86, "GK"); ekle("1989-90", TS, "Miodrag Ješić", 84, "CB")
cik("1990-91", TS, "Necati Özçağlayan", "Turgay Semercioğlu"); ekle("1990-91", TS, "Abdullah Ercan", 80, "LB", "LM")
cik("1988-89", BJ, "Samet Aybaba", "Ziya Doğan", "Metin Akçevik")
ekle("1988-89", BJ, "Rade Zalad", 85, "GK"); ekle("1988-89", BJ, "Mehmet Özdilek", 86, "RM", "CM"); ekle("1988-89", BJ, "Zeki Önatlı", 81, "DM", "LB")
cik("1989-90", BJ, "Samet Aybaba"); cik("1990-91", BJ, "Samet Aybaba")
ekle("1984-85", BJ, "Dževad Šećerbegović", 85, "LW", "ST"); ekle("1984-85", BJ, "Feyyaz Uçar", 80, "ST")
json.dump(D, open("data4.json", "w", encoding="utf-8"), ensure_ascii=False)
