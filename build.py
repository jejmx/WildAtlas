from pathlib import Path
import hashlib,sys,zipfile,subprocess,shutil,json
from PIL import Image,ImageDraw
base=Path(__file__).resolve().parent/'src'
work=base.parent/'build'
dest=work/'app'
dest.mkdir(parents=True,exist_ok=False)
for name,expected in [('python-embed.zip','d6ab71980c0be5809f2a0edd991e28d999e7ac971dc3b6da676dc2f80eac41dd'),('webview2.zip','ef128016dd1e51c59178c827ed5b8aa3322c57afa8675d930f8109505542ad74')]:
 p=base.parent/'deps'/name
 if hashlib.sha256(p.read_bytes()).hexdigest()!=expected: raise ValueError(name)
 shutil.copyfile(p,work/name)
def put(name,body):
 p=dest/name
 p.parent.mkdir(parents=True,exist_ok=True)
 p.write_bytes(body)
for p in base.rglob('*'):
 if p.is_file() and p.suffix not in ('.cs','.manifest'):put(p.relative_to(base),p.read_bytes())
with zipfile.ZipFile(work/'python-embed.zip') as z:
 for k in z.namelist():
  if not k.endswith('/') and k!='python313._pth':put('runtime/'+k,z.read(k))
 put('runtime/python313._pth',b'python313.zip\n.\n..\n')
libs=[]
with zipfile.ZipFile(work/'webview2.zip') as z:
 for k in ['Core','WinForms']:
  dll='Microsoft.Web.WebView2.'+k+'.dll'
  libs.append(str(dest/dll))
  put(dll,z.read('lib/net462/'+dll))
 put('WebView2Loader.dll',z.read('runtimes/win-x64/native/WebView2Loader.dll'))
 put('WebView2-LICENSE.txt',z.read('LICENSE.txt'))
icon=Image.new('RGBA',(256,256));d=ImageDraw.Draw(icon)
d.rounded_rectangle((2,2,253,253),radius=54,fill='#103e35')
for sign in [-1,1]:
 for points in [[(0,181),(60,124),(82,66)],[(60,124),(43,78),(45,43)],[(35,148),(15,108)],[(0,180),(20,200),(0,218)]]:
  d.line([(128+sign*x,y) for x,y in points],fill='#d6ecad',width=13,joint='curve')
icon.save(work/'atlas.ico')
common=['C:/Windows/Microsoft.NET/Framework64/v4.0.30319/csc.exe','/nologo','/target:winexe','/platform:x64','/optimize+','/win32manifest:'+str(base/'Atlas.manifest'),'/codepage:65001','/win32icon:'+str(work/'atlas.ico'),'/r:System.Web.Extensions.dll','/r:System.IO.Compression.dll']
subprocess.run([*common,'/out:'+str(dest/'WildAtlas.Update.exe'),str(base/'UpdatePackage.cs'),str(base/'UpdateWorker.cs')],check=True)
exe=dest/'荒野图鉴.exe'
subprocess.run([*common,'/out:'+str(exe),*['/r:'+s for s in libs],str(base/'Updates.cs'),str(base/'UpdatePackage.cs'),str(base/'Atlas.cs'),str(base/'Splash.cs'),str(base/'Data.cs'),str(base/'Beta.cs')],check=True)

print('Built desktop executable',exe)
