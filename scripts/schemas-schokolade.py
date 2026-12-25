# Schemas für Kapitel 4 «Schokolade», je Deutsch und Englisch. Hilfsfunktionen wie in schemas-teige.py.
import re,math
from html import escape
Z='/home/user/patisserie-lernapp/public/schemas/'
CSS=re.search(r'<style>.*?</style>',open(Z+'eigelb-temperatur.svg').read(),re.S).group(0)
K='stroke="#20262b" stroke-width="2" stroke-linejoin="round"'
class S:
    def __init__(s,n,h,ti,de): s.n,s.h,s.ti,s.de,s.o=n,h,ti,de,[]
    def a(s,x): s.o.append(x)
    def t(s,x,y,de,en=None,an='start',st=False,c=''):
        s.o.append(('t',x,y,de,en if en is not None else de,an,st,c))
    def r(s,x,y,w,h,f,rx=0,k=K): s.a(f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" rx="{rx}" fill="{f}" {k}/>')
    def p(s,d,cl='s-kontur',x=''): s.a(f'<path class="{cl}" d="{d}" {x}/>')
    def f(s,d,f,k=K): s.a(f'<path d="{d}" fill="{f}" {k}/>')
    def c(s,x,y,r,f,k=K): s.a(f'<circle cx="{x:g}" cy="{y:g}" r="{r:g}" fill="{f}" {k}/>')
    def pf(s,x1,y1,x2,y2,cl='s-verlauf',sp=8):
        w=math.atan2(y2-y1,x2-x1); q=lambda d:(x2-sp*math.cos(w+d),y2-sp*math.sin(w+d)); a,b=q(.6),q(-.6)
        s.p(f'M{x1:g} {y1:g}L{x2:g} {y2:g}M{a[0]:.1f} {a[1]:.1f}L{x2:g} {y2:g}L{b[0]:.1f} {b[1]:.1f}',cl)
    def speichern(s):
        for i,l in enumerate(('de','en')):
            z=[]
            for e in s.o:
                if isinstance(e,str): z.append(e.replace(' />','/>'));continue
                _,x,y,d,g,an,st,c=e
                z.append(f'<text class="s-text{"-stark" if st else ""}" x="{x:g}" y="{y:g}"'+(f' text-anchor="{an}"' if an!='start' else '')+(f' style="fill:{c}"' if c else '')+f'>{escape((d,g)[i])}</text>')
            open(Z+s.n+('.en' if i else '')+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 {s.h}" width="400" height="{s.h}" lang="{l}" role="img" aria-labelledby="t d">\n<title id="t">{escape(s.ti[i])}</title>\n<desc id="d">{escape(s.de[i])}</desc>\n{CSS}\n<rect width="400" height="{s.h}" fill="#fff"/>\n'+'\n'.join(z)+'\n</svg>\n')
CAS='#7b1e4b'; FETT='#f5dc9a'; SCHOKO='#6b4230'; MILCH='#dcb68c'; WEISS='#fff'; WASSER='#cfe2f0'; WARM='#f1cfb6'; STAHL='#aeb6bc'; STEIN='#e9e4da'
DUENN='stroke="#20262b" stroke-width="1.5"'; OHNE='stroke="none"'
def zeilen(s,x,y,z,an='start',st=False,c=''):
    for i,q in enumerate(z): s.t(x,y+i*19,*q,an=an,st=st,c=c)

# 1
s=S('schokolade-zusammensetzung',460,('Mindestwerte für Couverture in der Schweiz','Minimum values for couverture in Switzerland'),
 ('Einzelne Balken von 0 bis 30 % und mehr. Dunkle Couverture: Kakaobutter 31 %, fettfreier Kakao 16 %. Milchcouverture: Kakaotrockenmasse gesamt 25 %, Gesamtfett 31 %, fettfreier Kakao 2.5 %, Milchtrockenmasse 14 %, Milchfett 3.5 %. Weisse Couverture: Fett 31 %, Milchtrockenmasse 14 %, Milchfett 3.5 %, keine Kakaomasse. Die Werte überschneiden sich und werden nicht zusammengezählt.',
  'Separate bars from 0 to just over 30%. Dark couverture: cocoa butter 31%, fat-free cocoa solids 16%. Milk couverture: total cocoa solids 25%, total fat 31%, fat-free cocoa solids 2.5%, milk solids 14%, milk fat 3.5%. White couverture: fat 31%, milk solids 14%, milk fat 3.5%, no cocoa mass. The values overlap and are not added together.'))
X=lambda p:230+p*3.9
KT,FF=('Kakaotrockenmasse gesamt','Total cocoa solids'),('Fettfreier Kakao','Fat-free cocoa solids')
MT,MF=('Milchtrockenmasse','Milk solids'),('Milchfett','Milk fat')
y=24
for ti,zz in ((('Dunkle Couverture','Dark couverture'),((('Kakaobutter','Cocoa butter'),31,FETT),(FF,16,SCHOKO))),
              (('Milchcouverture','Milk couverture'),((KT,25,SCHOKO),(('Gesamtfett','Total fat'),31,FETT),(FF,2.5,SCHOKO),(MT,14,WEISS),(MF,3.5,FETT))),
              (('Weisse Couverture, ohne Kakaomasse','White couverture, no cocoa mass'),((('Fett','Fat'),31,FETT),(MT,14,WEISS),(MF,3.5,FETT)))):
    s.t(16,y,*ti,st=True); o=y+10
    for g in (10,20,30): s.p(f'M{X(g):g} {o}V{o+len(zz)*26}','s-raster')
    for i,(n,w,f) in enumerate(zz):
        yy=o+4+i*26; s.t(16,yy+15,*n); s.r(X(0),yy,w*3.9,18,f,0,DUENN)
        s.a(f'<rect x="{X(w)+5:g}" y="{yy}" width="44" height="18" fill="#fff"/>'); s.t(X(w)+8,yy+15,f'{w:g} %',f'{w:g}%')
    s.p(f'M{X(0)} {o}V{o+len(zz)*26}','s-achse'); y=o+len(zz)*26+28
y-=8
s.p(f'M{X(0)} {y-20}H{X(33):g}','s-achse')
for g in (0,10,20,30): s.p(f'M{X(g):g} {y-20}v6','s-achse'); s.t(X(g),y+4,str(g)+(' %' if g==30 else ''),str(g)+('%' if g==30 else ''),'middle')
zeilen(s,16,y+34,[('Nicht zusammenzählen: Die Werte','Do not add them up: the values'),('überschneiden sich.','overlap.')])
s.speichern()

# 2
s=S('wasserbad-trocken',420,('Couverture trocken im Wasserbad schmelzen','Melting couverture over a water bath without letting water in'),
 ('Schnitt: Die Schüssel ist breiter als die Pfanne und sitzt auf ihrem Rand. Sie berührt das Wasser nicht, am Rand steigt kein Dampf hoch. Das Wasser dampft leicht und kocht nicht. Schmelzen: dunkel 45 bis 50 °C, Milch 40 bis 45 °C, weiss 40 bis 42 °C. Danach aussen und unten abtrocknen.',
  'Cross-section: the bowl is wider than the pan and sits on its rim. It does not touch the water, and no steam rises at the rim. The water steams gently and does not boil. Melt: dark 45 to 50 °C, milk 40 to 45 °C, white 40 to 42 °C. Afterwards dry the outside and the base.'))
s.t(16,24,'Schüssel breiter als die Pfanne','Bowl wider than the pan',st=True)
s.f('M70 210H230V252H70Z',WASSER)
s.f('M64 152H70V252H230V152H236V258H64Z',STAHL)
for x in (118,150,182): s.p(f'M{x} 206q-5 -5 0 -10' if x!=150 else f'M{x} 206q-5 -4 0 -8q4 -3 0 -7','s-verlauf-2','style="stroke-width:2"')
s.f('M50.8 118H249.2A104 82 0 0 1 50.8 118Z',SCHOKO,OHNE)
s.f('M40 90A110 88 0 0 0 260 90H254A104 82 0 0 1 46 90Z','#fff')
s.p('M52 118H248')
s.r(106,52,9,92,'#fff',4,DUENN); s.p('M110.5 138V100','s-verlauf'); s.c(110.5,143,6.5,CAS,DUENN)
s.t(172,150,'Couverture','Couverture','middle',c='#fff')
s.p('M20 259H266','s-kontur','style="stroke-width:3"')
zeilen(s,278,94,[('kein Dampf','no steam'),('am Rand','at the rim')]); s.p('M274 114L241 148','s-zeiger')
zeilen(s,278,154,[('Schüssel','bowl does'),('berührt das','not touch'),('Wasser nicht','the water')]); s.p('M274 170L206 190','s-zeiger')
zeilen(s,278,220,[('Wasser','water'),('dampft leicht,','steams gently,'),('kocht nicht','not boiling')]); s.p('M274 222L214 228','s-zeiger')
s.p('M16 278H384','s-raster')
s.t(16,302,'Schmelzen auf','Melt to',st=True)
for i,(f,n,w) in enumerate(((SCHOKO,('dunkel','dark'),('45 bis 50 °C','45 to 50 °C')),(MILCH,('Milch','milk'),('40 bis 45 °C','40 to 45 °C')),(WEISS,('weiss','white'),('40 bis 42 °C','40 to 42 °C')))):
    y=314+i*24; s.r(160,y-26,16,16,f,2,DUENN); s.t(186,y-12,*n); s.t(262,y-12,*w,st=True)
s.p('M16 364H384','s-raster')
zeilen(s,16,388,[('Danach die Schüssel aussen und unten','Afterwards dry the outside and the base'),('sofort abtrocknen.','of the bowl at once.')])
s.speichern()

# 3
s=S('temperprobe-entscheid',392,('Was sagt die Temperprobe?','What does the temper test show?'),
 ('Entscheidungsbaum. Erste Frage: Ist die Probe fest, glänzend und bricht sie glatt? Nein: zu wenig Kristalle, weiter impfen und rühren, nicht erwärmen, neu prüfen. Ja: zweite Frage, ist die Masse deutlich dicker als vorher? Ja: zu viele Kristalle, sehr vorsichtig erwärmen, neu prüfen. Nein: gut temperiert, arbeiten.',
  'Decision tree. First question: is the test sample set and glossy, with a clean break? No: too few crystals, keep seeding and stirring, do not warm, test again. Yes: second question, is the couverture clearly thicker than before? Yes: too many crystals, warm very gently, test again. No: well tempered, start work.'))
def frage(y,nr,z):
    s.r(16,y,180,96,'#f8eef3',8); s.t(30,y+25,*nr,st=True); zeilen(s,30,y+49,z)
def folge(y,h,f,ti,z,x=244,w=140):
    s.r(x,y,w,h,f,8); zeilen(s,x+12,y+25,ti,st=True); zeilen(s,x+12,y+25+len(ti)*19,z)
s.t(16,24,'Temperprobe machen, dann fragen:','Do the temper test, then ask:',st=True)
frage(48,('1. Die Probe','1. The sample'),[('fest, glänzend,','set, glossy,'),('glatter Bruch?','clean break?')])
folge(40,138,WARM,[('Zu wenig','Too few'),('Kristalle','crystals')],[('weiter impfen','keep seeding'),('und rühren,','and stirring,'),('nicht erwärmen,','do not warm,'),('neu prüfen','test again')])
s.t(219,88,'nein','no','middle',True); s.pf(202,98,238,98)
s.pf(106,150,106,194); s.t(118,178,'ja','yes',st=True)
frage(200,('2. Die Masse','2. The couverture'),[('deutlich dicker','clearly thicker'),('als vorher?','than before?')])
folge(192,119,WARM,[('Zu viele','Too many'),('Kristalle','crystals')],[('sehr vorsichtig','warm very'),('erwärmen,','gently,'),('neu prüfen','test again')])
s.t(219,240,'ja','yes','middle',True); s.pf(202,250,238,250)
s.pf(106,302,106,334); s.t(118,322,'nein','no',st=True)
s.r(16,340,368,40,'#cfe3d6',8); s.t(30,365,'Gut temperiert: arbeiten','Well tempered: start work',st=True)
s.speichern()

# 4
s=S('kristallformen-treppe',352,('Schmelzbereiche der sechs Kristallformen','Melting ranges of the six crystal forms'),
 ('Sechs waagrechte Balken steigen wie eine Treppe an, Achse von 10 bis 40 °C. Form I 13 bis 18 °C, Form II 17.1 bis 24 °C, Form III 22.4 bis 28 °C, Form IV 21 bis 33 °C, Form V 30 bis 34.5 °C, Form VI 33.5 bis 38.5 °C. Form V ist hervorgehoben: Sie ist das Ziel. Die Bereiche überlappen.',
  'Six horizontal bars rise like a staircase, axis from 10 to 40 °C. Form I 13 to 18 °C, form II 17.1 to 24 °C, form III 22.4 to 28 °C, form IV 21 to 33 °C, form V 30 to 34.5 °C, form VI 33.5 to 38.5 °C. Form V is highlighted: it is the target. The ranges overlap.'))
X=lambda g:82+(g-10)*9.5
for g in (10,20,30,40): s.p(f'M{X(g):g} 36V264','s-raster')
s.t(16,24,'Schmelzbereich der Kakaobutter','Melting range of cocoa butter',st=True)
for i,(n,a,b,wo) in enumerate((('VI',33.5,38.5,'l'),('V',30,34.5,'l'),('IV',21,33,'m'),('III',22.4,28,'r'),('II',17.1,24,'r'),('I',13,18,'r'))):
    y=42+i*37; z=n=='V'; w=(f'{a:g} bis {b:g} °C',f'{a:g} to {b:g} °C')
    if z: s.r(12,y-4,376,34,'#f8eef3',4,OHNE)
    s.t(18,y+18,f'Form {n}',None,st=z); s.r(X(a),y,(b-a)*9.5,26,CAS if z else FETT)
    if wo!='m' and not z: s.a(f'<rect x="{X(b)+3 if wo=="r" else X(a)-106:g}" y="{y+2}" width="103" height="22" fill="#fff"/>')
    s.t({'l':X(a)-9,'m':(X(a)+X(b))/2,'r':X(b)+9}[wo],y+18,*w,an={'l':'end','m':'middle','r':'start'}[wo],st=z)
    if z: s.t(X(b)+9,y+18,'Ziel','Target',st=True,c=CAS)
s.p(f'M{X(10):g} 268H{X(40):g}','s-achse')
for g in (10,20,30,40): s.p(f'M{X(g):g} 268v6','s-achse'); s.t(X(g),291,f'{g}'+(' °C' if g==40 else ''),None,'middle')
zeilen(s,16,321,[('Die Bereiche überlappen und hängen','The ranges overlap and depend'),('von der Kakaobutter ab.','on the cocoa butter.')])
s.speichern()

# 5
s=S('temperaturkurven',400,('Temperaturkurven für dunkle, Milch- und weisse Couverture','Temperature curves for dark, milk and white couverture'),
 ('Drei Kurven nebeneinander, Achse 20 bis 50 °C, je mit Schmelzen, Abkühlen und Arbeiten. Dunkel 55.5 %: 45 bis 50, 28 bis 29, 31 bis 32 °C. Milch 36.5 %: 40 bis 45, 27 bis 28, 30 bis 31 °C. Weiss 28 %: 40 bis 42, 25 bis 26, 28 bis 29 °C.',
  'Three curves side by side, axis from 20 to 50 °C, each with melting, cooling and working. Dark 55.5%: 45 to 50, 28 to 29, 31 to 32 °C. Milk 36.5%: 40 to 45, 27 to 28, 30 to 31 °C. White 28%: 40 to 42, 25 to 26, 28 to 29 °C.'))
Y=lambda g:306-(g-20)*7.4
for g in (20,30,40,50): s.p(f'M44 {Y(g):g}H388','s-raster'); s.t(36,Y(g)+5,str(g),None,'end')
s.t(16,60,'°C','°C')
for k,(n,pz,f,w) in enumerate(((('Dunkel','Dark'),'55.5',SCHOKO,((45,50),(28,29),(31,32))),(('Milch','Milk'),'36.5',MILCH,((40,45),(27,28),(30,31))),(('Weiss','White'),'28',WEISS,((40,42),(25,26),(28,29))))):
    x0=48+k*114; xs=[x0+18,x0+54,x0+90]; m=[Y((a+b)/2) for a,b in w]
    if k: s.p(f'M{x0-3} 14V330','s-raster')
    s.t(x0+6,24,*n,st=True); s.t(x0+6,43,pz+' %',pz+'%')
    s.p(f'M{xs[0]} {m[0]:g}C{xs[0]+14} {m[0]+40:g} {xs[1]-20} {m[1]:g} {xs[1]} {m[1]:g}S{xs[2]-18} {m[2]:g} {xs[2]} {m[2]:g}','s-verlauf')
    for i,(a,b) in enumerate(w):
        s.r(xs[i]-11,Y(b),22,Y(a)-Y(b),f,1,DUENN)
        s.t(xs[i],326,str(i+1),None,'middle',True)
        lx,ly=((x0+4,Y(b)-8),(xs[1],Y(a)+18),(x0+108,Y(b)-9))[i]
        tw=70; s.a(f'<rect x="{(lx-2,lx-tw/2,lx-62)[i]:g}" y="{ly-13:g}" width="{(tw,tw,62)[i]}" height="16" fill="#fff"/>') if i==1 or i==0 else None
        s.t(lx,ly,f'{a}–{b}',None,('start','middle','end')[i])
s.p('M44 306H388','s-achse')
s.p('M16 338H384','s-raster')
s.t(16,362,'1 schmelzen','1 melt',st=True); s.t(150,362,'2 abkühlen','2 cool',st=True); s.t(280,362,'3 arbeiten','3 work',st=True)
s.t(16,386,'Beispiele; die Packung geht vor.','Examples; the packet takes priority.')
s.speichern()

# 6
s=S('tablieren',500,('Tablieren auf Marmor in drei Schritten','Tabling on marble in three steps'),
 ('Schritt 1: Zwei Drittel der Couverture auf den Marmor giessen, ein Drittel bleibt warm in der Schüssel. Schritt 2: flach ausstreichen und zur Mitte schieben, ständig wiederholen, bis die Masse andickt und Spitzen zieht, 4 bis 5 °C unter der Arbeitstemperatur. Schritt 3: zurück in die Schüssel geben und glatt rühren, dann Temperprobe.',
  'Step 1: pour two thirds of the couverture onto the marble, one third stays warm in the bowl. Step 2: spread out thinly and push to the centre, repeat constantly until the couverture thickens and forms peaks, 4 to 5 °C below the working temperature. Step 3: return to the bowl and stir until smooth, then do the temper test.'))
def schuessel(x,y,voll):
    # voll: Füllhöhe von unten in Einheiten, Schüssel 100 breit und 54 tief
    b=48*math.sqrt(1-((48-voll)/48)**2) if voll<48 else 48
    s.f(f'M{x+50-b:.1f} {y+48-voll:g}H{x+50+b:.1f}A48 48 0 0 1 {x+50-b:.1f} {y+48-voll:g}Z',SCHOKO,OHNE)
    s.f(f'M{x} {y}A50 50 0 0 0 {x+100} {y}H{x+95}A45 45 0 0 1 {x+5} {y}Z','#fff')
def platte(x,y,w): s.r(x,y,w,16,STEIN,2)
s.t(16,24,'1. Aufteilen','1. Divide',st=True)
schuessel(16,48,24); platte(180,88,204); s.f('M206 88Q212 74 236 74H330Q354 74 360 88Z',SCHOKO)
s.p('M112 44Q170 26 234 62M225 52L234 62L221 63','s-verlauf')
s.t(16,124,'1/3 bleibt warm','1/3 stays warm'); s.t(282,124,'2/3 auf den Marmor','2/3 onto the marble','middle')
s.p('M16 142H384','s-raster')
s.t(16,166,'2. Bewegen, ständig wiederholen','2. Keep moving, repeat constantly',st=True)
platte(16,214,172); s.f('M24 214Q26 206 34 206H170Q178 206 180 214Z',SCHOKO)
s.pf(94,192,42,192); s.pf(110,192,162,192)
platte(212,214,172); s.f('M258 214Q270 188 288 190Q296 176 300 190Q326 188 338 214Z',SCHOKO)
s.pf(218,200,254,200); s.pf(378,200,342,200)
s.t(102,250,'flach ausstreichen','spread out thinly','middle'); s.t(298,250,'zur Mitte schieben','push to the centre','middle')
zeilen(s,16,280,[('Bis die Masse andickt und Spitzen zieht:','Until it thickens and forms peaks:'),('4 bis 5 °C unter Arbeitstemperatur','4 to 5 °C below working temperature')])
s.p('M16 316H384','s-raster')
s.t(16,340,'3. Zurückgeben','3. Return to the bowl',st=True)
platte(16,404,204); s.f('M82 404Q94 380 112 382Q119 368 124 382Q148 380 158 404Z',SCHOKO)
schuessel(284,368,42); s.p('M140 366Q210 326 300 352M290 341L300 352L286 355','s-verlauf')
zeilen(s,16,454,[('Mit dem warmen Drittel glatt rühren,','Stir with the warm third until smooth,'),('dann Temperprobe.','then do the temper test.')])
s.h=486
s.speichern()

# 7
s=S('praline-schnitt',440,('Gegossene Praline im Schnitt','Cross-section of a moulded chocolate'),
 ('Oben die Pralinenform im Schnitt: Die Hülle kleidet die Mulde aus, die Füllung hat höchstens 28 °C und endet 1.5 mm unter dem Rand, damit der Deckel Platz hat. Die Form hat rund 20 °C. Unten die ausgeformte Praline: Hülle mit glänzender Oberseite, Füllung und Deckel als Unterseite.',
  'Top, the chocolate mould in cross-section: the shell lines the cavity, the filling is no warmer than 28 °C and ends 1.5 mm below the rim to leave room for the cap. The mould is at about 20 °C. Bottom, the demoulded chocolate: shell with a glossy top, filling, and the cap as the base.'))
s.t(16,24,'In der Form, vor dem Deckeln','In the mould, before capping',st=True)
s.f('M16 60H46L62 140Q66 160 86 160H166Q186 160 190 140L206 60H236V184H16Z',STAHL)
s.f('M46 60L62 140Q66 160 86 160H166Q186 160 190 140L206 60H194L179 136Q176 149 163 149H89Q76 149 73 136L58 60Z',SCHOKO)
s.f('M61.2 76H190.8L179 136Q176 149 163 149H89Q76 149 73 136Z',WARM)
s.p('M40 60H212','s-kontur','stroke-dasharray="4 5" style="stroke-width:1.5"')
s.t(126,117,'Füllung','Filling','middle')
zeilen(s,256,58,[('Rand frei:','Leave free:'),('1.5 mm','1.5 mm')]); s.p('M252 60L160 68','s-zeiger')
zeilen(s,256,104,[('Füllung:','Filling: no'),('höchstens 28 °C','more than 28 °C')]); s.p('M252 106L172 100','s-zeiger')
s.t(256,150,'Hülle','Shell'); s.p('M252 145L188 137','s-zeiger')
zeilen(s,256,176,[('Form:','Mould:'),('rund 20 °C','about 20 °C')]); s.p('M252 174L212 170','s-zeiger')
s.p('M16 212H384','s-raster')
s.t(16,236,'Ausgeformt und gewendet','Demoulded and turned over',st=True)
s.f('M46 370L62 290Q66 270 86 270H166Q186 270 190 290L206 370Z',SCHOKO)
s.f('M61.2 354L73 294Q76 281 89 281H163Q176 281 179 294L190.8 354Z',WARM)
s.p('M49.2 354H202.8')
s.t(126,323,'Füllung','Filling','middle')
zeilen(s,256,274,[('Hülle: aussen','Shell: glossy'),('glänzend','outside')]); s.p('M252 276L186 280','s-zeiger')
zeilen(s,256,350,[('Deckel: jetzt','Cap: now'),('die Unterseite','the base')]); s.p('M252 354L198 362','s-zeiger')
s.p('M20 372H232','s-kontur','style="stroke-width:3"')
zeilen(s,16,404,[('Der Rand bleibt sauber, sonst haftet','Keep the rim clean, otherwise the cap'),('der Deckel nicht.','will not stick.')])
s.speichern()

# 8
s=S('fettreif-zuckerreif',422,('Fettreif und Zuckerreif im Schnitt','Fat bloom and sugar bloom in cross-section'),
 ('Zwei Schnitte durch Schokolade. Links Fettreif: Kakaobutter wandert aus dem Innern an die Oberfläche und bildet einen Schleier. Ursache: schlecht temperiert, Wärme oder Öl aus der Füllung. Fühlt sich fettig an und verschwindet beim Reiben. Rechts Zuckerreif: Kondenswasser löst Zucker, nach dem Trocknen bleiben raue Zuckerkristalle. Ursache: Kondenswasser, zu kalte oder feuchte Lagerung. Bleibt rau.',
  'Two cross-sections of chocolate. Left, fat bloom: cocoa butter migrates from the inside to the surface and forms a haze. Cause: poor tempering, warmth or oil from the filling. Feels greasy and disappears when rubbed. Right, sugar bloom: condensation dissolves sugar, and rough sugar crystals remain after drying. Cause: condensation, storage that is too cold or damp. Stays rough.'))
s.t(16,24,'Fettreif','Fat bloom',st=True); s.t(212,24,'Zuckerreif','Sugar bloom',st=True)
s.t(16,48,'Kakaobutter','Cocoa butter'); s.p('M50 54V88','s-zeiger')
for x in (16,212): s.r(x,98,172,90,SCHOKO,3)
s.f('M17 98Q22 87 38 91Q52 84 68 91Q86 86 102 90Q120 84 136 91Q154 86 170 91Q184 88 187 98Z',FETT)
for x,h in ((46,126),(102,118),(158,126)):
    s.pf(x,166,x,h-8,'s-verlauf'); s.o[-1]=s.o[-1].replace('d="','style="stroke:#fff" d="'); s.c(x,173,6,FETT,DUENN)
s.t(212,48,'Wasser','Water'); s.p('M236 54V66','s-zeiger'); s.t(384,48,'Zucker','Sugar','end'); s.p('M352 54V80','s-zeiger')
for x,g in ((236,1),(268,.8)): s.f(f'M{x} {98-28*g:g}C{x+4*g:g} {98-20*g:g} {x+10*g:g} {98-15*g:g} {x+10*g:g} {98-9*g:g}A{10*g:g} {9*g:g} 0 0 1 {x-10*g:g} {98-9*g:g}C{x-10*g:g} {98-15*g:g} {x-4*g:g} {98-20*g:g} {x} {98-28*g:g}Z',WASSER)
s.pf(284,84,306,84)
for x,w,g in ((312,9,8),(324,12,-14),(338,9,20),(349,13,-6),(364,10,14),(375,7,-10)): s.a(f'<rect x="{x}" y="{98-w}" width="{w}" height="{w}" fill="#fff" {DUENN} transform="rotate({g} {x+w/2:g} {98-w/2:g})"/>')
s.p('M212 98H384')
zeilen(s,298,138,[('Wasser löst','Water dissolves'),('Zucker und','sugar and'),('verdunstet','evaporates')],'middle',c='#fff')
def block(y,ti,l,r):
    s.p(f'M16 {y-20}H384','s-raster'); s.t(16,y,*ti,st=True); zeilen(s,16,y+21,l); zeilen(s,212,y+21,r)
block(224,('Bild','Look'),[('grau-weisser Schleier','greyish-white haze')],[('rau und körnig','rough and grainy')])
block(286,('Fingerprobe','Finger test'),[('fettig, geht beim','greasy, rubs'),('Reiben weg','away')],[('bleibt rau','stays rough')])
block(364,('Ursache','Cause'),[('schlecht temperiert,','poorly tempered,'),('Wärme, Öl aus Füllung','warmth, oil in filling')],[('Kondenswasser,','condensation, storage'),('zu kalt oder feucht','too cold or damp')])
s.speichern()
