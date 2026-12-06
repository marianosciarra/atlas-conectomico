(function(){
'use strict';
const LANGS=['es','en','fr','pt','de'];
const A=ATLAS, M=MANIFEST;
let lang='es';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
function T(s){if(!s||lang==='es')return s;const d=A.TR[lang];return (d&&d[s])||s;}
function U(k){return (L10N[lang]&&L10N[lang][k])||L10N.es[k]||k;}
function BN(b){return (BNAME[b]||[b])[LANGS.indexOf(lang)]||b;}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

// ---------- atlas model ----------
const P=A.parcels, NID=P.map(p=>p.id), NIDX={}; NID.forEach((id,i)=>NIDX[id]=i);
const LOBE_ORDER=['front','insu','temp','pari','occi','cing'];
// atlas tract name (V23, Spanish) -> HCP1065 bundles
const TRACT_MAP={'FA Segmento Longo':['AF'],'FA Segmento Anterior':['SLF3'],'FA Segmento Posterior':['PAT'],'SLF I':['SLF1'],'SLF II':['SLF2'],'SLF III':['SLF3'],
 'SLF':['SLF1','SLF2','SLF3'],'SLF-tp':['AF'],'FAT':['FAT'],'IFOF Dorsal':['IFOF'],'IFOF Ventral':['IFOF'],'ILF':['ILF'],'MDLF':['MdLF'],'UF':['UF'],
 'Fascículo Cingulado':['C_FP','C_PO','C_PH','C_FPH','C_PHP'],'Fórnix':['F'],'Radiación Óptica':['OR'],'Radiación Talámica':['TR_A','TR_S','TR_P'],
 'Radiación Talámica Anterior':['TR_A'],'Cuerpo Calloso':['CC'],'Tracto Córticoespinal':['CST'],'Tracto Córticobulbar':['CBT'],'Cápsula Extrema':['EMC'],
 'Conexiones Córtico-Estríadas':['CS_A','CS_P','CS_S']};
const APPROX=new Set(['FA Segmento Anterior','FA Segmento Posterior','SLF-tp','IFOF Dorsal','IFOF Ventral','Conexiones Córtico-Estríadas']);
const ROWS=A.rows, ROWIDX={}; ROWS.forEach(r=>ROWIDX[r.id]=r);
const BUNDLE_ROWS={IFOF:['IFOF frontal','IFOF temporal','IFOF frontoparietal','IFOF en estrato sagital'],AF:['AF largo'],PAT:['AF posterior'],SLF3:['SLF III','AF anterior'],
 SLF2:['SLF II'],SLF1:['SLF I'],FAT:['FAT'],ILF:['ILF'],UF:['UF'],MdLF:['MdLF'],CS_S:['FST sensitivo-motora'],CS_A:['FST asociativa','FST límbica']};
const TRACTNAME_ROWS={'IFOF Dorsal':BUNDLE_ROWS.IFOF,'IFOF Ventral':BUNDLE_ROWS.IFOF,'ILF':['ILF'],'UF':['UF'],'FAT':['FAT'],'FA Segmento Longo':['AF largo'],
 'FA Segmento Posterior':['AF posterior'],'FA Segmento Anterior':['AF anterior'],'SLF III':['SLF III'],'SLF II':['SLF II'],'SLF I':['SLF I'],'MDLF':['MdLF'],
 'Conexiones Córtico-Estríadas':['FST sensitivo-motora','FST asociativa','FST límbica']};
const GROUPS=[['g_assoc',['AF','PAT','SLF1','SLF2','SLF3','FAT','IFOF','ILF','MdLF','UF','EMC','VOF']],['g_cing',['C_FP','C_PO','C_PH','C_FPH','C_PHP']],
 ['g_proj',['CST','CBT','OR','AR','TR_A','TR_S','TR_P','CS_A','CS_P','CS_S','F','DRTT']],['g_comm',['CC','AC']]];
const BCOL={AF:'#ff5252',PAT:'#ff9100',SLF1:'#ffd740',SLF2:'#c6ff00',SLF3:'#ffab40',FAT:'#e040fb',IFOF:'#40c4ff',ILF:'#00e5ff',MdLF:'#64ffda',UF:'#69f0ae',EMC:'#b388ff',VOF:'#80d8ff',
 C_FP:'#ea80fc',C_PO:'#f48fb1',C_PH:'#ce93d8',C_FPH:'#f06292',C_PHP:'#ba68c8',F:'#ffe57f',OR:'#ff6e40',AR:'#ffcc80',TR_A:'#a1887f',TR_S:'#bcaaa4',TR_P:'#8d6e63',
 CST:'#536dfe',CBT:'#7c4dff',CS_A:'#9ccc65',CS_P:'#aed581',CS_S:'#7cb342',DRTT:'#26a69a',CC:'#cfd8dc',AC:'#e0e0e0'};
// links
const LINKS=A.links.map(l=>({...l}));
function hemiOf(id){return id.endsWith('_L')?'L':'R';}
function baseOf(id){return id.slice(0,-2);}
// tracts manifest
const TR=M.tracts, TRBYID={}; TR.forEach(t=>TRBYID[t.id]=t);
function tractIdsFor(bundle,h){const t=TRBYID[bundle==='CC'||bundle==='AC'?bundle:bundle+'_'+h];return t?[t.id]:[];}

// ---------- colors ----------
const LOBECOL=A.colors;
const nodeCol=[];
(function(){const byLobe={};P.forEach((p,i)=>(byLobe[p.lobe]=byLobe[p.lobe]||[]).push(i));
 for(const lb in byLobe){const base=new THREE.Color(LOBECOL[lb]);const hsl={};base.getHSL(hsl);const arr=byLobe[lb];
  arr.forEach((ni,k)=>{const c=new THREE.Color();const dl=((k%5)-2)*0.075, dh=(((k*7)%5)-2)*0.018;
   c.setHSL((hsl.h+dh+1)%1,Math.min(1,hsl.s*0.95+0.05),Math.max(0.32,Math.min(0.82,hsl.l-0.06+dl)));nodeCol[ni]=c;});}})();
const lobeCol={};for(const k in LOBECOL)lobeCol[k]=new THREE.Color(LOBECOL[k]);
const GCOL=M.glasser.map(g=>new THREE.Color(g[1]/255,g[2]/255,g[3]/255));
const GRAY=new THREE.Color('#8a8f98'), SELC=new THREE.Color('#ff4d3d'), WHITE=new THREE.Color('#ffffff');

// ---------- state ----------
const S={sel:null,tract:null,mode:'nodes',hem:{L:true,R:true},sep:0,opac:1,connAnat:true,connFunc:false,labels:true,autoTr:true,filtAll:false,tcol:'tract',tOpac:0.85,
 shown:new Set(),auto:new Set(),opacTouched:false,opacAuto:false,cuts:{x:{on:false,pos:-30,flip:false},y:{on:false,pos:-10,flip:false},z:{on:false,pos:20,flip:false}},mri:true,mriOp:0.92,wedge:false,clipTr:false,paint:'v23',hover:null};

// ---------- three setup ----------
const stage=$('#stage');
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.localClippingEnabled=true;renderer.setClearColor(0x000000,0);
stage.insertBefore(renderer.domElement,stage.firstChild);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(30,1,1,3000);camera.up.set(0,0,1);
const TARGET=new THREE.Vector3(0,-18,10);
camera.position.set(-430,-18,40);
const controls=new THREE.OrbitControls(camera,renderer.domElement);controls.target.copy(TARGET);controls.enableDamping=true;controls.dampingFactor=0.12;controls.rotateSpeed=0.8;controls.minDistance=120;controls.maxDistance=1200;
scene.add(new THREE.HemisphereLight(0xffffff,0x444455,0.55));
const head=new THREE.DirectionalLight(0xffffff,0.75);camera.add(head);head.position.set(0.3,0.6,1);scene.add(camera);
const groups={L:new THREE.Group(),R:new THREE.Group(),C:new THREE.Group()};for(const g in groups)scene.add(groups[g]);
const arcGroup=new THREE.Group();scene.add(arcGroup);
const sliceGroup=new THREE.Group();scene.add(sliceGroup);
const planes={x:new THREE.Plane(new THREE.Vector3(1,0,0),0),y:new THREE.Plane(new THREE.Vector3(0,-1,0),0),z:new THREE.Plane(new THREE.Vector3(0,0,-1),0)};

let H={}, TP=null, TOFF=null, MRI=null, TENDS=null;

function resize(){const r=stage.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/Math.max(1,r.height);camera.updateProjectionMatrix();}
window.addEventListener('resize',resize);

// ---------- data decode ----------
async function decode(){
  const bin=Uint8Array.from(atob(DATA_B64),c=>c.charCodeAt(0));
  if(typeof DecompressionStream!=='undefined'){try{const s=new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'));return await new Response(s).arrayBuffer();}catch(e){}}
  return fflate.gunzipSync(bin).buffer;
}
function sec(buf,n){const s=M.sections[n];const C={int16:Int16Array,uint16:Uint16Array,uint8:Uint8Array,int8:Int8Array,int32:Int32Array,float32:Float32Array}[s.t];return new C(buf,s.o,s.n);}

function buildBrain(buf){
  const fd=sec(buf,'faces');const F=new Uint32Array(fd.length);let acc=0;for(let i=0;i<fd.length;i++){acc+=fd[i];F[i]=acc;}
  for(const h of ['L','R']){
    const p16=sec(buf,h+'_pos'), n=p16.length/3, pos=new Float32Array(p16.length);for(let i=0;i<p16.length;i++)pos[i]=p16[i]/50;
    const idx=new Uint32Array(F.length);
    if(h==='L')idx.set(F);else for(let i=0;i<F.length;i+=3){idx[i]=F[i+2];idx[i+1]=F[i+1];idx[i+2]=F[i];}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(idx,1));g.computeVertexNormals();
    const col=new Float32Array(n*3);g.setAttribute('color',new THREE.BufferAttribute(col,3));
    const node=sec(buf,h+'_node'), area=sec(buf,h+'_area'), sulc=sec(buf,h+'_sulc');
    const shade=new Float32Array(n);for(let i=0;i<n;i++){const s=Math.max(-1,Math.min(1,sulc[i]/80));shade[i]=0.86-0.16*s;}
    const bN=new Uint8Array(n), bA=new Uint8Array(n);
    for(let i=0;i<idx.length;i+=3){const a=idx[i],b=idx[i+1],c=idx[i+2];
      if(node[a]!==node[b]||node[b]!==node[c]){bN[a]=bN[b]=bN[c]=1;}
      if(area[a]!==area[b]||area[b]!==area[c]){bA[a]=bA[b]=bA[c]=1;}}
    const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.FrontSide,clippingPlanes:[],clipIntersection:false});
    const back=new THREE.MeshBasicMaterial({color:0x3b3f46,side:THREE.BackSide,clippingPlanes:[],clipIntersection:false});
    const mesh=new THREE.Mesh(g,mat);mesh.userData.h=h;const bmesh=new THREE.Mesh(g,back);bmesh.renderOrder=-1;
    groups[h].add(bmesh);groups[h].add(mesh);
    H[h]={g,col,node,area,shade,bN,bA,mesh,bmesh,mat,back,pos,n};
  }
  // tracts
  const cnt=sec(buf,'tract_counts'), q=sec(buf,'tract_pts');TENDS=sec(buf,'tract_ends');TOFF=new Uint32Array(cnt.length+1);for(let i=0;i<cnt.length;i++)TOFF[i+1]=TOFF[i]+cnt[i];
  TP=new Float32Array(q.length);
  for(let s=0;s<cnt.length;s++){let x=0,y=0,z=0;for(let k=TOFF[s];k<TOFF[s+1];k++){x+=q[3*k];y+=q[3*k+1];z+=q[3*k+2];TP[3*k]=x/10;TP[3*k+1]=y/10;TP[3*k+2]=z/10;}}
  // MRI
  const m=M.mri;MRI={v:sec(buf,'mri'),nx:m.dims[0],ny:m.dims[1],nz:m.dims[2],o:m.origin};
}

// ---------- coloring ----------
const tmp=new THREE.Color();
function connectedInfo(){
  const res={anat:new Map(),func:new Map()};if(!S.sel)return res;
  LINKS.forEach(l=>{let o=null;if(l.s===S.sel)o=l.t;else if(l.t===S.sel)o=l.s;if(!o)return;
    if(l.f){if(!res.func.has(o))res.func.set(o,[]);res.func.get(o).push(l.tract);}else{if(!res.anat.has(o))res.anat.set(o,[]);res.anat.get(o).push(l.tract);}});
  return res;
}
function tractNodes(){ // for selected tract: map nodeId -> value (0..1)
  const res=new Map();if(!S.tract)return res;const t=TRBYID[S.tract];
  if(S.paint==='hcp'){const mx=Math.max(1,...t.term.map(x=>x[2]));t.term.forEach(([h,id,p])=>res.set(id+'_'+h,p/mx));}
  else{const names=Object.keys(TRACT_MAP).filter(k=>TRACT_MAP[k].includes(t.b));
    LINKS.forEach(l=>{if(l.f||!names.includes(l.tract))return;const hs=t.h==='C'?null:t.h;if(hs&&(hemiOf(l.s)!==hs||hemiOf(l.t)!==hs))return;res.set(l.s,1);res.set(l.t,1);});}
  return res;
}
function heat(v,out){ // yellow->red
  out.setRGB(1,0.92-0.75*v,0.35-0.3*v);return out;}
function recolor(){
  const ci=connectedInfo(), tn=tractNodes();
  for(const h of ['L','R']){const d=H[h];if(!d)continue;const {col,node,area,shade,bN,bA,n}=d;
    for(let i=0;i<n;i++){const nd=node[i], sh=shade[i];let c;
      if(nd===255){c=tmp.setRGB(0.42,0.43,0.46);}
      else{
        const id=NID[nd]+'_'+h;
        if(S.mode==='glasser'){c=tmp.copy(GCOL[area[i]-1]);}
        else if(S.mode==='lobes'){c=tmp.copy(lobeCol[P[nd].lobe]);}
        else c=tmp.copy(nodeCol[nd]);
        if(S.sel){
          if(id===S.sel)c=tmp.copy(SELC);
          else if(ci.anat.has(id)){/*keep*/}
          else if(S.connFunc&&ci.func.has(id))c.lerp(GRAY,0.55);
          else c.lerp(GRAY,0.82).multiplyScalar(0.75);
        }else if(S.tract){
          if(tn.has(id)){if(S.paint==='hcp')heat(tn.get(id),c);}
          else c.lerp(GRAY,0.82).multiplyScalar(0.75);
        }
        if(S.hover&&S.hover===id&&id!==S.sel)c.lerp(WHITE,0.35);
        const border=S.mode==='glasser'?bA[i]:bN[i];
        if(border&&S.mode!=='lobes')c.multiplyScalar(0.62);
      }
      col[3*i]=c.r*sh;col[3*i+1]=c.g*sh;col[3*i+2]=c.b*sh;}
    d.g.attributes.color.needsUpdate=true;}
  drawLegend(ci,tn);
}

// ---------- tracts ----------
const tractObj={};
function nodeCode(){if(!S.sel)return null;const i=NIDX[baseOf(S.sel)];return hemiOf(S.sel)==='L'?i:64+i;}
function tractColorArr(t){
  const segs=[];const cols=[];const base=new THREE.Color(BCOL[t.b]||'#ffffff');
  const code=nodeCode(), filt=code!==null&&(t.b==='CC'||S.filtAll);
  for(let s=t.s0;s<t.s0+t.ns;s++){if(filt&&TENDS[2*s]!==code&&TENDS[2*s+1]!==code)continue;for(let k=TOFF[s];k<TOFF[s+1]-1;k++){
    const x0=TP[3*k],y0=TP[3*k+1],z0=TP[3*k+2],x1=TP[3*k+3],y1=TP[3*k+4],z1=TP[3*k+5];segs.push(x0,y0,z0,x1,y1,z1);
    let c=base;if(S.tcol==='dir'){const dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),dz=Math.abs(z1-z0),L=Math.hypot(dx,dy,dz)||1;c=tmp.setRGB(dx/L,dy/L,dz/L);}
    cols.push(c.r,c.g,c.b,c.r,c.g,c.b);}}
  return {segs:new Float32Array(segs),cols:new Float32Array(cols)};
}
function makeTract(id){
  const t=TRBYID[id];const {segs,cols}=tractColorArr(t);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(segs,3));g.setAttribute('color',new THREE.BufferAttribute(cols,3));
  const m=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:S.tOpac,clippingPlanes:[],depthWrite:false});
  const pl=activePlanes().map(a=>a[1]);m.clippingPlanes=S.clipTr?pl:[];m.clipIntersection=S.wedge;
  const o=new THREE.LineSegments(g,m);o.userData.tract=id;o.renderOrder=2;(groups[t.h]||groups.C).add(o);tractObj[id]=o;return o;
}
function setTractVisible(id,on){if(on){S.shown.add(id);(tractObj[id]||makeTract(id)).visible=true;}else{S.shown.delete(id);if(tractObj[id])tractObj[id].visible=false;}}
function refreshTractColors(){for(const id in tractObj){const t=TRBYID[id];const {segs,cols}=tractColorArr(t);const g=tractObj[id].geometry;g.setAttribute('position',new THREE.BufferAttribute(segs,3));g.setAttribute('color',new THREE.BufferAttribute(cols,3));g.computeBoundingSphere();}}
function nodeBundles(id){ // tract ids relevant to a node
  const h=hemiOf(id), out=new Set(), p=P[NIDX[baseOf(id)]];
  const names=new Set([p.tract1,p.tract2,p.tract3].filter(Boolean));
  LINKS.forEach(l=>{if(!l.f&&(l.s===id||l.t===id))names.add(l.tract);});
  names.forEach(nm=>(TRACT_MAP[nm]||[]).forEach(b=>tractIdsFor(b,h).forEach(x=>out.add(x))));
  return [...out];
}

