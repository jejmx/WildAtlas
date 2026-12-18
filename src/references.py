import json,hashlib,os
from pathlib import Path
base=Path(__file__).resolve().parent
locations=[base/'reference',base.parent/'本机参考库-v2',Path(os.environ['WILD_ATLAS_DESKTOP'])/'reference']
expected={'minimum.json': '45f7ff58100fc7fd9a0fbaa2e7cc8b07fd18529716eabdcf9444abb0c2e3d1a9', 'catalog.json': '3115bae1de339e860eabdcd31b63d918605a2652628fc5d6acc0d1e6f2317b79', 'rules.json': '785e92eb94b41b65cf8df9b5fe491d0b23cdf281939f5322374a165745d026de', 'game_zh.json': '4847d001dcd4b34cc7dbcf021a3443878069c811b8dec5b126f66fab510209a0', 'levels.json': '900928cbd7afbd319671772bba5da15d31e28a14da867541d1080bab389bde78', 'rarity.json': 'ff96fc48b28a47c62df96dc5de570abc877fff47d1ebcd67c8db6450e18f7b3c', 'distribution.json': '2ee8bf892fc778c7da8935b48276f739bd2d1b96cfde0489ebba0a5b31581a0c', 'reserves.json': '8002b74e79518f39c9995a7a8a49c4cf5147985ccd791b9b2e703a73a3b8cd20', 'wildlifeGroups.json': '87e0c0a96629602ace139615f88eeab966f98fe3d916ebf4fe5892faee675996', 'bookData.json': '9497adfb5f03566245ff0f6cf28f30f1e2f90aba6f8fc67dcaaf323d7541d9b2', 'extraLimits.json': '295d8136b346b02f35527cd74b92f967b5779c65221c41c22db83b67c1944203', 'logFurCodes.json': 'a828a6128f8bfdc713a8c827f33293eae4abf57b2369a3472fc98bcc782102cd', 'mapAliases.json': '286f6b0d120a0fcef4ee91ada099f685256d8c6d74d109519607dd0b3ba56fc2'}
pointer=Path(os.environ['WILD_ATLAS_DESKTOP'])/'library-path.txt'
if pointer.is_file():
 locations.append(Path(pointer.read_text('utf-8-sig').strip()))
def compatible(d):
 try:
  return (d/'sources.json').is_file() and all(hashlib.sha256((d/name).read_bytes()).hexdigest()==sha for name,sha in expected.items())
 except OSError:return False
root=next((d for d in locations if compatible(d)),None)
if not root:
 import sys
 print('参考资料库缺失或校验不符，请选择正确的本机参考库-v2。',file=sys.stderr)
 sys.exit(42)
def readRef(k):
 name=k+'.json'
 file=root/name
 if not file.is_file():raise SystemExit('本机资料缺失 '+name)
 body=file.read_bytes()
 if hashlib.sha256(body).hexdigest()!=expected[name]:raise SystemExit('资料版本或校验不符 '+name)
 return json.loads(body)
