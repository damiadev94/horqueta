"""Dibuja los títulos (public/js/letras.js) deformando los contornos de Sansita.
Uso, desde la raíz: pip install -r herramientas/requisitos.txt && python herramientas/letras.py
Abrí herramientas/vista.html para ver el resultado."""
import json,math,os,numpy as np
RAIZ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon,LineString,Point,MultiPolygon
from shapely.ops import unary_union
from shapely import affinity as A
F=TTFont(os.path.join(RAIZ,'public/fonts/sansita-800.woff2')); GS=F.getGlyphSet(); CM=F.getBestCmap(); U=F['head'].unitsPerEm
def glifo(ch):
    p=DecomposingRecordingPen(GS); GS[CM[ord(ch)]].draw(p); C=[];c=[]
    for op,a in p.value:
        if op=='moveTo': c=[a[0]]
        elif op=='lineTo': c.append(a[0])
        elif op=='curveTo':
            p0=np.array(c[-1],float);p1,p2,p3=map(lambda q:np.array(q,float),a); c+= [tuple((1-t)**3*p0+3*(1-t)**2*t*p1+3*(1-t)*t*t*p2+t**3*p3) for t in np.linspace(0,1,13)[1:]]
        elif op=='qCurveTo':
            pts=[np.array(q,float) for q in a]; p0=np.array(c[-1],float)
            for i in range(len(pts)-1):
                e=pts[i+1] if i==len(pts)-2 else (pts[i]+pts[i+1])/2; c+=[tuple((1-t)**2*p0+2*(1-t)*t*pts[i]+t*t*e) for t in np.linspace(0,1,9)[1:]]; p0=e
        elif op in('closePath','endPath') and len(c)>2: C.append(Polygon(c).buffer(0))
    C.sort(key=lambda q:-q.area); r=None
    for q in C: r=q if r is None else r.symmetric_difference(q)
    return (r if r is not None else Polygon()),GS[CM[ord(ch)]].width
partes=lambda g:list(g.geoms) if hasattr(g,'geoms') else [g]

from shapely import transform, segmentize
# Sin adornos: la letra misma cambia de forma. Solo dos capas: cara y petalo (el punto, la tilde o la "o" que se vuelve flor).
def petalo(p,ang,l,g=.62):  # gota: punta de un lado, redondeada y apenas hendida del otro
    t=np.linspace(0,2*np.pi,90)[:-1]; y=np.sin(t)*np.abs(np.sin(t/2))**1.25*g*.62; q=np.c_[(1-np.cos(t))/2*l-l*.55,y*l]
    return A.translate(A.rotate(Polygon(q).buffer(0).buffer(4),ang,origin=(0,0)),*p)
def flor(p,r,giro=0):
    pet=[A.rotate(petalo((r*.6,0),0,r*.98,.86),90+giro+72*k,origin=(0,0)) for k in range(5)]
    pet=[q.difference(unary_union([o for n,o in enumerate(pet) if n!=k]).buffer(r*.012)).buffer(-3).buffer(3) for k,q in enumerate(pet)]
    return A.translate(unary_union(pet+[Point(0,0).buffer(r*.24)]).difference(Point(0,0).buffer(r*.12)),*p)
suave=lambda g,r=9:g.buffer(-r).buffer(2*r).buffer(-r)   # esquinas y uniones blandas, como tinta
def letras(t,sep=-14):
    x=0;I=[]
    for ch in t:
        g,w=glifo(ch)
        if ch!=' ': I.append([ch,x,w,A.translate(suave(g),x,0)])
        x+=w+sep if ch!=' ' else w*.72
    return I,x
arriba=lambda g:max(partes(g),key=lambda q:q.centroid.y)
def quita(i): q=arriba(i[3]); i[3]=i[3].difference(q.buffer(1)); return q.centroid
def dobla(g,f): return transform(segmentize(g,14),lambda P:np.array([f(*p) for p in P])).buffer(0)
def cierra(I,pet,m=20):
    c=unary_union([i[3] for i in I]); p=unary_union(pet) if pet else Polygon(); c=c.difference(p.buffer(16)) if pet else c
    x0,y0,x1,y1=unary_union([c,p]).bounds
    def d(g):
        s=''
        for q in partes(g):
            if q.is_empty or q.geom_type!='Polygon' or q.area<12: continue
            q=q.simplify(.6)
            for r in [q.exterior,*q.interiors]: s+='M'+'L'.join(f'{a-x0+m:.0f} {y1-b+m:.0f}' for a,b in list(r.coords)[:-1])+'Z'
        return s
    return dict(w=round(x1-x0+2*m),h=round(y1-y0+2*m),cara=d(c),petalo=d(p),base=round(y1+m))
