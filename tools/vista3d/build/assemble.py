import json, base64, sys
sys.path.insert(0,'/tmp/v3d/build')
from mapping import PRIMARY, SECONDARY
v=json.load(open('/tmp/v3d/v23data.json')); man=json.load(open('/tmp/v3d/build/manifest.json'))
strings=set()
for p in v['parcels']:
    for k in ('name','fullName','fxHI','fxHD','tract1','tract2','tract3','test','des'):
        if p.get(k): strings.add(p[k])
for l in v['links']: strings.add(l['tract'])
strings|=set(v['lobeNames'].values())|set(v['ccSegmentNames'].values())|{x['t'] for x in v['LVL'].values()}
for r in v['rows']:
    strings|={r['id'],r['anat']}
    for s in ('L','R'):
        if r.get(s): strings|={r[s][0],r[s][1]}
TR={lg:{s:d[s] for s in strings if s in d} for lg,d in v['TR'].items()}

EXTRA={
'DES directa':['Direct DES','SED directe','EED direta','Direkte DES'],
'Parcial (desconexión/DTI/caso)':['Partial (disconnection/DTI/case)','Partielle (déconnexion/DTI/cas)','Parcial (desconexão/DTI/caso)','Partiell (Diskonnektion/DTI/Fall)'],
'Sin datos':['No data','Pas de données','Sem dados','Keine Daten'],
'Hipótesis / campo':['Hypothesis / field','Hypothèse / champ','Hipótese / campo','Hypothese / Feld'],
'Conexión Funcional: Red de Saliencia':['Functional connection: Salience network','Connexion fonctionnelle : réseau de saillance','Conexão funcional: rede de saliência','Funktionelle Verbindung: Salienznetzwerk'],
'Conexión Funcional: Atencional Externa (DAN/VAN)':['Functional connection: External attention (DAN/VAN)','Connexion fonctionnelle : attention externe (DAN/VAN)','Conexão funcional: atencional externa (DAN/VAN)','Funktionelle Verbindung: Externe Aufmerksamkeit (DAN/VAN)'],
'Conexión Funcional: Metanetworking Mentalizing':['Functional connection: Mentalizing meta-network','Connexion fonctionnelle : méta-réseau de mentalisation','Conexão funcional: metarrede de mentalização','Funktionelle Verbindung: Mentalisierungs-Metanetzwerk'],
'Conexión Funcional: Red Sensorio-Motora':['Functional connection: Sensorimotor network','Connexion fonctionnelle : réseau sensorimoteur','Conexão funcional: rede sensório-motora','Funktionelle Verbindung: Sensomotorisches Netzwerk'],
'Conexión Funcional: Control Ejecutivo (ECN)':['Functional connection: Executive control (ECN)','Connexion fonctionnelle : contrôle exécutif (ECN)','Conexão funcional: controle executivo (ECN)','Funktionelle Verbindung: Exekutive Kontrolle (ECN)'],
'Conexión Funcional: Red por Defecto (DMN)':['Functional connection: Default mode network (DMN)','Connexion fonctionnelle : réseau par défaut (DMN)','Conexão funcional: rede de modo padrão (DMN)','Funktionelle Verbindung: Default-Mode-Netzwerk (DMN)'],
}
for k,vals in EXTRA.items():
    for lg,val in zip(['en','fr','pt','de'],vals): TR[lg].setdefault(k,val)
miss={lg:len([s for s in strings if s not in v['TR'][lg]]) for lg in v['TR']}
print('strings',len(strings),'missing per lang',miss)
import evidence, re as _re
EVP=evidence.build(); X=json.load(open('/tmp/v3d/v23/v23x.json'))
REFS=dict(X['REFS'])
for k,r in REFS.items():
    if r.get('doi') and r['doi'] in EVP['pmidOfDoi']: r['pmid']=EVP['pmidOfDoi'][r['doi']]
REFS.update(EVP['refFix']); REFS.update(EVP['refAdd'])
for k,n in EVP['yearNotes'].items():
    if k in REFS: REFS[k]['note']=n
rows=[dict(r) for r in v['rows']]
rep={r['id']:r for r in EVP['rowReplace']}
rows=[rep.get(r['id'],r) for r in rows]+EVP['rowAdd']
for lg in TR:
    TR[lg].update(EVP['tr'][lg])
    for k in ('NET_EVID',):
        for e in X['NET_EVID'].values():
            if e['txt'] in X['TR'][lg]: TR[lg][e['txt']]=X['TR'][lg][e['txt']]
    for nm in X['networkNames'].values():
        if nm in X['TR'][lg]: TR[lg][nm]=X['TR'][lg][nm]
