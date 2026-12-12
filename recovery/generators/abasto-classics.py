from pathlib import Path
import classics,json,contextlib,io
target=Path('src/classics.json')
raw=target.read_bytes()
data=json.loads(raw)
class TempRoot:
 def __truediv__(self,path):return Path('.geo/abasto-classics.json')
classics.root=TempRoot()
with contextlib.redirect_stdout(io.StringIO()):classics.main()
new=json.load(open('.geo/abasto-classics.json',encoding='utf8'))
print('changed', [k for k in new if new[k]!=data[k]], new['A41']['suppress'])
data['A41']=new['A41']
if target.read_bytes()!=raw:raise ValueError("Classics changed")
target.write_text(json.dumps(data,separators=(',',':')),encoding='utf8')
