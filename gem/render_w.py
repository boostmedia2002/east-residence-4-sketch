import sys,os,glob,subprocess,numpy as np,cv2
t,b,pb,fb,fimg,y0,out=sys.argv[1],sys.argv[2],[float(x) for x in sys.argv[3].split(',')],[float(x) for x in sys.argv[4].split(',')],sys.argv[5],float(sys.argv[6]),sys.argv[7]
x0e,we=(float(sys.argv[8]),float(sys.argv[9])) if len(sys.argv)>9 else (0.,1216.)
W,H=1920,1080;GD='/home/user/work/gem/'
def big(n):
  p=GD+'up/'+n+'.png'
  if os.path.exists(p): return cv2.imread(p).astype(np.float32),4.0
  im=cv2.imread(GD+n+'.jpg');return cv2.resize(im,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC).astype(np.float32),2.0
WB,kw=big(f'out_{t}');CB,kc=big(f'cutw_{t}_{b}')
if CB.shape!=WB.shape: CB=cv2.resize(CB,(WB.shape[1],WB.shape[0]),interpolation=cv2.INTER_CUBIC)
k=WB.shape[1]/1216.
A=[cv2.imread(f) for f in sorted(glob.glob(f'/tmp/afu_{t}/*.png'))];n=len(A)
S=A[-1].astype(np.float32)
Am=np.load(GD+f'A_{t}.npy');s=float(np.hypot(Am[0,0],Am[0,1]));px,py=Am[0,2],Am[1,2]
def view(img,x,y,w):
  sc=W/(w*k);M=np.float32([[sc,0,-x*k*sc],[0,sc,-y*k*sc]])
  return cv2.warpAffine(img,M,(W,H),flags=cv2.INTER_AREA if sc<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
fe=np.ones((H,W),np.float32);fe=cv2.GaussianBlur(cv2.copyMakeBorder(fe[40:-40,40:-40],40,40,40,40,cv2.BORDER_CONSTANT,0),(0,0),18)
def viewS(x,y,w):
  sc=W/w;M=np.float32([[s*sc,0,(px-x)*sc],[0,s*sc,(py-y)*sc]])
  return cv2.warpAffine(S,M,(W,H),flags=cv2.INTER_AREA),cv2.warpAffine(fe,M,(W,H))[...,None]
frames=[];ease=lambda u:u*u*(3-2*u)
NA=78
for i in range(NA):
  u=i/(NA-1);q=(n-1)*(0.62*u+0.38*u*u);j=int(q);f=q-j
  frames.append(A[j].astype(np.float32) if j>=n-1 else A[j]*(1-f)+A[j+1]*f)
# zoom out from the last frame to the whole tower
r0=np.array([px,py,1920*s]);r1=np.array([x0e,y0,we]);NZ=32
for i in range(1,NZ+1):
  u=ease(i/NZ);w=np.exp(np.log(r0[2])*(1-u)+np.log(r1[2])*u);a=(w-r0[2])/(r1[2]-r0[2])
  x=r0[0]+(r1[0]-r0[0])*a;y=r0[1]+(r1[1]-r0[1])*a
  v=view(WB,x,y,w);sv,m=viewS(x,y,w);al=float(np.clip(1-(i/NZ-0.45)/0.45,0,1))
  frames.append(v*(1-m*al)+sv*m*al)
Sv=view(WB,x0e,y0,we);E=view(CB,x0e,y0,we);F=cv2.resize(cv2.imread(fimg),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)
sc=W/we;eb=[(pb[0]-x0e)*sc/W,(pb[1]-y0)*sc/H,(pb[2]-x0e)*sc/W,(pb[3]-y0)*sc/H]
d=np.abs(cv2.GaussianBlur(Sv,(0,0),3)-cv2.GaussianBlur(E,(0,0),3)).max(2)
M=(d>28).astype(np.uint8);n_,lab,st,_=cv2.connectedComponentsWithStats(M);keep=np.zeros_like(M)
for i in range(1,n_):
  if st[i,4]>800: keep[lab==i]=1
keep[int(eb[3]*H)+int(0.02*H):]=0
M=cv2.GaussianBlur(cv2.dilate(keep,np.ones((9,9),np.uint8)).astype(np.float32),(0,0),4)[...,None]
def zoom(img,z,cx,cy):
  Mx=np.float32([[z,0,cx*(1-z)],[0,z,cy*(1-z)]]);return cv2.warpAffine(img,Mx,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
NL=27;cx,cy=(eb[0]+eb[2])/2*W,(eb[1]+eb[3])/2*H
for i in range(NL):
  ul=i/(NL-1);u=ease(ul);sh=-(ul**1.7)*1.3*H
  T=np.float32([[1,0,0],[0,1,sh]])
  Sb=cv2.warpAffine(Sv,T,(W,H),borderMode=cv2.BORDER_REPLICATE);Mb=cv2.warpAffine(M,T,(W,H))[...,None]*float(np.clip((1-ul)/0.15,0,1))
  base=Sv*(1-M)+E*M if i>0 else Sv
  frames.append(zoom(base*(1-Mb)+Sb*Mb,1+0.03*u,cx,cy))
ex0,ey0,ex1,ey1=[eb[0]*W,eb[1]*H,eb[2]*W,eb[3]*H];fx0,fy0,fx1,fy1=[fb[0]*W,fb[1]*H,fb[2]*W,fb[3]*H]
sx,sy=(fx1-fx0)/(ex1-ex0),(fy1-fy0)/(ey1-ey0);tx,ty=fx0-sx*ex0,fy0-sy*ey0
Aff=np.float64([[sx,0,tx],[0,sy,ty],[0,0,1]]);Ainv=np.linalg.inv(Aff)
pre=np.float64([[1.03,0,cx*(1-1.03)],[0,1.03,cy*(1-1.03)],[0,0,1]])
def rblur(img,kk):
  if kk<0.004: return img
  acc=img.copy()
  for q in range(1,6): acc+=zoom(img,1+kk*q/6,W/2,H/2)
  return acc/6
ND=26
for i in range(ND):
  u=ease(i/(ND-1));Me=pre*(1-u)+Aff*u;Mf=Ainv*(1-u)+np.eye(3)*u
  e=cv2.warpAffine(E,Me[:2].astype(np.float32),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
  f=cv2.warpAffine(F,Mf[:2].astype(np.float32),(W,H),borderMode=cv2.BORDER_REPLICATE)
  fm=cv2.GaussianBlur(cv2.warpAffine(np.ones((H,W),np.float32),Mf[:2].astype(np.float32),(W,H)),(0,0),6)[...,None]
  a=np.clip((i/(ND-1)-0.42)/0.26,0,1);a=a*a*(3-2*a);a=a*fm if i<ND-1 else a
  frames.append(rblur(e*(1-a)+f*a,0.012*np.exp(-((i/(ND-1)-0.55)/0.16)**2)))
frames[-1]=F
for i in range(20): frames.append(F)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','slow','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
for fr in frames: p.stdin.write(np.clip(fr,0,255).astype(np.uint8).tobytes())
p.stdin.close();p.wait();print(out,len(frames),'eb',[round(x,3) for x in eb])
