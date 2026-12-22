"""Рендеры -> webp сайта"""
import sys,os,glob,json,re
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S,D=sys.argv[1:3]
def one(j):
    src,dst,size,q=j
    if os.path.exists(dst) and os.path.getmtime(dst)>os.path.getmtime(src): return
    os.makedirs(os.path.dirname(dst),exist_ok=True); im=Image.open(src)
    if "doll" in dst:
        im=im.convert("RGBA"); px=im.load(); 
        import numpy as np; a=np.array(im).astype(float); dark=a[...,:3].max(-1)<60; soft=(a[...,3]<250)&dark; a[...,3]=np.where(soft|(dark&(a[...,3]<255)),a[...,3]*.55,a[...,3]); im=Image.fromarray(a.astype("uint8"))
    else: im=im.convert("RGB")
    if size: im=im.resize(size,Image.LANCZOS)
    im.save(dst,quality=q,method=5)
J=[]
for p in glob.glob(S+"/r/fly/*.jpg"): J.append((p,f"{D}/fly/{os.path.basename(p)[:-4]}.webp",(1440,810),58))
for p in glob.glob(S+"/r/flyp/*.jpg"): J.append((p,f"{D}/flyp/{os.path.basename(p)[:-4]}.webp",None,60))
for p in glob.glob(S+"/r/day/*.jpg"): J.append((p,f"{D}/day/{os.path.basename(p)[:-4]}.webp",(1440,810),62))
for t in "123":
    for p in glob.glob(f"{S}/r/doll{t}/*.png"): J.append((p,f"{D}/doll/{t}-{os.path.basename(p)[:-4]}.webp",None,72))
for s in("open","closed","night"):
    p=f"{S}/r/pano-{s}.jpg"
    if os.path.exists(p): J+=[(p,f"{D}/pano/{s}.webp",None,74),(p,f"{D}/pano/{s}-m.webp",(2048,1024),72)]
for s in("facade","night","night-m"):
    p=f"{S}/r/{s}.jpg"
    if os.path.exists(p): J.append((p,f"{D}/img/{s}.webp",None,80))
with ThreadPoolExecutor(8) as e: list(e.map(one,J))
P=json.load(open(S+"/r/poly.json")); f=D+"/site.js"; s=open(f,encoding="utf-8").read(); s=re.sub(r"/\*POLY\*/.*?/\*END\*/",lambda m:"/*POLY*/"+json.dumps(P,separators=(",",":"))+"/*END*/",s); open(f,"w",encoding="utf-8").write(s)
for d in("fly","flyp","day","doll","pano","img"):
    l=glob.glob(f"{D}/{d}/*"); print(d,len(l),round(sum(map(os.path.getsize,l))/1e6,2),"MB")
