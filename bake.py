"""Rebuild original seamless PBR tiles with NumPy, SciPy and Pillow. No source artwork."""
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
rng=np.random.default_rng(7461)
sin,cos,pi=np.sin,np.cos,np.pi
def grid(n):
    global N,x,y
    N=n
    y,x=np.mgrid[0:N,0:N].astype('f')/n
def noise(n,m=None,u=None,v=None):
    if m is None:m=n
    return map_coordinates(rng.normal(size=(m,n)).astype('f'),
        [(y if v is None else v)*m,(x if u is None else u)*n],order=3,mode='grid-wrap')
def fract(n,layers,ratio=1):
    return sum(noise(n*2**i,n*ratio*2**i)*.56**i for i in range(layers))
def clip(a):return np.clip(a,0,1)
def dd(a):return (a+.5)%1-.5
def channels(*args):return np.stack(np.broadcast_arrays(*args),axis=2)
def paint(name,albedo,h,r,metal=0,ao=1,scale=1):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*scale
    dy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*scale
    normal=channels(-dx,dy,np.ones_like(h))
    normal=.5+.5*normal/np.linalg.norm(normal,axis=2)[:,:,None]
    cavity=clip(1+np.minimum(h-gaussian_filter(h,3,mode='wrap'),0)*.24)
    for k,data,quality in [('base',albedo,90),('n',normal,89),('orm',channels(cavity*ao,r,metal),85)]:
        Image.fromarray((clip(data)*255+.5).astype('uint8')).save(name+'-'+k+'.webp',quality=quality,method=6)
grid(768)
# Tangential oak section with growth lines bending around knots and cut fibres.
u=x+.008*noise(4)
v=y+.013*noise(4,7)+.003*noise(9,24)+.00085*noise(44,150)
knot=0
for a,b,r in [(.157,.17,.041),(.727,.358,.055),(.273,.697,.065),(.855,.86,.032)]:
    dx,dy=dd(u-a),dd(v-b)
    d=np.hypot(dx*.41,dy)/r
    v+=dy*.9*np.exp(-d*d*.79)
    knot+=np.exp(-d*d*3)*(.72+.21*sin(d*30+.49*noise(16)))
rings=sin(v*151*2*pi+4*noise(6,23))
late=clip((rings-.52)*2)**1.4
fib=noise(12,390,u,v)
broad=noise(4,39,u,v)
scrape=clip((noise(8,295)-2)*2)
split=clip((-noise(7,292,u,v)-1.68)*1.5)
grain=fract(55,4)
l=.865+.066*broad-.083*late+.052*fib-.45*knot-.26*split+.097*scrape+.025*grain
paint('oak',channels(l*1.065,l*.976-.12*knot,l*.889-.18*knot),
    .15*broad-.128*late+.10*fib-.45*knot-.5*split+.042*grain,.62+.09*grain+.06*late-.09*scrape,scale=1.35)
# Dressed stone with eased mortar edges, aggregate, spalls and chisel cuts.
p=x+.004*noise(9)+.0008*noise(86)
q=y+.006*noise(7)+.001*noise(63)
grit=fract(56,4)
rock=fract(7,6)
seam=np.zeros_like(x)
tone=np.zeros_like(x)
for row in range(8):
    offset=rng.random()
    widths=rng.uniform(.65,1.35,5)
    widths=widths/widths.sum()
    start=0
    for w in widths:
        du=(p+offset)%1-start
        dv=q%1-row/8
        edge=np.minimum(np.minimum(du,w-du),np.minimum(dv,.125-dv))
        mask=edge>=0
        seam[mask]=edge[mask]
        tone[mask]=rng.uniform(-.064,.08)
        start+=w
bevel=clip((seam-.002-.002*rock+.0019*grit)/.014)
b=bevel*(2-bevel)
pits=clip((-grit-1.6)*.75)
l=.49+.329*b+.055*rock+.037*grit+tone-.14*pits
paint('masonry',channels(l+.018*rock,l,l-.026*rock),2.65*b+.29*rock+.11*grit-.27*pits,
      .84+.048*grit,ao=.65+.35*b,scale=1.22)
