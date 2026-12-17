import sys, subprocess, numpy as np, cv2, math
from scipy import ndimage as nd
k = sys.argv[1]; PREVIEW = len(sys.argv) > 2
T = k[:2]                       # e4 / e3
band = k[2:]
CUT = {'e4low':820,'e4mid':620,'e4top':400,'e4ph':262,'e3low':900,'e3mid':630,'e3top':480,'e3ph':300}[k]
XR = (480,1080) if T=='e4' else (330,1110)
PE = {'e4low':(578,653,1038,820),'e4mid':(548,452,1040,602),'e4top':(525,259,1043,397),'e4ph':(514,84,1044,250),
      'e3low':(513,648,1044,897),'e3mid':(447,372,1059,630),'e3top':(416,252,1063,470),'e3ph':(376,115,1071,292)}[k]
PS = (148,68,1795,795) if band=='ph' else (148,238,1760,830)
STILL = {'low':'floor_low','mid':'floor_mid','top':'floor','ph':'floor_ph'}[band]
STILL = f"src/img_{'er3_' if T=='e3' else ''}{STILL}.jpg"
AV = f"src/F{T[1]}A.mp4"; K_EASE = 20 if T=='e3' else 10
FPS=48; W,H=1920,1080; WW,WH=3840,2160
T0=0.5; ZB=0.74; T_LP=1.6; P=2.4; T_B=0.6; HOLD=0.0; NDIS=6; LIFT0=0.0; LIFT_D=1.0

# ---------- clip A, retimed with an ease-in ----------
cap=cv2.VideoCapture(AV); A=[]
while True:
    ok,f=cap.read()
    if not ok: break
    A.append(cv2.resize(f,(W,H),interpolation=cv2.INTER_LANCZOS4).astype(np.float32))
n=len(A)-1
K2 = 2
NOUT = n + K_EASE/2 + K2/2
def src_t(j):
    K=K_EASE
    if j<K: return K*(j/K)**2/2
    if j<=NOUT-K2: return j-K/2
    r=NOUT-j                                  # frames left, ease-out to zero speed
    return n - r*r/(2*K2)
outA=[]; j=0
while j<=NOUT+1e-6:
    s=min(n,src_t(j)); i=int(math.floor(s)); fr=s-i
    outA.append(A[i] if fr<1e-3 or i>=n else A[i]*(1-fr)+A[i+1]*fr); j+=1
S1=A[-1]                                    # last frame of clip A (1920)
# ---------- world images ----------
Sw=cv2.resize(S1,(WW,WH),interpolation=cv2.INTER_CUBIC)
import os
NEW=os.path.exists(f'src/N_{k}.jpg')
Ew=cv2.imread(f'src/N_{k}.jpg' if NEW else f'src/X_{k}.jpg').astype(np.float32)
if k=='e4ph' and not NEW:                                # move the cutaway up two storeys so only the roof storey lifts
    E1=cv2.resize(Ew,(W,H),interpolation=cv2.INTER_AREA)
    d=np.abs(nd.gaussian_filter(S1,(2,2,0))-nd.gaussian_filter(E1,(2,2,0))).mean(2)
    m=d>18; m[336:]=False; m[:155]=False; m[:,:XR[0]]=False; m[:,XR[1]:]=False
    m=nd.binary_closing(nd.binary_opening(m,iterations=1),iterations=10); m=nd.binary_fill_holes(m)
    m[336:]=False; m[:155]=False
    SH=148
    mw=cv2.resize(m.astype(np.float32),(WW,WH),interpolation=cv2.INTER_LINEAR)
    mw=cv2.GaussianBlur(mw,(0,0),2.5)
    msh=np.zeros_like(mw); msh[:-SH]=mw[SH:]
    Esh=np.zeros_like(Ew); Esh[:-SH]=Ew[SH:]
    # roof bits not covered by the moved cutaway: take E there (background)
    E1d=np.abs(nd.gaussian_filter(S1,(2,2,0))-nd.gaussian_filter(E1,(2,2,0))).mean(2)>18
    r=np.zeros((H,W),bool); r[60:222,XR[0]:XR[1]]=E1d[60:222,XR[0]:XR[1]]
    r=nd.binary_closing(r,iterations=4)
    rw=cv2.GaussianBlur(cv2.resize(r.astype(np.float32),(WW,WH)),(0,0),2.5)
    Ew2=Sw*(1-rw[...,None])+Ew*rw[...,None]
    Ew=Ew2*(1-msh[...,None])+Esh*msh[...,None]
    cv2.imwrite(f'out/Eprime_{k}.jpg',Ew.astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,95])