// ---------- arcs + labels ----------
function centroid(id){const h=hemiOf(id),c=M[h+'_centroids'][baseOf(id)];if(!c)return null;const v=new THREE.Vector3(c[0],c[1],c[2]);v.x+=(h==='L'?-1:1)*S.sep;return v;}
let labelItems=[];
function clearArcs(){while(arcGroup.children.length){const o=arcGroup.children.pop();o.geometry&&o.geometry.dispose();}}
function buildArcs(){
  clearArcs();labelItems=[];if(!S.sel&&!S.tract)return;
  if(S.sel){
    const a=centroid(S.sel);if(!a)return;labelItems.push({id:S.sel,p:a,sel:true});
    const ci=connectedInfo();const sets=[[ci.anat,false]];if(S.connFunc)sets.push([ci.func,true]);
    const sph=new THREE.SphereGeometry(1.6,12,10);
    const s0=new THREE.Mesh(sph,new THREE.MeshBasicMaterial({color:SELC}));s0.position.copy(a);arcGroup.add(s0);
    sets.forEach(([map,isF])=>map.forEach((trs,o)=>{
      if(isF&&ci.anat.has(o))return;
      const b=centroid(o);if(!b)return;labelItems.push({id:o,p:b});
      const mid=a.clone().add(b).multiplyScalar(0.5);const inter=hemiOf(o)!==hemiOf(S.sel);
      const ctr=inter?new THREE.Vector3(0,-18,-25):new THREE.Vector3(hemiOf(o)==='L'?-28:28,-18,10);
      const out=mid.clone().sub(ctr).normalize();const dist=a.distanceTo(b);mid.add(out.multiplyScalar(10+dist*0.35));
      const curve=new THREE.QuadraticBezierCurve3(a,mid,b);
      const col=isF?new THREE.Color('#9aa0a6'):new THREE.Color(BCOL[(TRACT_MAP[trs[0]]||[])[0]]||(trs[0]==='Fibras en U'?'#ffd180':'#e8eaed'));
      if(S.connAnat||isF){
        if(isF){const g=new THREE.BufferGeometry().setFromPoints(curve.getPoints(40));const l=new THREE.Line(g,new THREE.LineDashedMaterial({color:col,dashSize:2.5,gapSize:2,transparent:true,opacity:0.8}));l.computeLineDistances();arcGroup.add(l);}
        else{const g=new THREE.TubeGeometry(curve,40,0.55,6,false);arcGroup.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:col})));}
      }
      const sp=new THREE.Mesh(sph,new THREE.MeshBasicMaterial({color:isF?0x9aa0a6:nodeCol[NIDX[baseOf(o)]]}));sp.position.copy(b);arcGroup.add(sp);
    }));
  }else if(S.tract){
    tractNodes().forEach((v,id)=>{const b=centroid(id);if(b)labelItems.push({id,p:b});});
  }
  renderLabels();
}
const lblBox=$('#labels');
function renderLabels(){
  lblBox.innerHTML='';if(!S.labels)return;
  labelItems.forEach(it=>{if(!S.hem[hemiOf(it.id)])return;const d=document.createElement('div');d.className='lbl'+(it.sel?' sel':'');d.textContent=T(P[NIDX[baseOf(it.id)]].name)+' '+(hemiOf(it.id)==='L'?U('left')[0]:U('right')[0]);it.el=d;lblBox.appendChild(d);});
}
const pv=new THREE.Vector3();
function placeLabels(){
  if(!S.labels)return;const r=stage.getBoundingClientRect();
  labelItems.forEach(it=>{if(!it.el)return;pv.copy(it.p).project(camera);if(pv.z>1){it.el.style.display='none';return;}
    it.el.style.display='block';it.el.style.left=((pv.x+1)/2*r.width)+'px';it.el.style.top=((1-pv.y)/2*r.height)+'px';});
}