grid(384)
# Beaten metal. Bright abrasions cut through darker oxides.
patina=fract(7,5)
brush=noise(12,365)
scratch=clip((noise(7,250)-2.15)*1.6)
p=clip(.17+patina*.18)
l=.924+.032*brush+.045*scratch-.17*p
paint('forge',channels(l-.12*p,l,l+.055*p),.032*brush+.07*patina-.095*scratch,
      .345+.22*p+.041*brush-.11*scratch,.9-.39*p)
# Upholstery with a repeating brocade motif
grid(512)
weave=.59*sin(2*pi*(x*126+y*128))+.41*sin(2*pi*(x*122-y*116))
a=dd(x*3+.5*np.floor(y*4+.5))
b=dd(y*4)
leaf=np.exp(-((np.hypot(a*.9,b)-.235-.134*cos(np.arctan2(a,b)*4))/.026)**2)
thread=weave*.052+.045*fract(8,4)+.037*noise(354)
l=.79+thread+.17*leaf
paint('damask',channels(l,l-.025+.09*leaf,l-.042+.13*leaf),.2*leaf+thread,.86+.04*weave)
# One atlas per channel for both actors. Bottom to top in UV space.
C=[];H=[];R=[];M=[]
def cell(col,h,roughness,metal=0):
    C.append(col)
    H.append(h)
    R.append(roughness)
    M.append(np.broadcast_to(metal,x.shape))
speckle=noise(376)
field=fract(8,5)
l=.91+.023*field+.03*weave+.023*speckle
cell(channels(l,l,l+.017),weave*.082+speckle*.047+field*.035,.86+.035*weave)
l=.976+.014*speckle+.009*field
cell(channels(l,l-.009*field,l-.016*field),speckle*.032,.61+.027*field+.023*speckle)
l=.76+.052*field+.088*noise(107)+.044*speckle
scuff=clip((noise(33,124)-1.45)*1.2)
cell(channels(l+.09*scuff,l+.141*scuff,l+.157*scuff),speckle*.081+field*.083+.076*noise(107)-.11*scuff,.55+.05*field-.09*scuff)
l=.914+.041*field+.04*speckle
cell(channels(l,l,l*.995),speckle*.037+field*.055,.35+.052*field,.77-.07*field)
def atlas(ch):
    return np.block([[ch[2],ch[3]],[ch[0],ch[1]]]) if ch[0].ndim==2 else np.vstack([np.hstack(ch[2:]),np.hstack(ch[:2])])
paint('tailor',atlas(C),atlas(H),atlas(R),atlas(M))
grid(512)
p=fract(6,6)
a=sin(y*53*2*pi+p*2.6)
swirl=noise(8,64,x+.014*p,y+.02*p)
l=.68+.13*swirl+.088*a+.064*p
paint('marble',channels(l+.056*a,l,l-.041*swirl),.104*swirl+.056*a+.04*p,.4+.06*p)
# Fired clay. Long streaks from rain and chipped glaze along the lip.
grid(384)
dust=fract(5,5)
rain=noise(65,7)
fleck=noise(277)
grain=clip((fleck-1.6)*.65)
l=.875+.058*dust+.039*rain+.049*fleck-.09*grain
paint('shale',channels(l,l+.021*dust,l+.03*dust),.128*dust+.059*rain+.083*fleck-.18*grain,.62+.081*dust)
# A reduced draw-call surface for distant and mobile roofs. Bake the tile
# crown, overlap and side joint from the same clay field at a 4 by 4 cadence.
row=np.floor(y*4).astype(int)
col=np.floor(x*4+.24*(row%2)).astype(int)
a=(x*4+.24*(row%2))%1
b=y*4%1
swatch=np.array([[134,83,100],[104,73,102],[156,94,85],[104,70,89],[121,72,92],[98,73,101]])
clay=swatch[(np.array([[2,1,5,0],[4,0,3,1],[0,2,4,5],[1,4,0,3]])[row,col%4])]
shade=(.9-.102*cos(2*pi*a)+.164*b)*(.45+.55*clip(np.minimum(a,1-a)*39))*(.45+.55*clip(b*11))
pixels=clay*(shade*l)[:,:,None]
Image.fromarray(np.uint8(np.clip(pixels,0,255))).save('pantiles-base.webp',quality=90,method=6)
