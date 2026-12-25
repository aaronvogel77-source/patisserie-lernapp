import re,sys,math,random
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
TEIG,FETT,PAP='#e9e4da','#f5dc9a','#fff'; CAS='#7b1e4b'; WARM='#f1cfb6'; DUENN='stroke="#20262b" stroke-width="1.5"'
OHNE='stroke="none"'

# 1
s=S('kleber-skala',300,('Kleber von wenig bis viel','Gluten from low to high'),
 ('Ein Keil wird von links nach rechts dicker, sein Netz dichter: wenig Kleber in geriebenem Teig, Mürbeteig und Zuckerteig, mittel in Blätterteig, viel in Hefeteig und Strudelteig. Die Übergänge sind fliessend.',
  'A wedge gets thicker from left to right and its network denser: little gluten in rubbed-in, sweet shortcrust and sweet almond pastry, medium in puff pastry, a lot in yeast dough and strudel dough. The transitions are gradual.'))
s.t(16,24,'Wenig Kleber','Little gluten',st=1); s.t(384,24,'Viel Kleber','A lot of gluten','end',1)
oben=lambda x:108-(x-16)/368*68
s.f(f'M16 {oben(16)-4:g}L384 {oben(384):g}V120H16Z',TEIG,OHNE)
s.a('<clipPath id="k"><path d="M16 104L384 40V120H16Z"/></clipPath><g clip-path="url(#k)">')
x=40;d=''
while x<440:
    d+=f'M{x:.0f} 120L{x-60:.0f} 36M{x-60:.0f} 120L{x:.0f} 36'; x+=max(9,34-(x-40)*.075)
s.p(d,'s-verlauf','style="stroke-width:1.5"'); s.a('</g>')
s.p('M16 104L384 40V120H16Z')
for x in (74,200,308): pass
def sp(x,z,an='middle',y0=0):
    for i,(d,e,b) in enumerate(z): s.t(x,y0+i*19,d,e,an,b)
for x in (70,192,272,346): s.p(f'M{x} 120v12','s-achse')
sp(16,[('Geriebener Teig','Rubbed-in pastry',1),('Mürbeteig','Sweet shortcrust',1),('Zuckerteig','Sweet almond',1)],'start',152)
sp(192,[('Blätter-','Puff',1),('teig','pastry',1)],'middle',152)
sp(272,[('Hefe-','Yeast',1),('teig','dough',1)],'middle',152)
sp(346,[('Strudel-','Strudel',1),('teig','dough',1)],'middle',152)
s.p('M16 210H384','s-raster')
sp(16,[('kurz mischen,','mix briefly,',0),('nicht kneten','do not knead',0)],'start',234)
sp(192,[('mittel','medium',0)],'middle',234)
sp(272,[('kneten','knead',0)],'middle',234)
sp(346,[('kneten','knead',0),('und ruhen','and rest',0)],'middle',234)
s.t(16,284,'Die Übergänge sind fliessend.','The transitions are gradual.')
s.speichern()

# 2
s=S('butter-im-mehl',352,('Butter fein verrieben oder in groben Stücken','Butter rubbed in finely or left in large pieces'),
 ('Links ist die Butter fein im Mehl verrieben, das Gebäck wird mürb und sandig. Rechts bleiben grobe Butterstücke, das Gebäck wird eher blättrig. Der Übergang ist fliessend.',
  'On the left the butter is rubbed finely into the flour and the pastry turns short and sandy. On the right large pieces of butter remain and the pastry turns rather flaky. The transition is gradual.'))
random.seed(4)
s.t(16,24,'Fein verrieben','Rubbed in finely',st=1); s.t(212,24,'Grobe Stücke','Large pieces',st=1)
for x in (16,212): s.r(x,36,172,104,TEIG,6)
for i in range(11):
    for j in range(7): s.c(28+i*14.8+random.uniform(-2,2),48+j*13.3+random.uniform(-2,2),3.2,FETT,'stroke="#20262b" stroke-width="1"')
