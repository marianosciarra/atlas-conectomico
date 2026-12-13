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
Object.assign(BUNDLE_ROWS,A.evp.bundleRows);Object.keys(A.evp.atlasMap).forEach(k=>{TRACTNAME_ROWS[k]=A.evp.atlasMap[k];});
TRACTNAME_ROWS['Cuerpo Calloso']=['Cuerpo calloso'];
// ---------- citations: every "(Autor año)" becomes a link to its DOI / PubMed record ----------
const REFS=A.refs, REFK=Object.keys(REFS).sort((a,b)=>b.length-a.length);
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const REFRE=new RegExp('('+REFK.map(k=>escRe(esc0(k))).join('|')+')','g');
function esc0(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
const REFBYESC={};REFK.forEach(k=>REFBYESC[esc0(k)]=k);
function refUrl(r){return r.doi?'https://doi.org/'+r.doi:'https://pubmed.ncbi.nlm.nih.gov/'+r.pmid+'/';}
function cite(txt){if(!txt)return '';return esc0(txt).replace(REFRE,m=>{const r=REFS[REFBYESC[m]];return r?`<a class="ref" href="${refUrl(r)}" target="_blank" rel="noopener" title="${esc0(r.t)}">${m}</a>`:m;});}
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
const S={sel:null,tract:null,mode:'lobes',hem:{L:true,R:true},sep:0,opac:1,connAnat:true,connFunc:false,labels:true,autoTr:true,filtAll:true,tcol:'tract',tOpac:0.85,
 shown:new Set(),auto:new Set(),opacTouched:false,opacAuto:false,layer:'cortex',panes:[],panePos:{x:-35,y:-15,z:15},cuts:{x:{on:false,pos:-30,flip:false},y:{on:false,pos:-10,flip:false},z:{on:false,pos:20,flip:false}},mri:true,mriOp:0.92,wedge:false,clipTr:false,paint:'v23',hover:null};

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
    H[h]={g,col,node,area,shade,bN,bA,mesh,bmesh,mat,back,pos,n,pos0:pos.slice(),disp:new Float32Array(n)};
  }
  // tracts
  const cnt=sec(buf,'tract_counts'), q=sec(buf,'tract_pts');TENDS=sec(buf,'tract_ends');TOFF=new Uint32Array(cnt.length+1);for(let i=0;i<cnt.length;i++)TOFF[i+1]=TOFF[i]+cnt[i];
  TP=new Float32Array(q.length);
  for(let s=0;s<cnt.length;s++){let x=0,y=0,z=0;for(let k=TOFF[s];k<TOFF[s+1];k++){x+=q[3*k];y+=q[3*k+1];z+=q[3*k+2];TP[3*k]=x/10;TP[3*k+1]=y/10;TP[3*k+2]=z/10;}}
  // MRI
  const m=M.mri;MRI={v:sec(buf,'mri'),nx:m.dims[0],ny:m.dims[1],nz:m.dims[2],o:m.origin};
  buildVentricles(buf);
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
        }else if(S.net){if(!NETSET.has(NID[nd]))c.lerp(GRAY,0.82).multiplyScalar(0.75);}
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
  const code=nodeCode(), ec=(code!==null||S.net)?endCounts():null;
  const filt=code!==null&&(t.b==='CC'||S.filtAll)&&(ec[t.id].get(code)||0)>=2;
  const nf=!S.sel&&S.net&&S.filtAll?NETCODES:null;let nOK=0;if(nf){for(let s=t.s0;s<t.s0+t.ns;s++)if(nf.has(TENDS[2*s])&&nf.has(TENDS[2*s+1]))nOK++;}
  const nfilt=nf&&nOK>=2;
  const PP=(LG&&TPd)?TPd:TP, les=!!(LG&&TPd);
  const cmp=!!(LG&&LS.onlyComp&&COMPF);
  for(let s=t.s0;s<t.s0+t.ns;s++){if(filt&&TENDS[2*s]!==code&&TENDS[2*s+1]!==code)continue;if(nfilt&&!(nf.has(TENDS[2*s])&&nf.has(TENDS[2*s+1])))continue;if(cmp&&!COMPF[s])continue;for(let k=TOFF[s];k<TOFF[s+1]-1;k++){
    const x0=PP[3*k],y0=PP[3*k+1],z0=PP[3*k+2],x1=PP[3*k+3],y1=PP[3*k+4],z1=PP[3*k+5];segs.push(x0,y0,z0,x1,y1,z1);
    let c=base;if(S.tcol==='dir'){const dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),dz=Math.abs(z1-z0),L=Math.hypot(dx,dy,dz)||1;c=tmp.setRGB(dx/L,dy/L,dz/L);}
    else if(les&&S.tcol==='disp'){const v=Math.min(1,(TDISP[k]+TDISP[k+1])/2/12);c=tmp.setHSL((1-v)*0.66,0.9,0.52);}
    else if(les&&S.tcol==='strain'&&LS.type==='intra'&&(footprint(TP[3*k],TP[3*k+1],TP[3*k+2])||footprint(TP[3*k+3],TP[3*k+4],TP[3*k+5]))){c=tmp.set(footCol());}
    else if(les&&S.tcol==='strain'){const l0=Math.hypot(TP[3*k+3]-TP[3*k],TP[3*k+4]-TP[3*k+1],TP[3*k+5]-TP[3*k+2])||1;const st=Math.hypot(x1-x0,y1-y0,z1-z0)/l0-1;const v=Math.max(0,Math.min(1,st/0.3));c=tmp.setHSL((1-v)*0.33,0.95,0.5);}
    else if(les&&S.tcol==='pattern'){const mx=(x0+x1)/2,my=(y0+y1)/2,mz=(z0+z1)/2;c=tmp.set((footprint(TP[3*k],TP[3*k+1],TP[3*k+2])||inLesion(mx,my,mz))?footCol():inEdema(mx,my,mz)?'#4dd0e1':((TDISP[k]+TDISP[k+1])/2>2?'#ffa726':'#78909c'));}
    cols.push(c.r,c.g,c.b,c.r,c.g,c.b);}}
  return {segs:new Float32Array(segs),cols:new Float32Array(cols)};
}
function makeTract(id){
  const t=TRBYID[id];const {segs,cols}=tractColorArr(t);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(segs,3));g.setAttribute('color',new THREE.BufferAttribute(cols,3));
  const m=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:S.tOpac,clippingPlanes:[],depthWrite:false});
  m.clippingPlanes=S.panes.length?[SLAB]:[];m.depthTest=!S.panes.length;
  const o=new THREE.LineSegments(g,m);o.userData.tract=id;o.renderOrder=2;(groups[t.h]||groups.C).add(o);tractObj[id]=o;if(S.tract&&typeof applyTractFocus==='function')applyTractFocus();return o;
}
function setTractVisible(id,on){if(on){S.shown.add(id);(tractObj[id]||makeTract(id)).visible=true;}else{S.shown.delete(id);if(tractObj[id])tractObj[id].visible=false;}}
function refreshTractColors(){for(const id in tractObj){const t=TRBYID[id];const {segs,cols}=tractColorArr(t);const g=tractObj[id].geometry;g.setAttribute('position',new THREE.BufferAttribute(segs,3));g.setAttribute('color',new THREE.BufferAttribute(cols,3));g.computeBoundingSphere();}}
// streamline end-point counts per tract and per node code (0..63 left, 64..127 right)
let ENDCNT=null;
function endCounts(){if(ENDCNT)return ENDCNT;ENDCNT={};TR.forEach(t=>{const m=new Map();for(let s=t.s0;s<t.s0+t.ns;s++)for(const c of [TENDS[2*s],TENDS[2*s+1]])if(c>=0&&c<128)m.set(c,(m.get(c)||0)+1);ENDCNT[t.id]=m;});return ENDCNT;}
function codeOf(id){const i=NIDX[baseOf(id)];return hemiOf(id)==='L'?i:64+i;}
function nodeBundles(id){ // tract ids that reach a node: atlas end-points (≥2 fibres) ∪ tracts named in the chord diagram
  const ec=endCounts(),code=codeOf(id),h=hemiOf(id);const out=new Set(nodeBundlesV23(id));
  TR.forEach(t=>{if(t.h!=='C'&&t.h!==h&&t.b!=='CC')return;const n=ec[t.id].get(code)||0;if(n>=2)out.add(t.id);});
  return [...out];}
function netBundles(k){ // tracts linking nodes of a network: both fibre ends inside the network, or named in the chord diagram
  const ec=endCounts(),ids=[];['L','R'].forEach(h=>{if(S.hem[h])A.networks[k].forEach(b=>ids.push(b+'_'+h));});
  const codes=new Set(ids.map(codeOf)),out=new Set();
  TR.forEach(t=>{let n=0;for(let s=t.s0;s<t.s0+t.ns;s++)if(codes.has(TENDS[2*s])&&codes.has(TENDS[2*s+1])&&TENDS[2*s]!==TENDS[2*s+1])n++;if(n>=2)out.add(t.id);});
  const idset=new Set(ids);LINKS.forEach(l=>{if(!l.f&&idset.has(l.s)&&idset.has(l.t)){const h=hemiOf(l.s);(TRACT_MAP[l.tract]||[]).forEach(b=>tractIdsFor(b,hemiOf(l.s)===hemiOf(l.t)?h:'C').forEach(x=>out.add(x)));}});
  return [...out].filter(x=>TRBYID[x]);}
function nodeBundlesV23(id){
  const h=hemiOf(id), out=new Set(), p=P[NIDX[baseOf(id)]];
  const names=new Set([p.tract1,p.tract2,p.tract3].filter(Boolean));
  LINKS.forEach(l=>{if(!l.f&&(l.s===id||l.t===id))names.add(l.tract);});
  names.forEach(nm=>(TRACT_MAP[nm]||[]).forEach(b=>tractIdsFor(b,h).forEach(x=>out.add(x))));
  return [...out];
}

// ---------- arcs + labels ----------
function centroid(id){const h=hemiOf(id),c=M[h+'_centroids'][baseOf(id)];if(!c)return null;const v=new THREE.Vector3(c[0],c[1],c[2]);if(LG){const o=new Float32Array(3);deformPoint(c[0],c[1],c[2],o,0);v.set(o[0],o[1],o[2]);}v.x+=(h==='L'?-1:1)*S.sep;return v;}
let labelItems=[];
function clearArcs(){FLOWS.length=0;while(arcGroup.children.length){const o=arcGroup.children.pop();o.geometry&&o.geometry.dispose();}}
function buildArcs(){
  clearArcs();labelItems=[];
  if(!S.sel&&!S.tract&&!S.net){if(LG&&LS.onlyComp&&COMP&&S.layer!=='cortex'){COMP.slice(0,Math.min(8,LS.compN||8)).forEach(c=>{if(c.pt)labelItems.push({text:BN(c.b)+(c.h==='C'?'':' '+U(c.h==='L'?'left':'right')[0])+' · '+Math.max(1,Math.round(100*c.frac))+'%',p:c.pt,h:c.h,tract:true});});}renderLabels();return;}
  if(S.sel){
    const a=centroid(S.sel);if(!a)return;labelItems.push({id:S.sel,p:a,sel:true});
    const ci=connectedInfo();const sets=[[ci.anat,false]];if(S.connFunc)sets.push([ci.func,true]);
    const sph=new THREE.SphereGeometry(1.6,12,10);
    const s0=new THREE.Mesh(sph,new THREE.MeshBasicMaterial({color:SELC}));s0.position.copy(a);arcGroup.add(s0);
    sets.forEach(([map,isF])=>map.forEach((trs,o)=>{
      if(isF&&ci.anat.has(o))return;
      const b=centroid(o);if(!b)return;labelItems.push({id:o,p:b});
      const curve=arcCurve(a,b);
      const comm=hemiOf(o)!==hemiOf(S.sel);
      const col=isF?new THREE.Color('#9aa0a6'):comm?new THREE.Color('#ffffff'):lobeCol[P[NIDX[baseOf(o)]].lobe].clone();
      if(S.connAnat||isF){
        addFlow(curve,col,isF);
      }
      const sp=new THREE.Mesh(sph,new THREE.MeshBasicMaterial({color:isF?0x9aa0a6:nodeCol[NIDX[baseOf(o)]]}));sp.position.copy(b);arcGroup.add(sp);
    }));
  }else if(S.tract){
    tractNodes().forEach((v,id)=>{const b=centroid(id);if(b)labelItems.push({id,p:b});});
  }else if(S.net){['L','R'].forEach(h=>A.networks[S.net].forEach(b=>{const id=b+'_'+h;const c=centroid(id);if(c)labelItems.push({id,p:c});}));}
  renderLabels();
}
const lblBox=$('#labels');
function renderLabels(){
  lblBox.innerHTML='';if(!S.labels)return;
  labelItems.forEach(it=>{if(it.text){if(it.h!=='C'&&!S.hem[it.h])return;const d=document.createElement('div');d.className='lbl tr';d.textContent=it.text;it.el=d;lblBox.appendChild(d);return;}
    if(!S.hem[hemiOf(it.id)])return;const d=document.createElement('div');d.className='lbl'+(it.sel?' sel':'');d.textContent=T(P[NIDX[baseOf(it.id)]].name)+' '+(hemiOf(it.id)==='L'?U('left')[0]:U('right')[0]);it.el=d;lblBox.appendChild(d);});
}
const pv=new THREE.Vector3();
function placeLabels(){
  if(!S.labels)return;const r=stage.getBoundingClientRect();
  labelItems.forEach(it=>{if(!it.el)return;pv.copy(it.p).project(camera);if(pv.z>1){it.el.style.display='none';return;}
    it.el.style.display='block';it._x=(pv.x+1)/2*r.width;it._y=(1-pv.y)/2*r.height;});
  const vis=labelItems.filter(it=>it.el&&it.el.style.display!=='none').sort((a,b)=>a._y-b._y);const placed=[];
  vis.forEach(it=>{let y=it._y;for(const q of placed){if(Math.abs(q.x-it._x)<170&&Math.abs(q.y-y)<19)y=q.y+19;}placed.push({x:it._x,y});it.el.style.left=it._x+'px';it.el.style.top=y+'px';});
}

// ---------- arcs routed over the brain envelope (never through the cortex) ----------
const ENV={c:new THREE.Vector3(0,-18,12),NA:72,NE:36,tab:null};
function buildEnvelope(){const {NA,NE}=ENV,t=new Float32Array(NA*NE),c=ENV.c;
  for(const h of ['L','R']){const d=H[h];if(!d)continue;const p=d.pos0;
    for(let i=0;i<d.n;i++){const x=p[3*i]-c.x,y=p[3*i+1]-c.y,z=p[3*i+2]-c.z,r=Math.sqrt(x*x+y*y+z*z);
      let ia=Math.floor((Math.atan2(y,x)/(2*Math.PI)+1)*NA)%NA,ie=Math.min(NE-1,Math.max(0,Math.floor((Math.asin(z/r)+Math.PI/2)/Math.PI*NE)));
      if(r>t[ie*NA+ia])t[ie*NA+ia]=r;}}
  let s=new Float32Array(NA*NE); // dilate (max over neighbours) to close gaps, then blur
  for(let ie=0;ie<NE;ie++)for(let ia=0;ia<NA;ia++){let m=0;for(let de=-2;de<=2;de++)for(let da=-2;da<=2;da++){const e=ie+de;if(e<0||e>=NE)continue;m=Math.max(m,t[e*NA+(ia+da+NA)%NA]);}s[ie*NA+ia]=m;}
  for(let pass=0;pass<3;pass++){const o=new Float32Array(NA*NE);for(let ie=0;ie<NE;ie++)for(let ia=0;ia<NA;ia++){let sum=0,n=0;for(let de=-1;de<=1;de++)for(let da=-1;da<=1;da++){const e=ie+de;if(e<0||e>=NE)continue;sum+=s[e*NA+(ia+da+NA)%NA];n++;}o[ie*NA+ia]=Math.max(s[ie*NA+ia]*0.85,sum/n);}s=o;}
  ENV.tab=s;}
function envR(dir){const {NA,NE}=ENV,T=ENV.tab;let fa=(Math.atan2(dir.y,dir.x)/(2*Math.PI)+1)*NA-0.5,fe=(Math.asin(Math.max(-1,Math.min(1,dir.z)))+Math.PI/2)/Math.PI*NE-0.5;
  fe=Math.max(0,Math.min(NE-1.001,fe));const a0=Math.floor(fa),e0=Math.floor(fe),ta=fa-a0,te=fe-e0;const g=(e,a)=>T[e*NA+((a%NA)+NA)%NA];
  return (g(e0,a0)*(1-ta)+g(e0,a0+1)*ta)*(1-te)+(g(e0+1,a0)*(1-ta)+g(e0+1,a0+1)*ta)*te;}
function slerpDir(u,v,t){const ang=u.angleTo(v);if(ang<1e-4)return u.clone();const sa=Math.sin((1-t)*ang)/Math.sin(ang),sb=Math.sin(t*ang)/Math.sin(ang);return u.clone().multiplyScalar(sa).add(v.clone().multiplyScalar(sb)).normalize();}
// occupancy grid of the cortical surface (2 mm voxels) used to keep arcs off the gyri
const OCC={v:2,g:null};
function buildOcc(){let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  for(const h of ['L','R']){const d=H[h];if(!d)continue;const p=d.pos0;for(let i=0;i<d.n;i++)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],p[3*i+k]);mx[k]=Math.max(mx[k],p[3*i+k]);}}
  const v=OCC.v;mn=mn.map(x=>x-6);const n=mx.map((x,k)=>Math.ceil((x+6-mn[k])/v)+1);const g=new Uint8Array(n[0]*n[1]*n[2]);
  for(const h of ['L','R']){const d=H[h];if(!d)continue;const p=d.pos0;for(let i=0;i<d.n;i++){const ix=Math.round((p[3*i]-mn[0])/v),iy=Math.round((p[3*i+1]-mn[1])/v),iz=Math.round((p[3*i+2]-mn[2])/v);
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const x=ix+a,y=iy+b,z=iz+c;if(x>=0&&y>=0&&z>=0&&x<n[0]&&y<n[1]&&z<n[2])g[(z*n[1]+y)*n[0]+x]=1;}}}
  OCC.g=g;OCC.mn=mn;OCC.n=n;}
