# 1 Ocak 2027 ikinci kadro düzeltmesi: 137 takımın hepsi national-football-teams.com sezon sayfalarıyla (maç/gol) karşılaştırıldı.
# En az 18-20 maç oynayıp bizde olmayanlar eklendi, o sezon o takımda olmayanlar çıkarıldı. Kullanım: bir kez.
import json
D = json.load(open("data4.json", encoding="utf-8"))
G = {"GK":"GK","RB":"DF","CB":"DF","LB":"DF","DM":"MF","CM":"MF","AM":"MF","RM":"MF","LM":"MF","ST":"FW","LW":"FW","RW":"FW"}
def T(s,t): return next(x for x in D[s] if x["team"]==t)["players"]
def cik(s,t,*ns):
    pl=T(s,t)
    for n in ns:
        assert any(p["n"]==n for p in pl),(s,t,n); pl[:]=[p for p in pl if p["n"]!=n]
def ekle(s,t,n,r,d):
    d=d.split("/"); pl=T(s,t); assert all(p["n"]!=n for p in pl),(s,t,n); pl.append({"n":n,"p":[G[d[0]]],"r":r,"d":d})
def ayar(s,t,n,r): next(p for p in T(s,t) if p["n"]==n)["r"]=r
GS,FB,BJ,TS,SM="Galatasaray","Fenerbahçe","Beşiktaş","Trabzonspor","Samsunspor"
cik("1982-83",TS,"Ahmet Ceyhan"); ekle("1982-83",GS,"Ahmet Ceyhan",82,"LB")
cik("1980-81",GS,"Mustafa Denizli","Ahmet Keloğlu"); cik("1982-83",GS,"Mustafa Denizli")
cik("1987-88",BJ,"Ziya Doğan"); ayar("1987-88",BJ,"Zafer Öğer",76); ayar("1986-87",BJ,"Zafer Öğer",76); cik("1988-89",BJ,"Zafer Öğer"); cik("1988-89",FB,"Yaşar Duran")
cik("1989-90",FB,"Semih Yuvakuran","Hasan Vezir"); cik("1991-92",BJ,"Ali Günçar"); ayar("1984-85",FB,"Onur Kayador",76); ayar("1992-93",BJ,"Ali Gültiken",80); ayar("2016-17",BJ,"Tolga Zengin",78); ayar("1993-94",FB,"Rıdvan Dilmen",79)
E_ = """1980-81|Adanaspor|Mustafa Ulucan|80|CB
1981-82|F|Yaşar Duran|82|GK
1981-82|F|Bahtiyar Yorulmaz|81|ST
1985-86|S|Muzaffer Badalıoğlu|83|CB
1985-86|S|Erol Dinler|80|ST
1985-86|S|Orhan Kapucu|81|CM
1986-87|S|Muzaffer Badalıoğlu|83|CB
1986-87|S|Erol Dinler|78|ST
1987-88|B|Zeki Önatlı|80|DM/LB
1987-88|B|Saffet Sancaklı|79|ST
1987-88|B|İsmail Taviş|79|CB
1991-92|F|Turhan Sofuoğlu|81|DM
1991-92|F|Ümit Birol|80|CM
1993-94|F|Emre Aşık|80|CB
1993-94|F|Andreas Wagenhaus|80|CB
1993-94|T|Kemal Serdar|82|CB
1994-95|T|Kemal Serdar|80|CB
1994-95|G|Yusuf Tepekule|78|CB
1995-96|B|Fevzi Tuncay|79|GK
1995-96|B|Ali Günçar|81|CB
1996-97|F|Saffet Akbaş|81|CB
1998-99|G|Tugay Kerimoğlu|85|DM/CM
1998-99|B|Jamal Sellami|81|DM/CB
1998-99|F|Dimas|82|LB
1998-99|F|Celil Sağır|80|CM
1999-00|B|Jamal Sellami|80|DM/CB
1999-00|B|Ertuğrul Sağlam|86|ST
1999-00|B|Ersen Martin|77|ST
1999-00|Gaziantepspor|İbrahim Üzülmez|82|LB
1999-00|Gaziantepspor|Hakan Bayraktar|81|DM
1999-00|Gaziantepspor|Mohamed Sylla|79|CM
2000-01|F|Ali Güneş|80|RM
2001-02|F|Ali Güneş|79|RM
2001-02|F|Hakan Bayraktar|80|DM
2002-03|B|Roman Dąbrowski|81|RW/ST
2002-03|G|Hakan Ünsal|80|LB
2003-04|B|Roman Dąbrowski|79|RW/ST
2003-04|F|Ali Güneş|79|RM
2005-06|G|Alioum Saïdou|80|DM
2005-06|B|Ali Güneş|79|RM/RB
2006-07|G|Hasan Kabze|79|ST
2010-11|T|Ceyhun Gülselam|80|DM
2010-11|T|Ibrahima Yattara|82|RW
2010-11|F|Issiar Dia|80|RW
2012-13|F|Mehmet Topuz|80|RM
2013-14|F|Mehmet Topuz|80|RM
2013-14|G|Sabri Sarıoğlu|80|RB
2013-14|G|Ceyhun Gülselam|78|DM
2014-15|B|Kerim Frei|79|LM
2014-15|F|Selçuk Şahin|78|DM
2015-16|B|Kerim Frei|80|LM
2015-16|B|Necip Uysal|79|DM
2015-16|F|Hasan Ali Kaldırım|81|LB
2016-17|F|Volkan Şen|80|LW
2017-18|F|Aatif Chahechouhe|80|AM
2019-20|B|Kevin N'Koudou|80|LW
2020-21|B|Bernard Mensah|81|AM
2020-21|B|Dorukhan Toköz|80|DM
2020-21|B|Gökhan Töre|78|RM
2020-21|G|Ryan Donk|81|CB/DM
2020-21|G|Emre Akbaba|81|AM
2020-21|G|Oghenekaro Etebo|78|CM
2020-21|G|Martin Linnes|79|RB
2020-21|F|Ferdi Kadıoğlu|82|LM/LB
2021-22|Konyaspor|Paul-José Mpoku|81|LM
2021-22|F|Dimitris Pelkas|82|AM
2021-22|F|Luiz Gustavo|80|DM
2021-22|F|Filip Novák|80|LB
2021-22|F|Nazım Sangaré|78|RB
2022-23|G|Yunus Akgün|80|RW
2022-23|G|Berkan Kutlu|78|CM
2022-23|G|Fredrik Midtsjø|79|CM
2022-23|F|Emre Mor|79|RW
2022-23|F|João Pedro|79|ST
2022-23|F|Serdar Dursun|78|ST
2022-23|B|Necip Uysal|78|DM/CB
2022-23|B|Kevin N'Koudou|80|LW
2023-24|G|Berkan Kutlu|77|CM
2023-24|T|Taxiarchis Fountas|79|RW
2024-25|G|Berkan Kutlu|78|CM
2024-25|G|Elias Jelert|77|RB
2024-25|G|Kerem Demirbay|78|AM
2024-25|F|İrfan Can Kahveci|82|RW/AM
2024-25|F|İsmail Yüksek|80|DM
2024-25|S|Arbnor Muja|80|RW
2025-26|G|Mario Lemina|82|DM
2025-26|F|Dorgeles Nene|84|RM/RW
2025-26|F|Oğuz Aydın|80|LW"""
K = {"G":GS,"F":FB,"B":BJ,"T":TS,"S":SM}
for l in E_.split("\n"):
    s,t,n,r,d = l.split("|"); t=K.get(t,t)
    if any(p["n"]==n for p in T(s,t)): print("zaten var", s, t, n); continue
    ekle(s,t,n,int(r),d)
json.dump(D, open("data4.json","w",encoding="utf-8"), ensure_ascii=False)