atlas={'parcels':v['parcels'],'links':v['links'],'rows':rows,'refs':REFS,'netEvid':X['NET_EVID'],'networks':X['networks'],'networkNames':X['networkNames'],
 'ccClinical':X['ccSegmentClinical'],'classic':X['CLASSIC'],'fixed':X['FIXED'],'ui2':{lg:{k:X['UI2'][lg][k] for k in ('fix1','fix2','fix3','fix4','net_note','bib_C') if k in X['UI2'][lg]} for lg in X['UI2']},
 'evp':{'date':EVP['date'],'atlasMap':EVP['atlasMap'],'bundleRows':EVP['bundleRows'],'netDef':EVP['netDef'],'yearNotes':EVP['yearNotes'],'nAdd':len(EVP['refAdd']),'nV23':len(X['REFS'])},
'LVL':v['LVL'],'colors':v['colors'],'lobeNames':v['lobeNames'],
 'ccSegmentNames':v['ccSegmentNames'],'TR':TR,'mapping':{'primary':PRIMARY,'secondary':SECONDARY}}
J='/tmp/v3d/js/node_modules/'
three=open(J+'three/build/three.min.js').read(); orbit=open(J+'three/examples/js/controls/OrbitControls.js').read(); ff=open(J+'fflate/umd/index.js').read()
b64=base64.b64encode(open('/tmp/v3d/build/data.bin.gz','rb').read()).decode()
S='/tmp/v3d/src/'
html=open(S+'head.html').read()+open(S+'body.html').read()
STATIC0=html
html+='<script>\n'+three+'\n</script>\n<script>\n'+orbit+'\n</script>\n<script>\n'+ff+'\n</script>\n'
html+='<script>\nconst ATLAS='+json.dumps(atlas,ensure_ascii=False,separators=(',',':'))+';\nconst MANIFEST='+json.dumps(man,separators=(',',':'))+';\nconst DATA_B64="'+b64+'";\n</script>\n'
V=open('/tmp/v3d/v23/v23_original.html',encoding='utf-8').read()
ech=open(J+'echarts/dist/echarts.min.js',encoding='utf-8').read()
V=V.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>','<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script><script>if(!window.QRCode){window.QRCode=function(){};QRCode.CorrectLevel={L:1};}</script>',1)
inj={'refs':REFS,'rowReplace':EVP['rowReplace'],'rowAdd':EVP['rowAdd'],'atlasMap':dict(EVP['atlasMap'],**{'Cuerpo Calloso':['Cuerpo calloso']}),'netDef':EVP['netDef'],'tr':EVP['tr'],'ccTr':{lg:{x:EVP['tr'][lg][x] for x in X['ccSegmentClinical'].values() if x in EVP['tr'][lg]} for lg in EVP['tr']}}
V=V.replace('</head>','<style>body.embedded #header{display:none!important}body.embedded{grid-template-rows:1fr!important;padding:12px!important}.go3d{margin-top:12px;width:100%;padding:8px;border-radius:6px;border:1px solid #1a73e8;background:#1a73e8;color:#fff;font-weight:600;font-size:12.5px;cursor:pointer;font-family:var(--font-family)}</style></head>',1)
_a,_b,_c=V.rpartition('</body>');V=_a+'<script>const __EVP='+json.dumps(inj,ensure_ascii=False)+';</script><script>\n'+open(S+'v23bridge.js',encoding='utf-8').read()+'\n</script></body>'+_c
V=V.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/echarts/5.4.3/echarts.min.js"></script>','<script>'+ech+'</script>',1)

html+='<script>const V23_B64="'+base64.b64encode(V.encode('utf-8')).decode()+'";</script>\n'
html+='<script>const STATIC0='+json.dumps(STATIC0,ensure_ascii=False).replace('</','<\\/')+';</script>\n'
html+='<script>\n'+open(S+'i18n.js').read()+'\n'+open(S+'app.js').read()+'\n</script>\n</body>\n</html>\n'
html=html.replace('</script>\n<script>\n'+orbit,'</script>\n<script>\n'+orbit)  # no-op
open('/tmp/v3d/vista3d.html','w').write(html)
print('size MB',round(len(html.encode())/1e6,2))