function occAt(p){const {mn,n,v,g}=OCC;const x=Math.round((p.x-mn[0])/v),y=Math.round((p.y-mn[1])/v),z=Math.round((p.z-mn[2])/v);
  if(x<0||y<0||z<0||x>=n[0]||y>=n[1]||z>=n[2])return 0;return g[(z*n[1]+y)*n[0]+x];}
function occS(p){const sh=S.sep||0;if(!sh)return occAt(p);const q=p.clone();if(q.x<0)q.x+=sh;else q.x-=sh;return occAt(q);}
// outward surface normal at an arc end-point (averaged over 6 mm, cached)
const NRM=new Map();
function surfNormal(p){const key=p.x.toFixed(1)+','+p.y.toFixed(1)+','+p.z.toFixed(1)+','+(S.sep||0);if(NRM.has(key))return NRM.get(key).clone();
  const h=p.x<0?'L':'R',d=H[h],rad=p.clone().sub(ENV.c).normalize();let n=rad.clone();
  if(d&&d.g.attributes.normal){const P0=d.pos0,nr=d.g.attributes.normal.array,sx=(h==='L'?-1:1)*(S.sep||0);const m=new THREE.Vector3();
    for(let i=0;i<d.n;i++){const dx=P0[3*i]+sx-p.x,dy=P0[3*i+1]-p.y,dz=P0[3*i+2]-p.z;if(dx*dx+dy*dy+dz*dz<36)m.x+=nr[3*i],m.y+=nr[3*i+1],m.z+=nr[3*i+2];}
    if(m.lengthSq()>1e-6){m.normalize();if(m.dot(rad)<-0.2)m.negate();n=m;}}
  NRM.set(key,n);return n.clone();}
// ballistic arc ("cannon shot"): a true parabola (quadratic Bézier, so it can never loop) from node A to node B.
// We try a few launch planes and keep the lowest apex that clears the cortex; the apex is capped so that
// short connections are not drawn as needle-sharp spikes.
function arcCurve(a,b){
  if(!ENV.tab)buildEnvelope();if(!OCC.g)buildOcc();
  const d=a.distanceTo(b),mid=a.clone().add(b).multiplyScalar(0.5),ch=b.clone().sub(a).normalize();
  const inter=Math.sign(a.x)!==Math.sign(b.x)&&Math.abs(a.x-b.x)>8;
  const nA=surfNormal(a),nB=surfNormal(b),radM=mid.clone().sub(ENV.c).normalize(),Z=new THREE.Vector3(0,0,1);
  const cands=inter?[new THREE.Vector3(0,0.15,1),new THREE.Vector3(0,-0.2,1),radM.clone().add(Z.clone().multiplyScalar(1.5)),radM.clone()]
                   :[nA.clone().add(nB),radM.clone(),nA.clone().add(nB).normalize().add(radM),radM.clone().add(Z.clone().multiplyScalar(0.8)),radM.clone().add(Z.clone().multiplyScalar(2))];
  const P=new THREE.Vector3(),SMP=48,hMin=Math.max(6,0.16*d),hMax=Math.min(0.5*d+(inter?30:18),1.1*d+8);
  const hits=(U,h)=>{let n=0;for(let i=1;i<SMP;i++){const t=i/SMP;P.copy(a).lerp(b,t).addScaledVector(U,4*h*t*(1-t));if(P.distanceTo(a)<6||P.distanceTo(b)<6)continue;if(occS(P))n++;}return n;};
  let best=null;
  for(const c0 of cands){const U=c0.clone().addScaledVector(ch,-c0.dot(ch));if(U.lengthSq()<1e-4)continue;U.normalize();
    const pen=U.z<0?25*(-U.z):0;
    for(let h=hMin;h<=hMax;h+=2){const n=hits(U,h);const sc=n*1000+h+pen;if(!best||sc<best.sc)best={U,h,sc};if(n===0)break;}}
  const h=best.h+(best.sc<1000?3:0);
  return new THREE.QuadraticBezierCurve3(a.clone(),mid.clone().addScaledVector(best.U,2*h),b.clone());
}
// ---------- "dynamic connection": projectiles travelling along each arc ----------
const FLOWS=[];let FLOW_T=performance.now();
const DOT_TEX=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.45,'rgba(255,255,255,0.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
function addFlow(curve,col,isF){
  const len=curve.getLength(),gap=isF?11:8,TR=5,n=Math.max(2,Math.round(len/gap));
  const pos=new Float32Array(n*TR*3),clr=new Float32Array(n*TR*3);
  for(let i=0;i<n;i++)for(let k=0;k<TR;k++){const f=Math.pow(1-k/TR,1.6)*(isF?0.7:1);const j=(i*TR+k)*3;clr[j]=col.r*f;clr[j+1]=col.g*f;clr[j+2]=col.b*f;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(clr,3));
  const m=new THREE.PointsMaterial({size:isF?3.0:4.2,map:DOT_TEX,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});
  const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.userData.curve=curve;arcGroup.add(pts);
  // faint trajectory so the path can still be read when the projectiles are between nodes
  const lg=new THREE.BufferGeometry().setFromPoints(curve.getPoints(60));
  const ln=new THREE.Line(lg,new THREE.LineBasicMaterial({color:col,transparent:true,opacity:isF?0.12:0.22,depthWrite:false}));arcGroup.add(ln);
  FLOWS.push({curve,pts,n,TR,len,speed:isF?22:34,ph:Math.random()});
  updateFlow(FLOWS[FLOWS.length-1],0);}
const _fp=new THREE.Vector3();
function updateFlow(f,t){const a=f.pts.geometry.attributes.position.array,trail=1.3/f.len;
  for(let i=0;i<f.n;i++){const u0=((i/f.n)+f.ph+t*f.speed/f.len)%1;
    for(let k=0;k<f.TR;k++){let u=u0-k*trail;if(u<0)u+=1;f.curve.getPointAt(u,_fp);const j=(i*f.TR+k)*3;a[j]=_fp.x;a[j+1]=_fp.y;a[j+2]=_fp.z;}}
  f.pts.geometry.attributes.position.needsUpdate=true;}
function tickFlows(){if(!FLOWS.length)return;const t=(performance.now()-FLOW_T)/1000;for(const f of FLOWS)if(f.pts.parent)updateFlow(f,t);}
// count arc samples that intersect the cortex (debug / test)
function arcHits(){let h=0,t=0;const bins=new Array(10).fill(0);(arcGroup?arcGroup.children:[]).forEach(m=>{const cv=m.userData&&m.userData.curve;if(!cv)return;const pts=cv.getSpacedPoints(120);const a0=pts[0],b0=pts[120];pts.forEach((p,i)=>{if(p.distanceTo(a0)<7||p.distanceTo(b0)<7)return;t++;if(occS(p)){h++;bins[Math.min(9,Math.floor(i/12))]++;}});});return [h,t,bins];}

// ---------- clipping + MRI slices ----------
function activePlanes(){return [];const out=[];for(const ax of ['x','y','z']){const c=S.cuts[ax];if(!c.on)continue;const pl=planes[ax];
  const sgn={x:1,y:-1,z:-1}[ax]*(c.flip?-1:1);pl.normal.set(ax==='x'?sgn:0,ax==='y'?sgn:0,ax==='z'?sgn:0);pl.constant=-sgn*c.pos;out.push([ax,pl]);}return out;}
function applyClipping(){
  const act=activePlanes(), pls=act.map(a=>a[1]);
  for(const h of ['L','R']){if(!H[h])continue;H[h].mat.clippingPlanes=pls;H[h].back.clippingPlanes=pls;H[h].mat.clipIntersection=S.wedge;H[h].back.clipIntersection=S.wedge;H[h].mat.needsUpdate=true;H[h].back.needsUpdate=true;}
  const pm=S.panes.length>0;
  for(const id in tractObj){const m=tractObj[id].material;m.clippingPlanes=pm?[SLAB]:[];m.clipIntersection=false;m.depthTest=!pm;m.needsUpdate=true;}
  lesionClip();buildSlices(pm?S.panes.map(ax=>[ax,null]):[]);
}
const SPAD=14;
function sliceTexture(ax,pos){
  const {v,nx,ny,nz,o}=MRI,PD=SPAD;let w,hgt,get;const inb=(a,n)=>a>=0&&a<n;
  if(ax==='x'){const i=Math.round(pos-o[0]);w=ny+2*PD;hgt=nz+2*PD;get=(u,t)=>{const j=u-PD,k=t-PD;return (inb(i,nx)&&inb(j,ny)&&inb(k,nz))?v[k*ny*nx+j*nx+i]:0;};}
  else if(ax==='y'){const j=Math.round(pos-o[1]);w=nx+2*PD;hgt=nz+2*PD;get=(u,t)=>{const i=u-PD,k=t-PD;return (inb(i,nx)&&inb(j,ny)&&inb(k,nz))?v[k*ny*nx+j*nx+i]:0;};}
  else{const k=Math.round(pos-o[2]);w=nx+2*PD;hgt=ny+2*PD;get=(u,t)=>{const i=u-PD,j=t-PD;return (inb(i,nx)&&inb(j,ny)&&inb(k,nz))?v[k*ny*nx+j*nx+i]:0;};}
  const data=new Uint8Array(w*hgt*4);
  if(LG){for(let t=0;t<hgt;t++)for(let u=0;u<w;u++){const q=4*(t*w+u);let xw,yw,zw;
      if(ax==='x'){xw=pos;yw=o[1]-PD+u;zw=o[2]-PD+t;}else if(ax==='y'){xw=o[0]-PD+u;yw=pos;zw=o[2]-PD+t;}else{xw=o[0]-PD+u;yw=o[1]-PD+t;zw=pos;}
      const px=lesionPixel(xw,yw,zw,v,o,nx,ny,nz);data[q]=px[0];data[q+1]=px[1];data[q+2]=px[2];data[q+3]=px[3];}}
  else for(let t=0;t<hgt;t++)for(let u=0;u<w;u++){const val=get(u,t),q=4*(t*w+u);data[q]=data[q+1]=data[q+2]=val;data[q+3]=val>6?255:0;}
  const tex=new THREE.DataTexture(data,w,hgt,THREE.RGBAFormat);tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearFilter;tex.needsUpdate=true;return tex;
}
function buildSlices(act){
  while(sliceGroup.children.length){const o=sliceGroup.children.pop();o.geometry.dispose();o.material.map&&o.material.map.dispose();o.material.dispose();}
  if(!S.mri||!MRI)return;
  const {nx,ny,nz,o}=MRI,PD=SPAD;const x0=o[0]-PD,x1=o[0]+nx-1+PD,y0=o[1]-PD,y1=o[1]+ny-1+PD,z0=o[2]-PD,z1=o[2]+nz-1+PD;
  act.forEach(([ax,pl])=>{const c=S.panePos[ax];let pts;
    if(ax==='x')pts=[[c,y0,z0],[c,y1,z0],[c,y1,z1],[c,y0,z1]];
    else if(ax==='y')pts=[[x0,c,z0],[x1,c,z0],[x1,c,z1],[x0,c,z1]];
    else pts=[[x0,y0,c],[x1,y0,c],[x1,y1,c],[x0,y1,c]];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pts.flat()),3));
    g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2));g.setIndex([0,1,2,0,2,3]);
    const others=[];
    const m=new THREE.MeshBasicMaterial({map:sliceTexture(ax,c),side:THREE.DoubleSide,transparent:true,opacity:S.mriOp,alphaTest:0.05,clippingPlanes:others,clipIntersection:false,depthWrite:true});
    const mesh=new THREE.Mesh(g,m);mesh.renderOrder=1;mesh.userData.ax=ax;sliceGroup.add(mesh);});
}

// ---------- picking ----------
const ray=new THREE.Raycaster();ray.params.Line.threshold=1.4;const mouse=new THREE.Vector2();
function pick(ev){
  const RC=setRay(ev);
  const objs=[];for(const h of ['L','R'])if(H[h]&&groups[h].visible)objs.push(H[h].mesh);
  for(const id in tractObj)if(tractObj[id].visible)objs.push(tractObj[id]);
  const hits=ray.intersectObjects(objs,false).filter(hit=>{if(!RC.pane)return true;const d=panePlane(RC.pane).distanceToPoint(hit.point);
    return hit.object.userData.tract?(d>=-0.5&&d<=8.5):d>=-0.5;});
  if(!hits.length)return null;
  // prefer cortex unless very transparent
  let hit=hits[0];if(S.opac<0.6){const th=hits.find(x=>x.object.userData.tract);if(th)hit=th;}
  if(hit.object.userData.tract)return {tract:hit.object.userData.tract,point:hit.point};
  const h=hit.object.userData.h, f=hit.face;const d=H[h];
  const cand=[f.a,f.b,f.c];let best=cand[0],bd=1e9;const lp=hit.object.worldToLocal(hit.point.clone());
  cand.forEach(vi=>{const dx=d.pos[3*vi]-lp.x,dy=d.pos[3*vi+1]-lp.y,dz=d.pos[3*vi+2]-lp.z,dd=dx*dx+dy*dy+dz*dz;if(dd<bd){bd=dd;best=vi;}});
  return {h,v:best,node:d.node[best],area:d.area[best],point:hit.point};
}
function pickCortex(ev){const RC=setRay(ev);
  const objs=[];for(const h of ['L','R'])if(H[h]&&groups[h].visible)objs.push(H[h].mesh);const hits=ray.intersectObjects(objs,false).filter(hit=>!RC.pane||panePlane(RC.pane).distanceToPoint(hit.point)>=-0.5);if(!hits.length)return null;
  const hit=hits[0],h=hit.object.userData.h,f=hit.face,d=H[h];let best=f.a,bd=1e9;const lp=hit.object.worldToLocal(hit.point.clone());
  [f.a,f.b,f.c].forEach(vi=>{const dd=(d.pos[3*vi]-lp.x)**2+(d.pos[3*vi+1]-lp.y)**2+(d.pos[3*vi+2]-lp.z)**2;if(dd<bd){bd=dd;best=vi;}});return {h,v:best,node:d.node[best]};}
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
  if(LS.placing){const ps=pickCortex(ev);if(ps)placeAt(ps);return;}
  const p=pick(ev);if(!p){if(S.tract)clearSel();return;}
  if(p.tract)selectTract(p.tract);else if(p.node!==255)selectNode(P[p.node].id+'_'+p.h);
});
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(LS.placing){$('#lsPlace').click();return;}clearSel();}});

// ---------- selection ----------
function hideAuto(){[...S.auto].forEach(id=>setTractVisible(id,false));S.auto.clear();}
function setOpac(o){S.opac=o;$('#opac').value=o;applyOpac();}
function anyCut(){return ['x','y','z'].some(a=>S.cuts[a].on);}
function clearSel(){S.sel=null;S.tract=null;S.more=false;if(S.net){S.net=null;NETSET=new Set();NETCODES=new Set();const ns=$('#netSel');if(ns)ns.value='';}hideAuto();if(S.opacAuto){S.opacAuto=false;setOpac(1);}updateAll();}
function selectNode(id){
  S.sel=id;S.tract=null;if(S.net){S.net=null;NETSET=new Set();NETCODES=new Set();const ns=$('#netSel');if(ns)ns.value='';}
  if(S.autoTr){hideAuto();nodeBundles(id).forEach(t=>{if(!S.shown.has(t)){setTractVisible(t,true);S.auto.add(t);}});
  }
  const h=hemiOf(id);if(!S.hem[h]){S.hem[h]=true;$('#hem'+h).checked=true;applyHem();}
  updateAll();
}
function selectTract(id){hideAuto();S.tract=id;S.sel=null;if(!S.shown.has(id)){setTractVisible(id,true);S.auto.add(id);}updateAll();}
function applyTractFocus(){const f=S.tract&&tractObj[S.tract];const dark=document.documentElement.dataset.theme!=='light';
  for(const id in tractObj){const o=tractObj[id],m=o.material,dim=f&&id!==S.tract;
    if(m.vertexColors===!!dim){m.vertexColors=!dim;m.needsUpdate=true;}
    m.color.set(dim?(dark?0x7d838b:0xa3a8ae):0xffffff);m.opacity=dim?Math.min(S.tOpac,0.85)*0.18:(f?Math.max(S.tOpac,0.95):S.tOpac);o.renderOrder=f&&!dim?3:2;}}
function updateAll(){refreshTractColors();applyTractFocus();recolor();buildArcs();renderInfo();renderTractList();saveHash();}

// ---------- info panel ----------
const LVL=A.LVL;
function lvlBadge(k){const L=LVL[k];if(!L)return'';return `<span class="lvl" style="color:${L.c};background:${L.bg};border:1px solid ${L.b}">${esc(T(L.t))}</span>`;}
function evRow(id,h){const r=ROWIDX[id];if(!r)return'';
  const sides=(h?[h]:['L','R']).map(s=>{const v=r[s];if(!v)return'';return `<div class="side"><b>${esc(U(s==='L'?'fx_HI':'fx_HD'))}</b>${lvlBadge(v[2])}<br>${esc(U('fn'))}: ${cite(T(v[0]))}<br>${esc(U('finding'))}: ${cite(T(v[1]))}</div>`;}).join('');
  return `<div class="ev"><div class="eh">${esc(T(r.id))}</div><div class="anat">${cite(T(r.anat))}</div>${sides}</div>`;}
