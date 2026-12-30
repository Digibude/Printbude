# Kamerabewegung Bild zu Bild (Homographie, half-res) + Schärfe; Ausgabe npz
import cv2,numpy as np,sys
v=sys.argv[1];c=cv2.VideoCapture(v+'.mp4');p=None;H=[];sh=[];inl=[];lab=[]
cl=cv2.createCLAHE(4,(8,8))
while 1:
    ok,f=c.read()
    if not ok:break
    if v in'AB' and c.get(1)%2==0: continue   # 60 -> 30 fps
    s=cv2.resize(f,(360,640),interpolation=cv2.INTER_AREA);g=cl.apply(cv2.cvtColor(s,6))
    sh.append(cv2.Laplacian(cv2.cvtColor(s,6),cv2.CV_64F).var());lab.append(cv2.cvtColor(s,cv2.COLOR_BGR2LAB).reshape(-1,3).mean(0))
    M=np.eye(3);n=0
    lb=cv2.cvtColor(s,cv2.COLOR_BGR2LAB).astype(int);wl=np.median(lb.reshape(-1,3),0);sk=((lb[...,1]-wl[1]>5)&(lb[...,2]-wl[2]>5)).astype(np.uint8)
    mk=1-cv2.dilate(cv2.morphologyEx(sk,cv2.MORPH_OPEN,np.ones((5,5))),np.ones((21,21))) if v in 'BC' else None
    if mk is not None and mk.mean()<.4: mk=None
    if p is not None:
        a=cv2.goodFeaturesToTrack(p,700,.004,9,mask=pm)
        b,st,_=cv2.calcOpticalFlowPyrLK(p,g,a,None,winSize=(25,25),maxLevel=4)
        q,s2,_=cv2.calcOpticalFlowPyrLK(g,p,b,None,winSize=(25,25),maxLevel=4)
        k=(st.ravel()==1)&(s2.ravel()==1)&(np.abs(a-q).reshape(-1,2).max(1)<.7);A,B=a[k],b[k]
        if len(A)>30:
            h,m=cv2.findHomography(A,B,cv2.RANSAC,1.5)
            if h is not None:M=h;n=int(m.sum())
    H.append(M);inl.append(n);p=g;pm=mk
H=np.array(H);np.savez(v+'.npz',H=H,sh=sh,inl=inl,lab=lab)
P=np.array([180,320,1.]);d=np.array([(h@P)[:2]/(h@P)[2]-P[:2] for h in H]);j=np.r_[0,np.hypot(*np.diff(d,axis=0).T)]
sp=np.hypot(*d.T)
for i in range(0,len(H),15): print(v,f't={i/30:4.1f} speed={sp[i:i+15].mean():5.1f} jitter={j[i:i+15].mean():4.2f} sharp={np.mean(sh[i:i+15]):6.0f} inl={min(inl[max(i,1):i+15] or [0])} L/a/b={np.mean(lab[i:i+15],0).round()}')