// ---------- clipping + MRI slices ----------
function activePlanes(){const out=[];for(const ax of ['x','y','z']){const c=S.cuts[ax];if(!c.on)continue;const pl=planes[ax];
  const sgn={x:1,y:-1,z:-1}[ax]*(c.flip?-1:1);pl.normal.set(ax==='x'?sgn:0,ax==='y'?sgn:0,ax==='z'?sgn:0);pl.constant=-sgn*c.pos;out.push([ax,pl]);}return out;}
function applyClipping(){
  const act=activePlanes(), pls=act.map(a=>a[1]);
  for(const h of ['L','R']){if(!H[h])continue;H[h].mat.clippingPlanes=pls;H[h].back.clippingPlanes=pls;H[h].mat.clipIntersection=S.wedge;H[h].back.clipIntersection=S.wedge;H[h].mat.needsUpdate=true;H[h].back.needsUpdate=true;}
  for(const id in tractObj){const m=tractObj[id].material;m.clippingPlanes=S.clipTr?pls:[];m.clipIntersection=S.wedge;m.needsUpdate=true;}
  buildSlices(act);
}
function sliceTexture(ax,pos){
  const {v,nx,ny,nz,o}=MRI;let w,hgt,get;
  if(ax==='x'){const i=Math.round(pos-o[0]);w=ny;hgt=nz;get=(u,t)=>(i<0||i>=nx)?0:v[t*ny*nx+u*nx+i];}
  else if(ax==='y'){const j=Math.round(pos-o[1]);w=nx;hgt=nz;get=(u,t)=>(j<0||j>=ny)?0:v[t*ny*nx+j*nx+u];}
  else{const k=Math.round(pos-o[2]);w=nx;hgt=ny;get=(u,t)=>(k<0||k>=nz)?0:v[k*ny*nx+t*nx+u];}
  const data=new Uint8Array(w*hgt*4);
  for(let t=0;t<hgt;t++)for(let u=0;u<w;u++){const val=get(u,t),q=4*(t*w+u);data[q]=data[q+1]=data[q+2]=val;data[q+3]=val>6?255:0;}
  const tex=new THREE.DataTexture(data,w,hgt,THREE.RGBAFormat);tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearFilter;tex.needsUpdate=true;return tex;
}
function buildSlices(act){
  while(sliceGroup.children.length){const o=sliceGroup.children.pop();o.geometry.dispose();o.material.map&&o.material.map.dispose();o.material.dispose();}
  if(!S.mri||!MRI)return;
  const {nx,ny,nz,o}=MRI;const x0=o[0],x1=o[0]+nx-1,y0=o[1],y1=o[1]+ny-1,z0=o[2],z1=o[2]+nz-1;
  act.forEach(([ax,pl])=>{const c=S.cuts[ax].pos;let pts;
    if(ax==='x')pts=[[c,y0,z0],[c,y1,z0],[c,y1,z1],[c,y0,z1]];
    else if(ax==='y')pts=[[x0,c,z0],[x1,c,z0],[x1,c,z1],[x0,c,z1]];
    else pts=[[x0,y0,c],[x1,y0,c],[x1,y1,c],[x0,y1,c]];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pts.flat()),3));
    g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2));g.setIndex([0,1,2,0,2,3]);
    const others=act.filter(a=>a[0]!==ax).map(a=>S.wedge?new THREE.Plane(a[1].normal.clone().negate(),-a[1].constant):a[1]);
    const m=new THREE.MeshBasicMaterial({map:sliceTexture(ax,c),side:THREE.DoubleSide,transparent:true,opacity:S.mriOp,alphaTest:0.05,clippingPlanes:others,clipIntersection:false,depthWrite:true});
    const mesh=new THREE.Mesh(g,m);mesh.renderOrder=1;sliceGroup.add(mesh);});
}

