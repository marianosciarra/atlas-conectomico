import numpy as np, nibabel as nib, json, gzip, io, collections, sys, os
import nibabel.analyze as A
_o=A.AnalyzeHeader.set_zooms
def _sz(self,z):
    try: _o(self,z)
    except Exception: pass
A.AnalyzeHeader.set_zooms=_sz
from scipy.spatial import cKDTree
from mapping import PRIMARY, SECONDARY, somato
D='/usr/local/lib/python3.13/site-packages/hcp_utils/data/'
NL='/usr/local/lib/python3.13/site-packages/nilearn/datasets/data/'
TRK='/tmp/hcp1065/x/'
rng=np.random.default_rng(7)
v23=json.load(open('/tmp/v3d/v23data.json'))
P=v23['parcels']; ids=[p['id'] for p in P]; idx={k:i for i,k in enumerate(ids)}
mmp=np.load(D+'mmp_1.0.npz',allow_pickle=True); vi=np.load(D+'fMRI_vertex_info_32k.npz')
names=list(mmp['labels']); sulc=nib.load(D+'S1200.sulc_MSMAll.32k_fs_LR.dscalar.nii').get_fdata()[0]
area2node={}
for k,areas in PRIMARY.items():
    for a in areas: area2node[a]=k
glasser=[n[2:] for n in names[1:181]]
blob=bytearray(); man={'sections':{}}
def add(name,arr):
    arr=np.ascontiguousarray(arr)
    while len(blob)%4: blob.append(0)
    man['sections'][name]={'o':len(blob),'n':int(arr.size),'t':arr.dtype.name}
    blob.extend(arr.tobytes())
surf={}
for h,sl,gk in [('L',slice(0,29696),'grayl'),('R',slice(29696,59412),'grayr')]:
    c,f=nib.load(D+f'S1200.{h}.pial_MSMAll.32k_fs_LR.surf.gii').agg_data()
    w,_=nib.load(D+f'S1200.{h}.white_MSMAll.32k_fs_LR.surf.gii').agg_data()
    lab=np.zeros(32492,np.int64); lab[vi[gk]]=mmp['map_all'][sl]
    area=np.zeros(32492,np.uint8); node=np.full(32492,255,np.uint8)
    off=0 if h=='L' else 180
    for v in np.where(lab>0)[0]:
        a=glasser[lab[v]-1-off]; area[v]=lab[v]-off
        k=area2node[a]
        if k in ('M1_*','S1_*'): k=k[:3]+somato(a,c[v,0],c[v,2])
        node[v]=idx[k]
    s=np.zeros(32492); s[vi[gk]]=sulc[sl]
    add(f'{h}_pos',np.round(c*50).astype(np.int16))
    if h=='L': add('faces',np.diff(np.r_[0,f.flatten().astype(np.int32)]).astype(np.int16))
    add(f'{h}_node',node); add(f'{h}_area',area); add(f'{h}_sulc',np.clip(np.round(s*80),-127,127).astype(np.int8))
    surf[h]=dict(c=c,w=w,node=node,area=area)
    cent={}
    for i in range(len(ids)):
        m=node==i
        if m.any():
            pts=c[m]; ctr=pts.mean(0); j=np.argmin(((pts-ctr)**2).sum(1)); cent[ids[i]]=[round(float(x),1) for x in pts[j]]
    man[f'{h}_centroids']=cent
    man[f'{h}_nverts']=int((node!=255).sum())
# --- tracts
BUNDLES=[('AF','association'),('PAT','association'),('SLF1','association'),('SLF2','association'),('SLF3','association'),
 ('FAT','association'),('IFOF','association'),('ILF','association'),('MdLF','association'),('UF','association'),('EMC','association'),('VOF','association'),
 ('C_FP','association'),('C_PO','association'),('C_PH','association'),('C_FPH','association'),('C_PHP','association'),
 ('F','projection'),('OR','projection'),('AR','projection'),('TR_A','projection'),('TR_S','projection'),('TR_P','projection'),
 ('CST','projection'),('CBT','projection'),('CS_A','projection'),('CS_P','projection'),('CS_S','projection'),('DRTT','projection')]
COMM=[('CC','commissural'),('AC','commissural')]
trees={h:cKDTree(surf[h]['w']) for h in 'LR'}
def vnormals(c,f):
    fn=np.cross(c[f[:,1]]-c[f[:,0]],c[f[:,2]]-c[f[:,0]]); vn=np.zeros_like(c)
    for k in range(3): np.add.at(vn,f[:,k],fn)
    vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-9
    if ((c-c.mean(0))*vn).sum(1).mean()<0: vn=-vn
    return vn
PIAL={}
for h in 'LR':
    cc,ff=nib.load(D+f'S1200.{h}.pial_MSMAll.32k_fs_LR.surf.gii').agg_data()
    PIAL[h]=(cKDTree(cc),cc,vnormals(cc,ff),surf[h]['node'])
def trim(r):
    def outside(p):
        h='L' if p[0]<0 else 'R'; t,cc,vn,nd=PIAL[h]; d,j=t.query(p)
        return nd[j]!=255 and d<9 and np.dot(p-cc[j],vn[j])>-0.3
    a,b=0,len(r)
    while a<b-2 and outside(r[a]): a+=1
    while b>a+2 and outside(r[b-1]): b-=1
    return r[a:b]
def loadtrk(p):
    raw=gzip.open(p).read(); open('/tmp/_t.trk','wb').write(raw)
    return nib.streamlines.load('/tmp/_t.trk').streamlines
def resample(s,step):
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(s,axis=0),axis=1))]
    L=d[-1]; n=max(2,int(L/step)+1); t=np.linspace(0,L,n)
    return np.stack([np.interp(t,d,s[:,k]) for k in range(3)],1)