function nodeName(id){const p=P[NIDX[baseOf(id)]];return T(p.name)+' '+(hemiOf(id)==='L'?U('left')[0]:U('right')[0]);}

// short function of each HCP1065 bundle (field knowledge / hodotopic reviews), per language; {L,R} when it differs by side
const BFN={
 AF:{L:{es:'Lenguaje dorsal: fonología, repetición y producción',en:'Dorsal language stream: phonology, repetition and production',fr:'Voie dorsale du langage : phonologie, répétition, production',pt:'Via dorsal da linguagem: fonologia, repetição e produção',de:'Dorsaler Sprachpfad: Phonologie, Nachsprechen, Produktion'},
     R:{es:'Prosodia, atención y procesamiento visuoespacial',en:'Prosody, attention and visuospatial processing',fr:'Prosodie, attention et traitement visuo-spatial',pt:'Prosódia, atenção e processamento visuoespacial',de:'Prosodie, Aufmerksamkeit und visuell-räumliche Verarbeitung'}},
 PAT:{es:'Une la corteza temporal posterior con el lóbulo parietal inferior (lectura, integración audiovisual)',en:'Links posterior temporal cortex with the inferior parietal lobule (reading, audiovisual integration)',fr:'Relie le cortex temporal postérieur au lobule pariétal inférieur (lecture, intégration audiovisuelle)',pt:'Liga o córtex temporal posterior ao lóbulo parietal inferior (leitura, integração audiovisual)',de:'Verbindet posterioren Temporalkortex mit dem unteren Parietallappen (Lesen, audiovisuelle Integration)'},
 SLF1:{es:'Control motor voluntario y atención espacial dorsal',en:'Voluntary motor control and dorsal spatial attention',fr:'Contrôle moteur volontaire et attention spatiale dorsale',pt:'Controle motor voluntário e atenção espacial dorsal',de:'Willkürmotorik und dorsale räumliche Aufmerksamkeit'},
 SLF2:{L:{es:'Atención y memoria de trabajo',en:'Attention and working memory',fr:'Attention et mémoire de travail',pt:'Atenção e memória de trabalho',de:'Aufmerksamkeit und Arbeitsgedächtnis'},
       R:{es:'Atención visuoespacial (negligencia si se lesiona)',en:'Visuospatial attention (neglect if damaged)',fr:'Attention visuo-spatiale (négligence si lésé)',pt:'Atenção visuoespacial (negligência se lesado)',de:'Visuell-räumliche Aufmerksamkeit (Neglect bei Läsion)'}},
 SLF3:{L:{es:'Articulación y fonología; praxias',en:'Articulation and phonology; praxis',fr:'Articulation et phonologie ; praxies',pt:'Articulação e fonologia; praxias',de:'Artikulation und Phonologie; Praxie'},
       R:{es:'Atención espacial ventral y prosodia',en:'Ventral spatial attention and prosody',fr:'Attention spatiale ventrale et prosodie',pt:'Atenção espacial ventral e prosódia',de:'Ventrale räumliche Aufmerksamkeit und Prosodie'}},
 FAT:{L:{es:'Iniciación y fluidez del habla',en:'Speech initiation and fluency',fr:'Initiation et fluence de la parole',pt:'Iniciação e fluência da fala',de:'Sprechinitiierung und Redefluss'},
      R:{es:'Control inhibitorio y coordinación bimanual',en:'Inhibitory control and bimanual coordination',fr:'Contrôle inhibiteur et coordination bimanuelle',pt:'Controle inibitório e coordenação bimanual',de:'Inhibitorische Kontrolle und bimanuelle Koordination'}},
 IFOF:{L:{es:'Lenguaje ventral: semántica',en:'Ventral language stream: semantics',fr:'Voie ventrale du langage : sémantique',pt:'Via ventral da linguagem: semântica',de:'Ventraler Sprachpfad: Semantik'},
       R:{es:'Semántica no verbal y cognición social',en:'Non-verbal semantics and social cognition',fr:'Sémantique non verbale et cognition sociale',pt:'Semântica não verbal e cognição social',de:'Nonverbale Semantik und soziale Kognition'}},
 ILF:{L:{es:'Reconocimiento visual de palabras y objetos (lectura, denominación)',en:'Visual recognition of words and objects (reading, naming)',fr:'Reconnaissance visuelle des mots et objets (lecture, dénomination)',pt:'Reconhecimento visual de palavras e objetos (leitura, nomeação)',de:'Visuelles Erkennen von Wörtern und Objekten (Lesen, Benennen)'},
      R:{es:'Reconocimiento de caras y objetos',en:'Face and object recognition',fr:'Reconnaissance des visages et des objets',pt:'Reconhecimento de faces e objetos',de:'Gesichter- und Objekterkennung'}},
 MdLF:{es:'Integración auditiva y audiovisual; no esencial para el lenguaje',en:'Auditory and audiovisual integration; not essential for language',fr:'Intégration auditive et audiovisuelle ; non essentiel au langage',pt:'Integração auditiva e audiovisual; não essencial à linguagem',de:'Auditive und audiovisuelle Integration; für Sprache nicht essenziell'},
 UF:{es:'Memoria semántica y nombres propios; regulación emocional',en:'Semantic memory and proper names; emotion regulation',fr:'Mémoire sémantique et noms propres ; régulation émotionnelle',pt:'Memória semântica e nomes próprios; regulação emocional',de:'Semantisches Gedächtnis und Eigennamen; Emotionsregulation'},
 EMC:{es:'Vía ventral fronto-temporal (semántica)',en:'Ventral fronto-temporal route (semantics)',fr:'Voie ventrale fronto-temporale (sémantique)',pt:'Via ventral fronto-temporal (semântica)',de:'Ventrale fronto-temporale Route (Semantik)'},
 VOF:{es:'Une corteza visual dorsal y ventral (lectura, integración visuoespacial)',en:'Links dorsal and ventral visual cortex (reading, visuospatial integration)',fr:'Relie cortex visuels dorsal et ventral (lecture, intégration visuo-spatiale)',pt:'Une córtex visual dorsal e ventral (leitura, integração visuoespacial)',de:'Verbindet dorsalen und ventralen Sehkortex (Lesen, visuell-räumliche Integration)'},
 C_FP:{es:'Control cognitivo y emocional (red límbica/por defecto)',en:'Cognitive and emotional control (limbic/default network)',fr:'Contrôle cognitif et émotionnel (réseau limbique/par défaut)',pt:'Controle cognitivo e emocional (rede límbica/padrão)',de:'Kognitive und emotionale Kontrolle (limbisches/Default-Netzwerk)'},
 C_PO:{es:'Atención y regulación afectiva (cíngulo dorsal)',en:'Attention and affect regulation (dorsal cingulum)',fr:'Attention et régulation affective (cingulum dorsal)',pt:'Atenção e regulação afetiva (cíngulo dorsal)',de:'Aufmerksamkeit und Affektregulation (dorsales Cingulum)'},
 C_PH:{es:'Memoria episódica (cíngulo parahipocampal)',en:'Episodic memory (parahippocampal cingulum)',fr:'Mémoire épisodique (cingulum parahippocampique)',pt:'Memória episódica (cíngulo para-hipocampal)',de:'Episodisches Gedächtnis (parahippocampales Cingulum)'},
 C_FPH:{es:'Memoria y emoción (cíngulo frontoparahipocampal)',en:'Memory and emotion (frontoparahippocampal cingulum)',fr:'Mémoire et émotion (cingulum fronto-parahippocampique)',pt:'Memória e emoção (cíngulo frontoparahipocampal)',de:'Gedächtnis und Emotion (fronto-parahippocampales Cingulum)'},
 C_PHP:{es:'Memoria espacial y navegación',en:'Spatial memory and navigation',fr:'Mémoire spatiale et navigation',pt:'Memória espacial e navegação',de:'Räumliches Gedächtnis und Navigation'},
 CST:{es:'Motricidad voluntaria contralateral',en:'Contralateral voluntary movement',fr:'Motricité volontaire controlatérale',pt:'Motricidade voluntária contralateral',de:'Kontralaterale Willkürmotorik'},
 CBT:{es:'Motricidad de la cara, lengua y deglución',en:'Face, tongue and swallowing motor control',fr:'Motricité de la face, de la langue et déglutition',pt:'Motricidade da face, língua e deglutição',de:'Motorik von Gesicht, Zunge und Schlucken'},
 OR:{es:'Visión del hemicampo contralateral',en:'Vision of the contralateral hemifield',fr:'Vision de l’hémichamp controlatéral',pt:'Visão do hemicampo contralateral',de:'Sehen im kontralateralen Halbfeld'},
 AR:{es:'Audición (geniculado medial → corteza auditiva)',en:'Hearing (medial geniculate → auditory cortex)',fr:'Audition (genouillé médial → cortex auditif)',pt:'Audição (geniculado medial → córtex auditivo)',de:'Hören (Corpus geniculatum mediale → Hörrinde)'},
 TR_A:{es:'Tálamo–prefrontal: funciones ejecutivas y control',en:'Thalamo-prefrontal: executive control',fr:'Thalamo-préfrontal : fonctions exécutives',pt:'Tálamo-pré-frontal: funções executivas',de:'Thalamo-präfrontal: exekutive Kontrolle'},
 TR_S:{es:'Tálamo–sensitivomotora: sensibilidad contralateral',en:'Thalamo-sensorimotor: contralateral sensation',fr:'Thalamo-sensorimoteur : sensibilité controlatérale',pt:'Tálamo-sensório-motor: sensibilidade contralateral',de:'Thalamo-sensomotorisch: kontralaterale Sensibilität'},
 TR_P:{es:'Tálamo–parieto-occipital: integración sensorial y visual',en:'Thalamo-parieto-occipital: sensory and visual integration',fr:'Thalamo-pariéto-occipital : intégration sensorielle et visuelle',pt:'Tálamo-parieto-occipital: integração sensorial e visual',de:'Thalamo-parieto-okzipital: sensorische und visuelle Integration'},
 CS_A:{es:'Fronto-estriatal asociativo: control ejecutivo y del lenguaje',en:'Associative fronto-striatal: executive and language control',fr:'Fronto-striatal associatif : contrôle exécutif et langagier',pt:'Fronto-estriatal associativo: controle executivo e da linguagem',de:'Assoziativ fronto-striatal: exekutive und sprachliche Kontrolle'},
 CS_P:{es:'Córtico-estriatal sensitivomotor: control del movimiento',en:'Sensorimotor cortico-striatal: movement control',fr:'Cortico-striatal sensorimoteur : contrôle du mouvement',pt:'Córtico-estriatal sensório-motor: controle do movimento',de:'Sensomotorisch kortiko-striatal: Bewegungskontrolle'},
 CS_S:{es:'Córtico-estriatal límbico: motivación y recompensa',en:'Limbic cortico-striatal: motivation and reward',fr:'Cortico-striatal limbique : motivation et récompense',pt:'Córtico-estriatal límbico: motivação e recompensa',de:'Limbisch kortiko-striatal: Motivation und Belohnung'},
 F:{es:'Memoria episódica (eferencia hipocampal)',en:'Episodic memory (hippocampal output)',fr:'Mémoire épisodique (efférence hippocampique)',pt:'Memória episódica (eferência hipocampal)',de:'Episodisches Gedächtnis (hippocampaler Ausgang)'},
 DRTT:{es:'Vía cerebelo-tálamo-cortical: coordinación y temblor (diana de DBS)',en:'Cerebello-thalamo-cortical pathway: coordination and tremor (DBS target)',fr:'Voie cérébello-thalamo-corticale : coordination et tremblement (cible de SCP)',pt:'Via cerebelo-tálamo-cortical: coordenação e tremor (alvo de ECP)',de:'Zerebello-thalamo-kortikale Bahn: Koordination und Tremor (THS-Ziel)'},
 CC:{es:'Comunicación interhemisférica',en:'Interhemispheric communication',fr:'Communication interhémisphérique',pt:'Comunicação inter-hemisférica',de:'Interhemisphärische Kommunikation'},
 AC:{es:'Une lóbulos temporales y regiones olfatorias',en:'Links temporal lobes and olfactory regions',fr:'Relie lobes temporaux et régions olfactives',pt:'Une lobos temporais e regiões olfatórias',de:'Verbindet Temporallappen und olfaktorische Regionen'}};
function T2(fn,h){const o=fn.L?(fn[h==='R'?'R':'L']):fn;return o[lang]||o.es;}
// short floating card: name · function · expected failure · test, with "Ver más" for the full side panel
const stripCites=s=>String(s||'').replace(/\s*\([^()]*\d{4}[a-z]?[^()]*\)/g,'').replace(/\s+([.;,])/g,'$1').trim();
const firstSentence=s=>{const t=stripCites(s);const i=t.search(/[.;](\s|$)/);return i>20?t.slice(0,i+1):t;};
function quickHTML(){
  const row=(k,v)=>v?`<div class="qk">${esc(U(k))}</div><div class="qv">${v}</div>`:'';
  if(S.sel){const p=P[NIDX[baseOf(S.sel)]],h=hemiOf(S.sel);
    return `<div class="qh"><span class="sw" style="background:#${nodeCol[NIDX[p.id]].getHexString()}"></span><b>${esc(T(p.name))}</b> <span class="qs">${esc(U(h==='L'?'left':'right'))}</span></div><div class="qs">${esc(T(p.fullName))}</div>`+
      row('q_fn',esc(T(h==='L'?p.fxHI:p.fxHD)))+row('q_fail',esc(T(p.des)))+row('q_test',esc(T(p.test)));}
  if(S.tract){const t=TRBYID[S.tract],h=t.h==='C'?'L':t.h,rid=(BUNDLE_ROWS[t.b]||[])[0],r=rid&&ROWIDX[rid];const fn=BFN[t.b];
    const side=r?(t.h==='R'?r.R:r.L):null;
    return `<div class="qh"><span class="sw" style="background:${BCOL[t.b]}"></span><b>${esc(BN(t.b))}</b> <span class="qs">${t.h==='C'?'':esc(U(t.h==='L'?'left':'right'))}</span></div>`+
      row('q_fn',fn?esc(T2(fn,t.h)):'—')+row('q_fail',side?esc(firstSentence(T(side[1])))+' '+lvlBadge(side[2]):esc(U('q_none')))+row('q_test',side?esc(stripCites(T(side[0]))):'—');}
  if(S.net&&!A.netEvid[S.net])return `<div class="qh"><b>${esc(T(A.networkNames[S.net]||''))}</b></div>`+row('q_nodes',esc(A.networks[S.net].map(b=>T(P[NIDX[b]].name)).join(', ')));
  if(S.net){const e=A.netEvid[S.net];return `<div class="qh"><b>${esc(T(A.networkNames[S.net]))}</b></div><div class="qs">${esc(U('net_label'))} · ${lvlBadge(e.l)}</div>`+row('q_fn',esc(firstSentence(T(e.txt))))+row('q_nodes',esc(A.networks[S.net].map(b=>T(P[NIDX[b]].name)).join(', ')));}
  return '';}
function renderQuick(){const q=$('#quick');if(!q)return;const html=(S.sel||S.tract||S.net)&&!S.more&&!S.panes.length?quickHTML():'';
  if(!html){q.classList.remove('open');q.innerHTML='';return;}
  q.innerHTML=`<button class="qx" title="×">×</button>${html}<button class="btn2 qmore">${esc(U('q_more'))}</button>`;q.classList.add('open');
  q.querySelector('.qx').onclick=clearSel;q.querySelector('.qmore').onclick=()=>{S.more=true;renderInfo();};}