// ---------- picking ----------
const ray=new THREE.Raycaster();ray.params.Line.threshold=1.4;const mouse=new THREE.Vector2();
function pick(ev){
  const r=renderer.domElement.getBoundingClientRect();mouse.x=((ev.clientX-r.left)/r.width)*2-1;mouse.y=-((ev.clientY-r.top)/r.height)*2+1;ray.setFromCamera(mouse,camera);
  const objs=[];for(const h of ['L','R'])if(H[h]&&groups[h].visible)objs.push(H[h].mesh);
  for(const id in tractObj)if(tractObj[id].visible)objs.push(tractObj[id]);
  const act=activePlanes().map(a=>a[1]);
  const hits=ray.intersectObjects(objs,false).filter(hit=>{
    if(!act.length)return true;const isT=!!hit.object.userData.tract;if(isT&&!S.clipTr)return true;
    const inside=act.map(pl=>pl.distanceToPoint(hit.point)<0);return S.wedge?!inside.every(Boolean):!inside.some(Boolean);});
  if(!hits.length)return null;
  // prefer cortex unless very transparent
  let hit=hits[0];if(S.opac<0.6){const th=hits.find(x=>x.object.userData.tract);if(th)hit=th;}
  if(hit.object.userData.tract)return {tract:hit.object.userData.tract,point:hit.point};
  const h=hit.object.userData.h, f=hit.face;const d=H[h];
  const cand=[f.a,f.b,f.c];let best=cand[0],bd=1e9;const lp=hit.object.worldToLocal(hit.point.clone());
  cand.forEach(vi=>{const dx=d.pos[3*vi]-lp.x,dy=d.pos[3*vi+1]-lp.y,dz=d.pos[3*vi+2]-lp.z,dd=dx*dx+dy*dy+dz*dz;if(dd<bd){bd=dd;best=vi;}});
  return {h,v:best,node:d.node[best],area:d.area[best],point:hit.point};
}
const tip=$('#tip');let lastMove=0,downPos=null;
renderer.domElement.addEventListener('pointermove',ev=>{
  const now=performance.now();if(now-lastMove<45)return;lastMove=now;
  const p=pick(ev);const r=stage.getBoundingClientRect();
  let hov=null;
  if(p&&p.tract){const t=TRBYID[p.tract];tip.innerHTML=`<b>${esc(BN(t.b))}</b><br><span class="muted">${t.h==='C'?'':U(t.h==='L'?'left':'right')} · HCP1065</span>`;}
  else if(p){const g=M.glasser[p.area-1];
    if(p.node===255){tip.innerHTML=`<span class="muted">${esc(U('nonode'))}</span>`;}
    else{const nd=P[p.node];hov=nd.id+'_'+p.h;
      tip.innerHTML=`<b>${esc(T(nd.name))}</b> · ${esc(T(nd.fullName))}<br><span class="muted">${esc(U('hemi'))} ${esc(U(p.h==='L'?'left':'right').toLowerCase())} · ${esc(T(A.lobeNames[nd.lobe]))}</span><br><span class="muted">${esc(U('area'))}: ${g?esc(g[0]):'—'}</span>`;}}
  if(p){tip.style.display='block';const x=ev.clientX-r.left+14,y=ev.clientY-r.top+14;tip.style.left=Math.min(x,r.width-290)+'px';tip.style.top=Math.min(y,r.height-80)+'px';renderer.domElement.style.cursor='pointer';}
  else{tip.style.display='none';renderer.domElement.style.cursor='grab';}
  if(hov!==S.hover){S.hover=hov;recolor();}
});
renderer.domElement.addEventListener('pointerleave',()=>{tip.style.display='none';if(S.hover){S.hover=null;recolor();}});
renderer.domElement.addEventListener('pointerdown',ev=>{downPos=[ev.clientX,ev.clientY];});
renderer.domElement.addEventListener('pointerup',ev=>{
  if(!downPos||Math.hypot(ev.clientX-downPos[0],ev.clientY-downPos[1])>5)return;
  const p=pick(ev);if(!p)return;
  if(p.tract)selectTract(p.tract);else if(p.node!==255)selectNode(P[p.node].id+'_'+p.h);
});
window.addEventListener('keydown',e=>{if(e.key==='Escape'){clearSel();}});

