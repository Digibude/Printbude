import cv2,numpy as np,sys,subprocess
from scipy.ndimage import gaussian_filter1d as gf
n=sys.argv[1];cv2.setNumThreads(1)
def rd(f):
    c=cv2.VideoCapture(f)
    while 1:
        ok,x=c.read()
        if not ok:return
        yield x
fr=list(rd(f'p1_{n}.mp4'));cl=cv2.createCLAHE(3,(8,8));W,H=540,960
g=[cl.apply(cv2.cvtColor(cv2.resize(f,(W,H),interpolation=3),6)) for f in fr]
G=np.array([[90,160],[450,160],[90,800],[450,800]],np.float64)
def corr(T,sg):
    # T: bisherige Korrektur; Messung über Bildabstände 1..3 (robust gegen Glanz), Pfad per Least Squares
    N=len(g);rows=[]
    for d in(1,2,4):
        for i in range(0,N-d):
            q=cv2.goodFeaturesToTrack(g[i],600,.004,12);r,s,_=cv2.calcOpticalFlowPyrLK(g[i],g[i+d],q,None,winSize=(31,31),maxLevel=4);b,s2,_=cv2.calcOpticalFlowPyrLK(g[i+d],g[i],r,None,winSize=(31,31),maxLevel=4)
            k=(s.ravel()==1)&(s2.ravel()==1)&(np.abs(q-b).reshape(-1,2).max(1)<.5)
            M,inl=cv2.estimateAffinePartial2D(q[k],r[k],ransacReprojThreshold=1.2)
            if M is None:continue
            rows.append((i,i+d,((M[:,:2]@G.T).T+M[:,2]-G).ravel(),inl.mean()/d))
    A=np.zeros((len(rows)+1,N));B=np.zeros((len(rows)+1,8))
    for j,(a,b,v,w) in enumerate(rows):A[j,a]=-w;A[j,b]=w;B[j]=v*w
    A[-1,0]=1
    P=np.linalg.lstsq(A,B,rcond=None)[0]
    pd=60;full=np.vstack([2*P[:1]-P[1:pd+1][::-1],P,2*P[-1:]-P[-pd-1:-1][::-1]])
    return (gf(full,sg,axis=0)-full)[pd:pd+N]
D=corr(None,7.);S=[cv2.estimateAffinePartial2D(G.astype(np.float32),(G+d.reshape(4,2)).astype(np.float32))[0] for d in D]
C=np.array([[0,0],[W,0],[W,H],[0,H]],float);z=1.
def ok(z):
    for M in S:
        I=cv2.invertAffineTransform(M);p=((C-[W/2,H/2])/z+[W/2,H/2])@I[:,:2].T+I[:,2]
        if p.min()<-.5 or p[:,0].max()>W+.5 or p[:,1].max()>H+.5:return 0
    return 1
while not ok(z) and z<1.12:z+=.005
print(n,'Restkorrektur max',np.abs(D).max().round(1),'zoom',round(z,3))
o=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-c:v','libx264','-crf','10','-preset','veryfast',f'seg{n}.mp4'],stdin=subprocess.PIPE)
Z=np.array([[z,0,W/2*(1-z)],[0,z,H/2*(1-z)],[0,0,1]]);K=np.diag([2,2,1.])
for f,M in zip(fr,S):
    X=K@Z@np.vstack([M,[0,0,1]])@np.linalg.inv(K);o.stdin.write(cv2.warpAffine(f,X[:2],(1080,1920),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE).tobytes())
o.stdin.close();o.wait()