function renderInfo(){
  const box=$('#info');const main=$('#main');renderQuick();
  if((S.sel||S.tract||S.net)&&!S.more){main.classList.add('noinfo');box.innerHTML='';setTimeout(resize,0);return;}
  if(!S.sel&&!S.tract&&S.net){main.classList.remove('noinfo');setTimeout(resize,0);box.innerHTML=networkHTML(S.net);
    $$('#info [data-node]').forEach(e=>e.onclick=()=>selectNode(e.dataset.node));return;}
  if(!S.sel&&!S.tract){
    if(LG&&IMPACT){main.classList.remove('noinfo');setTimeout(resize,0);box.innerHTML=lesionReportHTML(true);
      $$('#info [data-tract]').forEach(e=>e.onclick=()=>selectTract(e.dataset.tract));$$('#info [data-node]').forEach(e=>e.onclick=()=>selectNode(e.dataset.node));return;}
    main.classList.add('noinfo');box.innerHTML='';setTimeout(resize,0);return;}
  main.classList.remove('noinfo');setTimeout(resize,0);
  if(S.sel){
    const p=P[NIDX[baseOf(S.sel)]],h=hemiOf(S.sel);const key=p.id.startsWith('M1_')?'M1_*':p.id.startsWith('S1_')?'S1_*':p.id;
    const areas=(A.mapping.primary[key]||[]),sec=(A.mapping.secondary[p.id]||[]);
    let html=`<h2>${esc(T(p.name))} <span style="color:var(--text2);font-weight:500;font-size:14px">· ${esc(U(h==='L'?'left':'right'))}</span></h2><div class="sub">${esc(T(p.fullName))} · ${esc(T(A.lobeNames[p.lobe]))}</div>`;
    html+=`<div class="kv"><div class="k">${esc(U('functions'))} (${esc(U(h==='L'?'fx_HI':'fx_HD'))})</div>${esc(T(h==='L'?p.fxHI:p.fxHD))}</div>`;
    if(p.test)html+=`<div class="kv"><div class="k">${esc(U('test'))}</div>${esc(T(p.test))}</div>`;
    if(p.des)html+=`<div class="kv"><div class="k">${esc(U('des'))}</div>${esc(T(p.des))}</div>`;
    if(p.ccSegment)html+=`<div class="kv"><div class="k">${esc(U('cc_seg'))}</div>${esc(T(A.ccSegmentNames[p.ccSegment]))}<br><span class="small">${cite(T(A.ccClinical[p.ccSegment]))} ${cite('(Hofer & Frahm 2006; Gazzaniga 2000)')}</span></div>`;
    html+=`<p><button class="btn2" id="goChord">${esc(U('see_chord'))}</button></p>`;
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
  const gc=$('#goChord');if(gc)gc.onclick=()=>chordFocus(S.sel);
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
  // list toggles only show/hide (all in full colour); focusing one tract is done by clicking it in 3D or on its name
  $$('#tractList [data-t]').forEach(e=>e.onclick=()=>{const id=e.dataset.t;S.auto.delete(id);setTractVisible(id,!S.shown.has(id));e.classList.toggle('on',S.shown.has(id));if(S.tract){S.tract=null;S.more=false;}updateAll();applyClipping();});
  $$('#tractList [data-tsel]').forEach(e=>e.onclick=()=>selectTract(e.dataset.tsel));
}
function drawLegend(ci,tn){
  let html='';
  if(S.mode==='glasser')html=`<span class="small">HCP-MMP v1.0 · Glasser 2016 · 180 ${lang==='es'?'áreas por hemisferio':'areas/hemisphere'}</span>`;
  else{html=`<div>`+LOBE_ORDER.map(lb=>`<span class="li"><span class="sw" style="background:${LOBECOL[lb]}"></span>${esc(T(A.lobeNames[lb]))}</span>`).join('')+`</div>`;}
  if(S.sel)html+=`<div><span class="li"><span class="sw" style="background:#ff4d3d"></span>${esc(U('legend_sel'))}</span><span class="li"><span class="sw" style="background:linear-gradient(90deg,#FDE293,#8AB4F8)"></span>${esc(U('legend_conn'))}</span>${S.connFunc?`<span class="li"><span class="sw" style="background:#9aa0a6"></span>${esc(U('legend_func'))}</span>`:''}</div>`;
  if(S.sel&&S.layer==='cortex')html+=`<div class="small">${esc(U('leg_arcs'))}</div>`;
  if(S.tract&&S.paint==='hcp')html+=`<div><span class="li"><span class="sw" style="width:60px;background:linear-gradient(90deg,#ffeb59,#ff2d10)"></span>${esc(U('legend_heat'))}</span></div>`;
  if(S.shown.size&&S.tcol==='dir')html+=`<div class="small">${esc(U('dir_legend'))}</div>`;
  if(LG&&S.shown.size&&S.tcol==='disp')html+=`<div><span class="li"><span class="sw" style="width:70px;background:linear-gradient(90deg,hsl(238,90%,52%),hsl(119,90%,52%),hsl(0,90%,52%))"></span>${esc(U('leg_disp'))}</span></div>`;
  if(LG&&S.shown.size&&S.tcol==='strain')html+=`<div><span class="li"><span class="sw" style="width:70px;background:linear-gradient(90deg,hsl(119,95%,50%),hsl(60,95%,50%),hsl(0,95%,50%))"></span>${esc(U('leg_strain'))}</span></div>`;
  if(LG&&S.shown.size&&S.tcol==='pattern')html+=`<div class="small"><span class="li"><span class="sw" style="background:#78909c"></span><span class="sw" style="background:#ffa726"></span><span class="sw" style="background:#4dd0e1"></span><span class="sw" style="background:#b388ff"></span><span class="sw" style="background:#ef5350"></span>${esc(U('leg_pattern'))}</span></div>`;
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
function applyHem(){groups.L.visible=S.hem.L;groups.R.visible=S.hem.R;const bl=$('#hemBtnL'),br=$('#hemBtnR');if(bl){bl.classList.toggle('on',S.hem.L);br.classList.toggle('on',S.hem.R);}renderLabels();}
function applySep(){groups.L.position.x=-S.sep;groups.R.position.x=S.sep;$('#sepV').textContent=S.sep+' mm';buildArcs();}
function applyOpac(){const o=S.opac;for(const h of ['L','R']){if(!H[h])continue;const m=H[h].mat;m.transparent=o<1;m.opacity=o;m.depthWrite=o>=0.98;m.needsUpdate=true;H[h].bmesh.visible=o>=0.98;}$('#opacV').textContent=Math.round(o*100)+'%';}

// ---------- hash state ----------
let hashT=null;
function saveHash(){clearTimeout(hashT);hashT=setTimeout(()=>{
  const q=hashParams();
  try{history.replaceState(null,'','#'+q.toString());}catch(e){}recordHistory();},250);}
function hashParams(){
  const q=new URLSearchParams();q.set('lang',lang);if(S.sel)q.set('node',S.sel);if(S.tract)q.set('tract',S.tract);if(S.shown.size)q.set('tracts',[...S.shown].join(','));
  if(S.mode!=='lobes')q.set('mode',S.mode);if(S.layer!=='cortex')q.set('layer',S.layer);if(S.panes.length){q.set('panes',S.panes.join(''));q.set('pp',['x','y','z'].map(a=>S.panePos[a]).join(','));}
  if(S.net)q.set('net',S.net);if(VIEW==='chord')q.set('view','chord');if(S.wedge)q.set('wedge','1');if(S.sep)q.set('sep',S.sep);if(S.opac<1)q.set('op',S.opac);if(!S.hem.L)q.set('hideL','1');if(!S.hem.R)q.set('hideR','1');
  const lh=lesionHash();if(lh)q.set('les',lh);if(S.tcol!=='tract')q.set('tcol',S.tcol);
  const c=camera.position;q.set('cam',[c.x,c.y,c.z].map(v=>v.toFixed(0)).join(','));
  return q;}
function loadHash(){
  const q=new URLSearchParams(location.hash.length>1?location.hash.slice(1):(window.__PLAN&&window.__PLAN.hash)||'');
  if(q.get('lang')&&LANGS.includes(q.get('lang')))lang=q.get('lang');
  if(q.get('theme')==='light')document.documentElement.dataset.theme='light';
  if(q.get('mode'))S.mode=q.get('mode');
  if(q.get('layer')==='subcort')S.layer='subcort';
  if(q.get('panes'))S.panes=q.get('panes').split('').filter(a=>'xyz'.includes(a));if(q.get('pp')){const v=q.get('pp').split(',').map(Number);if(v.length===3&&v.every(isFinite))S.panePos={x:v[0],y:v[1],z:v[2]};}
  if(q.get('net')&&A.networks[q.get('net')])S.net=q.get('net');if(q.get('view')==='chord')START_VIEW='chord';
  if(q.get('wedge'))S.wedge=true;if(q.get('sep'))S.sep=+q.get('sep');if(q.get('op'))S.opac=+q.get('op');if(q.get('hideL'))S.hem.L=false;if(q.get('hideR'))S.hem.R=false;
  if(q.get('les'))lesionFromHash(q.get('les'));if(q.get('tcol'))S.tcol=q.get('tcol');
  if(q.get('cam')){const c=q.get('cam').split(',').map(Number);if(c.length===3&&c.every(isFinite))camera.position.set(...c);}
  return q;
}

// ---------- i18n apply ----------
function applyLang(){
  document.documentElement.lang=lang;$('#langSel').value=lang;
  $$('[data-u]').forEach(e=>e.textContent=U(e.dataset.u));$$('[data-up]').forEach(e=>e.placeholder=U(e.dataset.up));$$('[data-ut]').forEach(e=>e.title=U(e.dataset.ut));
  document.title=U('title')+' - '+U('tab_3d');if($('#hemBtnL')){$('#hemBtnL').textContent=U('left')[0];$('#hemBtnR').textContent=U('right')[0];}updateLesionUI();
  renderNodeList();renderTractList();renderInfo();renderLabels();recolor();saveHash();
}

// ---------- modals ----------
function openModal(id){$('#'+id).classList.add('open');}
$$('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)m.classList.remove('open');}));
$('#srcBtn').onclick=()=>{$('#srcBox').innerHTML=sourcesHTML();openModal('srcModal');};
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
$('#themeBtn').onclick=()=>{const r=document.documentElement;r.dataset.theme=r.dataset.theme==='dark'?'light':'dark';applyTractFocus();saveHash();chordSync();};

// ---------- split view: 3D or orthogonal panes (axial / coronal / sagittal) ----------
const PANE={follow:true,zoom:1},PCAM={},PORDER=['z','y','x'];
const PRANGE={x:[-75,75],y:[-110,75],z:[-50,85]};
const PPL={x:new THREE.Plane(new THREE.Vector3(1,0,0),0),y:new THREE.Plane(new THREE.Vector3(0,-1,0),0),z:new THREE.Plane(new THREE.Vector3(0,0,1),0)};
const SLAB=new THREE.Plane(new THREE.Vector3(0,0,-1),8);
function panePlane(ax){const p=S.panePos[ax],pl=PPL[ax];pl.constant=ax==='y'?p:-p;return pl;}
function setRay(ev){const r=renderer.domElement.getBoundingClientRect();let cam=camera,pane=null,x0=0,w=r.width;
  if(S.panes.length){const n=S.panes.length;const i=Math.min(n-1,Math.max(0,Math.floor((ev.clientX-r.left)/(r.width/n))));pane=S.panes[i];cam=paneCam(pane,(r.width/n)/r.height);x0=i*r.width/n;w=r.width/n;}
  mouse.x=((ev.clientX-r.left-x0)/w)*2-1;mouse.y=-((ev.clientY-r.top)/r.height)*2+1;ray.setFromCamera(mouse,cam);return {cam,pane};}
function paneCam(ax,aspect){let c=PCAM[ax];if(!c){c=PCAM[ax]=new THREE.OrthographicCamera(-1,1,1,-1,1,3000);const l=new THREE.DirectionalLight(0xffffff,0.55);c.add(l);scene.add(c);}
  const half={z:[75,95],y:[75,72],x:[97,72]}[ax];const hh=Math.max(half[1],half[0]/aspect)*1.04/PANE.zoom,hw=hh*aspect;
  c.left=-hw;c.right=hw;c.top=hh;c.bottom=-hh;c.updateProjectionMatrix();
  const f=new THREE.Vector3(0,-18,10);f[ax]=S.panePos[ax];
  const dir={x:new THREE.Vector3(-1,0,0),y:new THREE.Vector3(0,1,0),z:new THREE.Vector3(0,0,-1)}[ax];
  if(ax==='z')c.up.set(0,1,0);else c.up.set(0,0,1);c.position.copy(f).addScaledVector(dir,900);c.lookAt(f);c.updateMatrixWorld();return c;}
function renderPanes(){
  const r=stage.getBoundingClientRect(),n=S.panes.length,w=r.width/n,h=r.height;renderer.setScissorTest(true);
  const hide=[];for(const hh of ['L','R'])if(H[hh])hide.push(H[hh].mesh,H[hh].bmesh);if(VENT.mesh)hide.push(VENT.mesh);hide.push(lesMesh,edMesh,arcGroup);for(const id in ghostObj)hide.push(ghostObj[id]);
  const vis=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);const gx=[groups.L.position.x,groups.R.position.x];groups.L.position.x=groups.R.position.x=0;
  const ops=sliceGroup.children.map(m=>m.material.opacity);sliceGroup.children.forEach(m=>m.material.opacity=1);
  S.panes.forEach((ax,i)=>{const cam=paneCam(ax,w/h),pl=panePlane(ax);renderer.clippingPlanes=[pl];
    SLAB.normal.copy(pl.normal).negate();SLAB.constant=-pl.constant+8;
    sliceGroup.children.forEach(m=>m.visible=m.userData.ax===ax);
    renderer.setViewport(i*w,0,w,h);renderer.setScissor(i*w,0,w,h);renderer.render(scene,cam);});
  renderer.setScissorTest(false);renderer.clippingPlanes=[];sliceGroup.children.forEach((m,i)=>{m.visible=true;m.material.opacity=ops[i];});
  hide.forEach((o,i)=>o.visible=vis[i]);groups.L.position.x=gx[0];groups.R.position.x=gx[1];}
function focusPoint(){if(LG)return LG.c;if(S.sel){const c=centroid(S.sel);if(c)return c;}return null;}
function centerPanes(){const f=focusPoint();if(!f)return;for(const ax of ['x','y','z'])S.panePos[ax]=Math.max(PRANGE[ax][0],Math.min(PRANGE[ax][1],Math.round(f[ax])));}
function togglePane(v){
  if(v==='3d')S.panes=[];else{const set=new Set(S.panes);set.has(v)?set.delete(v):set.add(v);S.panes=PORDER.filter(a=>set.has(a));}
  if(S.panes.length&&PANE.follow)centerPanes();applyPanes();}
function ensurePane(ax){if(S.panes.includes(ax))return;S.panes=S.panes.length?PORDER.filter(a=>S.panes.includes(a)||a===ax):[ax];PANE.follow=true;centerPanes();applyPanes();}
function applyPanes(){
  const pm=S.panes.length>0;controls.enabled=!pm;
  $$('#viewBar [data-pv]').forEach(b=>b.classList.toggle('on',b.dataset.pv==='3d'?!pm:S.panes.includes(b.dataset.pv)));
  $('#labels').style.display=pm?'none':'';$('#gizmo').style.display=pm?'none':'';$('#legWrap').style.display=pm?'none':'';$('#layerBar').style.display=pm?'none':'';$('#pvCenter').style.display=pm?'':'none';
  if(pm){tip.style.display='none';}
  applyClipping();renderPaneOv();saveHash();}
let paneT=null;
function paneMove(ax,v){S.panePos[ax]=Math.max(PRANGE[ax][0],Math.min(PRANGE[ax][1],v));PANE.follow=false;renderPaneOv(true);
  clearTimeout(paneT);paneT=setTimeout(()=>{applyClipping();saveHash();},60);}
function renderPaneOv(onlyText){
  const box=$('#paneOv');const n=S.panes.length;
  if(!n){box.innerHTML='';return;}
  if(onlyText&&box.children.length===n){S.panes.forEach((ax,i)=>{const d=box.children[i];d.querySelector('.pt').textContent=paneTitle(ax);const r=d.querySelector('input');if(+r.value!==S.panePos[ax])r.value=S.panePos[ax];});return;}
  box.innerHTML=S.panes.map((ax,i)=>`<div class="pane" style="left:${100*i/n}%;width:${100/n}%"><div class="pt">${esc(paneTitle(ax))}</div>
    <input type="range" min="${PRANGE[ax][0]}" max="${PRANGE[ax][1]}" value="${S.panePos[ax]}" data-ax="${ax}"></div>`).join('');
  $$('#paneOv input').forEach(r=>r.addEventListener('input',()=>paneMove(r.dataset.ax,+r.value)));
}
function paneTitle(ax){return U({z:'cut_axi',y:'cut_cor',x:'cut_sag'}[ax])+' · '+ax+' = '+S.panePos[ax]+' mm';}
renderer.domElement.addEventListener('wheel',ev=>{if(!S.panes.length)return;ev.preventDefault();
  if(ev.ctrlKey||ev.metaKey){PANE.zoom=Math.max(0.6,Math.min(4,PANE.zoom*(ev.deltaY>0?0.9:1.1)));return;}
  const RC=setRay(ev);if(!RC.pane)return;paneMove(RC.pane,S.panePos[RC.pane]+(ev.deltaY>0?-1:1)*(ev.shiftKey?5:1));},{passive:false});

// ---------- Córtex / Subcort ----------
function setLayer(ly){
  S.layer=ly;const cx=ly==='cortex';
  S.opacTouched=true;S.opacAuto=false;setOpac(cx?1:0.2);
  S.connAnat=cx;S.connFunc=cx;$('#connAnat').checked=cx;$('#connFunc').checked=cx;
  if(!cx&&S.sel&&S.autoTr&&!S.shown.size)nodeBundles(S.sel).forEach(t=>{setTractVisible(t,true);S.auto.add(t);});
  syncLayerUI();updateAll();}
function syncLayerUI(){$$('#layerBar [data-ly]').forEach(b=>b.classList.toggle('on',b.dataset.ly===S.layer));}

// ---------- undo / redo ----------
const HIST={undo:[],redo:[],cur:null,mute:0};
const LS_SKIP=new Set(['placing','wasOn','prevShown','heat','ventAlways','autoShow']);
function snapState(){const L={};for(const k in LS){if(LS_SKIP.has(k))continue;const v=LS[k];if(v&&v.isVector3)L[k]=v.toArray();else if(v===null||['number','string','boolean'].includes(typeof v))L[k]=v;}
  return {LS:L,layer:S.layer,sel:S.sel,tract:S.tract,mode:S.mode,opac:S.opac,hem:{...S.hem},shown:[...S.shown].sort(),tcol:S.tcol,panes:[...S.panes],panePos:{...S.panePos},
    sep:S.sep,connAnat:S.connAnat,connFunc:S.connFunc,labels:S.labels,autoTr:S.autoTr,filtAll:S.filtAll,tOpac:S.tOpac,mri:S.mri,mriOp:S.mriOp};}
function sigOf(st){return JSON.stringify(st,(k,v)=>typeof v==='number'?Math.round(v*100)/100:v);}
let PTRDOWN=false;window.addEventListener('pointerdown',()=>{PTRDOWN=true;},true);
window.addEventListener('pointerup',()=>{PTRDOWN=false;if(HIST.pending){HIST.pending=false;setTimeout(recordHistory,350);}},true);
function recordHistory(){if(HIST.mute)return;if(PTRDOWN){HIST.pending=true;return;}const st=snapState(),sg=sigOf(st);if(HIST.cur&&HIST.cur.sg===sg)return;
  if(HIST.cur){HIST.undo.push(HIST.cur);if(HIST.undo.length>80)HIST.undo.shift();HIST.redo=[];}HIST.cur={st,sg};updateUndoUI();}
function applyState(st){
  HIST.mute++;
  Object.assign(LS,st.LS);LS.p0=st.LS.p0?new THREE.Vector3(...st.LS.p0):null;LS.n=st.LS.n?new THREE.Vector3(...st.LS.n):null;LS.placing=false;
  S.layer=st.layer||'cortex';S.sel=st.sel;S.tract=st.tract;S.mode=st.mode;S.tcol=st.tcol;S.hem={...st.hem};S.panes=[...st.panes];S.panePos={...st.panePos};
  $$('#modeSeg button').forEach(x=>x.classList.toggle('on',x.dataset.v===S.mode));$('#hemL').checked=S.hem.L;$('#hemR').checked=S.hem.R;applyHem();$('#tcolSel').value=S.tcol;
  S.opacTouched=true;setOpac(st.opac);
  [...S.shown].forEach(id=>setTractVisible(id,false));S.auto.clear();st.shown.forEach(id=>setTractVisible(id,true));
  $('#connAnat').checked=S.connAnat=S.layer==='cortex';$('#connFunc').checked=S.connFunc=S.layer==='cortex';syncLayerUI();
  if(st.connAnat!==undefined){S.connAnat=st.connAnat;S.connFunc=st.connFunc;$('#connAnat').checked=S.connAnat;$('#connFunc').checked=S.connFunc;
    S.labels=st.labels;$('#lblOn').checked=S.labels;S.autoTr=st.autoTr;$('#autoTr').checked=S.autoTr;S.filtAll=st.filtAll;$('#filtAll').checked=S.filtAll;
    S.tOpac=st.tOpac;$('#tOpac').value=S.tOpac;$('#tOpacV').textContent=Math.round(S.tOpac*100)+'%';
    S.mri=st.mri;$('#mriOn').checked=S.mri;S.mriOp=st.mriOp;$('#mriOp').value=S.mriOp;$('#mriOpV').textContent=Math.round(S.mriOp*100)+'%';sliceGroup.children.forEach(m=>m.material.opacity=S.mriOp);
    S.sep=st.sep||0;$('#sep').value=S.sep;applySep();}
  if(LS.vent!==undefined&&VENT.mesh)VENT.mesh.visible=LS.vent&&LS.on;
  syncLesionInputs();lesionDo(true);applyPanes();updateAll();renderTractList();
  setTimeout(()=>{HIST.mute--;const s2=snapState();HIST.cur={st:s2,sg:sigOf(s2)};updateUndoUI();},400);
}
function undo(){if(READONLY||!HIST.undo.length||HIST.mute)return;HIST.redo.push(HIST.cur);const p=HIST.undo.pop();applyState(p.st);updateUndoUI();}
function redo(){if(READONLY||!HIST.redo.length||HIST.mute)return;HIST.undo.push(HIST.cur);const p=HIST.redo.pop();applyState(p.st);updateUndoUI();}
function updateUndoUI(){const u=$('#undoBtn'),r=$('#redoBtn');if(u)u.disabled=!HIST.undo.length;if(r)r.disabled=!HIST.redo.length;}
window.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey))return;const t=e.target;if(t&&(t.tagName==='INPUT'&&t.type==='search'||t.tagName==='TEXTAREA'))return;
  const k=e.key.toLowerCase();if(k==='z'&&!e.shiftKey){e.preventDefault();undo();}else if((k==='z'&&e.shiftKey)||k==='y'){e.preventDefault();redo();}});

