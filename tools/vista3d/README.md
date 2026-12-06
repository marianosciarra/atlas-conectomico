# Vista 3D: reconstrucción de datos

`vista3d.html` es autocontenida: lleva la superficie, la parcelación, los tractos y la RM embebidos (gzip + base64).

## Para regenerarla
1. `pip install hcp_utils nilearn nibabel scipy` (superficie S1200 fs_LR 32k, HCP-MMP 1.0 y MNI152 2009a).
2. Descargar el atlas HCP1065 (Yeh 2022, CC BY-SA 4.0):
   `https://github.com/data-others/atlas/releases/download/hcp1065/hcp1065_avg_tracts_trk.zip`
   (sha256 `344aad4394f18b8926ed5e1bda911ad56e328c6cf75faa45e1302512ad779c67`), descomprimido en `/tmp/hcp1065/x/`.
3. Exportar los datos de V23 a `/tmp/v3d/v23data.json` (parcelas, enlaces, filas de evidencia, traducciones).
4. `python build.py` → `data.bin.gz` + `manifest.json`; `python assemble.py` → `vista3d.html`.

`mapping.py` contiene la correspondencia nodo → áreas HCP-MMP (provisional; ver también `docs/correspondencia_nodos_HCP-MMP.csv`).
Los datos de tractos derivados se redistribuyen bajo CC BY-SA 4.0.

## Simulación de lesión expansiva
`python build_lesion.py` (después de `build.py`) agrega al paquete la malla de ventrículos (plantilla MNI152 2009a) y la máscara intracraneal a 2 mm que usa el modelo para medir la distancia al cráneo en cada dirección.
El modelo está en `src/app.js` (sección `lesion simulation`): campo cercano incompresible + corrección de Lamé con soporte elástico en el cráneo, hoz y tienda como barreras parciales; deformación inversa de la RM para los cortes.
