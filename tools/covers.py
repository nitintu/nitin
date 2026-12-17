from PIL import Image,ImageDraw
from random import randint as r,seed
from math import sin,cos
seed(65)
def rect(x,y,w,h,c):
    d.rectangle((x,y,x+w-1,y+h-1),fill='#'+c)
def line(a,c,w=1):d.line(a,fill='#'+c,width=w)
def poly(a,c):d.polygon(a,fill='#'+c)
def dot(x,y,r,c):d.ellipse((x-r,y-r,x+r,y+r),fill='#'+c)
for n,(top,bottom,mid,lit) in enumerate([
    ('161338','a370f0','524488','e9c8ff'),
    ('071e38','31c5ce','194169','a3fffd'),
    ('321433','f78a77','833c64','ffd4a9')]):
    im=Image.new('RGB',(192,108))
    d=ImageDraw.Draw(im)
    for y in range(108):
        c=tuple(round(a+(b-a)*y/108) for a,b in zip(bytes.fromhex(top),bytes.fromhex(bottom)))
        d.line((0,y,192,y),fill=c)
    for i in range(85):
        x,y=r(0,191),r(0,83)
        rect(x,y,1,1,lit)
        if i%14==0:
            rect(x-1,y,3,1,lit);rect(x,y-2,1,5,lit)
    if n==0:
        for z,c in enumerate([mid,top]):
            for x in range(0,192,10):
                y=r(49,90)+z*21
                rect(x,y,10,70,c)
                for a in range(x+2,x+9,3):
                    for b in range(y+3,108,5):
                        if r(0,2)==0:rect(a,b,1,2,lit)
        rect(64,29,64,57,top)
        rect(67,32,58,43,mid)
        rect(70,35,52,37,top)
        rect(74,20,43,41,lit)
        rect(78,26,15,4,mid)
        for y in range(35,57,5):rect(78,y,r(18,34),2,'9266c3')
        rect(59,61,73,25,'8264c1')
        rect(59,61,73,4,lit)
        rect(63,70,15,4,top)
        rect(69,78,54,5,top)
        poly([(76,80),(114,80),(108,98),(69,98)],lit)
        for y in range(84,96,4):rect(75,y,27,1,mid)
        dot(123,52,14,top);dot(123,51,12,'66f4c7')
        line([(116,51),(121,56),(130,46)],top,3)
    if n==1:
        for x in range(-300,500,35):line([(96,69),(x,108)],mid)
        for y in [69,71,75,81,90,104]:line([(0,y),(192,y)],mid)
        for x,y in [(46,30),(144,37),(42,70),(155,72),(96,91)]:
            line([(x,y),(96,y),(96,52)],lit)
            dot(x,y,4,top);dot(x,y,2,lit)
        for y in [61,48,35]:
            poly([(62,y),(96,y+16),(130,y),(130,y+8),(96,y+25),(62,y+8)],top)
            poly([(62,y),(96,y-17),(130,y),(96,y+17)],mid)
            line([(62,y),(96,y+17),(130,y)],lit,2)
        poly([(96,9),(113,36),(96,48),(79,36)],'52edec')
        poly([(96,9),(113,36),(96,30)],lit)
        poly([(96,30),(113,36),(96,48)],'248fbc')
    if n==2:
        for y,c in [(60,mid),(76,bottom),(89,lit)]:
            for x in range(-15,211,7):
                h=int(11*sin(x*.04))+r(1,13)
                dot(x,y+h,14,c)
                rect(x,y+h,10,50,c)
        for x in range(5,74,3):
            rect(x,int(79+9*sin(x*.08)),2,1,lit)
        poly([(49,42),(150,16),(104,81),(89,61),(72,78),(74,55)],'fff5dc')
        poly([(74,55),(150,16),(89,61),(72,78)],'ce6680')
        poly([(89,61),(150,16),(104,81)],lit)
        poly([(72,78),(89,61),(94,68)],mid)
    im.save('art/cover%d.png'%n)

