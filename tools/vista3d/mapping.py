# Correspondencia nodo del Atlas -> areas HCP-MMP v1.0 (Glasser et al., Nature 2016).
# Primera area de cada nodo = asignacion primaria (color). "sec" = asignaciones secundarias (solapamiento conceptual).
# M1 y S1 se subdividen somatotopicamente por coordenadas (ver somato()).
PRIMARY = {
 'M1_*':   ['4'],
 'S1_*':   ['3a','3b','1','2'],
 'PMd':    ['6a','6d'],
 'PMv':    ['6v','6r','55b'],
 'AMS':    ['6mp'],
 'pre_AMS':['6ma','SCEF','SFL'],
 'COF':    ['FEF','PEF'],
 'CPFDL':  ['46','9-46d','a9-46v','p9-46v','8C','8Av','8Ad','8BL','9p','9a','i6-8','s6-8'],
 'CPFVL':  ['IFJa','IFJp','IFSa','IFSp','a47r','p47r'],
 'BA44':   ['44'],
 'BA45':   ['45'],
 'BA47':   ['47l'],
 'CPFR':   ['10d','a10p','p10p','10pp'],
 'CPFm':   ['8BM','9m'],
 'CPFVM':  ['10r','10v'],
 'COFl':   ['11l','13l','47s','47m'],
 'COFm':   ['OFC'],
 'CFB':    ['pOFC'],
 'OPF':    ['43','FOP1','FOP2'],
 'OF':     ['FOP3','FOP4','FOP5'],
 'Ida':    ['AVI'],
 'Iva':    ['AAIC'],
 'Ip':     ['PoI2','Ig'],
 'GIC':    ['MI'],
 'GIL':    ['PoI1'],
 'OT':     ['52','PI'],
 'A1':     ['A1'],
 'A2':     ['MBelt','LBelt','PBelt','RI'],
 'PT':     ['PSL'],
 'GTS':    ['A4','A5','STGa','TA2','STV','STSda','STSdp','TPOJ1'],
 'GTM':    ['STSva','STSvp','TE1a','TE1m','TE1p'],
 'GTI':    ['TE2a','TE2p','PHT','PH'],
 'GF':     ['FFC','VVC','TF'],
 'PolT':   ['TGd','TGv'],
 'EC':     ['EC'],
 'PRC':    ['PeEc'],
 'PHG':    ['PHA1','PHA2','PHA3','PreS','H'],
 'CPir':   ['Pir'],
 'SPL_Ant':['5L','5m','5mv','7AL','7PC'],
 'SPL_Post':['7PL','MIP','VIP','LIPd','LIPv','IPS1','V6A'],
 'IPL_Ant':['PF','PFt','PFop','PFm','AIP','IP1','IP2'],
 'IPL_Post':['PGi','PGs','PGp','IP0','TPOJ2'],
 'OP':  ['OP1','OP2-3','OP4','PFcm'],
 'PCUN':   ['7Pm','7m','7Am','POS2','PCV'],
 'V1':     ['V1'],
 'V2':     ['V2'],
 'V3':     ['V3','V3A','V3B','V3CD','V7'],
 'V4':     ['V4','V8'],
 'V5':     ['MT','MST','FST','V4t'],
 'LOC':    ['LO1','LO2','LO3','PIT','TPOJ3'],
 'GL':     ['VMV1','VMV2','VMV3'],
 'CUN':    ['V6','DVT','POS1'],
 'sgACC':  ['25','s32'],
 'rACC':   ['a24','p32','d32'],
 'dACC':   ['p24','a24pr','a32pr','p32pr','33pr'],
 'MCC':    ['p24pr','24dd','24dv','23c'],
 'PCC':    ['23d','d23ab','v23ab','31pv','31pd','31a'],
 'RSC':    ['RSC','ProS'],
}
SECONDARY = {
 'GIC': ['AVI'], 'GIL': ['PoI2','Ig'], 'Ip': ['PoI1'], 'PT': ['LBelt'],
 'COFm': ['10v'], 'CPFVM': ['OFC'],
}
def somato(area, x, z):
    """Subdivision somatotopica aproximada de M1 (4) y S1 (3a,3b,1,2) sobre la superficie pial MNI.
    Pierna: lobulillo paracentral/borde medial (|x|<18). Rostro: z<42. Mano: 42<=z<63. Tronco: z>=63 lateral."""
    ax = abs(x)
    if ax < 18: return 'Pierna'
    if z < 42: return 'Rostro'
    if z < 63: return 'Mano'
    return 'Tronco'