// ---------- large-scale networks (from V23) ----------
let NETSET=new Set(), NETCODES=new Set(), VIEW='3d', START_VIEW=null;
function setNet(k){S.net=k;NETSET=new Set(k?A.networks[k]:[]);NETCODES=new Set();if(k)['L','R'].forEach(h=>A.networks[k].forEach(b=>NETCODES.add(codeOf(b+'_'+h))));
  const ns=$('#netSel');if(ns)ns.value=k||'';
  if(k){S.sel=null;S.tract=null;hideAuto();if(S.autoTr)netBundles(k).forEach(t=>{if(!S.shown.has(t)){setTractVisible(t,true);S.auto.add(t);}});}else hideAuto();
  updateAll();}
function networkHTML(k){const e=A.netEvid[k]||{l:'H',txt:''};
  const chips=['L','R'].map(h=>`<div style="margin:4px 0"><b class="small">${esc(U(h==='L'?'left':'right'))}</b><br>`+A.networks[k].map(b=>`<span class="netchip" data-node="${b}_${h}">${esc(T(P[NIDX[b]].name))}</span>`).join('')+'</div>').join('');
  return `<h2>${esc(T(A.networkNames[k]))}</h2><div class="sub">${esc(U('net_label'))}</div><p>${lvlBadge(e.l)}</p><p>${cite(T(e.txt))}</p>
  <div class="kv"><div class="k">${esc(U('net_def'))}</div>${cite(A.evp.netDef[k]||'')}</div><h4>${esc(U('net_nodes'))}</h4>${chips}<div class="note">${esc((A.ui2[lang]||A.ui2.es).net_note||'')}</div>`;}
// ---------- DES quick guide (shared with the chord diagram) ----------
let guideSide='both';
function openGuide(){const side=guideSide;
  const lvlc=k=>(LVL[k]||{}).c||'#888';
  const td=d=>`<td style="border-left:3px solid ${lvlc(d[2])}">${lvlBadge(d[2])}<br>${cite(T(d[0]))}</td><td>${cite(T(d[1]))}</td>`;
  const head=`<tr><th>${esc(U('mx_tract'))}</th>${side!=='R'?`<th>${esc(U('mx_Lt'))}</th><th>${esc(U('mx_Lf'))}</th>`:''}${side!=='L'?`<th>${esc(U('mx_Rt'))}</th><th>${esc(U('mx_Rf'))}</th>`:''}</tr>`;
  const body=ROWS.map(r=>`<tr><td><b>${esc(T(r.id))}</b><div class="small">${cite(T(r.anat))}</div></td>${side!=='R'?td(r.L):''}${side!=='L'?td(r.R):''}</tr>`).join('');
  $('#guideBox').innerHTML=`<h2>${esc(U('guide_title'))}</h2><p class="small">${esc(U('guide_intro'))}</p>
   <div class="row" style="gap:6px">${['both','L','R'].map(x=>`<button class="btn2 ${x===side?'on':''}" data-gs="${x}">${esc(U('mx_'+x))}</button>`).join('')}
   <span class="small" style="margin-left:auto">${['D','P','N','H'].map(lvlBadge).join(' ')}</span></div>
   <div style="overflow:auto;max-height:62vh;margin-top:8px"><table class="mx">${head}${body}</table></div>
   <p><button class="btn2" onclick="this.closest('.modal').classList.remove('open')">${esc(U('close'))}</button></p>`;
  $$('#guideBox [data-gs]').forEach(b=>b.onclick=()=>{guideSide=b.dataset.gs;openGuide();});
  openModal('guideModal');}
// ---------- sources, methods and evidence audit ----------
function sourcesHTML(){
  const refs=Object.keys(REFS).sort((a,b)=>a.localeCompare(b));
  const item=k=>{const r=REFS[k];return `<p><a class="ref" href="${refUrl(r)}" target="_blank" rel="noopener"><b>${esc0(k)}</b></a> — ${esc0(r.t)}${r.doi?'. doi:'+esc0(r.doi):''}${r.pmid?'. PMID '+r.pmid:''}${r.note?` <span class="y">(${esc0(r.note)})</span>`:''}</p>`;};
  const fixed=['fix1','fix2','fix3','fix4'].map(k=>(A.ui2[lang]||A.ui2.es)[k]).filter(Boolean);
  return `<h2>${esc(U('src_title'))}</h2>
  <h3>${esc(U('m_data'))}</h3>${SRC_HTML[lang]}
  <h3>${esc(U('m_scale'))}</h3><p>${['D','P','N','H'].map(k=>lvlBadge(k)+' '+esc(U('scale_'+k))).join('<br>')}</p>
  <h3>${esc(U('m_audit'))} (${A.evp.date})</h3><ul>${U('audit_items').split('|').map(x=>`<li>${esc(x.replace('{n}',A.evp.nV23).replace('{a}',A.evp.nAdd))}</li>`).join('')}${fixed.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
  <h3>${esc(U('m_bib'))} · ${refs.length}</h3><div class="bib">${refs.map(item).join('')}</div>
  <h3>${esc(U('m_classic'))}</h3><div class="bib">${A.classic.map(c=>`<p>${esc0(c)}</p>`).join('')}</div>
  <h3>${esc(U('m_limits'))}</h3><p>${esc(U('limits_txt'))}</p>
  <h3>${esc(U('m_cite'))}</h3><p>${esc(U('cite_txt'))}</p>
  <p><button class="btn2" onclick="this.closest('.modal').classList.remove('open')">${esc(U('close'))}</button></p>`;}
// ---------- chord diagram (V23) embedded in the same page ----------
let chordReady=false;
function chordWin(){const f=$('#chordFrame');return f&&f.contentWindow;}
function chordLoad(){const f=$('#chordFrame');if(f.dataset.loaded)return;f.dataset.loaded='1';
  const bytes=Uint8Array.from(atob(V23_B64),c=>c.charCodeAt(0));f.srcdoc=new TextDecoder().decode(bytes);
  f.onload=()=>{chordReady=true;chordSync();if(chordPending){const p=chordPending;chordPending=null;p();}};}
let chordPending=null;
function chordSync(){if(!chordReady)return;const w=chordWin();try{if(w.applyLanguage)w.applyLanguage(lang);if(w.__setTheme)w.__setTheme(document.documentElement.dataset.theme==='light'?'light':'dark');}catch(e){}}
function setPage(v){VIEW=v;document.body.classList.toggle('view-chord',v==='chord');$('#tabChord').classList.toggle('active',v==='chord');$('#tab3d').classList.toggle('active',v==='3d');
  if(v==='chord'){chordLoad();setTimeout(()=>{try{chordWin().__resize();}catch(e){}},50);}else setTimeout(resize,0);
  document.title=U('title')+' - '+U(v==='chord'?'tab_chord':'tab_3d');saveHash();}
function chordFocus(id){const go=()=>{try{chordWin().__focusNode(id);}catch(e){}};setPage('chord');if(chordReady)go();else chordPending=go;}
window.__atlasGo=function(p){setPage('3d');
  if(p.net){setNet(p.net);return;}
  if(p.nodes&&p.nodes.length===1){selectNode(p.nodes[0]);return;}
  if(p.nodes){A.networks._fx=[...new Set(p.nodes.map(baseOf))];A.networkNames._fx=p.label||'';setNet('_fx');return;}
  if(p.v23tract&&p.all){const ids=(TRACT_MAP[p.v23tract]||[]).flatMap(b=>['L','R'].flatMap(h=>tractIdsFor(b,h)));
    clearSel();if(ids.length){if(S.layer!=='subcort')setLayer('subcort');[...S.shown].forEach(id=>setTractVisible(id,false));[...new Set(ids)].forEach(id=>setTractVisible(id,true));updateAll();}return;}
  if(p.v23tract){const h=p.h||'L';const ids=(TRACT_MAP[p.v23tract]||[]).flatMap(b=>tractIdsFor(b,h));if(ids.length){if(S.layer!=='subcort')setLayer('subcort');selectTract(ids[0]);return;}}
  if(p.node)selectNode(p.node);};

// ---------- saved planning: download as a self-contained .html, reopen read-only or editable ----------
let READONLY=false;
const fileSafe=n=>(n||'').normalize('NFC').replace(/[^\p{L}\p{N} ._-]+/gu,' ').replace(/\s+/g,' ').trim()||'Planificacion';
function buildPlanHTML(name){
  const plan={v:1,name,date:new Date().toISOString(),hash:hashParams().toString(),state:snapState(),theme:document.documentElement.dataset.theme||'dark',lang};
  const planTag='<script id="__plan">window.__PLAN='+JSON.stringify(plan).replace(/</g,'\\u003c')+';<\/script>';
  const scripts=[...document.querySelectorAll('script')].filter(x=>x.id!=='__plan').map(x=>x.outerHTML).join('\n');
  return STATIC0.replace('</head>',planTag+'</head>')+scripts+'\n</body>\n</html>\n';}
function openDownload(){
  const P0=window.__PLAN;const d=new Date();const def=(P0&&P0.name)||(U('plan_default')+' '+d.toISOString().slice(0,10));
  $('#dlBox').innerHTML=`<h2>${esc(U('dl_title'))}</h2><p class="small">${esc(U('dl_intro'))}</p>
    <label class="small" for="dlName">${esc(U('dl_name'))}</label><input id="dlName" type="text" style="width:100%;margin:6px 0 12px;padding:8px;border-radius:6px;border:1px solid var(--border);background:var(--panel2);color:var(--text);font-size:14px">
    <p style="display:flex;gap:8px"><button class="btn2 on" id="dlGo">${esc(U('dl_go'))}</button><button class="btn2" onclick="this.closest('.modal').classList.remove('open')">${esc(U('close'))}</button></p>`;
  const inp=$('#dlName');inp.value=def;openModal('dlModal');setTimeout(()=>{inp.focus();inp.select();},50);
  const go=()=>{const nm=inp.value.trim()||def;const html=buildPlanHTML(nm);const blob=new Blob([html],{type:'text/html'});const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download=fileSafe(nm)+'.html';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);
    if(window.__PLAN)window.__PLAN.name=nm;renderPlanBar();$('#dlModal').classList.remove('open');};
  $('#dlGo').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter')go();};}
function setReadonly(on){READONLY=on;document.body.classList.toggle('readonly',on);if(on){LS.locked=true;LS.placing=false;$('#cfgPanel').classList.remove('open');}else LS.locked=!!(window.__PLAN&&window.__PLAN.state&&window.__PLAN.state.LS&&window.__PLAN.state.LS.locked);
  updateLesionUI();renderPlanBar();}
function renderPlanBar(){const b=$('#planBar');const P0=window.__PLAN;if(!P0){b.style.display='none';return;}
  const dt=new Date(P0.date);b.style.display='flex';
  b.innerHTML=`<span>📋 <b>${esc(P0.name)}</b> · ${dt.toLocaleDateString()} · ${esc(U(READONLY?'plan_ro':'plan_ed'))}</span>${READONLY?`<button class="btn2" id="planEdit">${esc(U('plan_edit'))}</button>`:''}`;
  const e=$('#planEdit');if(e)e.onclick=()=>setReadonly(false);}
function openPlan(){const P0=window.__PLAN;
  try{if(P0.state)applyState(P0.state);}catch(e){}
  if(P0.theme)document.documentElement.dataset.theme=P0.theme;
  $('#planBox').innerHTML=`<h2>${esc(P0.name)}</h2><p class="small">${esc(U('plan_saved'))} ${new Date(P0.date).toLocaleString()}</p><p>${esc(U('plan_ask'))}</p>
    <p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn2 on" id="planRO">${esc(U('plan_view'))}</button><button class="btn2" id="planED">${esc(U('plan_edit'))}</button></p><p class="small">${esc(U('plan_note'))}</p>`;
  openModal('planModal');setReadonly(true);
  $('#planRO').onclick=()=>{setReadonly(true);$('#planModal').classList.remove('open');};
  $('#planED').onclick=()=>{setReadonly(false);$('#planModal').classList.remove('open');};}

// ---------- controls wiring ----------
function wire(){
  $('#langSel').onchange=e=>{lang=e.target.value;applyLang();chordSync();};
  const ns=$('#netSel');ns.innerHTML=`<option value="">${esc(U('net_none'))}</option>`+Object.keys(A.networks).map(k=>`<option value="${k}">${esc(T(A.networkNames[k]))}</option>`).join('');ns.value=S.net||'';
  ns.onchange=e=>{setNet(e.target.value||null);};
  $('#tabChord').onclick=()=>setPage('chord');$('#tab3d').onclick=()=>setPage('3d');
  $('#expandBtn').onclick=()=>{$('#main').classList.toggle('expanded');setTimeout(resize,0);};
  $('#guideBtn').onclick=openGuide;
  $('#dlBtn').onclick=()=>{if(!READONLY)openDownload();};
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
  $('#tcolSel').value=S.tcol;$('#tcolSel').onchange=e=>{S.tcol=e.target.value;refreshTractColors();recolor();saveHash();};
  wireLesion();
  $('#tOpac').oninput=e=>{S.tOpac=+e.target.value;$('#tOpacV').textContent=Math.round(S.tOpac*100)+'%';applyTractFocus();};
  $('#trNone').onclick=()=>{[...S.shown].forEach(id=>setTractVisible(id,false));renderTractList();saveHash();};
  const allSide=h=>{TR.forEach(t=>{if(t.h===h)setTractVisible(t.id,true);});applyClipping();renderTractList();saveHash();};
  $('#trAllL').onclick=()=>allSide('L');$('#trAllR').onclick=()=>allSide('R');
  $('#trAssoc').onclick=()=>{GROUPS[0][1].forEach(b=>['L','R'].forEach(h=>setTractVisible(b+'_'+h,true)));applyClipping();renderTractList();saveHash();};
  $$('#viewBar [data-pv]').forEach(b=>b.onclick=()=>togglePane(b.dataset.pv));
  $('#pvCenter').onclick=()=>{PANE.follow=true;centerPanes();applyClipping();renderPaneOv();saveHash();};
  $('#undoBtn').onclick=undo;$('#redoBtn').onclick=redo;
  $('#legBtn').onclick=()=>{const l=$('#legend');l.classList.toggle('open');$('#legBtn').classList.toggle('on',l.classList.contains('open'));};
  $$('#layerBar [data-ly]').forEach(b=>b.onclick=()=>{setLayer(b.dataset.ly);const cx=b.dataset.ly==='cortex';$('#secParc').classList.toggle('closed',!cx);$('#secTr').classList.toggle('closed',cx);});
  const cfgOpen=(sec)=>{const p=$('#cfgPanel');if(sec){p.classList.add('open');const d=$('#'+sec);d.open=true;d.scrollIntoView({block:'nearest'});}else p.classList.toggle('open');$('#advBtn').classList.toggle('on',p.classList.contains('open'));};
  $('#advBtn').onclick=()=>cfgOpen();$('#cfgClose').onclick=()=>{$('#cfgPanel').classList.remove('open');$('#advBtn').classList.remove('on');};
  $('#lsMore').onclick=()=>{const o=$('#lsOpts');o.classList.toggle('open');$('#lsMore').classList.toggle('on',o.classList.contains('open'));};
  const hemTog=h=>{const o=h==='L'?'R':'L';if(S.hem[h]&&!S.hem[o])return;S.hem[h]=!S.hem[h];$('#hem'+h).checked=S.hem[h];applyHem();saveHash();};
  $('#hemBtnL').onclick=()=>hemTog('L');$('#hemBtnR').onclick=()=>hemTog('R');
  $('#hemBtnL').textContent=U('left')[0];$('#hemBtnR').textContent=U('right')[0];
  $('#mriOn').onchange=e=>{S.mri=e.target.checked;applyClipping();};
  $('#mriOp').oninput=e=>{S.mriOp=+e.target.value;$('#mriOpV').textContent=Math.round(S.mriOp*100)+'%';sliceGroup.children.forEach(m=>m.material.opacity=S.mriOp);};
  $('#resetBtn').onclick=()=>{location.hash='lang='+lang;location.reload();};
  $('#pngBtn').onclick=()=>{renderer.render(scene,camera);const a=document.createElement('a');a.href=renderer.domElement.toDataURL('image/png');a.download='atlas_3d.png';a.click();};
  $('#closeInfo').onclick=()=>{if(S.sel||S.tract||S.net){S.more=false;renderInfo();}else clearSel();};
  $$('.sec>h3').forEach(h=>h.onclick=()=>h.parentElement.classList.toggle('closed'));
  controls.addEventListener('end',saveHash);
  ['#left','#cfgPanel','#legWrap','#layerBar','#viewBar'].forEach(q=>{const e=$(q);if(!e)return;e.addEventListener('change',()=>saveHash());
    e.addEventListener('click',ev=>{if(ev.target.closest('button,input[type=checkbox]'))setTimeout(saveHash,0);});});
}

