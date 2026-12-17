from PIL import Image,ImageDraw,ImageColor
from math import sin,cos,pi,hypot
from random import seed,randint as r,choice,random
seed(44)
im=Image.new('RGB',(720,350))
d=ImageDraw.Draw(im)
def rgb(c):return ImageColor.getrgb('#'+c)
def mix(a,b,t):return tuple(round(x+(y-x)*t) for x,y in zip(a,b))
def ramp(stops,y):
    for (lo,a),(hi,b) in zip(stops,stops[1:]):
        if y<=hi:return mix(rgb(a),rgb(b),(y-lo)/(hi-lo))
def box(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),fill=rgb(c) if isinstance(c,str) else c)
def poly(points,c):d.polygon(points,fill=rgb(c))
sky=[(0,'090b1b'),(55,'181539'),(103,'442778'),(140,'9851ac'),(176,'f07394'),(208,'ffad75'),(350,'201d48')]
for y in range(350):
    for x in range(720):
        im.putpixel((x,y),mix(rgb('0a0b1a'),ramp(sky,y),max(0,1-((x-519)/340)**2)))
for i in range(440):
    x,y=r(12,719),r(0,153)
    c=mix(im.getpixel((x,y)),rgb('fff1ff'),random()*.8)
    box(x,y,1,1,c)
    if i%35==0:
        box(x-1,y,3,1,c);box(x,y-2,1,5,c)
