"""Keep the school, archive lookup and Seguí 863 gate on the same frontage.
Run after rebuilding the school wings, before the sightline pass.
"""
from geo import output,gzip,json,packed
import sys

def load(k):
    return json.load(gzip.open(output/(k+'.bin')))

def apply():
    data=load('index')
    near=load('-18_2')
    north=load('-19_2')
    for i in (942,25122,36680):
        assert 'DILLON' in data['places'][i][3].upper()
    # Both records represent Seguí 863. Retain the former match as an
    # alias to preserve IDs, row counts and the associated archive record.
    old,=[f for f in north[1] if f[6] in (36680,942)]
    gate,=[f for f in near[1] if f[6] in (36680,942)]
    assert old[10]==gate[10]=='57-065A-005A'
    assert old[2:6]==gate[2:6] and old[7:]==gate[7:]
    old[6]=36680
    gate[6]=942
    gate[:2]=[-27675,3590]
    for f in (old,gate):data['places'][f[6]][6:9]=f[:3]
    for i in (25122,36680):data['redirects'][str(i)]=942
    for k,obj in [('-18_2',near),('-19_2',north),('index',data)]:
        if '--apply' in sys.argv:packed(output/(k+'.bin'),obj)
        else:assert load(k)==obj,k

if __name__=='__main__':apply()
