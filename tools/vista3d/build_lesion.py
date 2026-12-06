# Añade al paquete de datos: malla de ventrículos laterales + III ventrículo y máscara intracraneal (2 mm)
import numpy as np, nibabel as nib, json, gzip
from scipy import ndimage
from skimage import measure
NL='/usr/local/lib/python3.13/site-packages/nilearn/datasets/data/'
man=json.load(open('/tmp/v3d/build/manifest.json')); blob=bytearray(gzip.decompress(open('/tmp/v3d/build/data.bin.gz','rb').read()))
for k in ['vent_pos','vent_idx','icmask']: man['sections'].pop(k,None)
def add(name,arr):
    arr=np.ascontiguousarray(arr)
    while len(blob)%4: blob.append(0)
    man['sections'][name]={'o':len(blob),'n':int(arr.size),'t':arr.dtype.name}; blob.extend(arr.tobytes())
t1=nib.load(NL+'mni_icbm152_t1_tal_nlin_sym_09a_converted.nii.gz'); T=t1.get_fdata(); aff=t1.affine
gm=nib.load(NL+'mni_icbm152_gm_tal_nlin_sym_09a_converted.nii.gz').get_fdata(); wm=nib.load(NL+'mni_icbm152_wm_tal_nlin_sym_09a_converted.nii.gz').get_fdata()
brain=ndimage.binary_fill_holes(ndimage.binary_dilation((gm+wm)>0.15,iterations=2))
inner=ndimage.binary_erosion(brain,iterations=6)
ijk=np.indices(T.shape).reshape(3,-1).T; xyz=(np.c_[ijk,np.ones(len(ijk))]@aff.T)[:,:3].reshape(*T.shape,3)
box=(abs(xyz[...,0])<34)&(xyz[...,1]>-50)&(xyz[...,1]<40)&(xyz[...,2]>-12)&(xyz[...,2]<38)
cand=inner&box&(T<95)
lab,n=ndimage.label(cand); keep=np.zeros_like(cand)
for k in range(1,n+1):
    m=lab==k; s=m.sum(); c=xyz[m].mean(0)
    lateral= s>2000 and abs(c[0])>6 and c[2]>5
    third= s>100 and abs(c[0])<3 and -20<c[1]<0 and -10<c[2]<8
    if lateral or third: keep|=m; print('keep',s,c.round(0))
keep=ndimage.binary_closing(keep,iterations=1)
sm=ndimage.gaussian_filter(keep.astype(float),0.8)
v,f,_,_=measure.marching_cubes(sm,0.5,step_size=1)
vw=(np.c_[v,np.ones(len(v))]@aff.T)[:,:3]
print('vent verts',len(vw),'faces',len(f), 'vol ml', keep.sum()/1000)
add('vent_pos',np.round(vw*50).astype(np.int16)); add('vent_idx',f.astype(np.uint16 if len(vw)<65536 else np.uint32))
man['vent']={'vol_ml':round(float(keep.sum())/1000,1)}
# máscara intracraneal = cerebro relleno + 3 mm (espacio subaracnoideo), a 2 mm
ic=ndimage.binary_dilation(brain,iterations=3)
ic2=ic[::2,::2,::2]; o=(aff@np.r_[0,0,0,1])[:3]
add('icmask',np.ascontiguousarray(ic2.transpose(2,1,0)).astype(np.uint8))
man['icmask']={'dims':[int(x) for x in ic2.shape],'origin':[float(x) for x in o],'vox':2.0}
print('icmask',ic2.shape,o)
gz=gzip.compress(bytes(blob),9); open('/tmp/v3d/build/data.bin.gz','wb').write(gz); json.dump(man,open('/tmp/v3d/build/manifest.json','w'))
print('gz MB',len(gz)/1e6)
