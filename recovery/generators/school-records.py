import json,urllib.request,time
from pathlib import Path
rows=json.load(open(".geo/sch-loc.json"))
meta={}
for id,*_ in json.load(open("src/school-references.json",encoding="utf8")):
 if id==134:continue
 parts=rows[str(id)][0][10].split('-')
 parts[0]=parts[0].zfill(3)
 k='-'.join(parts)
 try:
  u="https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp="+k
  r=json.loads(urllib.request.urlopen(u,timeout=8).read()[1:-1])
  meta[id]=[k,r[0]['fecha'],r[0]['proveedor']]
 except Exception as e:print(id,str(e),flush=True)
 time.sleep(.74)
Path("scripts/school-records.json").write_text(json.dumps(meta,indent=1,ensure_ascii=False)+'\n',encoding="utf8")
print(len(meta))
