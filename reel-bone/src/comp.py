import cv2,numpy as np,subprocess,os
from seg import *
W,H=1080,1920
class V:
    def __init__(s,f):s.p=subprocess.Popen(['ffmpeg','-v','error','-i',f,'-vf','scale=in_color_matrix=bt709:in_range=tv,format=bgr24','-f','rawvideo','-'],stdout=subprocess.PIPE,bufsize=10**7);s.l=None
    def get(s):
        b=s.p.stdout.read(W*H*3)
        if len(b)==W*H*3:s.l=np.frombuffer(b,np.uint8).reshape(H,W,3)
        else:print('letztes Bild gehalten!')
        return s.l
src={s[0]:V(f'seg{s[0]}.mp4') for s in SEG}
N=int(round((OUT+.6)*30))
out=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-c:v','libx264','-crf','10','-preset','veryfast','body.mp4'],stdin=subprocess.PIPE)
rd=lambda f:cv2.imread(f,cv2.IMREAD_UNCHANGED).astype(np.float32)
def pm(f):
    a=rd(f)
    if a.shape[2]==3:a=np.dstack([a,np.full(a.shape[:2],255,np.float32)])
    a[...,:3]*=a[...,3:]/255;return a
LEAD=9 # Nachher läuft unter der Wischblende schon etwas früher los
for i in range(N):
    t=i/30;cur=[s for s in SEG if s[4]<=t+1e-6][-1][0]
    if os.path.exists(f'ov/{i}_1.png'):
        n=8;A=src['1'].get() if t<2.45 else None
        M=sum((lambda a:a[...,3] if a.shape[2]==4 else np.full(a.shape[:2],255,np.float32))(rd(f'ov/{i}_{k}m.png')) for k in range(n))/n/255
        B=src['2'].get() if M.max()>0 else None
        f=A.astype(np.float32) if B is None else B.astype(np.float32) if A is None else A*(1-M[...,None])+B*M[...,None]
        o=sum(pm(f'ov/{i}_{k}.png') for k in range(n))/n
    else:
        f=src[cur].get().astype(np.float32);o=pm(f'ov/{i}_0.png') if os.path.exists(f'ov/{i}_0.png') else None
    if o is not None:f=f*(1-o[...,3:]/255)+o[...,:3]
    out.stdin.write(np.clip(f+.5,0,255).astype(np.uint8).tobytes())
out.stdin.close();out.wait()