// ---------- lesion simulation (expansive lesion, biomechanical model) ----------
const V3=THREE.Vector3;
const LS={on:false,placing:false,type:'intra',p0:null,n:null,depth:25,D:40,shape:'round',ratio:1.6,az:90,el:0,g:1,mass:1,edema:10,swell:true,
  esrc:'b15wm',locked:false,show:true,cav:true,onlyComp:true,compN:0,margin:5,strTh:0.1,E:1.9,nu:0.45,ks:0.5,membr:true,vent:true,ghost:false,heat:false};
const PRESETS={
  gbm:{type:'intra',D:40,shape:'round',ratio:1.3,axis:'normal',mass:0.8,edema:15,swell:true},
  lgg:{type:'intra',D:45,shape:'ovoid',ratio:1.6,axis:'normal',mass:0.3,edema:0,swell:false},
  meta:{type:'intra',D:25,shape:'round',ratio:1.2,axis:'normal',mass:1,edema:20,swell:true},
  meningioma:{type:'extra',D:40,shape:'round',ratio:1.3,axis:'normal',mass:1,edema:6,swell:true}
};
const ESRC={b15wm:1.9,b15gm:1.4,b17:2.7,mre:9.9};
const LCOL={gbm:'#e2574c',lgg:'#a98ad6',meta:'#ef8a3a',meningioma:'#d9b44a',custom:'#e2574c'};
let LG=null, TPd=null, TDISP=null, IMPACT=null;
const ghostObj={};
const VENT={};
function kappa(){return 4*Math.pow(10,2.4*LS.ks);}
function ICin(x,y,z){const m=M.icmask,o=m.origin,d=m.dims;const i=Math.round((x-o[0])/2),j=Math.round((y-o[1])/2),k=Math.round((z-o[2])/2);
  if(i<0||j<0||k<0||i>=d[0]||j>=d[1]||k>=d[2])return false;return ICM[k*d[1]*d[0]+j*d[0]+i]===1;}
let ICM=null;
const NA=64,NE=32;
function lesionGeom(){
  if(!LS.on||!LS.p0){LG=null;return;}
  const n=LS.n.clone().normalize();
  const c=LS.type==='intra'?LS.p0.clone().addScaledVector(n,-LS.depth):LS.p0.clone().addScaledVector(n,2.0);
  const e1=(LS.shape==='round'?n.clone():axisFromAngles()).normalize();
  const hlp=Math.abs(e1.z)<0.9?new V3(0,0,1):new V3(1,0,0);const e2=new V3().crossVectors(e1,hlp).normalize();const e3=new V3().crossVectors(e1,e2).normalize();
  const R=Math.max(0.3,LS.D/2*LS.g);const a1=R,a2=LS.shape==='round'?R:R/LS.ratio,a3=a2;
  const aM=Math.cbrt(a1*a2*a3);const mass=LS.type==='extra'?1:LS.mass;
  const Ve=(LS.swell&&LS.edema>0)?0.10*(Math.pow((aM+LS.edema*LS.g)/aM,3)-1):0;
  const V=mass+Ve;
  const lam=2*LS.nu/(1-2*LS.nu);const k=kappa();const c1=3*lam+2+k;
  // distance to the inner skull along each direction (ray marching in the intracranial mask)
  const bTab=new Float32Array(NA*NE);
  for(let ie=0;ie<NE;ie++){const el=-Math.PI/2+(ie+0.5)*Math.PI/NE,ce=Math.cos(el),se=Math.sin(el);
    for(let ia=0;ia<NA;ia++){const az=(ia+0.5)*2*Math.PI/NA,dx=ce*Math.cos(az),dy=ce*Math.sin(az),dz=se;let t=0;
      while(t<200&&ICin(c.x+dx*t,c.y+dy*t,c.z+dz*t))t+=1;bTab[ie*NA+ia]=Math.max(t,0.5);}}
  let bOut=0;if(LS.type==='extra'){while(bOut<15&&ICin(c.x+n.x*bOut,c.y+n.y*bOut,c.z+n.z*bOut))bOut+=0.5;}
  LG={c,n,e1,e2,e3,a1,a2,a3,aM,V,mass,k,c1,bTab,ed:LS.edema*LS.g,bOut};
}
function bLook(ux,uy,uz){let ia=Math.floor((Math.atan2(uy,ux)/(2*Math.PI)+1)*NA)%NA;let ie=Math.floor((Math.asin(Math.max(-1,Math.min(1,uz)))+Math.PI/2)/Math.PI*NE);if(ie<0)ie=0;if(ie>=NE)ie=NE-1;return LG.bTab[ie*NA+ia];}
function phiL(r,a,b){ // Lamé: elastic sphere (a..b) with elastic support at b; ratio to infinite-medium solution
  if(b<=a+0.5)return 0;const c2=(LG.k-4)/(b*b*b),ratio=c2/LG.c1;const B=1/(1/(a*a)-a*ratio),A=-B*ratio;
  const f=(A*r+B/(r*r))*r*r/(a*a);return f<0?0:f>1?1:f;}
function falxEdge(y){return y>20?30-(y-20)*0.8:(y<-40?30+(y+40)*0.5:30);}
function tent(y){return -5-(y+35)*0.17;}
function membrane(x,y,z){let f=1;const c=LG.c;
  if(Math.abs(c.x)>3&&Math.sign(x)!==Math.sign(c.x)&&Math.abs(x)>1&&z>falxEdge(y))f*=0.2;
  const ci=c.y<-35&&c.z<tent(c.y),pi=y<-35&&z<tent(y);if(ci!==pi)f*=0.3;return f;}
function scaledRho(x,y,z,extra){const L=LG,qx=x-L.c.x,qy=y-L.c.y,qz=z-L.c.z;
  const s1=(qx*L.e1.x+qy*L.e1.y+qz*L.e1.z)/(L.a1+extra),s2=(qx*L.e2.x+qy*L.e2.y+qz*L.e2.z)/(L.a2+extra),s3=(qx*L.e3.x+qy*L.e3.y+qz*L.e3.z)/(L.a3+extra);
  return Math.sqrt(s1*s1+s2*s2+s3*s3);}
function brainSide(x,y,z){if(LS.type!=='extra')return true;const L=LG;return (x-L.c.x)*L.n.x+(y-L.c.y)*L.n.y+(z-L.c.z)*L.n.z<=L.bOut+0.5;}
function footprint(x,y,z){return LG&&scaledRho(x,y,z,0)<1&&brainSide(x,y,z);}
function footPat(){return LS.type==='extra'?'dis':(LS.mass<0.6?'inf':'dsr');}
function footCol(){return {inf:'#b388ff',dsr:'#ef5350',dis:'#ffa726'}[footPat()];}
function inLesion(x,y,z){return LG&&scaledRho(x,y,z,0)<0.97&&brainSide(x,y,z);}
function inEdema(x,y,z){return LG&&LG.ed>0.5&&scaledRho(x,y,z,LG.ed)<1&&brainSide(x,y,z);}
function deformPoint(x,y,z,out,oi){ // returns displacement magnitude (mm)
  const L=LG;if(!L){out[oi]=x;out[oi+1]=y;out[oi+2]=z;return 0;}
  const qx=x-L.c.x,qy=y-L.c.y,qz=z-L.c.z;let r=Math.sqrt(qx*qx+qy*qy+qz*qz);if(r<1e-4)r=1e-4;
  const s1=(qx*L.e1.x+qy*L.e1.y+qz*L.e1.z)/L.a1,s2=(qx*L.e2.x+qy*L.e2.y+qz*L.e2.z)/L.a2,s3=(qx*L.e3.x+qy*L.e3.y+qz*L.e3.z)/L.a3;
  let rho=Math.sqrt(s1*s1+s2*s2+s3*s3);if(rho<1e-6)rho=1e-6;
  const aDir=r/rho, rInc=r*Math.cbrt(rho*rho*rho+L.V)/rho;
  const ux=qx/r,uy=qy/r,uz=qz/r,b=bLook(ux,uy,uz);
  let du=(rInc-r)*phiL(Math.max(r,aDir),aDir,b);
  if(LS.membr)du*=membrane(x,y,z);
  let rN=r+du;const rMin=Math.min(rInc,aDir);if(rN<rMin)rN=rMin;
  if(r<b&&rN>b-0.5)rN=Math.max(r,b-0.5);
  const k=rN/r;out[oi]=L.c.x+qx*k;out[oi+1]=L.c.y+qy*k;out[oi+2]=L.c.z+qz*k;return rN-r;
}
const _d=new Float32Array(3);
function deformInv(x,y,z,out){let px=x,py=y,pz=z;for(let it=0;it<5;it++){deformPoint(px,py,pz,_d,0);px-= _d[0]-x;py-=_d[1]-y;pz-=_d[2]-z;}out[0]=px;out[1]=py;out[2]=pz;}

// --- meshes: lesion, edema, ventricles
const lesGeo=new THREE.SphereGeometry(1,56,36);
const lesMat=new THREE.MeshPhongMaterial({color:0xe2574c,transparent:true,opacity:0.8,shininess:60,specular:0x666666,clippingPlanes:[],side:THREE.FrontSide});
const cavMat=new THREE.LineBasicMaterial({color:0xffb3a8,transparent:true,opacity:0.28,depthWrite:false,clippingPlanes:[]});
const edMat=new THREE.MeshLambertMaterial({color:0x4dd0e1,transparent:true,opacity:0.16,depthWrite:false,clippingPlanes:[],side:THREE.DoubleSide});
const lesMesh=new THREE.Mesh(lesGeo,lesMat),edMesh=new THREE.Mesh(lesGeo,edMat);
const cavLines=new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(1,28,18)),cavMat);cavLines.renderOrder=5;lesMesh.add(cavLines);lesMesh.renderOrder=3;edMesh.renderOrder=4;lesMesh.visible=edMesh.visible=false;scene.add(lesMesh);scene.add(edMesh);
const halfPlane=new THREE.Plane();
function updateLesionMeshes(){
  if(!LG){lesMesh.visible=edMesh.visible=false;return;}
  const L=LG,m=new THREE.Matrix4().makeBasis(L.e1,L.e2,L.e3),q=new THREE.Quaternion().setFromRotationMatrix(m);
  lesMat.color.set(LCOL[lesKind()]);cavMat.color.set(LCOL[lesKind()]).lerp(new THREE.Color('#ffffff'),0.45);
  lesMat.opacity=LS.cav?0.16:0.8;lesMat.depthWrite=!LS.cav;cavLines.visible=LS.cav;lesMat.needsUpdate=true;
  [[lesMesh,0],[edMesh,L.ed]].forEach(([o,e])=>{o.position.copy(L.c);o.quaternion.copy(q);o.scale.set(L.a1+e,L.a2+e,L.a3+e);});
  lesMesh.visible=LS.show;edMesh.visible=LS.show&&L.ed>0.5;
  lesionClip();
}
function lesionClip(){
  const pls=activePlanes().map(a=>a[1]);let extra=[];
  if(LG&&LS.type==='extra'){halfPlane.normal.copy(LG.n).negate();halfPlane.constant=LG.n.dot(LG.c)+LG.bOut;extra=[halfPlane];}
  lesMat.clippingPlanes=pls.concat(extra);cavMat.clippingPlanes=pls.concat(extra);cavMat.needsUpdate=true;edMat.clippingPlanes=pls.concat(extra);lesMat.clipIntersection=false;edMat.clipIntersection=false;
  lesMat.needsUpdate=edMat.needsUpdate=true;
  if(VENT.mat){VENT.mat.clippingPlanes=pls;VENT.mat.clipIntersection=S.wedge;VENT.mat.needsUpdate=true;}
}
function buildVentricles(buf){
  const p16=sec(buf,'vent_pos'),idx=sec(buf,'vent_idx');const pos=new Float32Array(p16.length);for(let i=0;i<p16.length;i++)pos[i]=p16[i]/50;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx),1));g.computeVertexNormals();
  const mat=new THREE.MeshLambertMaterial({color:0x4fa3e0,transparent:true,opacity:0.9,clippingPlanes:[],side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(g,mat);mesh.renderOrder=1;mesh.visible=false;scene.add(mesh);
  Object.assign(VENT,{g,mat,mesh,pos0:pos.slice(),idx:new Uint32Array(idx)});VENT.vol0=meshVolume(pos,VENT.idx);
  ICM=sec(buf,'icmask');
}
function meshVolume(p,f){let v=0;for(let i=0;i<f.length;i+=3){const a=3*f[i],b=3*f[i+1],c=3*f[i+2];
  v+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])-p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c]);}return Math.abs(v/6);}

// --- apply deformation
function deformAll(){
  for(const h of ['L','R']){const d=H[h];if(!d)continue;const pa=d.g.attributes.position.array;
    if(!LG){pa.set(d.pos0);d.disp.fill(0);}else for(let i=0;i<d.n;i++)d.disp[i]=deformPoint(d.pos0[3*i],d.pos0[3*i+1],d.pos0[3*i+2],pa,3*i);
    d.g.attributes.position.needsUpdate=true;d.g.computeVertexNormals();d.g.computeBoundingSphere();}
  if(LG){if(!TPd){TPd=new Float32Array(TP.length);TDISP=new Float32Array(TP.length/3);}for(let k=0;k<TDISP.length;k++)TDISP[k]=deformPoint(TP[3*k],TP[3*k+1],TP[3*k+2],TPd,3*k);}
  if(VENT.g){const pa=VENT.g.attributes.position.array;if(!LG)pa.set(VENT.pos0);else for(let i=0;i<pa.length;i+=3)deformPoint(VENT.pos0[i],VENT.pos0[i+1],VENT.pos0[i+2],pa,i);
    VENT.g.attributes.position.needsUpdate=true;VENT.g.computeVertexNormals();VENT.g.computeBoundingSphere();VENT.mesh.visible=LS.vent&&(!!LG||LS.ventAlways);}
}
let lesRAF=null,lesFull=false;
function lesionUpdate(full){lesFull=lesFull||full;if(lesRAF)return;lesRAF=requestAnimationFrame(()=>{lesRAF=null;const f=lesFull;lesFull=false;lesionDo(f);});}
function lesionDo(full){
  lesionGeom();deformAll();updateLesionMeshes();
  if(LG){S.sep=0;$('#sep').value=0;groups.L.position.x=groups.R.position.x=0;}
  $('#sep').disabled=!!LG;
  if(LG&&S.panes.length&&PANE.follow){centerPanes();renderPaneOv();}
  COMP=LG?computeComp():null;if(LS.onlyComp&&LG){if(!LS.prevShown)LS.prevShown=new Set(S.shown);applyCompVisibility();}
  refreshTractColors();refreshGhosts();recolor();buildArcs();
  if(full){applyClipping();IMPACT=LG?computeImpact():null;
    if(LG&&LS.autoShow){LS.autoShow=false;if(S.shown.size===0&&!LS.onlyComp){IMPACT.tracts.slice(0,6).forEach(t=>{setTractVisible(t.id,true);S.auto.add(t.id);});refreshTractColors();refreshGhosts();renderTractList();}}
    renderInfo();saveHash();}
  updateLesionUI();
}
function refreshGhosts(){
  for(const id in ghostObj)ghostObj[id].visible=false;
  if(!LG||!LS.ghost)return;
  S.shown.forEach(id=>{let o=ghostObj[id];if(!o){const t=TRBYID[id];const segs=[];
      for(let s=t.s0;s<t.s0+t.ns;s++)for(let k=TOFF[s];k<TOFF[s+1]-1;k++)segs.push(TP[3*k],TP[3*k+1],TP[3*k+2],TP[3*k+3],TP[3*k+4],TP[3*k+5]);
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(segs),3));
      o=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x9aa0a6,transparent:true,opacity:0.22,depthWrite:false}));o.renderOrder=1;scene.add(o);ghostObj[id]=o;}
    o.visible=true;});
}

