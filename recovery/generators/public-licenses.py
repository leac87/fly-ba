import urllib.request as u,pathlib
for name,url in [('Apache-2.0','https://www.apache.org/licenses/LICENSE-2.0.txt'),('CDLA-Permissive-2.0','https://raw.githubusercontent.com/spdx/license-list-data/main/text/CDLA-Permissive-2.0.txt'),('ODbL-1.0','https://raw.githubusercontent.com/spdx/license-list-data/main/text/ODbL-1.0.txt')]:
 try:
  text=u.urlopen(url,timeout=8).read()
  if len(text)>1000 and not text.startswith(b'<'):(pathlib.Path('public')/(name+'.txt')).write_bytes(text)
  print(name,len(text),text[:70])
 except Exception as e:print(e)