for x,y,w,h,g in ((226,50,40,20,-8),(290,46,46,18,6),(348,62,24,22,10),(236,88,44,22,10),(300,84,42,20,-12),(226,118,34,14,0),(286,114,44,18,5),(346,102,28,26,-6)):
    s.a(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="{FETT}" {K} transform="rotate({g} {x+w/2} {y+h/2})"/>')
s.t(16,162,'Butter gelb, Mehl hell','Butter yellow, flour pale')
for x in (102,298): s.pf(x,174,x,198)
s.f('M16 292V224Q40 212 66 218T120 216T188 224V292Z',TEIG)
for i in range(58): s.c(random.uniform(23,181),random.uniform(230,285),random.choice((1.2,1.8,2.4)),CAS,OHNE)
for i in range(6):
    y=283-i*12.6; q=(5,-4,6,-3,5,-5)[i]*.6; s.f(f'M212 {y:g}Q255 {y-q:g} 298 {y:g}T384 {y:g}V{y+8:g}Q341 {y+8+q:g} 298 {y+8:g}T212 {y+8:g}Z',TEIG,DUENN)
s.t(16,316,'mürb und sandig','short and sandy',st=1); s.t(212,316,'eher blättrig','rather flaky',st=1)
s.t(16,341,'Der Übergang ist fliessend.','The transition is gradual.')
s.speichern()

# 3
s=S('form-auslegen',404,('Ring mit Teig auslegen','Lining a ring with pastry'),
 ('Ring im Schnitt, 8 cm Durchmesser und 2 cm hoch, Teig 3 mm dick. Der Teig sinkt locker bis in die Ecke. Falsch ist gezogener Teig: Er liegt nicht in der Ecke an und schnellt im Ofen zurück.',
  'Cross-section of a ring, 8 cm in diameter and 2 cm high, pastry 3 mm thick. The pastry sinks loosely right into the corner. Stretched pastry is wrong: it does not reach the corner and springs back in the oven.'))
s.t(180,22,'8 cm Ø','8 cm diameter','middle'); L,R=44,316
s.pf(180,34,L,34,'s-achse',6); s.pf(180,34,R,34,'s-achse',6)
s.f(f'M{L} 52V120H{R}V52H{R-10}V110H{L+10}V52Z',TEIG)
for x in (L-6,R): s.r(x,52,6,68,'#aeb6bc',0,DUENN)
s.p('M20 121H340','s-kontur','style="stroke-width:3"')
s.pf(350,86,350,52,'s-achse',6); s.pf(350,86,350,120,'s-achse',6); s.t(358,91,'2 cm')
s.t(180,84,'Teig 3 mm','Pastry 3 mm','middle'); s.p('M180 90V112','s-zeiger')
s.t(20,144,'Ring auf Blech mit Backpapier','Ring on a tray with baking paper')
s.p('M16 162H384','s-raster')
for x0,ok in ((16,1),(212,0)):
    s.t(x0,186,('Richtig','Falsch')[1-ok],('Right','Wrong')[1-ok],st=1,c=('#1d5c43' if ok else '#a5281b'))
    s.r(x0+8,200,12,112,'#aeb6bc',0,DUENN); s.p(f'M{x0} 314H{x0+160}','s-kontur','style="stroke-width:3"')
    if ok: s.f(f'M{x0+20} 200V313H{x0+160}V295H{x0+38}V200Z',TEIG)
    else: s.f(f'M{x0+20} 200V236Q{x0+26} 313 {x0+104} 313H{x0+160}V301H{x0+108}Q{x0+38} 300 {x0+32} 236V200Z',TEIG)
s.p('M84 214V268L64 288M64 277V288H75','s-verlauf')
s.pf(300,268,344,226); s.p('M263 262L236 300','s-zeiger') if 0 else None
s.t(16,340,'sinkt locker','sinks loosely'); s.t(16,359,'in die Ecke','into the corner')
s.t(212,340,'gezogen: Ecke hohl,','stretched: hollow'); s.t(212,359,'Teig schnellt im','corner, springs back'); s.t(212,378,'Ofen zurück','in the oven')
s.speichern()

# 4
s=S('blind-backen',400,('Blind backen mit und ohne Gewicht','Blind baking with and without weights'),
 ('Oben Teig in der Form, darauf Backpapier und Gewicht bis an den Rand: Boden flach, Wand gestützt. Unten ohne Gewicht: Dampf wölbt den Boden zu einer Blase, und der Rand rutscht ab.',
  'Top: pastry in the tin with baking paper and weights up to the rim: flat base, supported sides. Bottom: without weights steam lifts the base into a bubble and the sides slide down.'))
L,R=60,340
def ring(y):
    for x in (L-6,R): s.r(x,y,6,74,'#aeb6bc',0,DUENN)
    s.p(f'M30 {y+75}H370','s-kontur','style="stroke-width:3"')
s.t(16,24,'Mit Gewicht bis an den Rand','With weights up to the rim',st=1)
s.t(60,56,'Gewicht','Weights'); s.t(262,56,'Backpapier','Baking paper'); y=78
s.f(f'M{L} {y}V{y+74}H{R}V{y}H{R-12}V{y+62}H{L+12}V{y}Z',TEIG)
for j in range(3):
    for i in range(14-(j%2)): s.c(83.5+(j%2)*9+i*17.9,y+50-j*16.5,8,'#fff',DUENN)
s.p(f'M{L+14} {y-10}V{y+60}H{R-14}V{y-10}','s-verlauf-2','stroke-dasharray="8 5"'); ring(y)
s.p(f'M90 62L96 {y+12}','s-zeiger'); s.p(f'M320 65L{R-13} {y-6}','s-zeiger')
s.t(60,178,'Boden bleibt flach, Wand steht','Base stays flat, sides hold')
s.p('M16 198H384','s-raster')
s.t(16,224,'Ohne Gewicht','Without weights',st=1); y=276
s.t(200,250,'Blase durch Dampf','Bubble from steam','middle')
s.f(f'M{L} {y+38}Q{L+2} {y+30} {L+14} {y+36}Q{L+22} {y+62} {L+50} {y+62}C130 {y+60} 150 {y+4} 200 {y+4}S270 {y+60} {R-50} {y+62}Q{R-22} {y+62} {R-14} {y+36}Q{R-2} {y+30} {R} {y+38}V{y+74}H{R-50}C262 {y+72} 250 {y+16} 200 {y+16}S138 {y+72} {L+50} {y+74}H{L}Z',TEIG)
ring(y)
for x in (180,200,220): s.pf(x,y+66,x,y+(32 if x!=200 else 27),'s-verlauf',7)
for x in (L+22,R-22): s.pf(x,y+2,x,y+30)
s.t(60,376,'Rand rutscht ab','Sides slide down')
s.p('M66 362V340','s-zeiger') if 0 else None
s.speichern()

# 5
s=S('blaetterteig-dampf',392,('Dampf hebt den Blätterteig','Steam lifts puff pastry'),
 ('Links roher Blätterteig: dünne Teigschichten, dazwischen ganze Butterschichten. Rechts im Ofen: Dampf drückt die Teigschichten auseinander. Unten: Durch ein Loch in der Fettschicht entweicht der Dampf, das Gebäck bleibt niedrig.',
  'Left, raw puff pastry: thin layers of dough with unbroken layers of butter between them. Right, in the oven: steam pushes the dough layers apart. Bottom: steam escapes through a hole in the fat layer and the pastry stays low.'))
s.t(16,24,'Vor dem Backen','Before baking',st=1); s.t(212,24,'Im Ofen','In the oven',st=1)
b=196; 
for i in range(9): s.r(16,b-10-i*10,140,10,FETT if i%2 else TEIG,0,DUENN)
s.p('M34 101V84','s-zeiger'); s.t(16,79,'Teig','Dough'); s.p('M118 111V84','s-zeiger'); s.t(92,79,'Butter','Butter')
s.pf(166,151,198,151)
for i in range(5):
    y=b-10-i*32; q=4 if i else 0
    s.f(f'M212 {y}Q255 {y-q*2} 298 {y}T384 {y}V{y+10}Q341 {y+10+q*2} 298 {y+10}T212 {y+10}Z',TEIG,DUENN)
    if i<4:
        for x in (236,298,360): s.pf(x,y-4,x,y-17,'s-verlauf',6)
s.t(212,220,'Dampf hebt','Steam lifts'); s.t(212,239,'jede Schicht','every layer')
s.t(16,220,'Butterschichten','Butter layers'); s.t(16,239,'sind ganz','are unbroken')
s.p('M16 256H384','s-raster')
s.t(16,280,'Loch in der Fettschicht','Hole in the fat layer',st=1)
for i in range(5):
    y=360-i*13
    if i%2: s.r(16,y,58,13,FETT,0,DUENN); s.r(118,y,58,13,FETT,0,DUENN)
    else: s.r(16,y,160,13,TEIG,0,DUENN)
s.pf(96,370,96,298)
s.t(200,322,'Dampf entweicht,','Steam escapes,'); s.t(200,341,'das Gebäck','the pastry'); s.t(200,360,'bleibt niedrig','stays low')
s.speichern()

# 6
s=S('butter-innen-aussen',388,('Drei Arten Blätterteig: wo die Butter liegt','Three kinds of puff pastry: where the butter is'),
 ('Drei Schnitte. Butter innen: Der Teig hüllt die Butterplatte ein. Butter aussen: Die Buttermasse hüllt den Teig ein. Blitz: Butterstücke im ganzen Teig verteilt.',
  'Three cross-sections. Butter inside: the dough encloses the butter block. Butter outside: the butter mixture encloses the dough. Rough puff: pieces of butter throughout the dough.'))
for y,a,b,ti,tx in ((16,TEIG,FETT,('Butter innen','Butter inside'),(('deutsch','classic'),('Teig schützt','dough protects'),('die Butter','the butter'))),
                 (136,FETT,TEIG,('Butter aussen','Butter outside'),(('invers, Butter','inverted, butter'),('mit Mehl','mixed with'),('verknetet','flour'))),
                 (256,TEIG,None,('In Stücken','In pieces'),(('Blitz, schnell','rough puff, quick'),('gemacht, steigt','to make, rises'),('weniger','less')))):
    s.r(16,y,204,96,a,10)
    if b:
        s.r(40,y+24,156,48,b,3)
        o,i=(('Teig','Dough'),('Butter','Butter')) if b==FETT else (('Buttermasse','Butter mixture'),('Teig','Dough'))
        s.t(118,y+17,*o,'middle'); s.t(118,y+53,*i,'middle')
    else:
        for x,yy,g in ((32,14,8),(78,10,-10),(170,12,12),(28,62,-12),(66,70,6),(112,68,-6),(162,66,9),(182,40,-15),(24,38,4)):
            s.a(f'<rect x="{x}" y="{y+yy}" width="26" height="15" rx="3" fill="{FETT}" {DUENN} transform="rotate({g} {x+13} {y+yy+7})"/>')
        s.t(118,y+53,'Teig','Dough','middle')
        s.t(118,372,'gelb: Butter','yellow: butter','middle')
    s.t(236,y+18,*ti,st=1)
    for i,z in enumerate(tx): s.t(236,y+42+i*19,*z)
s.speichern()

# 7
s=S('touren-falten',516,('Einfache und doppelte Tour','Single and double turn'),
 ('Einfache Tour: Rechteck in drei Teile, ein Drittel zur Mitte, das andere darüber, ergibt 3 Lagen. Doppelte Tour: beide Enden zur Mitte, dann wie ein Buch schliessen, ergibt 4 Lagen. Nach dem Kühlen um 90 Grad drehen. Vier einfache Touren: 3 mal 3 mal 3 mal 3 gleich 81 Fettschichten.',
  'Single turn: a rectangle in three parts, one third to the centre, the other on top, gives 3 layers. Double turn: both ends to the centre, then closed like a book, gives 4 layers. After chilling rotate by 90 degrees. Four single turns: 3 times 3 times 3 times 3 equals 81 fat layers.'))
def streifen(y,n):
    w=228/n; s.r(16,y,228,46,TEIG,2)
    for i in range(1,n): s.p(f'M{16+i*w:g} {y}V{y+46}','s-kontur','stroke-dasharray="4 5" style="stroke-width:1.5"')
def bogen(x1,x2,y,h):
    m=(x1+x2)/2; v=1 if x2>x1 else -1
    s.p(f'M{x1:g} {y}Q{m:g} {y-h} {x2:g} {y}M{x2-9*v:g} {y-9}L{x2:g} {y}L{x2-11*v:g} {y+1}','s-verlauf')
def stapel(x,y,n):
    for i in range(n): s.r(x,y-i*12,72,12,TEIG,2,DUENN)
s.t(16,24,'Einfache Tour','Single turn',st=1); streifen(60,3); bogen(54,130,56,34); bogen(206,150,56,34)
s.pf(254,83,286,83); stapel(304,94,3); s.t(340,130,'3 Lagen','3 layers','middle',1)
s.t(16,130,'ein Drittel zur Mitte,','one third to the centre,'); s.t(16,149,'das andere darüber','the other on top')
s.p('M16 168H384','s-raster')
s.t(16,192,'Doppelte Tour','Double turn',st=1); streifen(228,4); bogen(44,124,224,34); bogen(216,136,224,34)
s.pf(254,251,286,251); stapel(304,264,4); s.t(340,300,'4 Lagen','4 layers','middle',1)
s.t(16,300,'beide Enden zur Mitte,','both ends to the centre,'); s.t(16,319,'dann wie ein Buch schliessen','then close like a book')
s.p('M16 338H384','s-raster')
s.t(16,362,'Vor der nächsten Tour','Before the next turn',st=1)
s.r(20,392,76,30,TEIG,2); s.pf(106,407,138,407); s.r(162,376,30,62,TEIG,2)
s.t(212,392,'30 min kühlen,','chill for 30 min,'); s.t(212,411,'um 90° drehen,','rotate by 90°,'); s.t(212,430,'neu ausrollen','roll out again')
s.p('M16 454H384','s-raster')
s.t(16,478,'4 einfache Touren','4 single turns',st=1); s.t(16,502,'3 × 3 × 3 × 3 = 81 Fettschichten','3 × 3 × 3 × 3 = 81 fat layers')
s.speichern()

# 8
s=S('hefe-temperatur',404,('Was die Hefe bei welcher Temperatur tut','What yeast does at which temperature'),
 ('Senkrechte Temperaturachse von 10 bis 60 °C. 15 bis 20 °C: arbeitet langsam. 26 bis 29 °C: arbeitet normal. 32 bis 38 °C: arbeitet schnell, das Aroma leidet eher. 59 °C: ist tot. Dazwischen sind die Übergänge fliessend. Flüssigkeit für Hefe höchstens 37 °C.',
  'Vertical temperature axis from 10 to 60 °C. 15 to 20 °C: works slowly. 26 to 29 °C: works normally. 32 to 38 °C: works fast, the flavour is more likely to suffer. 59 °C: is dead. In between the transitions are gradual. Liquid for yeast no hotter than 37 °C.'))
Y=lambda g:366-(g-10)*6.6
s.r(164,Y(60),36,Y(10)-Y(60),'#fff')
for g in range(12,60,1):
    if not(15<=g<=20 or 26<=g<=29 or 32<=g<=38) and g%2==0 and g<58:
        for x in (173,182,191): s.c(x,Y(g),1.3,'#56606a',OHNE)
for a,b,f in ((15,20,'#cfe2f0'),(26,29,'#cfe3d6'),(32,38,WARM)): s.r(164,Y(b),36,Y(a)-Y(b),f,0,OHNE)
s.p(f'M164 {Y(59):g}H200','s-verlauf','style="stroke-width:5"')
s.r(164,Y(60),36,Y(10)-Y(60),'none')
for g in range(10,61,10): s.p(f'M158 {Y(g):g}h6','s-achse'); s.t(152,Y(g)+5,f'{g}'+(' °C' if g==60 else ''),None,'end')
def z(g,y,ti,*tx):
    s.p(f'M202 {Y(g):g}H214','s-zeiger'); s.t(220,y,*ti,st=1)
    for i,q in enumerate(tx): s.t(220,y+19+i*19,*q)
z(59,Y(59)+5,('59 °C','59 °C'),('Hefe ist tot','yeast is dead'))
z(35,Y(35)-14,('32 bis 38 °C','32 to 38 °C'),('arbeitet schnell,','works fast, flavour'),('Aroma leidet eher','may suffer'))
z(27.5,Y(27.5)+5,('26 bis 29 °C','26 to 29 °C'),('arbeitet normal','works normally'))
z(17.5,Y(17.5)+5,('15 bis 20 °C','15 to 20 °C'),('arbeitet langsam','works slowly'))
s.t(16,Y(37)-14,'Flüssigkeit','Liquid'); s.t(16,Y(37)+5,'höchstens','no hotter'); s.t(16,Y(37)+24,'37 °C','than 37 °C')
s.pf(100,Y(37),160,Y(37),'s-zeiger',6)
s.t(16,394,'Gepunktet: fliessender Übergang','Dotted: gradual transition')
s.speichern()

# 9
s=S('croissant-ablauf',480,('Ablauf und Temperaturen beim Croissant','Croissant steps and temperatures'),
 ('Zeitstrahl von oben nach unten. Kneten: Teig 22 bis 24 °C. Über Nacht kühlen: 12 bis 14 Stunden bei 2 bis 4 °C. Butter einschlagen: Teig 2 bis 4 °C, Butter 13 bis 15 °C. Tourieren: dazwischen 20 bis 30 Minuten kühlen. Ausrollen, schneiden, formen. Garen: 2 bis 3 Stunden bei 26 bis 27 °C. Backen: Heissluft 210 °C, 12 bis 15 Minuten.',
  'Timeline from top to bottom. Knead: dough 22 to 24 °C. Chill overnight: 12 to 14 hours at 2 to 4 °C. Enclose the butter: dough 2 to 4 °C, butter 13 to 15 °C. Laminate: chill for 20 to 30 minutes between turns. Roll out, cut, shape. Prove: 2 to 3 hours at 26 to 27 °C. Bake: fan oven 210 °C, 12 to 15 minutes.'))
S9=[('kühl','Kneten','Knead',('Teig 22 bis 24 °C','Dough 22 to 24 °C')),
('kalt','Über Nacht kühlen','Chill overnight',('2 bis 4 °C, 12 bis 14 Stunden','2 to 4 °C, 12 to 14 hours')),
('kalt','Butter einschlagen','Enclose the butter',('Teig 2 bis 4 °C, Butter 13 bis 15 °C','Dough 2 to 4 °C, butter 13 to 15 °C')),
('kalt','Tourieren','Laminate',('dazwischen 20 bis 30 min kühlen','chill 20 to 30 min between turns')),
('kalt','Ausrollen, schneiden, formen','Roll out, cut, shape',('kühl und zügig arbeiten','')),
('lau','Garen','Final proof',('26 bis 27 °C, 2 bis 3 Stunden','26 to 27 °C, 2 to 3 hours')),
('heiss','Backen','Bake',('Heissluft 210 °C, 12 bis 15 min','Fan oven 210 °C, 12 to 15 min'))]
S9[4]=('kalt','Ausrollen, schneiden, formen','Roll out, cut, shape',('mit scharfem Messer, nicht drücken','use a sharp knife, do not press'))
F9={'kalt':'#cfe2f0','lau':WARM,'kühl':'#cfe3d6','heiss':'#e8a48f'}
s.p('M88 34V442','s-kontur','style="stroke-width:3"')
for i,(a,d,e,x) in enumerate(S9):
    y=34+i*68; s.c(88,y,14,F9[a]); s.t(88,y+5,str(i+1),None,'middle',1)
    s.t(66,y+5,{'kalt':'kalt','lau':'warm','kühl':'kühl','heiss':'heiss'}[a],{'kalt':'cold','lau':'warm','kühl':'cool','heiss':'hot'}[a],'end')
    s.t(114,y-3,d,e,st=1); s.t(114,y+17,*x)
s.speichern()

# 10
s=S('wassertemperatur',356,('Wassertemperatur berechnen','Working out the water temperature'),
 ('Balken von oben nach unten: 3 mal 24 °C Zieltemperatur ergibt 72. Davon ab: Raum 22, Mehl 20, Knetwärme 11. Es bleiben 19 °C für das Wasser.',
  'Bars from top to bottom: 3 times the target temperature of 24 °C gives 72. Subtract room 22, flour 20, friction heat 11. This leaves 19 °C for the water.'))
u=368/72; x=384
Z10=[(72,'#e9e4da',('3 × 24 °C Zieltemperatur','3 × 24 °C target temperature'),'72'),(22,WARM,('Raum','Room'),'− 22'),(20,WARM,('Mehl','Flour'),'− 20'),(11,WARM,('Knetwärme','Friction heat'),'− 11'),(19,'#cfe2f0',('Wasser','Water'),'= 19 °C')]
for i,(w,f,l,z_) in enumerate(Z10):
    y=34+i*64; b=w*u; x0=x-b if i<4 else 16
    if i in(1,2,3): pass
    s.t(16,y-10,*l,st=i in(0,4)); s.t(384,y-10,z_,None,'end',1)
    s.r(x0,y,b,26,f)
    if i<4:
        nx=x if i==0 else x0
        s.p(f'M{nx:g} {y+27}V{y+63}','s-kontur','stroke-dasharray="3 5" style="stroke-width:1.5"') if i else None
        if i: x=x0
        else: s.a(f'<path class="s-raster" d="M16 {y+27}V{y+63}"/>') if 0 else None
s.t(16,342,'72 − 22 − 20 − 11 = 19')
s.speichern()