// --- tracts crossing the tumor's vicinity (lesion + edema, min 5 mm)
let COMP=null,COMPF=null;
function compMargin(){return LG&&LG.ed>0.5?LG.ed:LS.margin;}
function computeComp(){
  const L=LG;if(!L||!TPd)return null;const m=compMargin(),th=LS.strTh,mt=Math.max(2*m,15);if(!COMPF||COMPF.length!==TOFF.length-1)COMPF=new Uint8Array(TOFF.length-1);COMPF.fill(0);
  const out=[];let nAll=0,nHit=0,tAll=0;
  TR.forEach(t=>{let n=0,nC=0,maxS=0,pt=null;tAll++;nAll+=t.ns;
    for(let s=t.s0;s<t.s0+t.ns;s++){let hit=false,smax=0,sp=null;
      for(let k=TOFF[s];k<TOFF[s+1];k++){const x=TPd[3*k],y=TPd[3*k+1],z=TPd[3*k+2];
        const fp=footprint(TP[3*k],TP[3*k+1],TP[3*k+2]);
        if(fp||(scaledRho(x,y,z,m)<1&&brainSide(x,y,z)))hit=true;
        if(!fp&&k<TOFF[s+1]-1&&scaledRho(x,y,z,mt)<1&&!footprint(TP[3*k+3],TP[3*k+4],TP[3*k+5])){const l0=Math.hypot(TP[3*k+3]-TP[3*k],TP[3*k+4]-TP[3*k+1],TP[3*k+5]-TP[3*k+2]);
          if(l0>0.3){const st=Math.hypot(TPd[3*k+3]-x,TPd[3*k+4]-y,TPd[3*k+5]-z)/l0-1;if(st>smax){smax=st;sp=k;}}}}
      if(smax>maxS){maxS=smax;pt=new V3(TPd[3*sp],TPd[3*sp+1],TPd[3*sp+2]);}
      if(hit||smax>=th){COMPF[s]=1;n++;if(hit)nC++;}}
    if(n>0){if(!pt||maxS<th){for(let s=t.s0;s<t.s0+t.ns;s++)if(COMPF[s]){const k=TOFF[s]+((TOFF[s+1]-TOFF[s])>>1);pt=new V3(TPd[3*k],TPd[3*k+1],TPd[3*k+2]);break;}}
      nHit+=n;out.push({id:t.id,b:t.b,h:t.h,n,nC,frac:n/(t.ns||1),fracC:nC/(t.ns||1),maxS,pt});}});
  out.sort((a,b)=>(b.frac-a.frac)||(b.maxS-a.maxS));
  out.summary={nT:out.length,tAll,fibPct:100*nHit/Math.max(1,nAll),m,th};
  return out;
}
function applyCompVisibility(){
  const N=LS.compN||1e9;const ids=new Set((COMP||[]).slice(0,N).map(c=>c.id));
  [...S.shown].forEach(id=>{if(!ids.has(id))setTractVisible(id,false);});
  ids.forEach(id=>{if(!S.shown.has(id))setTractVisible(id,true);});
  renderTractList();
}
function setOnlyComp(on){
  LS.onlyComp=on;$('#lsComp').checked=on;
  if(on){if(LG){LS.prevShown=new Set(S.shown);S.auto.clear();}}
  else{if(LS.prevShown){[...S.shown].forEach(id=>setTractVisible(id,false));LS.prevShown.forEach(id=>setTractVisible(id,true));LS.prevShown=null;}renderTractList();}
  lesionUpdate(true);
}

// --- impact on tracts, nodes, ventricles
function computeImpact(){
  const L=LG,res={tracts:[],nodes:[]};
  TR.forEach(t=>{let maxD=0,maxS=0,nL=0,nE=0,nD=0;
    for(let s=t.s0;s<t.s0+t.ns;s++){let fl=false,fe=false,fd=false;
      for(let k=TOFF[s];k<TOFF[s+1];k++){const d=TDISP[k];if(d>maxD)maxD=d;if(d>2)fd=true;const x=TPd[3*k],y=TPd[3*k+1],z=TPd[3*k+2];
        const fp=footprint(TP[3*k],TP[3*k+1],TP[3*k+2]);
        if(!fl&&(fp||inLesion(x,y,z)))fl=true;else if(!fe&&inEdema(x,y,z))fe=true;
        if(k<TOFF[s+1]-1){const l0=Math.hypot(TP[3*k+3]-TP[3*k],TP[3*k+4]-TP[3*k+1],TP[3*k+5]-TP[3*k+2]);
          if(l0>0.3&&!fp&&!footprint(TP[3*k+3],TP[3*k+4],TP[3*k+5])){const l1=Math.hypot(TPd[3*k+3]-x,TPd[3*k+4]-y,TPd[3*k+5]-z);const st=l1/l0-1;if(st>maxS)maxS=st;}}}
      if(fl)nL++;else if(fe)nE++;else if(fd)nD++;}
    const ns=t.ns||1,fL=nL/ns,fE=nE/ns,fD=nD/ns;
    const pat=fL>=0.10?footPat():fE>=0.15?'ede':fD>=0.15?'dis':'ok';
    if(maxD>0.5||nL>0||nE>0)res.tracts.push({id:t.id,b:t.b,h:t.h,maxD,maxS,fL,fE,fD,pat});});
  res.tracts.sort((a,b)=>(b.fL+b.fE)*30+b.maxD-((a.fL+a.fE)*30+a.maxD));
  const nodeStat={};
  for(const h of ['L','R']){const d=H[h];if(!d)continue;const pa=d.g.attributes.position.array;
    for(let i=0;i<d.n;i++){const nd=d.node[i];if(nd===255)continue;const key=NID[nd]+'_'+h;let st=nodeStat[key];if(!st)st=nodeStat[key]={id:key,maxD:0,inL:0,inE:0,n:0};
      st.n++;if(d.disp[i]>st.maxD)st.maxD=d.disp[i];const x=pa[3*i],y=pa[3*i+1],z=pa[3*i+2];
      if(footprint(d.pos0[3*i],d.pos0[3*i+1],d.pos0[3*i+2])||(scaledRho(x,y,z,0)<1.0&&brainSide(x,y,z)))st.inL++;else if(inEdema(x,y,z))st.inE++;}}
  res.nodes=Object.values(nodeStat).filter(s=>s.inL>0||s.inE>0||s.maxD>3).sort((a,b)=>(b.inL*3+b.inE)/b.n*50+b.maxD-((a.inL*3+a.inE)/a.n*50+a.maxD)).slice(0,14);
  const _m=new Float32Array(3);deformPoint(0,2,14,_m,0);res.mls=Math.abs(_m[0]);
  if(VENT.g)res.ventPct=100*(meshVolume(VENT.g.attributes.position.array,VENT.idx)/VENT.vol0-1);
  let dmax=0;for(const h of ['L','R'])if(H[h])for(let i=0;i<H[h].n;i++)if(H[h].disp[i]>dmax)dmax=H[h].disp[i];res.dmax=dmax;
  res.smax=Math.max(0,...res.tracts.map(t=>t.maxS));
  const half=LS.type==='extra'?0.5:1;res.vol=half*4/3*Math.PI*L.a1*L.a2*L.a3/1000;
  res.ved=L.ed>0.5?half*4/3*Math.PI*((L.a1+L.ed)*(L.a2+L.ed)*(L.a3+L.ed)-L.a1*L.a2*L.a3)/1000:0;
  const mu=LS.E/(2*(1+LS.nu)),lc=Math.max(1,L.aM/1.0);res.mu=mu;res.p=mu*(2.5-2/lc-0.5/Math.pow(lc,4));
  return res;
}

// --- MRI slice inside a deformed brain (inverse mapping) + schematic lesion
const _iv=new Float32Array(3);
function lesionPixel(xw,yw,zw,V,o,nx,ny,nz){ // returns [r,g,b,a]
  let val;
  if(inLesion(xw,yw,zw)){const rho=scaledRho(xw,yw,zw,0);const pr=lesKind();
    if(pr==='gbm'||pr==='meta'){return rho>0.8?[245,130,115,255]:[95,55,55,255];}
    if(pr==='meningioma')return [236,206,120,255];
    if(pr==='lgg'){deformInv(xw,yw,zw,_iv);val=sampleV(_iv,V,o,nx,ny,nz);return [Math.min(255,val*0.6+90),Math.min(255,val*0.5+60),Math.min(255,val*0.7+110),255];}
    return [230,90,80,255];}
  deformInv(xw,yw,zw,_iv);val=sampleV(_iv,V,o,nx,ny,nz);
  if(val<=6)return [0,0,0,0];
  if(inEdema(xw,yw,zw))return [val*0.78,val*0.9,Math.min(255,val*1.02+18),255];
  return [val,val,val,255];
}
function sampleV(p,V,o,nx,ny,nz){const i=Math.round(p[0]-o[0]),j=Math.round(p[1]-o[1]),k=Math.round(p[2]-o[2]);if(i<0||j<0||k<0||i>=nx||j>=ny||k>=nz)return 0;return V[k*ny*nx+j*nx+i];}

// --- lesion placement
function smoothNormal(h,vi){const d=H[h],p=d.pos0,nrm=d.g.attributes.normal.array;const x=p[3*vi],y=p[3*vi+1],z=p[3*vi+2];const n=new V3();
  for(let i=0;i<d.n;i++){const dx=p[3*i]-x,dy=p[3*i+1]-y,dz=p[3*i+2]-z;if(dx*dx+dy*dy+dz*dz<225)n.x+=nrm[3*i],n.y+=nrm[3*i+1],n.z+=nrm[3*i+2];}
  n.normalize();const out=new V3(x,y,z).sub(new V3(h==='L'?-30:30,-18,15)).normalize();if(n.dot(out)<0)n.negate();if(n.lengthSq()<0.5)n.copy(out);return n;}
function startPlacing(){if(LS.locked||READONLY)return;LS.placing=true;LS.wasOn=LS.on;LS.on=false;lesionDo(false);renderer.domElement.style.cursor='crosshair';updateLesionUI();}
function placeAt(p){
  if(!p||p.tract||p.node===undefined)return;
  const d=H[p.h];LS.p0=new V3(d.pos0[3*p.v],d.pos0[3*p.v+1],d.pos0[3*p.v+2]);LS.n=smoothNormal(p.h,p.v);
  if(LS.az===90&&LS.el===0)anglesFromVec(LS.n);syncLesionInputs();
  LS.placing=false;LS.on=true;LS.autoShow=true;LS.vent=true;$('#lsVent').checked=true;
  setLayer('subcort');
  lesionUpdate(true);
}
function clearLesion(){if(LS.onlyComp&&LS.prevShown){[...S.shown].forEach(id=>setTractVisible(id,false));LS.prevShown.forEach(id=>setTractVisible(id,true));LS.prevShown=null;renderTractList();}LS.on=false;LS.placing=false;LS.p0=null;hideAuto();IMPACT=null;lesionDo(true);}
function lesKind(){return LS.type==='extra'?'meningioma':(LS.mass<0.6?'lgg':'gbm');}
function axisFromAngles(){const az=LS.az*Math.PI/180,el=LS.el*Math.PI/180;return new V3(Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el));}
function anglesFromVec(v){let az=Math.atan2(v.y,v.x)*180/Math.PI,el=Math.asin(Math.max(-1,Math.min(1,v.z)))*180/Math.PI;
  if(az<0){az+=180;el=-el;}if(az>=180){az-=180;el=-el;}LS.az=Math.round(az);LS.el=Math.round(el);}
let playT=null;
function playGrowth(){if(playT){cancelAnimationFrame(playT);playT=null;return;}const t0=performance.now(),dur=4500;
  const step=()=>{const v=Math.min(1,(performance.now()-t0)/dur);LS.g=v;$('#lsG').value=v;lesionDo(v>=1);if(v<1)playT=requestAnimationFrame(step);else playT=null;};step();}
// --- move the lesion: drag with the mouse, arrow keys in mm
let fullT=null;function lesionMoved(){lesionUpdate(false);clearTimeout(fullT);fullT=setTimeout(()=>lesionUpdate(true),350);}
function nearestSurface(p){let best=null,bd=1e18;for(const h of ['L','R']){const d=H[h];if(!d)continue;const q=d.pos0;
  for(let i=0;i<d.n;i++){const dx=q[3*i]-p.x,dy=q[3*i+1]-p.y,dz=q[3*i+2]-p.z,dd=dx*dx+dy*dy+dz*dz;if(dd<bd){bd=dd;best={h,v:i};}}}return best;}
function moveLesionTo(c){ // c = desired center (intra) or dural anchor (extra), in reference space
  if(LS.type==='intra'){LS.p0=c.clone().addScaledVector(LS.n,LS.depth);}
  else{const ns=nearestSurface(c);if(!ns)return;const d=H[ns.h];const v=new V3(d.pos0[3*ns.v],d.pos0[3*ns.v+1],d.pos0[3*ns.v+2]);
    LS.n=smoothNormal(ns.h,ns.v);LS.p0=c.clone().addScaledVector(LS.n,-c.clone().sub(v).dot(LS.n));}
  lesionMoved();}
function lesionCenterRef(){if(!LS.p0)return null;return LS.type==='intra'?LS.p0.clone().addScaledVector(LS.n,-LS.depth):LS.p0.clone().addScaledVector(LS.n,2);}
function nudgeLesion(dx,dy,dz){const c=lesionCenterRef();if(!c)return;c.x+=dx;c.y+=dy;c.z+=dz;moveLesionTo(LS.type==='intra'?c:c.addScaledVector(LS.n,-2));}
const dragPlane=new THREE.Plane();let dragging=false;const _dp=new V3();
renderer.domElement.addEventListener('pointerdown',ev=>{
  if(!LG||LS.placing||LS.locked)return;const RC=setRay(ev);
  const hit=ray.intersectObject(lesMesh,false)[0];if(!hit)return;
  dragging=true;controls.enabled=false;const dir=new V3();RC.cam.getWorldDirection(dir);dragPlane.setFromNormalAndCoplanarPoint(dir,LG.c);
  const p0=new V3();LS.dragOff=ray.ray.intersectPlane(dragPlane,p0)?LG.c.clone().sub(p0):new V3();renderer.domElement.setPointerCapture(ev.pointerId);ev.stopImmediatePropagation();},true);
renderer.domElement.addEventListener('pointermove',ev=>{
  if(!dragging){if(LG&&!LS.placing){const RC=setRay(ev);
      if(ray.intersectObject(lesMesh,false).length)renderer.domElement.style.cursor='move';}return;}
  const RC=setRay(ev);
  if(ray.ray.intersectPlane(dragPlane,_dp)){const c=_dp.clone().add(LS.dragOff);moveLesionTo(LS.type==='intra'?c:c.addScaledVector(LS.n,-2));}});
renderer.domElement.addEventListener('pointerup',ev=>{if(dragging){dragging=false;controls.enabled=!S.panes.length;downPos=null;ev.stopPropagation();lesionUpdate(true);}},true);
window.addEventListener('keydown',e=>{
  if(!LG||LS.placing||LS.locked)return;const t=e.target;if(t&&(t.tagName==='INPUT'&&t.type!=='checkbox'||t.tagName==='SELECT'||t.tagName==='TEXTAREA'))return;
  const st=e.shiftKey?5:1;const m={ArrowUp:[0,st,0],ArrowDown:[0,-st,0],ArrowLeft:[-st,0,0],ArrowRight:[st,0,0],PageUp:[0,0,st],PageDown:[0,0,-st]}[e.key];
  if(!m)return;e.preventDefault();nudgeLesion(...m);});
// --- report
function patBadge(p){const c={dsr:['#ef5350','r_pat_dsr'],inf:['#b388ff','r_pat_inf'],ede:['#4dd0e1','r_pat_ede'],dis:['#ffa726','r_pat_dis'],ok:['#78909c','r_pat_ok']}[p];
  return `<span class="lvl" style="background:${c[0]}33;color:${c[0]};border:1px solid ${c[0]}">${esc(U(c[1]))}</span>`;}
