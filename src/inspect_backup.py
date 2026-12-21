import os,sqlite3,json,shutil,math
from pathlib import Path
p=Path(os.environ['ATLAS_BACKUP'])
id=os.environ['ATLAS_PROFILE']
def read(k):return json.loads((p/k).read_text('utf-8-sig'))
v=read('collection.json')
assert v['format']==3 and v['profile']==id and isinstance(v['photos'],dict) and isinstance(v['state']['done'],dict)
assert isinstance(v['notes'],dict)
for k in ['history','learning','species']:
 assert isinstance(read(k+'-'+id+'.json'),dict)
db=p/('coat-'+id+'.sqlite3')
with sqlite3.connect(db.as_uri()+'?mode=ro&immutable=1',uri=True) as con:
 assert con.execute('pragma integrity_check').fetchall()==[('ok',)]
 for table in ('frames','populations','harvests','journal'):
  con.execute('select 1 from '+table+' limit 1')
 frames=con.execute('select count(*) from frames').fetchone()[0]
size=sum(x.stat().st_size for x in p.iterdir() if x.is_file())
assert shutil.disk_usage(os.environ['LOCALAPPDATA']).free>size*2
message=('Snapshots: %d, completed items: %d, photos: %d, total: %.1f MB.'
         if os.environ.get('ATLAS_UI_LANGUAGE')=='en-US'
         else '快照 %d 份，收藏完成 %d 项，照片 %d 张，文件共 %.1f MB。')
print(message%(frames,len(v['state']['done']),len(v['photos']),size/1048576))
