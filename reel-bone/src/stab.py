import cv2,numpy as np,sys,subprocess
from seg import *
prev=len(sys.argv)>2
n=sys.argv[1];_,v,a,b,_=[s for s in SEG if s[0]==n][0]
if len(sys.argv)>3:a=float(sys.argv[3]);b=float(sys.argv[4])
H=np.load(v+'.npz')['H'];N=len(H);i0=int(round(a*30));i1=min(N,int(round((b+PAD)*30)))
W,Hh=360,640
from scipy.ndimage import gaussian_filter1d as gf, median_filter as mf
app=lambda M,p:cv2.perspectiveTransform(p,M)
G=np.array([[60,110],[300,110],[60,530],[300,530]],np.float32).reshape(-1,1,2)
# "Steady Flow": Geschwindigkeit an 4 Stützpunkten -> Kamerapfade -> glätten. Lineare Rechnung, dadurch auch perspektivisch stabil
V=np.array([(app(h,G)-G).ravel() for h in H],np.float64)
md=mf(V,(7,1));bad=np.abs(V-md)>3.0;V[bad]=md[bad]
path=np.cumsum(V,0);PD=90
ext=lambda e,sgn:None
pre=2*path[:1]-path[1:PD+1][::-1];post=2*path[-1:]-path[-PD-1:-1][::-1]
full=np.vstack([pre,path,post])
def mk(sg):
    D=(gf(full,sg,axis=0)-full)[PD:PD+N][i0:i1]
    return [cv2.getPerspectiveTransform(G.reshape(4,2),(G.ravel()+d).astype(np.float32).reshape(4,2)) for d in D]
# gemeinsamer Zoom + glatter Versatz, damit nie Rand sichtbar wird
C=np.array([[0,0],[W,0],[W,Hh],[0,Hh]],np.float32).reshape(-1,1,2);cen=np.array([W/2,Hh/2])
def ok(z,off):
    for M,o in zip(S,off):
        q=(C.reshape(-1,2)-cen)/z+cen+o
        p=app(np.linalg.inv(M),q.astype(np.float32).reshape(-1,1,2)).reshape(-1,2)
        if (p<-.3).any() or (p[:,0]>W+.3).any() or (p[:,1]>Hh+.3).any():return False
    return True
for sg in(24,20,17,14,12,10,8,6):
    S=mk(sg);off=np.zeros((len(S),2));z=1.0
    while not ok(z,off) and z<1.6:z+=.01
    if z<=(1.42 if n=='7' else 1.32 if n=='2' else 1.2):break
zz=np.diag([z,z,1.]);T=np.array([[1,0,W/2],[0,1,Hh/2],[0,0,1.]])@zz@np.array([[1,0,-W/2],[0,1,-Hh/2],[0,0,1.]])
F=[T@M for M in S]
P=np.array([[[180,320]]],np.float32)
def jit(Hs):
    d=np.array([(app(h,P)-P).ravel() for h in Hs]);return np.hypot(*np.diff(d,axis=0).T).mean()*3
new=[F[k]@H[i0+k]@np.linalg.inv(F[k-1]) for k in range(1,len(F))]
print(f'seg {n} sigma {sg} zoom {z:.2f} Zittern vorher {jit(H[i0+1:i1]):.2f}px nachher {jit(new):.2f}px (1080er Raster)',flush=True)
if len(sys.argv)>3:print(v,a,b);sys.exit()
c=cv2.VideoCapture(v+'.mp4');step=2 if v in'AB' else 1
TA,TB,TL=128.8,136.,168.
loc={'A':.45,'B':.45,'C':.7,'D':.7}[v]
if n in'67':loc=.55
# Stützwerte über das Segment glätten -> kein Pumpen durch Weißabgleich/Belichtung
fr=[];st=[]
k=-1;need=set(range(i0,i1))
while k<i1-1:
    good=True
    for _ in range(step):
        g,f=c.read();good&=g
        if step==2 and _==0:keep=f
    k+=1
    f=keep if step==2 else f
    if k in need:
        fr.append(f);l=cv2.cvtColor(cv2.resize(f,(90,160),interpolation=3).astype(np.float32)/255,cv2.COLOR_BGR2LAB)
        L=l[...,0]*2.55;m=(L>70)&(L<235)
        if v in'AB' or n in'67':
            sk=(l[...,1]>6)&(l[...,2]>6);m&=~sk
            if n in'67':m&=(L>130)
        st.append([np.median(L[m]),np.median(l[...,1][m])+128,np.median(l[...,2][m])+128])