corr=np.array([-0.5,-0.5,0.5])
tracts=[]; tpts=[]; tcnt=[]; tends=[]
for name,cls in BUNDLES+COMM:
    for h in (['L','R'] if cls!='commissural' else ['']):
        fn=f'{TRK}{cls}/{name}_{h}.trk.gz' if h else f'{TRK}{cls}/{name}.trk.gz'
        S=[np.asarray(s)+corr for s in loadtrk(fn)]
        lens=np.array([np.sum(np.linalg.norm(np.diff(s,axis=0),axis=1)) for s in S])
        lo,hi=np.percentile(lens,[10,97]); ok=np.where((lens>=lo)&(lens<=hi))[0]
        nkeep={'CC':420,'AC':60}.get(name,90)
        if name.startswith('C_'): nkeep=60
        def endcode(e):
            hh='L' if e[0]<0 else 'R'; dd,j=trees[hh].query(e)
            if dd>=8: return 255
            nd=surf[hh]['node'][j]
            return 255 if nd==255 else (nd if hh=='L' else 64+nd)
        if name=='CC':
            by=collections.defaultdict(list)
            for i in ok:
                for e in (S[i][0],S[i][-1]):
                    c=endcode(e)
                    if c!=255: by[c].append(i)
            pick=set()
            for c,lst in by.items(): pick|=set(rng.choice(lst,min(10,len(lst)),replace=False).tolist())
            rest=[i for i in ok if i not in pick]
            pick|=set(rng.choice(rest,max(0,420-len(pick)),replace=False).tolist()) if len(pick)<420 else set()
            sel=np.array(sorted(pick))
        else:
            sel=rng.choice(ok,min(nkeep,len(ok)),replace=False)
        # cortical terminations from every 2nd streamline
        cnt=collections.Counter(); tot=0
        for s_ in S[::2]:
            for e in (s_[0],s_[-1]):
                hh='L' if e[0]<0 else 'R'
                dd,j=trees[hh].query(e)
                tot+=1
                if dd<6:
                    nd=surf[hh]['node'][j]
                    if nd!=255: cnt[(hh,ids[nd])]+=1
        term=[[a,b,round(100*c/tot,1)] for (a,b),c in cnt.most_common(12) if 100*c/tot>=1]
        n0=len(tpts)
        for i in sel:
            r=trim(resample(S[i],2.5)); tpts.append(r); tcnt.append(len(r))
            tends.append(endcode(S[i][0])); tends.append(endcode(S[i][-1]))
        tracts.append({'id':f'{name}_{h}' if h else name,'b':name,'h':h or 'C','cls':cls,'s0':n0,'ns':len(sel),'nAll':len(S),'term':term,'cortexPct':round(100*sum(cnt.values())/tot,1)})
        print(tracts[-1]['id'],len(S),'->',len(sel),'term',term[:3],file=sys.stderr)
add('tract_counts',np.array(tcnt,np.uint16)); add('tract_ends',np.array(tends,np.uint8)); q=[]
for r in tpts:
    a=np.round(r*10).astype(np.int32); q.append(np.r_[a[:1],np.diff(a,axis=0)])
add('tract_pts',np.concatenate(q).astype(np.int16))
man['tracts']=tracts
# --- MRI (MNI152 2009a sym, skull-stripped with GM+WM+CSF probability)
t1=nib.load(NL+'mni_icbm152_t1_tal_nlin_sym_09a_converted.nii.gz'); T=t1.get_fdata()
gm=nib.load(NL+'mni_icbm152_gm_tal_nlin_sym_09a_converted.nii.gz').get_fdata(); wm=nib.load(NL+'mni_icbm152_wm_tal_nlin_sym_09a_converted.nii.gz').get_fdata()
from scipy import ndimage
mask=ndimage.binary_dilation((gm+wm)>0.15,iterations=2); mask=ndimage.binary_fill_holes(mask)
T=T*mask; nz=np.argwhere(mask); a0=nz.min(0); a1=nz.max(0)+1
V=T[a0[0]:a1[0],a0[1]:a1[1],a0[2]:a1[2]]
V=np.clip(V/np.percentile(V[V>0],99.5)*255,0,255).astype(np.uint8)
aff=t1.affine; org=(aff@np.r_[a0,1])[:3]
add('mri',np.ascontiguousarray(V.transpose(2,1,0)))  # z-major: index = z*ny*nx + y*nx + x
man['mri']={'dims':[int(x) for x in V.shape],'origin':[float(x) for x in org],'vox':1.0}
man['glasser']=[[str(n)[2:],*[int(round(x*255)) for x in mmp['rgba'][i][:3]]] for i,n in enumerate(mmp['labels'][1:181],start=1)]
gz=gzip.compress(bytes(blob),9)
open('/tmp/v3d/build/data.bin.gz','wb').write(gz); json.dump(man,open('/tmp/v3d/build/manifest.json','w'))
print('raw',len(blob),'gz',len(gz),file=sys.stderr)
# mapping CSV
rows=['nodo,nombre,lobulo,areas_hcp_mmp_primarias,areas_secundarias,nota']
for p in P:
    k=p['id']; key=k
    if k.startswith('M1_'): key='M1_*'
    if k.startswith('S1_'): key='S1_*'
    note='subdivisión somatotópica aproximada por coordenadas (Penfield; Glasser 2016)' if key.endswith('*') else ''
    rows.append(f"{k},\"{p['name']}\",{p['lobe']},\"{' '.join(PRIMARY[key])}\",\"{' '.join(SECONDARY.get(k,[]))}\",\"{note}\"")
open('/tmp/v3d/build/correspondencia_nodos_HCP-MMP.csv','w').write('\n'.join(rows))
