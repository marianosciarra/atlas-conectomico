/* Bridge injected into the V23 chord atlas when it runs inside the unified page.
   Adds the Dec-2026 evidence audit (verified refs, new tract rows), a robust citation
   linker, network definition references, corpus-callosum correlates and links to the 3D view. */
(function(){
  const E=__EVP;
  const inFrame=(()=>{try{return window.parent&&window.parent!==window&&typeof window.parent.__atlasGo==='function';}catch(e){return false;}})();
  if(inFrame)document.body.classList.add('embedded');
  // --- references (fix + add) ---
  Object.keys(E.refs).forEach(k=>{REFS[k]=E.refs[k];});
  REF_KEYS.length=0;Object.keys(REFS).sort((a,b)=>b.length-a.length).forEach(k=>REF_KEYS.push(k));
  // --- evidence rows ---
  E.rowReplace.forEach(r=>{const i=TRACT_ROWS.findIndex(x=>x.id===r.id);if(i>=0)TRACT_ROWS[i]=r;else TRACT_ROWS.push(r);ROW_BY_ID[r.id]=r;});
  E.rowAdd.forEach(r=>{if(!ROW_BY_ID[r.id])TRACT_ROWS.push(r);ROW_BY_ID[r.id]=r;});
  Object.keys(E.atlasMap).forEach(k=>{ATLAS_TRACT_MAP[k]=E.atlasMap[k];});
  Object.keys(E.tr).forEach(lg=>{TR[lg]=TR[lg]||{};Object.assign(TR[lg],E.tr[lg]);});
  // --- single-pass citation linker (keys that contain other keys no longer break links) ---
  const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  cite=function(txt){
    if(!txt)return txt;
    const re=new RegExp('('+REF_KEYS.map(reEsc).join('|')+')','g');
    const out=String(txt).replace(re,k=>REFS[k]?'<a class="ref-link" href="'+refUrl(REFS[k])+'" target="_blank" rel="noopener">'+k+'</a>':k);
    return out.replace(/\(([^()]*?class="ref-link"[^()]*?)\)/g,'<span class="ref-par">($1)</span>');
  };
  refUrl=function(r){return r.doi?'https://doi.org/'+r.doi:'https://pubmed.ncbi.nlm.nih.gov/'+r.pmid+'/';};
  // --- UI strings for the additions ---
  const L={
    es:{net_def:'Definición de la red',go3d:'🧠 Ver en la vista 3D',cc_clin:'Correlato clínico del segmento',cc_seg:'Segmento calloso'},
    en:{net_def:'Network definition',go3d:'🧠 Show in the 3D view',cc_clin:'Clinical correlate of the segment',cc_seg:'Callosal segment'},
    fr:{net_def:'Définition du réseau',go3d:'🧠 Voir dans la vue 3D',cc_clin:'Corrélat clinique du segment',cc_seg:'Segment calleux'},
    pt:{net_def:'Definição da rede',go3d:'🧠 Ver na vista 3D',cc_clin:'Correlato clínico do segmento',cc_seg:'Segmento caloso'},
    de:{net_def:'Definition des Netzwerks',go3d:'🧠 In der 3D-Ansicht zeigen',cc_clin:'Klinisches Korrelat des Segments',cc_seg:'Balkensegment'}};
  const Lk=k=>(L[currentLang]||L.es)[k]||L.es[k];
  // --- network card: add definition references ---
  const _net=networkCardHtml;
  networkCardHtml=function(k){return _net(k)+(E.netDef[k]?'<p style="font-size:12px;">'+Lk('net_def')+': '+cite(E.netDef[k])+'</p>':'');};
  // --- node / edge cards: callosal correlate + link to the 3D view ---
  const goBtn=(payload)=>inFrame?'<button class="go3d" data-go=\''+JSON.stringify(payload).replace(/'/g,'&#39;')+'\'>'+Lk('go3d')+'</button>':'';
  function wire(){document.querySelectorAll('#info-card .go3d').forEach(b=>b.onclick=()=>{try{window.parent.__atlasGo(JSON.parse(b.dataset.go));}catch(e){}});}
  const _node=highlightNodeState;
  highlightNodeState=function(data){_node(data);const card=document.getElementById('info-card');
    card.insertAdjacentHTML('beforeend',goBtn({node:data.id}));wire();};
  const _edge=highlightEdgeState;
  highlightEdgeState=function(edge,name){_edge(edge,name);const card=document.getElementById('info-card');
    if(edge.isComisural&&edge.ccSegment){
      card.insertAdjacentHTML('beforeend','<div style="margin-top:12px;padding:10px;border:1px solid var(--border-color);border-radius:6px;font-size:12.5px;"><span class="field-title">'+Lk('cc_seg')+'</span> '+T(edge.ccSegmentName||'')+'<br><span class="field-title" style="margin-top:6px;">'+Lk('cc_clin')+'</span> '+cite(T(edge.ccClinical||''))+' '+cite('(Hofer & Frahm 2006; Gazzaniga 2000)')+'</div>'+tractEvidHtml('Cuerpo Calloso'));
    }
    if(!edge.isFunctional){const s=nodes.find(n=>n.id===edge.source);card.insertAdjacentHTML('beforeend',goBtn({v23tract:edge.tract,h:s?s.hemisphere:'L',node:edge.source}));}
    wire();};
  // --- "Representar en vista 3D": appears only once something is selected or filtered ---
  const REP={es:'🧠 Representar en vista 3D',en:'🧠 Show in the 3D view',fr:'🧠 Représenter en vue 3D',pt:'🧠 Representar na vista 3D',de:'🧠 In der 3D-Ansicht darstellen'};
  function repPayload(){
    if(pinned&&pinned.type==='node')return {node:pinned.data.id};
    if(pinned&&pinned.type==='edge'){const e=pinned.data;return e.isFunctional?{node:e.source}:{v23tract:e.tract,h:(nodes.find(n=>n.id===e.source)||{}).hemisphere||'L',node:e.source};}
    if(activeFilterType==='node'&&activeFilterValue!=='all')return {node:activeFilterValue};
    if(activeFilterType==='network'&&activeFilterValue!=='all')return {net:activeFilterValue};
    if(activeFilterType==='tract'&&activeFilterValue!=='all')return {v23tract:activeFilterValue,all:true};
    if(activeFilterType==='fx'&&activeFilterValue!=='all')return {nodes:nodes.filter(n=>n.fx===activeFilterValue).map(n=>n.id),label:T(activeFilterValue)};
    return null;}
  if(inFrame){
    const gw=document.getElementById('graph-wrapper');const rb=document.createElement('button');rb.id='rep3d';
    rb.style.cssText='position:absolute;top:14px;left:50%;transform:translateX(-50%);z-index:20;display:none;padding:9px 18px;border-radius:20px;border:0;background:#1a73e8;color:#fff;font-weight:700;font-size:13px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35);font-family:var(--font-family)';
    gw.appendChild(rb);
    rb.onclick=()=>{const p=repPayload();if(p)try{window.parent.__atlasGo(p);}catch(e){}};
    setInterval(()=>{const p=repPayload();rb.style.display=p?'block':'none';rb.textContent=REP[currentLang]||REP.es;},300);
  }
  // --- API used by the parent page ---
  window.__focusNode=function(id){const d=nodes.find(n=>n.id===id);if(!d)return;pinned={type:'node',data:d,name:d.name};highlightNodeState(d);};
  window.__setTheme=function(t){const html=document.documentElement;const dark=t==='dark';
    if(dark)html.setAttribute('data-theme','dark');else html.removeAttribute('data-theme');
    const sun=document.getElementById('icon-sun'),moon=document.getElementById('icon-moon');if(sun){sun.style.display=dark?'block':'none';moon.style.display=dark?'none':'block';}
    refreshView();};
  window.__resize=function(){try{myChart.resize();}catch(e){}};
  // the share menu starts open in V23; keep it closed when embedded (its header is hidden)
  if(inFrame){const sm=document.getElementById('shareMenu');if(sm)sm.classList.remove('active');}
  applyDynamicLang();
})();
