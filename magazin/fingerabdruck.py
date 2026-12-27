# Erzeugt das Motiv der Printbude-Anzeige (braucht numpy, scipy, Pillow). heft.py nutzt den Zuschnitt (120,150,2480,2760) der dunklen Fassung.
import numpy as np
from scipy.signal import fftconvolve
from scipy.ndimage import zoom,gaussian_filter
from PIL import Image
S=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/'
N=560;OUT=1700
def finger(seed,cores,deltas,rot):
    rng=np.random.default_rng(seed);y,x=np.mgrid[0:N,0:N]/N-.5
    c,s=np.cos(rot),np.sin(rot);X,Y=c*x+s*y,-s*x+c*y;Y=-Y
    th=np.zeros((N,N))
    for a,b in cores: th+=.5*np.arctan2(Y-b,X-a)
    for a,b in deltas: th-=.5*np.arctan2(Y-b,X-a)
    th+=np.pi/2*(len(cores)==len(deltas)+0)*0
    th=np.mod(-th+rot,np.pi)
    im=rng.normal(size=(N,N))*.3;per=10.5;sg=4.4;r=15;gy,gx=np.mgrid[-r:r+1,-r:r+1];K=24;ks=[]
    for k in range(K):
        t=k*np.pi/K;u=-gx*np.sin(t)+gy*np.cos(t);g=np.exp(-(gx**2+gy**2)/2/sg**2)*np.cos(2*np.pi*u/per);ks.append(g-g.mean())
    idx=np.round(th/np.pi*K).astype(int)%K
    for it in range(14):
        o=np.zeros_like(im)
        for k in range(K):
            m=idx==k
            if m.any(): o[m]=fftconvolve(im,ks[k],'same')[m]
        im=np.tanh(o/o.std()*1.6)
    big=zoom(gaussian_filter(im,.8),OUT/N,order=3)
    yy,xx=np.mgrid[0:OUT,0:OUT]/OUT-.5
    def nz(sc): 
        n=gaussian_filter(rng.normal(size=(200,200)),sc);n/=n.std();return zoom(n,OUT/200,order=3)
    edge=np.clip((.455-np.hypot(xx,yy)+.006*nz(6))/.035,0,1)     # runder Umriss wie im Logo
    press=.12*nz(9)+.10*nz(1.2)                                  # ungleicher Andruck
    v=big+press-1.9*(1-edge)-.05
    return np.clip(v*4+.5,0,1)
P=np.pi
f=[finger(3,[(0,.06),(0,-.06)],[(-.75,-.6),(.75,-.6)],.25),finger(8,[(-.02,.05),(.03,-.05)],[(-.8,-.55),(.7,-.7)],-.5),finger(21,[(0,.08),(.01,-.03)],[(-.7,-.7),(.8,-.6)],2.9)]
W,H=2598,2900
col=[(0,159,227),(229,0,125),(255,229,0)]
pos=[(60,60),(W-OUT-60,60),((W-OUT)//2,1130)]
def place(k):
    a=np.zeros((H,W));px,py=pos[k];a[py:py+OUT,px:px+OUT]=f[k];return a[...,None]
hell=np.ones((H,W,3))*np.array([246,243,238])/255;dun=np.ones((H,W,3))*np.array([13,13,13])/255
for k in range(3):
    a=place(k);c=np.array(col[k])/255
    hell*=1-a*(1-c);dun=1-(1-dun)*(1-a*c*.96)
for n,i in(('hell',hell),('dunkel',dun)):Image.fromarray((i*255).round().astype('uint8')).save(S+f'fingerabdruck-{n}.png')