E1=cv2.resize(Ew,(W,H),interpolation=cv2.INTER_AREA)
# ---------- block mask (as before, but tighter edges) ----------
d=np.abs(nd.gaussian_filter(S1,(2,2,0))-nd.gaussian_filter(E1,(2,2,0))).mean(2)
m=d>18; m[CUT:]=False; m[:,:XR[0]]=False; m[:,XR[1]:]=False
m=nd.binary_opening(m,iterations=1); m=nd.binary_closing(m,iterations=10); m=nd.binary_fill_holes(m)
lab,nl=nd.label(m); sz=nd.sum(m,lab,range(1,nl+1)); m=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>3000]); m[CUT:]=False
cv2.imwrite(f'out/mask_{k}.png',(m*255).astype(np.uint8))
a=cv2.GaussianBlur(cv2.resize(nd.binary_dilation(m,iterations=2).astype(np.float32),(WW,WH)),(0,0),3)[...,None]
blk=Sw*a
LIFT_TOT=(CUT+60)*2
def world(t):
    w=min(1,max(0,t/1.0)); w=w*w*(3-2*w)
    base=(Sw*(1-w)+Ew*w)*(1-a)+Ew*a
    tt=min(1,max(0,(t-LIFT0)/LIFT_D)); e=tt*tt*(3-2*tt); e=e**1.25
    dy=int(round(e*LIFT_TOT))
    if dy>=WH: return base
    f=base.copy(); aa=np.zeros_like(a); bb=np.zeros_like(blk)
    aa[:WH-dy]=a[dy:]; bb[:WH-dy]=blk[dy:]
    return f*(1-aa)+bb
# ---------- camera ----------
def axis_target(pe0,pe1,ps0,ps1,size):
    c=size/2
    o0=(ps0-c)*ZB+c; o1=(ps1-c)*ZB+c          # plate edges in output px at B start
    kz=(o1-o0)/(pe1-pe0); l=pe0-o0/kz
    return l, l+size/kz, kz
lx,rx,kx=axis_target(PE[0],PE[2],PS[0],PS[2],W)
ly,ry,ky=axis_target(PE[1],PE[3],PS[1],PS[3],H)
def interp(a0,b0,a1,b1,u):
    r=(b1-a1)/(b0-a0)
    if abs(r-1)<1e-6: return a0+(a1-a0)*u, b0+(b1-b0)*u
    f=(a0*r-a1)/(r-1)
    s=r**u
    return f+(a0-f)*s, f+(b0-f)*s
def boxA(t):                                   # in 1920 coords
    x=max(0,(t+T0)/(T_LP+T0)); u=x**P
    l,r=interp(0,W,lx,rx,u); tp,b=interp(0,H,ly,ry,u)
    return l,tp,r,b
vA=P/(T_LP+T0)*0.5*(math.log(kx)+math.log(ky))      # log-zoom speed at crossover
L=math.log(1/ZB)
m0=min(3.0,vA*T_B/L); tau=m0
def zB(t):
    if t>=T_B: return 1.0
    x=max(t,0)/T_B if t>=0 else t/T_B
    h=(x**3-2*x**2+x)*m0+(-2*x**3+3*x**2)
    return math.exp(-L*(1-h))
def boxB(t):
    z=zB(t); w,h=W/z,H/z
    return W/2-w/2,H/2-h/2,W/2+w/2,H/2+h/2
still=cv2.resize(cv2.imread(STILL),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)
PADS=0.72
padimg=cv2.imread(f'src/P_{k}.jpg').astype(np.float32)        # outpainted canvas, still sits at PADS in the middle
BW,BH=int(round(WW/PADS)),int(round(WH/PADS))
stillw=cv2.resize(padimg,(BW,BH),interpolation=cv2.INTER_CUBIC)
OX,OY=(BW-WW)//2,(BH-WH)//2
core=cv2.resize(cv2.imread(STILL),(WW,WH),interpolation=cv2.INTER_CUBIC).astype(np.float32)
fm=np.ones((WH,WW),np.float32); F=40
for i in range(F):
    v=(i+0.5)/F; fm[i,:]=np.minimum(fm[i,:],v); fm[-1-i,:]=np.minimum(fm[-1-i,:],v); fm[:,i]=np.minimum(fm[:,i],v); fm[:,-1-i]=np.minimum(fm[:,-1-i],v)
