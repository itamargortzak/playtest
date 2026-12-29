"""Cuts a generated sheet into game pictures and registers them.
   python3 tools/cut_sheet.py sheet.png banners job_j1 job_j11 job_j30        3 stacked 3:1 banners
   python3 tools/cut_sheet.py sheet.png scenes out_beaten out_held           2 stacked 2:1 scenes
   python3 tools/cut_sheet.py sheet.png grid ego_rookie ego_corner_queen ... 3x3 grid, use - to skip a cell
   python3 tools/cut_sheet.py sheet.png places city_tokyo city_osaka ...     3 stacked places, a little sharper
   python3 tools/cut_sheet.py sheet.png quad item_shrooms item_tusi ...       2x2 grid
   It looks for the real divider lines near each expected cut, and trims leftover lines and frames."""
import sys,os,re,numpy as np
from PIL import Image
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
KIND={'banners':(1,3,3/1,(960,320)),'places':(1,3,3/1,(1020,340)),'quad':(2,2,1,(400,400)),'scenes':(1,2,2/1,(960,480)),'grid':(3,3,1,(320,320))}
def cuts(a,n,axis):
    """n+1 cut positions along an axis: the strongest straight line within 6% of where it should be, else the exact place"""
    L=a.shape[axis];g=a.mean(2);g=g if axis==0 else g.T;d=np.abs(np.diff(g,axis=0));s=np.median(d,axis=1)+0.3*d.mean(1);out=[0]
    for i in range(1,n):
        c=L*i//n;w=int(L*0.06);seg=s[c-w:c+w];k=int(seg.argmax());out.append(c-w+k+1 if seg[k]>4*np.median(s)+2 else c)
    return out+[L]
def trim(c):
    """drop divider or frame lines at the edges: rows that are flat along their whole length but differ from what is inside"""
    lim=max(4,int(min(c.shape[:2])*0.035))
    for side in range(4):
        r=np.rot90(c,side);last=0
        for i in range(lim):
            if np.abs(r[i].mean(0)-r[i+1].mean(0)).max()>5 and r[i].std(0).max()<14:last=i+1
        c=np.rot90(r[last+(1 if last else 0):],-side)
    return c
def tight(c,room=1.08):
    """menu icons are shown tiny, so zoom in until the object nearly fills the square"""
    from scipy import ndimage as nd
    l=nd.gaussian_filter(c.max(2),2);m=l>np.median(l[:8])+38;ys,xs=np.where(m)
    if len(ys)<200:return c
    h,w=c.shape[:2];y0,y1=np.percentile(ys,[.5,99.5]);x0,x1=np.percentile(xs,[.5,99.5]);n=int(min(min(h,w),max(y1-y0,x1-x0)*room));cy,cx=(y0+y1)/2,(x0+x1)/2
    y=int(min(max(0,cy-n/2),h-n));x=int(min(max(0,cx-n/2),w-n));return c[y:y+n,x:x+n]
def cut(path,kind,names,out=None,quality=86):
    cols,rows,ratio,size=KIND[kind];im=Image.open(path).convert('RGB');a=np.asarray(im,float);ys,xs=cuts(a,rows,0),cuts(a,cols,1);res=[]
    for i,name in enumerate(names):
        if name=='-':continue
        y,x=divmod(i,cols);c=trim(a[ys[y]:ys[y+1],xs[x]:xs[x+1]]);h,w=c.shape[:2]
        if w/h>ratio:n=int(h*ratio);o=(w-n)//2 if kind not in('banners','places') else w-n;c=c[:,o:o+n]   # banners keep the right side, where the subject is
        else:n=int(w/ratio);o=(h-n)//2;c=c[o:o+n]
        if name.startswith('ico_'):c=tight(c)
        if kind=='quad' or name.startswith('crest_'):c=tight(c,1.16)
        p=Image.fromarray(c.astype('uint8')).resize(size,Image.LANCZOS);f=os.path.join(out or os.path.join(ROOT,'art'),name+'.jpg');p.save(f,quality=quality,optimize=True);res.append((name,(w,h),os.path.getsize(f)//1024))
    return res
if __name__=='__main__':
    r=cut(sys.argv[1],sys.argv[2],sys.argv[3:]);print(r)
    f=os.path.join(ROOT,'art','list.js');s=open(f).read();have=set(re.findall(r"'(\w+)'",s.split('var ART=')[1]))|{x[0] for x in r}
    open(f,'w').write(s.split('var ART=')[0]+"var ART=["+','.join("'%s'"%k for k in sorted(have))+"];\n")