// ---------- selection ----------
function hideAuto(){[...S.auto].forEach(id=>setTractVisible(id,false));S.auto.clear();}
function setOpac(o){S.opac=o;$('#opac').value=o;applyOpac();}
function anyCut(){return ['x','y','z'].some(a=>S.cuts[a].on);}
function clearSel(){S.sel=null;S.tract=null;hideAuto();if(S.opacAuto){S.opacAuto=false;setOpac(1);}updateAll();}
function selectNode(id){
  S.sel=id;S.tract=null;
  if(S.autoTr){hideAuto();nodeBundles(id).forEach(t=>{if(!S.shown.has(t)){setTractVisible(t,true);S.auto.add(t);}});
    if(S.auto.size&&!S.opacTouched&&!anyCut()&&S.opac>=0.99){S.opacAuto=true;setOpac(0.6);}}
  const h=hemiOf(id);if(!S.hem[h]){S.hem[h]=true;$('#hem'+h).checked=true;applyHem();}
  updateAll();
}
function selectTract(id){hideAuto();S.tract=id;S.sel=null;if(!S.shown.has(id)){setTractVisible(id,true);S.auto.add(id);}updateAll();}
function updateAll(){refreshTractColors();recolor();buildArcs();renderInfo();renderTractList();saveHash();}

// ---------- info panel ----------
const LVL=A.LVL;
function lvlBadge(k){const L=LVL[k];if(!L)return'';return `<span class="lvl" style="color:${L.c};background:${L.bg};border:1px solid ${L.b}">${esc(T(L.t))}</span>`;}
function evRow(id,h){const r=ROWIDX[id];if(!r)return'';
  const sides=(h?[h]:['L','R']).map(s=>{const v=r[s];if(!v)return'';return `<div class="side"><b>${esc(U(s==='L'?'fx_HI':'fx_HD'))}</b>${lvlBadge(v[2])}<br>${esc(U('fn'))}: ${esc(T(v[0]))}<br>${esc(U('finding'))}: ${esc(T(v[1]))}</div>`;}).join('');
  return `<div class="ev"><div class="eh">${esc(T(r.id))}</div><div class="anat">${esc(T(r.anat))}</div>${sides}</div>`;}