reg=stillw[OY:OY+WH,OX:OX+WW]
stillw[OY:OY+WH,OX:OX+WW]=reg*(1-fm[...,None])+core*fm[...,None]
cv2.imwrite(f'out/Bworld_{k}.jpg',cv2.resize(stillw,(BW//2,BH//2)).astype(np.uint8))
def warp(img,box,scale):
    l,tp,r,b=[v*scale for v in box]
    if img is stillw: l+=OX; r+=OX; tp+=OY; b+=OY
    sx=(r-l)/W; sy=(b-tp)/H
    M=np.float32([[sx,0,l+0.5*sx-0.5],[0,sy,tp+0.5*sy-0.5]])
    return cv2.warpAffine(img,M,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT)
def radial(f,s):
    if s<0.004: return f
    n=14; acc=np.zeros_like(f)
    for i in range(n):
        z=1+s*i/(n-1)
        M=cv2.getRotationMatrix2D((W/2,H/2),0,z)
        acc+=cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    return acc/n
def rb(d): return 0.20*math.exp(-(d/3.0)**2)
def logz(box): return -math.log((box[2]-box[0])/W)
def render(boxf,img,scale,t,dt):
    z0,z1=logz(boxf(t-dt*0.25)),logz(boxf(t+dt*0.25))
    ns=int(min(9,max(1,abs(z1-z0)*80+1)))
    if ns==1: return warp(img,boxf(t),scale)
    acc=np.zeros((H,W,3),np.float32)
    for i in range(ns):
        acc+=warp(img,boxf(t+dt*(-0.25+0.5*i/(ns-1))),scale)
    return acc/ns
dt=1/FPS
NLP=int(round(T_LP*FPS)); NB=int(round(T_B*FPS)); NH=int(round(HOLD*FPS))
h=NDIS//2
frames=[]
proc=None
out=f'out/new_{k}.mp4'
if not PREVIEW:
    proc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',
        '-c:v','libx264','-crf','16','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
def emit(f,idx,tag):
    f8=np.clip(f,0,255).astype(np.uint8)
    if proc: proc.stdin.write(f8.tobytes())
    if PREVIEW and idx%4==0 or tag: cv2.imwrite(f'out/p_{k}_{idx:04d}.jpg',f8,[cv2.IMWRITE_JPEG_QUALITY,85])
idx=0
NOV=int(round(T0*FPS))
for j,f in enumerate(outA):
    t=(j-(len(outA)-1))*dt                    # <=0: the push starts during the tail of clip A
    emit(f if t<=-T0 else warp(f,boxA(t),1),idx,False); idx+=1
nA=idx
for i in range(1,NLP-h+1):                      # lift + push, before the dissolve
    t=i*dt
    dd=(NLP-h+1)-i+ (NDIS/2-0.5)
    emit(radial(render(boxA,world(t),2,t,dt),rb(dd)),idx,dd<8); idx+=1
for i in range(NDIS):                            # dissolve around the crossover
    tA=(NLP-h+1+i)*dt; tB=(i-h+1)*dt
    al=(i+0.5)/NDIS; al=al*al*(3-2*al)
    fa=render(boxA,world(tA),2,tA,dt)
    fb=render(boxB,stillw,2,tB,dt) if tB<T_B else still
    dd=abs(i-(NDIS/2-0.5))
    emit(radial(fa*(1-al)+fb*al,rb(dd)),idx,True); idx+=1
for i in range(h+1,NB+1):
    t=i*dt
    dd=i-h+(NDIS/2-0.5)
    emit(radial(render(boxB,stillw,2,t,dt),rb(dd)) if t<T_B else still,idx,dd<8); idx+=1
for i in range(NH): emit(still,idx,False); idx+=1
if proc: proc.stdin.close(); proc.wait()
print(k,'frames',idx,'A',nA,'kx %.2f ky %.2f tau %.3f vA %.2f'%(kx,ky,tau,vA),'dur %.2f'%(idx/FPS))
