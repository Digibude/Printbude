import cv2,numpy as np
f=cv2.imread('/root/.claude/uploads/974a6b32-ec80-5517-8190-6bdffdb53ad4/048c9e19-image.jpg');f=cv2.resize(f,(1080,1920),interpolation=cv2.INTER_LANCZOS4)
l=cv2.cvtColor(f.astype(np.float32)/255,cv2.COLOR_BGR2LAB);w=l[300:1300,650:1000];mb=[np.median(w[...,i]) for i in range(3)]
sm=cv2.resize(l,(108,192),interpolation=cv2.INTER_AREA);L=l[...,0]/100;hi=np.clip((L-.78)/.15,0,1)
for ch,t in((1,1.),(2,8.5)):
    d=cv2.GaussianBlur(sm[...,ch]-mb[ch],(0,0),4);x=l[...,ch]+(t-mb[ch])*np.clip(L*3,0,1)-.8*cv2.resize(d,(1080,1920),interpolation=cv2.INTER_CUBIC);l[...,ch]=x*(1-hi)+hi*t*.6
L=L**(np.log(.66)/np.log(mb[0]/100));L+=.12*(L-cv2.GaussianBlur(L,(0,0),6));l[...,0]=np.clip(L,0,1)*100
cv2.imwrite('thumb_bg.png',np.clip(cv2.cvtColor(l,cv2.COLOR_LAB2BGR)*255,0,255).astype(np.uint8))