function nodeName(id){const p=P[NIDX[baseOf(id)]];return T(p.name)+' '+(hemiOf(id)==='L'?U('left')[0]:U('right')[0]);}
function renderInfo(){
  const box=$('#info');const main=$('#main');
  if(!S.sel&&!S.tract){main.classList.add('noinfo');box.innerHTML='';setTimeout(resize,0);return;}
  main.classList.remove('noinfo');setTimeout(resize,0);
  if(S.sel){
    const p=P[NIDX[baseOf(S.sel)]],h=hemiOf(S.sel);const key=p.id.startsWith('M1_')?'M1_*':p.id.startsWith('S1_')?'S1_*':p.id;
    const areas=(A.mapping.primary[key]||[]),sec=(A.mapping.secondary[p.id]||[]);
    let html=`<h2>${esc(T(p.name))} <span style="color:var(--text2);font-weight:500;font-size:14px">· ${esc(U(h==='L'?'left':'right'))}</span></h2><div class="sub">${esc(T(p.fullName))} · ${esc(T(A.lobeNames[p.lobe]))}</div>`;
    html+=`<div class="kv"><div class="k">${esc(U('functions'))} (${esc(U(h==='L'?'fx_HI':'fx_HD'))})</div>${esc(T(h==='L'?p.fxHI:p.fxHD))}</div>`;
    if(p.test)html+=`<div class="kv"><div class="k">${esc(U('test'))}</div>${esc(T(p.test))}</div>`;
    if(p.des)html+=`<div class="kv"><div class="k">${esc(U('des'))}</div>${esc(T(p.des))}</div>`;
    if(p.ccSegment)html+=`<div class="kv"><div class="k">${esc(U('cc_seg'))}</div>${esc(T(A.ccSegmentNames[p.ccSegment]))}</div>`;
    html+=`<h4>${esc(U('areas'))}</h4><div>${areas.map(a=>`<span class="chip">${esc(a)}</span>`).join('')}${sec.length?` <span class="small">${esc(U('areas_sec'))}:</span> `+sec.map(a=>`<span class="chip" style="opacity:.7">${esc(a)}</span>`).join(''):''}</div>`;
    if(key.endsWith('*'))html+=`<div class="note">${esc(U('somato'))} ${areas.join(', ')}.</div>`;
    // tracts
    const names=[p.tract1,p.tract2,p.tract3].filter(Boolean);
    html+=`<h4>${esc(U('tracts_node'))}</h4>`;
    names.forEach(nm=>{const bs=TRACT_MAP[nm];
      html+=`<div class="kv"><b>${esc(T(nm))}</b>${APPROX.has(nm)?` <span class="small">(${esc(U('approx'))})</span>`:''}<br>`+
      (bs?bs.map(b=>tractIdsFor(b,h).map(tid=>`<span class="chip link" data-tract="${tid}">▸ ${esc(BN(b))}</span>`).join('')).join(''):`<span class="small">${esc(U('no3d'))}</span>`)+`</div>`;
      (TRACTNAME_ROWS[nm]||[]).forEach(rid=>{html+=evRow(rid,h);});});
    // connections
    const ci=connectedInfo();
    const list=(map,isF)=>[...map.entries()].sort((a,b)=>nodeName(a[0]).localeCompare(nodeName(b[0]))).map(([o,trs])=>`<div class="conn" data-node="${o}"><span class="sw" style="background:#${nodeCol[NIDX[baseOf(o)]].getHexString()}"></span>${esc(nodeName(o))}<span class="tr">${esc([...new Set(trs)].map(t=>T(t).replace(/^[^:]+: /,'')).join(' · '))}</span></div>`).join('');
    html+=`<h4>${esc(U('connections'))} · ${ci.anat.size} ${esc(U('anatomical'))}</h4>${list(ci.anat)}`;
    if(ci.func.size)html+=`<h4>${ci.func.size} ${esc(U('functional'))}</h4>${list(ci.func,true)}`;
    box.innerHTML=html;
  }else{
    const t=TRBYID[S.tract];
    let html=`<h2>${esc(BN(t.b))}</h2><div class="sub">${t.h==='C'?'':esc(U(t.h==='L'?'left':'right'))+' · '}${esc(U('bundle'))}: ${esc(t.b)} · ${t.ns} ${esc(U('streamlines'))} ${esc(U('of'))} ${t.nAll.toLocaleString()}</div>`;
    html+=`<div class="row"><div class="seg" id="paintSeg"><button data-v="v23" class="${S.paint==='v23'?'on':''}">${esc(U('paint_v23'))}</button><button data-v="hcp" class="${S.paint==='hcp'?'on':''}">${esc(U('paint_hcp'))}</button></div></div>`;
    (BUNDLE_ROWS[t.b]||[]).forEach(rid=>{html+=evRow(rid,t.h==='C'?null:t.h);});
    if(BUNDLE_ROWS[t.b])html=html.replace('<div class="ev">',`<h4>${esc(U('evidence'))}</h4><div class="ev">`);
    html+=`<h4>${esc(U('terminations'))}</h4>`;
    const mx=Math.max(1,...t.term.map(x=>x[2]));
    html+=t.term.map(([h,id,p])=>`<div class="bar" data-node="${id}_${h}"><span class="t">${esc(T(P[NIDX[id]].name))} ${h==='L'?U('left')[0]:U('right')[0]}</span><span class="b" style="width:${Math.round(150*p/mx)}px;background:#${nodeCol[NIDX[id]].getHexString()}"></span><span class="small">${p}%</span></div>`).join('')||'<span class="small">—</span>';
    html+=`<div class="note">${esc(U('term_note'))}</div>`;
    const names=Object.keys(TRACT_MAP).filter(k=>TRACT_MAP[k].includes(t.b));
    const ls=LINKS.filter(l=>!l.f&&names.includes(l.tract)&&(t.h==='C'||(hemiOf(l.s)===t.h&&hemiOf(l.t)===t.h)));
    html+=`<h4>${esc(U('links_using'))} · ${ls.length}</h4>`+ls.map(l=>`<div class="conn" data-node="${l.s}">${esc(nodeName(l.s))} ↔ ${esc(nodeName(l.t))}<span class="tr">${esc(T(l.tract))}</span></div>`).join('');
    box.innerHTML=html;
    $$('#paintSeg button').forEach(b=>b.onclick=()=>{S.paint=b.dataset.v;updateAll();});
  }
  $$('#info [data-tract]').forEach(e=>e.onclick=()=>selectTract(e.dataset.tract));
  $$('#info [data-node]').forEach(e=>e.onclick=()=>selectNode(e.dataset.node));
}

