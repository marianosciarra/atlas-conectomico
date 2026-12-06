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
atlas={'parcels':v['parcels'],'links':v['links'],'rows':v['rows'],'LVL':v['LVL'],'colors':v['colors'],'lobeNames':v['lobeNames'],
 'ccSegmentNames':v['ccSegmentNames'],'TR':TR,'mapping':{'primary':PRIMARY,'secondary':SECONDARY}}
J='/tmp/v3d/js/node_modules/'
three=open(J+'three/build/three.min.js').read(); orbit=open(J+'three/examples/js/controls/OrbitControls.js').read(); ff=open(J+'fflate/umd/index.js').read()
b64=base64.b64encode(open('/tmp/v3d/build/data.bin.gz','rb').read()).decode()
S='/tmp/v3d/src/'
html=open(S+'head.html').read()+open(S+'body.html').read()
html+='<script>\n'+three+'\n</script>\n<script>\n'+orbit+'\n</script>\n<script>\n'+ff+'\n</script>\n'
html+='<script>\nconst ATLAS='+json.dumps(atlas,ensure_ascii=False,separators=(',',':'))+';\nconst MANIFEST='+json.dumps(man,separators=(',',':'))+';\nconst DATA_B64="'+b64+'";\n</script>\n'
html+='<script>\n'+open(S+'i18n.js').read()+'\n'+open(S+'app.js').read()+'\n</script>\n</body>\n</html>\n'
html=html.replace('</script>\n<script>\n'+orbit,'</script>\n<script>\n'+orbit)  # no-op
open('/tmp/v3d/vista3d.html','w').write(html)
print('size MB',round(len(html.encode())/1e6,2))