function lesionReportHTML(full){
  const R=IMPACT;if(!R)return'';
  const kv=(k,v)=>`<div class="kv" style="margin:0"><div class="k">${esc(U(k))}</div><b>${v}</b></div>`;
  let html=`<h2>${esc(U('r_title'))}</h2><div class="sub">${esc(U(LS.type==='intra'?'ls_intra':'ls_extra'))} · Ø ${(LS.D*LS.g).toFixed(0)} mm${LS.shape==='ovoid'?' · '+esc(U('ls_ovoid'))+' '+LS.ratio.toFixed(1)+':1':''}</div>`;
  if(!full)return html+`<div class="row"><button class="btn2" id="lsBack">${esc(U('r_back'))}</button></div>`;
  html+=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">`+
    kv('r_vol',R.vol.toFixed(1)+' ml')+kv('r_edema',R.ved.toFixed(1)+' ml')+kv('r_dmax',R.dmax.toFixed(1)+' mm')+kv('r_mls',R.mls.toFixed(1)+' mm')+
    kv('r_vent',(R.ventPct>=0?'+':'')+(R.ventPct||0).toFixed(1)+' %')+kv('r_strain',(100*R.smax).toFixed(0)+' %')+
    kv('r_press',R.p.toFixed(2)+' kPa · '+(R.p*7.5006).toFixed(0)+' mmHg')+kv('r_mu',R.mu.toFixed(2)+' kPa')+`</div>`;
  const SM=(COMP&&COMP.summary)||{nT:0,tAll:TR.length,fibPct:0,m:compMargin(),th:LS.strTh};
  html+=`<h4>${esc(U('r_comp_title'))}</h4>`;
  html+=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px">`+kv('r_tr_pct',SM.nT+' / '+SM.tAll+' · '+Math.round(100*SM.nT/Math.max(1,SM.tAll))+' %')+kv('r_fib_pct',SM.fibPct.toFixed(1)+' %')+`</div>`;
  html+=`<div class="small" style="margin-bottom:4px">${esc(U(LG&&LG.ed>0.5?'r_zone_ed':'r_zone_mg').replace('{m}',Math.round(SM.m)).replace('{t}',Math.round(100*SM.th)))}</div>`;
  const patOf=id=>{const t=R.tracts.find(x=>x.id===id);return t?t.pat:'ok';};
  html+=(COMP||[]).map(c=>`<div class="conn" data-tract="${c.id}"><span class="sw" style="background:${BCOL[c.b]}"></span>${esc(BN(c.b))} ${c.h==='C'?'':(c.h==='L'?U('left')[0]:U('right')[0])} ${patBadge(patOf(c.id))}<span class="tr"><b>${Math.max(1,Math.round(100*c.frac))} %</b> ${esc(U('r_tr_comp'))}<br>${Math.round(100*c.maxS)} % ${esc(U('r_stretch'))}</span></div>`).join('')||`<span class="small">${esc(U('r_none'))}</span>`;
  html+=`<h4>${esc(U('r_nodes'))}</h4>`;
  html+=R.nodes.length?R.nodes.map(s=>{const p=P[NIDX[baseOf(s.id)]],h=hemiOf(s.id);const fl=s.inL?U(LS.type==='extra'?'r_compressed':'r_inlesion'):s.inE?U('r_inedema'):U('r_displ')+' '+s.maxD.toFixed(1)+' mm';
    return `<div class="conn" data-node="${s.id}" style="display:block"><b>${esc(nodeName(s.id))}</b> <span class="small">· ${esc(fl)}${s.inL||s.inE?' · '+s.maxD.toFixed(1)+' mm':''}</span><br><span class="small">${esc(T(h==='L'?p.fxHI:p.fxHD))}${p.des?' — DES: '+esc(T(p.des)):''}</span></div>`;}).join(''):`<span class="small">${esc(U('r_none'))}</span>`;
  html+=`<div class="note">${esc(U('r_stiff_'+(lesKind()==='meningioma'?'meningioma':'gbm')))}</div>`;
  html+=`<div class="note">${esc(U('r_strain_note'))}</div><div class="note">${esc(U('r_model'))}</div>`;
  return html;
}
function updateLesionUI(){
  const set=(id,t)=>{const e=$(id);if(e)e.textContent=t;};
  set('#lsDV',(LS.D).toFixed(0)+' mm');set('#lsRatioV',LS.ratio.toFixed(1)+':1');set('#lsDepthV',LS.depth.toFixed(0)+' mm');
  set('#lsMassV',Math.round(LS.mass*100)+'%');set('#lsEdemaV',LS.edema.toFixed(0)+' mm');set('#lsEV',LS.E.toFixed(1)+' kPa');set('#lsNuV',LS.nu.toFixed(3));
  set('#lsAzV',LS.az+'°');set('#lsElV',LS.el+'°');
  const k=kappa();set('#lsKV',k<15?U('conf_low'):k<150?U('conf_med'):U('conf_high'));
  $$('.intraOnly').forEach(e=>e.style.display=LS.type==='intra'?'':'none');$$('.ovoidOnly').forEach(e=>e.style.display=LS.shape==='ovoid'?'':'none');
  $$('#lsType button').forEach(b=>b.classList.toggle('on',b.dataset.v===LS.type));$$('#lsShape button').forEach(b=>b.classList.toggle('on',b.dataset.v===LS.shape));
  const pb=$('#lsPlace');if(pb){pb.classList.toggle('on',LS.placing);pb.disabled=!!LS.locked;}
  const lk=$('#lsLock');if(lk){lk.classList.toggle('on',!!LS.locked);lk.innerHTML=LS.locked?'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0"/></svg>':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>';lk.disabled=!LS.on;}
  const ey=$('#lsEye');if(ey){ey.classList.toggle('on',LS.show!==false);ey.disabled=!LS.on;}const cx=$('#lsClear');if(cx)cx.disabled=!LS.on&&!LS.placing;
  const st=$('#lsStatus');if(st)st.textContent=LS.placing?U('ls_placing'):LS.on?(U(LS.type==='intra'?'ls_intra':'ls_extra')+' · Ø '+Math.round(LS.D)+' mm'+(LS.shape==='ovoid'?' · '+U('ls_ovoid'):'')+(LS.locked?' · '+U('ls_locked'):'')+(COMP&&COMP.summary?' · '+COMP.summary.nT+' '+U('ls_ntr')+' ('+Math.round(100*COMP.summary.nT/Math.max(1,COMP.summary.tAll))+' %)':'')):U('ls_none');
}
function syncLesionInputs(){
  $('#lsD').value=LS.D;$('#lsRatio').value=LS.ratio;$('#lsAz').value=LS.az;$('#lsEl').value=LS.el;$('#lsDepth').value=LS.depth;
  $('#lsMass').value=LS.mass;$('#lsEdema').value=LS.edema;$('#lsSwell').checked=LS.swell;$('#lsEsrc').value=LS.esrc;$('#lsE').value=LS.E;$('#lsNu').value=LS.nu;$('#lsK').value=LS.ks;
  $('#lsMembr').checked=LS.membr;$('#lsVent').checked=LS.vent;$('#lsGhost').checked=LS.ghost;$('#lsCav').checked=LS.cav;$('#lsComp').checked=!!LS.onlyComp;$('#lsCompN').value=LS.compN;$('#lsMargin').value=LS.margin;$('#lsMarginV').textContent=LS.margin+' mm';$('#lsStrTh').value=LS.strTh;$('#lsStrThV').textContent=Math.round(LS.strTh*100)+' %';updateLesionUI();
}
function wireLesion(){
  $$('#lsType button').forEach(b=>b.onclick=()=>{LS.type=b.dataset.v;if(LS.type==='extra')LS.mass=1;syncLesionInputs();lesionUpdate(true);});
  $$('#lsShape button').forEach(b=>b.onclick=()=>{LS.shape=b.dataset.v;if(LS.shape==='ovoid'&&LS.n&&LS.az===90&&LS.el===0)anglesFromVec(LS.n);syncLesionInputs();lesionUpdate(true);});
  $('#lsPlace').onclick=()=>{if(LS.placing){LS.placing=false;LS.on=!!LS.p0&&LS.wasOn;renderer.domElement.style.cursor='grab';lesionUpdate(true);}else startPlacing();};
  $('#lsClear').onclick=()=>{if(LS.placing){$('#lsPlace').click();return;}LS.locked=false;clearLesion();};
  $('#lsLock').onclick=()=>{LS.locked=!LS.locked;if(LS.locked)renderer.domElement.style.cursor='grab';updateLesionUI();saveHash();};
  $('#lsEye').onclick=()=>{LS.show=!LS.show;updateLesionMeshes();updateLesionUI();saveHash();};
  const rng=(id,key,f)=>{const el=$(id);el.addEventListener('input',()=>{LS[key]=+el.value;if(f)f();updateLesionUI();if(LS.on)lesionUpdate(false);});el.addEventListener('change',()=>{if(LS.on)lesionUpdate(true);});};
  rng('#lsD','D');rng('#lsRatio','ratio');rng('#lsAz','az',()=>ensurePane('z'));rng('#lsEl','el',()=>ensurePane('x'));rng('#lsDepth','depth');rng('#lsMass','mass');rng('#lsEdema','edema');
  rng('#lsE','E',()=>{LS.esrc='custom';$('#lsEsrc').value='custom';});rng('#lsNu','nu');rng('#lsK','ks');
  $$('#lsAxBtns button').forEach(b=>b.onclick=()=>{const k=b.dataset.ax;if(k==='normal'){if(LS.n)anglesFromVec(LS.n);}else if(k==='ap'){LS.az=90;LS.el=0;}else if(k==='cc'){LS.az=90;LS.el=90;}else{LS.az=0;LS.el=0;}syncLesionInputs();if(LS.on)lesionUpdate(true);});
  $('#lsSwell').onchange=e=>{LS.swell=e.target.checked;lesionUpdate(true);};
  $('#lsEsrc').onchange=e=>{LS.esrc=e.target.value;if(ESRC[LS.esrc])LS.E=ESRC[LS.esrc];$('#lsE').value=LS.E;updateLesionUI();if(LS.on)lesionUpdate(true);};
  $('#lsMembr').onchange=e=>{LS.membr=e.target.checked;lesionUpdate(true);};
  $('#lsVent').onchange=e=>{LS.vent=e.target.checked;LS.ventAlways=e.target.checked&&!LS.on;if(VENT.mesh)VENT.mesh.visible=LS.vent&&(LS.on||LS.ventAlways);};
  $('#lsGhost').onchange=e=>{LS.ghost=e.target.checked;refreshGhosts();};
  $('#lsCav').onchange=e=>{LS.cav=e.target.checked;updateLesionMeshes();};
  $('#lsComp').onchange=e=>setOnlyComp(e.target.checked);
  $('#lsCompN').onchange=e=>{LS.compN=+e.target.value;if(LS.onlyComp)lesionUpdate(true);};
  const cr=(id,key,fmt)=>{const el=$(id);const upd=()=>{$(id+'V').textContent=fmt(LS[key]);};el.addEventListener('input',()=>{LS[key]=+el.value;upd();if(LS.on)lesionUpdate(false);});el.addEventListener('change',()=>{if(LS.on)lesionUpdate(true);});upd();};
  cr('#lsMargin','margin',v=>v+' mm');cr('#lsStrTh','strTh',v=>Math.round(v*100)+' %');
  syncLesionInputs();
}
function lesionHash(){if(!LS.on||!LS.p0)return null;const f=v=>+v.toFixed(2);
  return [LS.type,f(LS.p0.x),f(LS.p0.y),f(LS.p0.z),f(LS.n.x),f(LS.n.y),f(LS.n.z),LS.D,LS.shape,LS.ratio,LS.az+':'+LS.el,LS.depth,LS.g,LS.mass,LS.edema,LS.swell?1:0,LS.E,LS.nu,LS.ks,'v2',LS.membr?1:0,LS.cav?1:0,LS.onlyComp?1:0,LS.locked?1:0,LS.show===false?0:1].join('|');}
function lesionFromHash(s){const a=s.split('|');if(a.length<20)return;
  LS.type=a[0];LS.p0=new V3(+a[1],+a[2],+a[3]);LS.n=new V3(+a[4],+a[5],+a[6]);LS.D=+a[7];LS.shape=a[8];LS.ratio=+a[9];
  const ae=String(a[10]).split(':');if(ae.length===2){LS.az=+ae[0];LS.el=+ae[1];}LS.depth=+a[11];LS.g=+a[12];LS.mass=+a[13];
  LS.edema=+a[14];LS.swell=a[15]==='1';LS.E=+a[16];LS.nu=+a[17];LS.ks=+a[18];LS.membr=a[20]!=='0';if(a.length>21)LS.cav=a[21]!=='0';if(a.length>22)LS.onlyComp=a[22]==='1';if(a.length>23)LS.locked=a[23]==='1';if(a.length>24)LS.show=a[24]!=='0';LS.esrc='custom';LS.on=true;LS.vent=true;}

// ---------- orientation gizmo (replaces the view buttons) ----------
const GZ=$('#gizmo'),gctx=GZ.getContext('2d');let gzHit=[];
const GZAX=[['x',1,'latR','#ef5350'],['x',-1,'latL','#ef5350'],['y',1,'ant','#66bb6a'],['y',-1,'post','#66bb6a'],['z',1,'sup','#42a5f5'],['z',-1,'inf','#42a5f5']];
function gzLabel(ax,sg){const L={es:{x:['I','D'],y:['P','A'],z:['In','S']},en:{x:['L','R'],y:['P','A'],z:['I','S']},fr:{x:['G','D'],y:['P','A'],z:['I','S']},pt:{x:['E','D'],y:['P','A'],z:['I','S']},de:{x:['L','R'],y:['P','A'],z:['I','S']}}[lang]||{};return (L[ax]||['',''])[sg>0?1:0];}
function drawGizmo(){
  const dpr=Math.min(2,window.devicePixelRatio||1),W=120,Hh=120;if(GZ.width!==W*dpr){GZ.width=W*dpr;GZ.height=Hh*dpr;}
  gctx.setTransform(dpr,0,0,dpr,0,0);gctx.clearRect(0,0,W,Hh);
  const cs=getComputedStyle(document.documentElement);gctx.fillStyle=cs.getPropertyValue('--panel')||'#222';gctx.globalAlpha=0.55;gctx.beginPath();gctx.arc(60,60,56,0,Math.PI*2);gctx.fill();gctx.globalAlpha=1;
  const m=new THREE.Matrix4().extractRotation(camera.matrixWorldInverse);
  const items=GZAX.map(([ax,sg,view,col])=>{const v=new THREE.Vector3(ax==='x'?sg:0,ax==='y'?sg:0,ax==='z'?sg:0).applyMatrix4(m);return {x:60+v.x*38,y:60-v.y*38,z:v.z,sg,ax,view,col};}).sort((a,b)=>a.z-b.z);
  gzHit=[];
  items.forEach(it=>{gctx.strokeStyle=it.col;gctx.lineWidth=2;gctx.globalAlpha=it.sg>0?1:0.55;gctx.beginPath();gctx.moveTo(60,60);gctx.lineTo(it.x,it.y);gctx.stroke();
    gctx.beginPath();gctx.arc(it.x,it.y,it.sg>0?11:9.5,0,Math.PI*2);gctx.fillStyle=it.sg>0?it.col:(cs.getPropertyValue('--panel2')||'#333');gctx.fill();gctx.strokeStyle=it.col;gctx.stroke();
    gctx.fillStyle=it.sg>0?'#111':it.col;gctx.font='bold 10px sans-serif';gctx.textAlign='center';gctx.textBaseline='middle';gctx.fillText(gzLabel(it.ax,it.sg),it.x,it.y+0.5);gctx.globalAlpha=1;
    gzHit.push(it);});
}
GZ.addEventListener('click',ev=>{const r=GZ.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top;
  for(let i=gzHit.length-1;i>=0;i--){const it=gzHit[i];if((it.x-x)**2+(it.y-y)**2<=13*13){setView(it.view);return;}}});

// ---------- loop ----------
function loop(){requestAnimationFrame(loop);if(VIEW==='chord')return;tickFlows();if(S.panes.length){renderPanes();return;}controls.update();renderer.setScissorTest(false);renderer.clippingPlanes=[];renderer.render(scene,camera);placeLabels();drawGizmo();}

// ---------- boot ----------
(async function(){
  const q=loadHash();
  $('#sep').value=S.sep;$('#opac').value=S.opac;$('#hemL').checked=S.hem.L;$('#hemR').checked=S.hem.R;
  $$('#modeSeg button').forEach(x=>x.classList.toggle('on',x.dataset.v===S.mode));
  wire();resize();if(S.net)setNet(S.net);if(S.layer==='subcort'){S.connAnat=S.connFunc=false;$('#connAnat').checked=false;$('#connFunc').checked=false;if(!new URLSearchParams(location.hash.slice(1)).get('op'))S.opac=0.2;}else{S.connFunc=true;$('#connFunc').checked=true;}syncLayerUI();
  try{const buf=await decode();buildBrain(buf);}catch(e){$('#loading').innerHTML='Error: '+esc(e.message);console.error(e);return;}
  applyHem();applySep();applyOpac();if(LS.on){LS.autoShow=!location.hash.includes('tracts=');}
  (q.get('tracts')||'').split(',').filter(id=>TRBYID[id]).forEach(id=>setTractVisible(id,true));
  applyLang();applyClipping();
  if(q.get('node')&&NIDX[baseOf(q.get('node'))]!==undefined){if(q.get('tracts'))S.sel=q.get('node');else selectNode(q.get('node'));}
  else if(q.get('tract')&&TRBYID[q.get('tract')]){S.tract=q.get('tract');setTractVisible(S.tract,true);}
  updateAll();applyPanes();if(LS.on){lesionDo(true);}
  $('#loading').style.display='none';setTimeout(()=>{$('#hint').style.opacity='0';$('#hint').style.transition='opacity 1s';},6000);
  loop();
  if(START_VIEW==='chord'||(START_VIEW===null&&/(\/|index\.html)$/.test(location.pathname)))setPage('chord');
  window.__atlas3d={S,H,LS,selectNode,selectTract,setView,setPage,applyClipping,recolor,placeAt,lesionDo,nudgeLesion,togglePane,undo,redo,pickCortexAt:(x,y)=>pickCortex({clientX:x,clientY:y}),getImpact:()=>IMPACT,dbg:{arcHits,HIST:()=>HIST,X:()=>({TP,TPd,TOFF,TR,footprint,scaledRho,brainSide}),cam:()=>camera,hitLes:(x,y)=>{const r=renderer.domElement.getBoundingClientRect();mouse.x=((x-r.left)/r.width)*2-1;mouse.y=-((y-r.top)/r.height)*2+1;ray.setFromCamera(mouse,camera);lesMesh.updateMatrixWorld(true);return [ray.intersectObject(lesMesh,false).length,lesMesh.position.toArray().map(v=>+v.toFixed(1)),lesMesh.matrixWorld.elements.slice(12,15).map(v=>+v.toFixed(1)),ray.ray.origin.toArray().map(v=>+v.toFixed(0)),ray.ray.direction.toArray().map(v=>+v.toFixed(2)),lesGeo.boundingSphere&&lesGeo.boundingSphere.radius];},inLesion,inEdema,scaledRho,brainSide,lesionPixel,LG:()=>LG,MRI:()=>MRI}};
  window.addEventListener('hashchange',()=>location.reload());
  if(window.__PLAN)openPlan();
})();
})();