st=np.array(st);x=np.arange(-20,21);w=np.exp(-.5*(x/9)**2);w/=w.sum()
st=np.stack([np.convolve(np.pad(st[:,i],20,'edge'),w,'valid') for i in range(3)],1)
o=(1080,1920);Sc=np.diag([3,3,1.])@np.eye(3);s0=np.diag([.5,.5,1.])
out=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-c:v','libx264','-crf','10','-preset','veryfast',f'seg{n}.mp4'],stdin=subprocess.PIPE)
cv2.setNumThreads(1)
for q,(f,M,(mL,ma,mb)) in enumerate(zip(fr,F,st)):
    if prev and q%12:continue
    f=cv2.bilateralFilter(f,5,9,3)
    if v=='D':  # grüne Linsenreflexe der Spots entfernen
        bl=cv2.medianBlur(f,31).astype(int);fi=f.astype(int);gr=((fi[...,1]-fi[...,2])-(bl[...,1]-bl[...,2])>22)&(fi[...,1]>bl[...,1]+8)
        gr=cv2.dilate(gr.astype(np.uint8),np.ones((9,9)));nn,lb,stt,_=cv2.connectedComponentsWithStats(gr)
        for i in range(1,nn):
            if stt[i,4]>900:gr[lb==i]=0
        if gr.any():f=cv2.inpaint(f,gr,4,cv2.INPAINT_TELEA)
    im=cv2.warpPerspective(f,Sc@M@s0,o,flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
    l=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2LAB);L=l[...,0]/100
    # Haut schützen: behält Helligkeit und Sättigung, bekommt nur den Weißabgleich
    if n in'27':
        q0=cv2.resize(l,(270,480),interpolation=cv2.INTER_AREA);A=q0[...,1]-(ma-128);B=q0[...,2]-(mb-128)
        sk=((A>5)&(B>5)).astype(np.uint8);sk=cv2.morphologyEx(sk,cv2.MORPH_OPEN,np.ones((5,5)));sk=cv2.morphologyEx(sk,cv2.MORPH_CLOSE,np.ones((19,19)))
        skin=cv2.resize(cv2.GaussianBlur(sk.astype(np.float32),(0,0),4),o,interpolation=cv2.INTER_LINEAR)
    else: skin=np.float32(0)
    L0=L
    # globaler Weißabgleich auf Bone, dann lokale Angleichung der Mischlicht-Flecken
    sm=cv2.resize(l,(108,192),interpolation=cv2.INTER_AREA)
    for ch,(m,t) in((1,(ma-128,TA-128)),(2,(mb-128,TB-128))):
        d=sm[...,ch]-m; lim=26
        if n in'27':
            wm=1-cv2.dilate(cv2.resize(sk,(108,192),interpolation=cv2.INTER_NEAREST),np.ones((7,7))).astype(np.float32)
            d=cv2.GaussianBlur(np.clip(d,-lim,lim)*wm,(0,0),7)/(cv2.GaussianBlur(wm,(0,0),7)+.02)
        lo=cv2.resize(cv2.GaussianBlur(np.clip(d,-lim,lim),(0,0),7),o,interpolation=cv2.INTER_CUBIC)
        c0=l[...,ch]
        l[...,ch]=c0+(t-m)*np.clip(L*2.2,0,1)*(1-.5*skin*(v=='C'))-loc*lo*(1-skin)
    # Restsättigung zähmen
    g=np.log(np.clip(TL/255,.05,.95))/np.log(np.clip(mL/255,.05,.95));g=np.clip(g,.6,1.4)
    L=np.clip(L,0,1)**g
    det=L-cv2.resize(cv2.GaussianBlur(cv2.resize(L,(270,480),interpolation=cv2.INTER_AREA),(0,0),9),o,interpolation=cv2.INTER_LINEAR)
    L=L+.24*det+.25*(L-cv2.GaussianBlur(L,(0,0),1.6))
    L=L+.10*np.sin((np.clip(L,0,1)-.5)*2*np.pi)*.5
    Ls=np.clip(L0,0,1)**min(g,1.)*(1.0 if v=='C' else 1.12);L=L*(1-skin)+Ls*skin
    l[...,0]=np.clip(L,0,1)*100
    im=np.clip(cv2.cvtColor(l,cv2.COLOR_LAB2BGR)*255,0,255).astype(np.uint8)
    out.stdin.write(im.tobytes())
out.stdin.close();out.wait()