// ---------- left panel ----------
function renderNodeList(){
  const q=($('#search').value||'').toLowerCase();const box=$('#nodeList');let html='';
  LOBE_ORDER.forEach(lb=>{const items=P.map((p,i)=>[p,i]).filter(([p])=>p.lobe===lb&&(!q||(T(p.name)+' '+T(p.fullName)+' '+p.name).toLowerCase().includes(q)));
    if(!items.length)return;html+=`<div class="lobe">${esc(T(A.lobeNames[lb]))}</div>`;
    items.forEach(([p,i])=>{html+=`<div class="nitem" title="${esc(T(p.fullName))}"><span class="sw" style="background:#${nodeCol[i].getHexString()}"></span>${esc(T(p.name))}<span class="hb"><span data-n="${p.id}_L">${U('left')[0]}</span><span data-n="${p.id}_R">${U('right')[0]}</span></span></div>`;});});
  box.innerHTML=html;
  $$('#nodeList [data-n]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();selectNode(e.dataset.n);});
  $$('#nodeList .nitem').forEach(e=>e.onclick=()=>{const b=e.querySelector('[data-n]');selectNode(b.dataset.n);});
}
function renderTractList(){
  let html='';GROUPS.forEach(([g,bs])=>{html+=`<div class="tgroup">${esc(U(g))}</div>`;
    bs.forEach(b=>{const hs=(b==='CC'||b==='AC')?['C']:['L','R'];
      html+=`<div class="titem"><span class="sw" style="background:${BCOL[b]}"></span><span class="nm" data-tsel="${hs[0]==='C'?b:b+'_L'}">${esc(BN(b))}</span><span class="chk">`+
      hs.map(h=>{const id=h==='C'?b:b+'_'+h;return `<button data-t="${id}" class="${S.shown.has(id)?'on':''}">${h==='C'?'●':U(h==='L'?'left':'right')[0]}</button>`;}).join('')+`</span></div>`;});});
  $('#tractList').innerHTML=html;
  $$('#tractList [data-t]').forEach(e=>e.onclick=()=>{const id=e.dataset.t;S.auto.delete(id);setTractVisible(id,!S.shown.has(id));e.classList.toggle('on',S.shown.has(id));applyClipping();saveHash();});
  $$('#tractList [data-tsel]').forEach(e=>e.onclick=()=>selectTract(e.dataset.tsel));
}
function drawLegend(ci,tn){
  let html='';
  if(S.mode==='glasser')html=`<span class="small">HCP-MMP v1.0 · Glasser 2016 · 180 ${lang==='es'?'áreas por hemisferio':'areas/hemisphere'}</span>`;
  else{html=`<div>`+LOBE_ORDER.map(lb=>`<span class="li"><span class="sw" style="background:${LOBECOL[lb]}"></span>${esc(T(A.lobeNames[lb]))}</span>`).join('')+`</div>`;}
  if(S.sel)html+=`<div><span class="li"><span class="sw" style="background:#ff4d3d"></span>${esc(U('legend_sel'))}</span><span class="li"><span class="sw" style="background:linear-gradient(90deg,#FDE293,#8AB4F8)"></span>${esc(U('legend_conn'))}</span>${S.connFunc?`<span class="li"><span class="sw" style="background:#9aa0a6"></span>${esc(U('legend_func'))}</span>`:''}</div>`;
  if(S.tract&&S.paint==='hcp')html+=`<div><span class="li"><span class="sw" style="width:60px;background:linear-gradient(90deg,#ffeb59,#ff2d10)"></span>${esc(U('legend_heat'))}</span></div>`;
  if(S.shown.size&&S.tcol==='dir')html+=`<div class="small">${esc(U('dir_legend'))}</div>`;
  $('#legend').innerHTML=html;
}

// ---------- views ----------
function setView(v){
  const d=camera.position.distanceTo(controls.target)||430;const t=TARGET.clone();
  const dirs={latL:[-1,0,0.08],latR:[1,0,0.08],medL:[1,0,0.08],medR:[-1,0,0.08],sup:[0,-0.001,1],inf:[0,0.001,-1],ant:[0,1,0.08],post:[0,-1,0.08]};
  if(v==='medL'){S.hem.L=true;S.hem.R=false;}else if(v==='medR'){S.hem.L=false;S.hem.R=true;}else if(v==='latL'||v==='latR'){}
  if(v==='medL'||v==='medR'){$('#hemL').checked=S.hem.L;$('#hemR').checked=S.hem.R;applyHem();}
  const dv=new THREE.Vector3(...dirs[v]).normalize().multiplyScalar(d);controls.target.copy(t);camera.position.copy(t).add(dv);camera.up.set(0,0,1);controls.update();saveHash();
}
function applyHem(){groups.L.visible=S.hem.L;groups.R.visible=S.hem.R;renderLabels();}
function applySep(){groups.L.position.x=-S.sep;groups.R.position.x=S.sep;$('#sepV').textContent=S.sep+' mm';buildArcs();}
function applyOpac(){const o=S.opac;for(const h of ['L','R']){if(!H[h])continue;const m=H[h].mat;m.transparent=o<1;m.opacity=o;m.depthWrite=o>=0.98;m.needsUpdate=true;H[h].bmesh.visible=o>=0.98;}$('#opacV').textContent=Math.round(o*100)+'%';}

// ---------- hash state ----------
let hashT=null;
function saveHash(){clearTimeout(hashT);hashT=setTimeout(()=>{
  const q=new URLSearchParams();q.set('lang',lang);if(S.sel)q.set('node',S.sel);if(S.tract)q.set('tract',S.tract);if(S.shown.size)q.set('tracts',[...S.shown].join(','));
  if(S.mode!=='nodes')q.set('mode',S.mode);const cuts=['x','y','z'].filter(a=>S.cuts[a].on).map(a=>a+':'+S.cuts[a].pos+(S.cuts[a].flip?'f':''));if(cuts.length)q.set('cuts',cuts.join(','));
  if(S.wedge)q.set('wedge','1');if(S.sep)q.set('sep',S.sep);if(S.opac<1)q.set('op',S.opac);if(!S.hem.L)q.set('hideL','1');if(!S.hem.R)q.set('hideR','1');
  const c=camera.position;q.set('cam',[c.x,c.y,c.z].map(v=>v.toFixed(0)).join(','));
  history.replaceState(null,'','#'+q.toString());$('#tabChord').href='index.html#lang='+lang+(document.documentElement.dataset.theme==='dark'?'&theme=dark':'');},250);}
function loadHash(){
  const q=new URLSearchParams(location.hash.slice(1));
  if(q.get('lang')&&LANGS.includes(q.get('lang')))lang=q.get('lang');
  if(q.get('theme')==='light')document.documentElement.dataset.theme='light';
  if(q.get('mode'))S.mode=q.get('mode');
  (q.get('cuts')||'').split(',').filter(Boolean).forEach(s=>{const ax=s[0],m=s.slice(2);S.cuts[ax].on=true;S.cuts[ax].flip=m.endsWith('f');S.cuts[ax].pos=parseFloat(m);});
  if(q.get('wedge'))S.wedge=true;if(q.get('sep'))S.sep=+q.get('sep');if(q.get('op'))S.opac=+q.get('op');if(q.get('hideL'))S.hem.L=false;if(q.get('hideR'))S.hem.R=false;
  if(q.get('cam')){const c=q.get('cam').split(',').map(Number);if(c.length===3&&c.every(isFinite))camera.position.set(...c);}
  return q;
}

// ---------- i18n apply ----------
function applyLang(){
  document.documentElement.lang=lang;$('#langSel').value=lang;
  $$('[data-u]').forEach(e=>e.textContent=U(e.dataset.u));$$('[data-up]').forEach(e=>e.placeholder=U(e.dataset.up));
  document.title=U('title')+' - '+U('tab_3d');
  renderNodeList();renderTractList();renderInfo();renderLabels();recolor();saveHash();
}

// ---------- modals ----------
function openModal(id){$('#'+id).classList.add('open');}
$$('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)m.classList.remove('open');}));
$('#srcBtn').onclick=()=>{$('#srcBox').innerHTML=`<h2>${esc(U('src_title'))}</h2>`+SRC_HTML[lang]+`<p><button class="btn2" onclick="this.closest('.modal').classList.remove('open')">${esc(U('close'))}</button></p>`;openModal('srcModal');};
function mappingRows(){return P.map((p,i)=>{const key=p.id.startsWith('M1_')?'M1_*':p.id.startsWith('S1_')?'S1_*':p.id;
  const vc=h=>{const d=H[h];let n=0;if(d)for(let k=0;k<d.n;k++)if(d.node[k]===i)n++;return n;};
  return [p.id,T(p.name),T(A.lobeNames[p.lobe]),(A.mapping.primary[key]||[]).join(' '),(A.mapping.secondary[p.id]||[]).join(' '),vc('L')+' / '+vc('R')];});}
$('#mapBtn').onclick=()=>{const rows=mappingRows();
  $('#mapBox').innerHTML=`<h2>${esc(U('map_title'))}</h2><p>${esc(U('map_intro'))}</p><p><button class="btn2" id="csvBtn">${esc(U('map_dl'))}</button> <button class="btn2" onclick="this.closest('.modal').classList.remove('open')">${esc(U('close'))}</button></p>
  <table><tr>${['col_node','col_name','col_lobe','col_prim','col_sec','col_verts'].map(k=>`<th>${esc(U(k))}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
  $('#csvBtn').onclick=()=>{const csv=[['nodo','nombre','lobulo','areas_primarias','areas_secundarias','vertices_I_D']].concat(rows).map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'}));a.download='correspondencia_nodos_HCP-MMP.csv';a.click();};
  openModal('mapModal');};
$('#shareBtn').onclick=()=>{saveHash();setTimeout(()=>{const url=location.href;(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>{const b=$('#shareBtn');b.textContent=U('copied');setTimeout(()=>b.textContent=U('btn_share'),1500);}).catch(()=>prompt('URL',url));},300);};
$('#themeBtn').onclick=()=>{const r=document.documentElement;r.dataset.theme=r.dataset.theme==='dark'?'light':'dark';saveHash();};

// ---------- controls wiring ----------
function wire(){
  $('#langSel').onchange=e=>{lang=e.target.value;applyLang();};
  $('#search').oninput=renderNodeList;
  $$('#modeSeg button').forEach(b=>b.onclick=()=>{S.mode=b.dataset.v;$$('#modeSeg button').forEach(x=>x.classList.toggle('on',x===b));recolor();saveHash();});
  $('#hemL').onchange=e=>{S.hem.L=e.target.checked;applyHem();saveHash();};$('#hemR').onchange=e=>{S.hem.R=e.target.checked;applyHem();saveHash();};
  $('#sep').oninput=e=>{S.sep=+e.target.value;applySep();saveHash();};
  $('#opac').oninput=e=>{S.opacTouched=true;S.opacAuto=false;S.opac=+e.target.value;applyOpac();saveHash();};
  $('#connAnat').onchange=e=>{S.connAnat=e.target.checked;buildArcs();};
  $('#connFunc').onchange=e=>{S.connFunc=e.target.checked;updateAll();};
  $('#lblOn').onchange=e=>{S.labels=e.target.checked;renderLabels();};
  $('#autoTr').onchange=e=>{S.autoTr=e.target.checked;};
  $('#filtAll').onchange=e=>{S.filtAll=e.target.checked;refreshTractColors();};
  $$('#tcolSeg button').forEach(b=>b.onclick=()=>{S.tcol=b.dataset.v;$$('#tcolSeg button').forEach(x=>x.classList.toggle('on',x===b));refreshTractColors();recolor();});
  $('#tOpac').oninput=e=>{S.tOpac=+e.target.value;$('#tOpacV').textContent=Math.round(S.tOpac*100)+'%';for(const id in tractObj)tractObj[id].material.opacity=S.tOpac;};
  $('#trNone').onclick=()=>{[...S.shown].forEach(id=>setTractVisible(id,false));renderTractList();saveHash();};
  $('#trAssoc').onclick=()=>{GROUPS[0][1].forEach(b=>['L','R'].forEach(h=>setTractVisible(b+'_'+h,true)));applyClipping();renderTractList();saveHash();};
  $$('.cutbox').forEach(box=>{const ax=box.dataset.ax,c=S.cuts[ax];const on=box.querySelector('.cOn'),pos=box.querySelector('.cPos'),v=box.querySelector('.cV'),fl=box.querySelector('.cFlip');
    on.checked=c.on;pos.value=c.pos;v.textContent=c.pos+' mm';
    on.onchange=()=>{c.on=on.checked;applyClipping();saveHash();};
    pos.oninput=()=>{c.pos=+pos.value;v.textContent=c.pos+' mm';if(!c.on){c.on=true;on.checked=true;}applyClipping();saveHash();};
    fl.onclick=()=>{c.flip=!c.flip;applyClipping();saveHash();};});
  $('#mriOn').onchange=e=>{S.mri=e.target.checked;applyClipping();};
  $('#mriOp').oninput=e=>{S.mriOp=+e.target.value;$('#mriOpV').textContent=Math.round(S.mriOp*100)+'%';sliceGroup.children.forEach(m=>m.material.opacity=S.mriOp);};
  $('#wedge').onchange=e=>{S.wedge=e.target.checked;applyClipping();saveHash();};
  $('#clipTr').onchange=e=>{S.clipTr=e.target.checked;applyClipping();};
  $$('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
  $('#resetBtn').onclick=()=>{location.hash='lang='+lang;location.reload();};
  $('#pngBtn').onclick=()=>{renderer.render(scene,camera);const a=document.createElement('a');a.href=renderer.domElement.toDataURL('image/png');a.download='atlas_3d.png';a.click();};
  $('#closeInfo').onclick=clearSel;
  $$('.sec>h3').forEach(h=>h.onclick=()=>h.parentElement.classList.toggle('closed'));
  controls.addEventListener('end',saveHash);
}

// ---------- loop ----------
function loop(){requestAnimationFrame(loop);controls.update();renderer.render(scene,camera);placeLabels();}

// ---------- boot ----------
(async function(){
  const q=loadHash();
  $('#sep').value=S.sep;$('#opac').value=S.opac;$('#hemL').checked=S.hem.L;$('#hemR').checked=S.hem.R;$('#wedge').checked=S.wedge;
  $$('#modeSeg button').forEach(x=>x.classList.toggle('on',x.dataset.v===S.mode));
  wire();resize();
  try{const buf=await decode();buildBrain(buf);}catch(e){$('#loading').innerHTML='Error: '+esc(e.message);console.error(e);return;}
  applyHem();applySep();applyOpac();
  (q.get('tracts')||'').split(',').filter(id=>TRBYID[id]).forEach(id=>setTractVisible(id,true));
  applyLang();applyClipping();
  if(q.get('node')&&NIDX[baseOf(q.get('node'))]!==undefined){if(q.get('tracts'))S.sel=q.get('node');else selectNode(q.get('node'));}
  else if(q.get('tract')&&TRBYID[q.get('tract')]){S.tract=q.get('tract');setTractVisible(S.tract,true);}
  updateAll();applyClipping();
  $('#loading').style.display='none';setTimeout(()=>{$('#hint').style.opacity='0';$('#hint').style.transition='opacity 1s';},6000);
  loop();
  window.__atlas3d={S,H,selectNode,selectTract,setView,applyClipping,recolor};
  window.addEventListener('hashchange',()=>location.reload());
})();
})();
