from PIL import Image, ImageDraw
import numpy as np, sys
def P(q,s): return [(1400+x/s,480+y/s) for x,y in q]
Q={'floor':[P([(284,171),(419,171),(419,299),(284,299)],2),P([(297,555),(443,555),(443,669),(297,669)],2)],
   'floor_low':[P([(431,129),(529,129),(541,223),(439,223)],1.5),P([(455,417),(549,417),(554,501),(462,501)],1.5)]}
for base,quads in Q.items():
    for suf in ['','_n']:
        f='img/%s%s.jpg'%(base,suf); im=Image.open(f).convert('RGB'); S=4
        for q in quads:
            xs=[p[0] for p in q];ys=[p[1] for p in q]
            reg=np.asarray(im.crop((int(min(xs))-12,int(min(ys))-12,int(max(xs))+12,int(max(ys))+12))).reshape(-1,3)
            lum=reg.sum(1);col=np.median(reg[lum>=np.percentile(lum,88)],axis=0)*0.96
            m=Image.new('L',(im.width*S,im.height*S),0);ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in q],fill=255)
            m=m.resize(im.size,Image.LANCZOS)
            n=np.random.default_rng(1).normal(0,1.5,(im.height,im.width,1))
            lay=Image.fromarray(np.clip(col[None,None,:]+n,0,255).astype('uint8'))
            im=Image.composite(lay,im,m)
        im.save(f,quality=90,subsampling=2,progressive=True,optimize=True)
        im.crop((1400,480,1800,880)).save('/tmp/cap_%s%s.png'%(base,suf))