for x,y,n in [(417,79,37),(620,61,22),(357,119,14)]:
    for i in range(n):box(x+i,y-i//2,1,1,mix(rgb('fff4ff'),im.getpixel((x+i,y-i//2)),(i/n)**.55))
for i in range(54):
    x,y=r(302,740),r(91,196)
    if abs(x-520)<60:continue
    c=mix(im.getpixel((min(719,x),y)),rgb(choice(['f990ac','46246b','402267'])),.45)
    for j in range(13):
        a,b=r(-33,33),r(0,6)
        box(x+a,y-int(b*(1-abs(a)/34)),r(3,30),r(1,3),c)
    box(x-22,y+4,r(10,64),1,mix(c,rgb('ffd49e'),.4))
im.save("art/sky.png")
layers = [im.convert("RGBA")]
def next_layer(name):
    global im,d
    if name:
        im.save("art/"+name+".png")
        layers.append(im)
    im=Image.new("RGBA",(720,350))
    d=ImageDraw.Draw(im)
for y in range(114,207):
    w=int((46**2-(y-160)**2)**.5)
    if y<164 or (y-164)%8>min(5,(y-158)//7):
        box(519-w,y,2*w+1,1,ramp([(114,'fff6c5'),(159,'ffcb83'),(207,'ff776d')],y))
layers[0]=im.convert("RGBA")
next_layer(None)
def ridge(pts,base,light,rough=1,trees=0):
    p=0
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        for x in range(x0,x1):
            p=p*.85+r(-1,1)*rough
            y=int(y0+(y1-y0)*(x-x0)/(x1-x0)+p+sin(x*.21)*1.6)
            box(x,y,1,350-y,base)
            if (y1-y0)*(519-x)>0:
                for i in range(r(0,3)):
                    a=r(0,12)
                    box(x,y+a,1,r(1,6),mix(rgb(light),rgb(base),a/15))
            if trees and random()<.6:pine(x,y+2,r(3,trees),base)
def pine(x,y,h,c):
    box(x,y-h,max(1,h//47),h,c)
    for i in range(2,h):
        w=int((i**.93)*.27*(.45+random()*.6))
        for s in [-1,1]:
            b=int(w*random()+.5)
            d.line((x,y-h+i,x+s*b,y-h+i+b//2),fill=rgb(c),width=max(1,h//55))
ridge([(0,126),(360,153),(392,170),(419,149),(436,172),(455,164),(474,181),(490,175),(520,193),(537,180),(549,183),(590,144),(610,163),(660,113),(720,148)],'814078','f49199')
ridge([(0,143),(352,154),(393,192),(427,181),(477,208),(517,215),(565,187),(577,191),(633,147),(720,158)],'502c70','af5089')
next_layer("peaks")
ridge([(0,166),(370,178),(442,212),(477,225),(540,221),(618,176),(720,165)],'301e55','69377d',.65,8)
for y in range(222,350):
    c=ramp([(222,'b168a2'),(243,'543a83'),(283,'251c49'),(350,'100f22')],y)
    box(0,y,720,1,c)
    for i in range(39):
        x=r(350,620)
        box(x,y,r(2,19),1,mix(c,rgb(choice(['ff96ad','190f3c'])),random()*.36))
    for i in range(6):
        w=(y-220)//3+6
        box(514+r(-w,w),y,r(2,14),1,mix(c,rgb('ffb18a'),random()*.94))
for x in range(417,568):
    if random()<.35:
        h=r(1,7)
        box(x,222-h,3,h,'462756')
        if random()<.45:box(x+1,222-h,1,1,'ffb886')
next_layer("lake")
ridge([(0,140),(305,175),(376,205),(411,223),(465,236),(490,245),(533,268),(610,217),(720,194)],'191636','372365',.45,13)
next_layer("pines")
for i in range(140):pine(r(250,435),r(277,314),r(27,68),'10112a')
for i in range(80):pine(r(610,730),r(211,280),r(28,118),'171332')
for x,y,h in [(688,254,186),(657,269,132),(710,232,202),(636,262,100),(374,306,118),(410,309,82)]:pine(x,y,h,'0b0c20')
rock='090a19'
poly([(530,253),(543,247),(594,245),(634,232),(720,215),(720,350),(520,350),(554,298),(549,268),(530,263)],rock)
for i in range(120):
    x=r(531,716);y=int(251-(x-531)*.16)+r(0,27)
    w=r(4,26)
    poly([(x,y),(x+w,y-3),(x+w-4,y+1),(x+3,y+2),(x-2,y+8)],choice(['201637','100f25','2d1c45','15122a']))
for i in range(220):
    x=r(535,712);y=int(251-(x-531)*.16)
    box(x,y+r(-2,2),r(1,8),1,choice(['865080','ee8998','402559','190f37']))
    if x>600:
        d.line((x,y,x+r(-4,5),y-r(1,13)),fill=rgb(rock))
# Seated programmer, laptop and hoodie
ink='0b0920'
poly([(549,247),(552,233),(561,228),(573,235),(586,236),(585,245),(570,246),(560,238),(556,249)],ink)
box(544,246,12,4,ink)
poly([(567,236),(571,217),(579,211),(588,214),(593,224),(596,241),(590,245),(573,242)],'17112f')
poly([(578,215),(570,221),(567,230),(557,230),(555,233),(572,235),(580,226)],'382057')
poly([(589,218),(593,230),(592,242),(580,243),(584,226),(578,222)],ink)
poly([(569,215),(566,207),(568,199),(577,194),(586,196),(590,203),(589,214),(583,219),(575,218)],'482668')
poly([(570,216),(567,209),(571,200),(576,201),(578,207),(577,215)],ink)
poly([(575,196),(584,196),(590,203),(589,212),(585,215),(578,215),(583,209),(582,201)],'21143d')
for points in [[(567,207),(568,200),(576,194),(584,195)],[(569,218),(565,228),(557,229)],[(548,241),(551,233),(558,229)]]:
    d.line(points,fill=rgb('ff9b9b'))
poly([(539,220),(555,220),(561,233),(545,233)],'211739')
d.line([(540,220),(545,233),(568,233)],fill=rgb('ee9cc6'))
box(550,226,2,2,'ffd9f2')
next_layer("cliff")
im=layers[0]
for layer in layers[1:]:
    im=Image.alpha_composite(im,layer)
im=im.convert("RGB")
for y in range(350):
    for x in range(720):
        t=min(1,max(0,(x-160)/290))
        t=(.05+.95*t*t*(3-2*t))*min(1,(350-y)/65)
        im.putpixel((x,y),mix(rgb('090a16'),im.getpixel((x,y)),t))
im.save('dusk.png')