def copa(I,X,k,pet,p=1.0):  # la palabra crece hacia el medio, como la copa de un árbol
    f=lambda x,y:(x,y*(1+k*math.sin(math.pi*min(1,max(0,x/X)))**p) if y>0 else y)
    for i in I: i[3]=dobla(i[3],f)
    return [dobla(q,f) for q in pet]
def jac():
    I,X=letras('jacarandá'); a=quita(I[0]); b=quita(I[-1]); pet=[petalo((a.x+6,a.y+14),62,205),petalo((b.x+26,b.y+18),38,225)]; return cierra(I,copa(I,X,.34,pet))
def cae():
    I,X=letras('Se cae',-6)
    for i,(dy,g,dx) in zip(I,[(0,0,0),(-6,-2,0),(-26,-7,0),(-74,-15,8),(-168,-30,26)]): i[3]=A.translate(A.rotate(i[3],g,origin='centroid'),dx,dy)
    return cierra(I,[])
def flo():
    I,X=letras('una flor'); k=[i[0] for i in I].index('o'); c=I[k][3].centroid; I[k][3]=Polygon(); r=I[k+1]; r[3]=A.translate(r[3],20,0); return cierra(I,[flor((c.x,c.y+12),262,8)])
def lib():
    I,X=letras('Un libro',-8); k=[i[0] for i in I].index('i'); c=quita(I[k]); alto={2:1.24,3:1.0,4:1.12,5:.98,6:1.0}
    for n,i in enumerate(I):
        if n in alto: i[3]=A.scale(i[3],1,alto[n],origin=(0,0))
    for n,g,dx in((4,7,34),(5,7,20),(6,7,12)): x0,y0,x1,y1=I[n][3].bounds; I[n][3]=A.translate(A.rotate(I[n][3],g,origin=(x0,0)),dx+16*(n-4),0)
    b=min(i[3].bounds[1] for i in I[:4])
    for i in I[4:]: i[3]=A.translate(i[3],0,b-i[3].bounds[1])
    return cierra(I,[petalo((c.x,c.y+10),70,190)])
def tru():
    I,X=letras('Truco',-62); R=5600; n=len(I)
    for i in I:
        x0,_,x1,_=i[3].bounds; m=(x0+x1)/2; t=(m-X/2)/R; g=A.translate(i[3],-m,R); g=A.rotate(g,-math.degrees(t)*1.25,origin=(0,0)); i[3]=A.translate(g,X/2,-R)
    return cierra(I,[])
def ata():
    I,X=letras('Atardece',-10); cortes=unary_union([Polygon([(-300,y),(X+300,y),(X+300,y+a),(-300,y+a)]) for y,a in((24,38),(122,28),(212,19),(292,11))])
    for i in I: i[3]=i[3].difference(cortes)
    return cierra(I,[])
def mil():
    I,X=letras('Milonga',-6); k=[i[0] for i in I].index('i'); c=quita(I[k]); f=lambda x,y:(x+y*.10*math.cos(2*math.pi*x/X*1.0),y+92*math.sin(2*math.pi*x/X*1.0+.35))
    pet=[petalo((c.x+6,c.y+16),66,195)]
    for i in I: i[3]=dobla(i[3],f)
    return cierra(I,[dobla(q,f) for q in pet])
def dom():
    I,X=letras('domingo'); k=[i[0] for i in I].index('i'); c=quita(I[k]); return cierra(I,copa(I,X,.22,[petalo((c.x+4,c.y+16),62,200)]))
L=dict(jacaranda=jac(),secae=cae(),unaflor=flo(),libro=lib(),truco=tru(),atardece=ata(),milonga=mil(),domingo=dom())
open(os.path.join(RAIZ,'public/js/letras.js'),'w',encoding='utf-8').write('// Letras propias: contornos de Sansita (OFL) deformados. Cada palabra trae cara y petalo.\nself.LETRAS='+json.dumps(L)+';\n')
sv=lambda k,a,b:f'<svg viewBox="0 0 {L[k]["w"]} {L[k]["h"]}" style="width:100%;height:100%"><path d="{L[k]["cara"]}" fill="{a}" fill-rule="evenodd"/><path d="{L[k]["petalo"]}" fill="{b}" fill-rule="evenodd"/></svg>'
open(os.path.join(RAIZ,'herramientas/vista.html'),'w',encoding='utf-8').write('<body style="margin:0;background:#4a3389;display:grid;grid-template-columns:1fr 1fr;gap:26px;padding:20px"><div style="background:#dccff0;height:330px;grid-column:1/3">'+sv('jacaranda','#2b1866','#7a4fe0')+'</div>'+''.join(f'<div style="height:230px">{sv(k,"#fff6ee","#c3a8ff")}</div>' for k in L if k!='jacaranda'))
print({k:(v['w'],v['h']) for k,v in L.items()})
