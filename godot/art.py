from PIL import Image,ImageDraw,ImageColor,ImageEnhance
from math import sin,cos,pi
from random import randint,seed,choice
seed(17)
def tone(color,x):return tuple(max(0,min(255,c+x)) for c in ImageColor.getrgb('#'+color))
for name,c,h,w in [('stone','9a8072',16,32),('brick','a14d32',10,24),('wood','905332',16,96),('soil','666449',32,32),('silk','b52d22',32,32),('tile','483940',8,12)]:
 im=Image.new('RGB',(192,160));d=ImageDraw.Draw(im)
 for y in range(0,160,h):
  for x in range(-w//2 if y//h%2 else 0,192,w):
   v=randint(-12,12)
   for j in range(h):
    t=randint(-13,13) if name=='wood' else 0
    for i in range(w):
     b=0 if name=='soil' else -48 if not i or not j else 28 if j==1 or i==1 else -14 if j==h-1 else 0
     if name=='silk' and (i in (3,28) or abs(i-16)+abs(j-16) in (7,8)):d.point((x+i,y+j),'#efb958')
     else:d.point((x+i,y+j),tone(c,b+t+v+randint(-10,10)))
 im.save('assets/'+name+'.png')
colors=['da2920','1fa698','dc7727','91302c','bd972f','805d9f','136d91','9a5332','e5a42b','4b986a','a33644','835997']
W,H=56,56
sheet=Image.new('RGBA',(W*32,H*3*len(colors)))
for k,col in enumerate(colors):
 for m in range(12):
  for f in range(8):
   im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im)
   ink='#170f20';hair='#252033' if k not in (3,7) else '#a39988';skin='#e59758';gold='#ffc960';light='#ffe398';cloth='#'+col;dark=tone(col,-56);navy='#302838';boot='#57302a';steel='#a5c0cc'
   def r(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),c)
   def line(x,y,X,Y,c,w=1):d.line((x,y,X,Y),c,w)
   def limb(x,y,X,Y,c,w):line(x,y,X,Y,ink,w+2);line(x,y,X,Y,c,w)
   a=f*pi/4;walk=m in (1,2,10,11);run=m==2;hit=m==7;attack=m==4;guard=m==6;back=m==11;stance=m in (3,4,5,6);bob=round(abs(sin(a))*2) if walk else round(sin(a)*.8)
   y=30+bob+3*guard+2*stance; x=24+(3 if run else -3 if hit else 4 if attack else 0)
   for side in [-1,1]:
    sw=round(side*sin(a)*(8 if run else 5)) if walk else side*(4 if stance else 1)
    foot=24+3*side+sw;fy=51-(round(max(0,side*cos(a))*5) if walk else 0)
    knee=24+side*4+sw//2+2
    limb(24+side*3,y+4,knee,fy-7,navy,6);limb(knee,fy-7,foot,fy-2,boot,4);r(foot-2,fy-5,5,1,gold);r(foot-3,fy-2,8,3,ink);r(foot-2,fy-2,6,1,'#986041')
   if k in (0,2,3,4,5):
    X=44 if attack else 38; Y=y-3 if attack else y-18
    limb(X-12,y+5,X,Y,steel,2);line(X-11,y+4,X,Y,light);line(X-17,y+10,X-12,y+5,boot,3);line(X-16,y+2,X-9,y+7,gold,2)
    if k in (2,4,5):limb(X-25,51,X-5,y-9,boot,2)
   if k==1:d.arc((19,y-15,43,y+15),-80,80,gold,2);line(32,y-14,32,y+14,light)
   r(x-8,y-9,17,18,ink);r(x-7,y-8,15,16,navy if not k else dark);r(x+1,y-6,6,9,navy if k==0 else cloth)
   line(x-4,y-7,x+5,y+2,gold,2);line(x+5,y-7,x-4,y+2,boot,2)
   r(16,y+4,18,7,boot);r(16,y+3,18,2,gold);r(17,y+10,16,1,gold)
   for i in range(17,33,4):r(i,y+6,2,2,'#ef9e45');r(i+1,y+8,2,1,light)
   r(x-8,y+1,17,2,cloth);r(x+2,y+1,3,3,gold)
   for side in [1,-1]:
    X=x+side*7-(sw if walk else 0)*side;Y=y+5
    if attack:X=x+11+side*4;Y=y
    if guard:X=x+7;Y=y-7+side*2
    if m in (5,9):X=x+side*11;Y=y-13
    limb(x+side*6,y-6,X,Y,navy,5);r(x+side*6-3,y-7,7,4,cloth);r(x+side*6-3,y-4,7,1,gold);r(X-2,Y-3,5,2,gold);r(X-2,Y-1,5,4,skin)
   r(x-7,y-10,16,4,cloth);r(x-4,y-8,11,1,tone(col,45));line(x-5,y-9,x-19,y-6+round(2*sin(a)),dark,3);line(x-5,y-10,x-18,y-7+round(2*sin(a)),cloth,2)
   r(x-9,y-23,18,12,ink);r(x-7,y-25,14,16,ink);r(x-8,y-22,16,10,hair);r(x-5,y-16,13,6,skin);r(x-2,y-16,10,5,'#ffc27c');r(x-6,y-17,4,3,hair);r(x-2,y-16,2,4,ink);r(x+5,y-16,2,4,ink);r(x-2,y-16,1,1,'white');r(x+5,y-16,1,1,'white');r(x-7,y-15,3,3,skin);r(x-6,y-12,1,2,gold)
   if k in (3,7):r(x-2,y-11,10,2,hair);r(x+1,y-10,4,3,hair)
   r(x-7,y-24,13,5,hair);r(x-6,y-23,8,1,'#584050');r(x-9,y-20,18,3,cloth);r(x-8,y-20,16,1,gold if k else '#ff6240');r(x+2,y-19,3,2,light)
   if k in (4,5,8,9,10,11):
    r(x-8,y-25,16,6,dark);r(x-5,y-27,10,3,cloth);r(x-1,y-29,4,10,gold);r(x-9,y-21,18,2,gold)
   else:
    r(x-9,y-28,8,6,ink);r(x-8,y-27,6,4,hair);r(x-8,y-24,7,1,gold)
   if k==1 or back:r(x-8,y-18,6 if not back else 17,11,hair)
   if k==1:r(x-10,y-14,5,13,hair)
   if hit:im=ImageEnhance.Brightness(im).enhance(1.8)
   if m==8:im=im.rotate(90).transform(im.size,Image.Transform.AFFINE,(1,0,0,0,1,-12))
   sheet.paste(im,(((m%4)*8+f)*W,(k*3+m//4)*H))
sheet.save('assets/actors.png')
