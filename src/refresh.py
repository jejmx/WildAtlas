from pathlib import Path
from bisect import bisect_right
from collections import Counter
import struct,zlib,json,hashlib,datetime,sys,os
out=Path(__file__).resolve().parent
data=out/'data'
desktop=os.environ.get('WILD_ATLAS_DESKTOP')
storage=Path(desktop) if desktop else data
from data.coat_research import collect, pack_snapshot, predict, steam_version
candidates=[Path(x) for x in sys.argv[1:] if not x.startswith('--')]
if not candidates:
 import winreg
 with winreg.OpenKey(winreg.HKEY_CURRENT_USER,r'Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders') as key:
  docs=Path(os.path.expandvars(winreg.QueryValueEx(key,'Personal')[0]))
 candidates=[x for x in (docs/'Avalanche Studios/COTW/Saves').glob('*') if x.name.isdigit() and (x/'trophy_lodges_adf').is_file()]
if not candidates:sys.exit('No save found. Drag your COTW account folder onto Refresh.cmd.')
if len(candidates)>1:
 for i,x in enumerate(candidates):print(i+1,x.name)
 choice=int(input('Select account number: '))
 if not 1<=choice<=len(candidates):sys.exit('Invalid number')
 root=candidates[choice-1]
else:root=candidates[0]
profile=hashlib.sha256(root.name.encode()).hexdigest()[:12]
from refresh_guard import acquire, StableInputs
writer=acquire(storage)
stable=StableInputs(root)
if desktop:
 import shutil,sqlite3
 from contextlib import closing
 storage.mkdir(parents=True,exist_ok=True)
 legacy=out.parent/'data'
 for name in ['history-'+profile+'.json','species-'+profile+'.json','learning-'+profile+'.json','coat-'+profile+'.sqlite3']:
  src,dst=legacy/name,storage/name
  if src.is_file() and not dst.exists():
   tmp=dst.with_suffix('.migrating')
   if name.endswith('.sqlite3'):
    with closing(sqlite3.connect(src.as_uri()+'?mode=ro',uri=True)) as old,closing(sqlite3.connect(tmp)) as new:old.backup(new)
   else:shutil.copyfile(src,tmp)
   tmp.replace(dst)
from references import readRef
from data.population_rules import apply_rules, population_name, medal
H,R=readRef('rules')
level_rules=readRef('levels')['byHash']
def difficulty(bounds,weight,flag):
 if flag==1:return 10
 if not bounds or flag!=0 or not 0<weight<float('inf'):return 0
 return 1+bisect_right(bounds,weight)
u=lambda b,i:struct.unpack_from('<I',b,i)[0]
def read(p):
 b=stable.data[p]
 for i in range(24,80):
  try:
   a=zlib.decompress(b[i:])
   if a[5:9]==b' FDA':return a[5:]
  except zlib.error:pass
 raise ValueError(p.name)
def arr(i,s):
 return range(u(a,i),u(a,i)+u(a,i+8)*s,s)
def stamp(t):return datetime.datetime.fromtimestamp(t).strftime('%Y-%m-%d %H:%M:%S')
def grade(n,s):return medal(R,n,s)
def animal(j):
 sex,w,s,flag,_,seed=struct.unpack_from('<B3xffBB2xI',a,j)
 fur='待核实'
 rare=False
 if flag==1:fur='专属外观待核实'
 elif n in R and (f:=R[n][2].get(str(sex))):
  fur,rare=predict(f,seed)
 frame.append((raw_name,sex,seed,a[j+8:j+12].hex(),flag))
 return [idx,n,sex,5 if flag==1 else grade(n,s),round(s,7),round(w,3),fur,int(rare),seed,difficulty(bounds,w,flag),s,w]
history=storage/('history-'+profile+'.json')
hist=json.loads(history.read_text('utf8')) if history.exists() else {}
def save(p,s):
 temp=p.with_suffix('.tmp')
 temp.write_text(s,'utf8')
 os.replace(temp,p)
rows=[]
from data.tracking import transitions
frames={}
extra={}
current={}
current_maps=set()
build=steam_version()
logs=set()
catalog=readRef('catalog')
apply_rules(H,R,level_rules,catalog,readRef('extraLimits'))
# Companion may list male and female weights in separate rows for one coat.
# Keep both sex-specific classifications and a single shared collection key.
rarities=readRef('rarity')
for species,coats in rarities['bySpecies'].items():
 for coat,sexes in coats.items():
  catalog['D'][species][coat]=''.join(sorted(sexes))
catalog['rarities']=rarities
local=readRef('game_zh')
catalog['oldZ']=catalog['Z']
catalog['oldNames']=catalog['names']
catalog.update(names=local['names'],Z=local['Z'],unverified=local['check'])
alias={v[0]:k for k,v in catalog['aliases'].items()}
alias['MEXICAN_BOBCAT']='Mexican Bobcat'
coatkeys={v:k for k,v in catalog['F'].items()}
learning=storage/('learning-'+profile+'.json')
memory=json.loads(learning.read_text('utf8')) if learning.exists() else {}
matches={}
def snapshot(d):
 global a
 if (d/'hunting_log_adf').exists():
  b=read(d/'hunting_log_adf')
  if b'HuntingLog_2' in b:
   a=b[u(b,u(b,12)+8):]
   for i in list(arr(8,24))+[j for k in arr(24,24) for j in arr(k+8,24)]:
    logs.add((a[i+4:i+8],u(a,i+16),u(a,i+12),u(a,i)))

from data import need_zones
zone_file=root/'found_need_zones_adf'
try:
 discovered=need_zones.discovered(read(zone_file),local['speciesId']) if zone_file in stable.data else None
except (ValueError,struct.error):
 discovered=None
zone_rows=[]
zone_groups=[]

for d in [*sorted((root/'slots').glob('[0-9]')),root]:
 snapshot(d)
 for p in sorted(d.glob('animal_population_*')):
  if not p.name.split('_')[-1].isdigit():continue
  idx=int(p.name.split('_')[-1])
  ts=p.stat().st_mtime_ns
  b=read(p)
  if ts!=p.stat().st_mtime_ns:sys.exit('Population file changed during refresh. Please retry.')
  key=str(idx)+'-'+str(ts)

  a=b[u(b,u(b,12)+8):]
  if not u(a,16):continue
  sizes={}
  i=u(b,20); names=b[u(b,36)+u(b,32):].split(b'\0')
  for _ in range(u(b,16)):
   sizes[names[u(b,i+16)].split(b'_')[0]]=u(b,i+4)
   i+=40+32*u(b,i+36)
  if sizes[b'AnimalData']!=32 or not {b'AnimalData_5',b'AnimalData_3'}.intersection(names):raise ValueError('Unknown animal format')
  stats=[]
  frame=[]
  details={}
  for j in arr(8,sizes[b'AnimalPopulationData']):
   raw_name=H.get(str(u(a,j)),hex(u(a,j)))
   n=population_name(idx,raw_name)
   key_name,limits=level_rules.get(f'{u(a,j):08X}',(None,[]))
   bounds=limits if key_name==raw_name else []
   A=[]
   for g in arr(j+8,sizes[b'AnimalGroupData']):
    members=[animal(k) for k in arr(g+24,32)]
    A.extend(members)
    if d==root and members:
     supported=sizes[b'AnimalGroupData']==48 and bool({b'AnimalGroupData_5', b'AnimalGroupData_3'}.intersection(names))
     route=need_zones.paths(a,g,supported)
     species=catalog['aliases'].get(n,[None])[0]
     points=need_zones.match(discovered,idx,species,route)
     zone_rows.extend([len(zone_groups)]*len(members))
     zone_groups.append(points)
   for row in A:details[row[8]]=(row[5],row[9],len(bounds)+1 if bounds else 0)
   if d==root:rows.extend(A)
   else:
    for x in A:
     matches.setdefault((idx,n,x[2],x[4],x[5]),set()).add(x[6])
   for sex in (1,2):
    B=[x for x in A if x[2]==sex]
    counts=Counter(x[9] for x in B)
    stats.append([n,sex,len(B),*[sum(x[3]==v for x in B) for v in [4,3,5]],sum(x[7] for x in B),[counts[v] for v in range(11)]])
  hist[key]=[idx,stamp(ts/10**9),stats]
  if frame and ts//10**9>=build[1]:
   if d==root and build[0]!='unknown':current_maps.add(idx)
   digest,body=pack_snapshot(frame)
   frames[idx,ts,digest]=body
   extra[digest]=zlib.compress(json.dumps(details).encode(),3)
   if d==root:current[idx]=(ts,digest)
b=read(root/'trophy_lodges_adf')
assert b'trophyAnimal_9' in b
a=b[u(b,u(b,12)+8):]
# Only a unique log pair establishes a trophy type. Population IDs use another namespace.
from collections import defaultdict
reserves=readRef('reserves')
catalog['reserves']={i:v[1] for i,v in reserves.items()}
catalog['distribution']=readRef('distribution')['species']
typefile=storage/('species-'+profile+'.json')
history_ids=json.loads(typefile.read_text('utf8')) if typefile.exists() else {}
evidence=defaultdict(set)
for code,ids in history_ids.items():
 evidence[code].update(ids)
habitat=defaultdict(set)
samples=defaultdict(list)
for m,n,g,_,score,w,*rest in rows:
 habitat[m].add(n)
 samples[n,g].append((score,w))
def compatible(n,score,rank,failed):
 # Settlement is only a cross-check. Never assign the rating from it.
 rating=grade(n,score)
 return 0<=rank<=4 and rating>=0 and max(0,rating-int(bool(failed)))==4-rank

from data.difficulty_samples import specimen_fields, collect_difficulty
specimen_data=[]
pending=[]
loglinks=[]
for i,stored in [(i+16,1) for i in arr(8,120)]+[(i,0) for i in arr(24,104)]:
 specimen_data.append(specimen_fields(a,i))
 code=format(u(a,i),'x')
 s=struct.unpack_from('<f',a,i+56)[0]
 w=struct.unpack_from('<f',a,i+8)[0]
 m,g,rank,failed=u(a,i+64),1 if a[i+5] else 2,u(a,i+20),a[i+52]
 links=[x for x in logs if x[0]==a[i+56:i+60] and abs(x[1]-u(a,i+48))<=90]
 loglinks.append(links[0] if len(links)==1 else None)
 pairs=[x[2:] for x in links]
 hkey=f'{pairs[0][1]:08X}' if len(pairs)==1 else ''
 vkey=f'{pairs[0][0]:08X}' if len(pairs)==1 else ''
 n=alias.get(local['speciesId'].get(hkey))
 if n and (not habitat[m] or n in habitat[m]) and compatible(n,s,rank,failed):
  evidence[code].add(hkey)
 pending.append(([m,n,g,-1,round(s,7),round(w,3),a[i+4],stored,stamp(u(a,i+48)),rank,code],s,failed,hkey,vkey,len(pairs)))

def candidates_for(x,s):
 m,_,g,_,_,w=x[:6]
 if not habitat[m] or not habitat[m].issubset(R) or w<=0 or s<=0:return []
 result=[]
 for name in sorted(habitat[m]):
  # Nearby individuals are supporting evidence, never a permanent type mapping.
  near=[score for score,kg in samples[name,g] if abs(kg-w)<=w*.08]
  if near and min(near)*.92<=s<=max(near)*1.08:
   result.append((name,len(near)))
 return result

def identify(x,s,failed,hkey,pair_count):
 m,n,g,_,_,w=x[:6]
 ids=evidence[x[10]]
 known={alias[local['speciesId'][h]] for h in ids if local['speciesId'].get(h) in alias}
 if pair_count>1:return None,'待核实','多条日志同时匹配'
 if hkey and not n:return None,'待核实','日志物种编号未收录'
 if len(known)>1 or (n and known and n not in known):return None,'待核实','同一类型码对应多个物种'
 if n or known:
  name=n or next(iter(known))
  if habitat[m] and name not in habitat[m]:return None,'待核实','日志物种与本地地图种群不符'
  src='猎获日志' if n else '同码日志'
  return name,src,'原始评分相同，时间差在 90 秒内' if n else '同一标本类型码有唯一日志物种'
 near=candidates_for(x,s)
 if len(near)==1 and near[0][1]>=3:
  name,count=near[0]
  if not compatible(name,s,x[9],failed):return None,'待核实','种群推定与结算记录不符'
  return name,'种群推定',f'本地图仅一个物种符合。各地图有 {count} 只同性别、体重相近的样本支持核对'
 if len(near)>1:
  labels=[local['names'].get(catalog['aliases'].get(k,[None])[0],k) for k,count in near]
  return None,'待核实','候选为'+'、'.join(labels)
 return None,'待核实','缺少可唯一核对的日志或种群样本'

book=[]
inferred=defaultdict(set)
def group(x):return '-'.join([x[10],str(x[2]),str(x[6])])
def valid_coat(x,label):
 species=catalog['aliases'].get(x[1],[None])[0]
 return str(x[2]) in catalog['D'].get(species,{}).get(catalog['F'].get(label,label),'')
resolved=[identify(x,s,failed,hkey,count) for x,s,failed,hkey,vkey,count in pending]
per_code=defaultdict(set)
for (x,*_), (name,source,why) in zip(pending,resolved):
 if name:per_code[x[10]].add(name)
for (x,s,failed,hkey,vkey,count),(n,source,why) in zip(pending,resolved):
 if len(per_code[x[10]])>1:
  n,source,why=None,'待核实','同一标本类型码有不同的物种判断'
 x[1]=n or '#'+x[10]
 x[3]=grade(n,s) if n else -1
 warning=bool(n and not compatible(n,s,x[9],failed))
 if warning:why+='。评分与结算不符，请核对'
 label=origin=''
 ident=hashlib.sha256(str([group(x),x[8],x[4]]).encode()).hexdigest()[:24]
 if n and not warning:
  fk=local['furId'].get(vkey)
  pool=matches.get(tuple(x[:3]+x[4:6]),set())
  if fk and valid_coat(x,fk):
   label,origin=coatkeys.get(fk,fk),'日志文本 ID 配对'
  elif len(pool)==1 and valid_coat(x,next(iter(pool))):
   label,origin=next(iter(pool)),'备份比对'
  elif ident in memory and valid_coat(x,memory[ident][1]) and (len(memory[ident])<3 or memory[ident][2]==n) and source!='种群推定':
   label,origin=memory[ident][1],'历史匹配'
  if label and source!='种群推定':
   inferred[group(x)].add(label)
   memory[ident]=[group(x),label,n]
 x.extend([label,origin,vkey,source,why,warning,failed,s])
 book.append(x)
for x in book:
 pool=inferred[group(x)]
 if not x[11] and x[14]=='同码日志' and not x[16] and len(pool)==1 and valid_coat(x,next(iter(pool))):
  x[11:13]=[next(iter(pool)),'同类外观推算']
stable.verify()
research=collect(storage/('coat-'+profile+'.sqlite3'),frames,logs,catalog,local,R,build)
print('coat research',build[0],research['frames'],research['logs'],len(research['samples']),research['skipped'])
research['tracking']=transitions(storage/('coat-'+profile+'.sqlite3'),build,extra,current,R,grade,predict)
from data.harvest import harvests
import sqlite3
from contextlib import closing
with closing(sqlite3.connect(storage/('coat-'+profile+'.sqlite3'))) as db:
 with db:
  db.execute('CREATE TABLE IF NOT EXISTS journal(score BLOB,ts INTEGER,coat INTEGER,species INTEGER,PRIMARY KEY(score,ts,coat,species))')
  db.executemany('INSERT OR IGNORE INTO journal VALUES(?,?,?,?)',sorted(logs))
  db.execute('INSERT OR IGNORE INTO journal SELECT score,ts,coat,species FROM harvests')
  logs.update(db.execute('SELECT score,ts,coat,species FROM journal'))
  research['hunts']=harvests(logs,loglinks,book,research,catalog,local,grade,stamp)
  research['difficultySamples']=collect_difficulty(db,specimen_data,book,research['hunts'],build[0])
from data import missions
from data.coat_research import steam_libraries
from data import achievements
libraries=steam_libraries()
archives=[p/'steamapps/common/theHunterCotW/archives_win64' for p in libraries]
known={v[0] for v in catalog['aliases'].values() if v}
research['achievements']=achievements.collect(root.name,libraries)
achievement_file=root/'achievements_progress_missiondata_adf'
if research['achievements'] and achievement_file in stable.data:
 try:
  achievements.attach_goals(research['achievements'],read(achievement_file),archives,known)
 except achievements.ERRORS:
  pass  # Steam status remains available without the optional in-game counters.
mission_file=root/'missions_missiondata_adf'
if mission_file in stable.data:
 try:
  research['missions']=missions.collect(read(mission_file),archives,known)
 except missions.ERRORS:
  research['missions']=None
assert len(zone_rows)==len(rows)
research['zones']={'rows':zone_rows,'groups':zone_groups}
research['desk']=[H,level_rules,readRef('minimum')]
research['caps']={name:len(limits)+1 for name,limits in level_rules.values() if limits}
for variants in catalog['populationVariants'].values():
 for raw_name,variant in variants.items():
  if raw_name in research['caps']:research['caps'].setdefault(variant,research['caps'][raw_name])
research['tables']={n:v[2] for n,v in R.items()}
research['currentMaps']=sorted(current_maps)
save(typefile,json.dumps({k:sorted(v) for k,v in evidence.items() if v}))
print('estimated coats',sum(bool(x[11]) for x in book))
print('rows',len(rows),'trophies',len(book),'unknown',set(x[1] for x in rows if x[1] not in R))
print('types',set((x[1],x[0]) for x in book))
# Correct labels in older aggregate-only snapshots without inventing new medal counts.
history_view=[[m,t,[[population_name(m,x[0]),*x[1:]] for x in stats]] for m,t,stats in hist.values()]
payload=[rows,book,sorted(history_view,key=lambda x:x[1]),{n:v[:2]+[{g:list(dict.fromkeys(name for name,w in f['entries'])) for g,f in v[2].items()}] for n,v in R.items()},profile]
from data.local_refresh import config,launch
multi=len(candidates)>1 or '--multi' in sys.argv
button={} if desktop else config(out,profile,multi)
page=out/('荒野图鉴.html' if not multi else '荒野图鉴-'+profile+'.html')
translations=json.loads((data/'en-US.json').read_text('utf8'))
i18n=(data/'i18n.js').read_text('utf8').replace('/*EN_TEXT*/',json.dumps(translations,ensure_ascii=False).replace('<',r'\u003c'))
html=(data/'view.html').read_text('utf8').replace('/*I18N*/',i18n).replace('/*LEVELS*/',(data/'levels.js').read_text('utf8')).replace('/*ATLAS*/',(data/'atlas.js').read_text('utf8')).replace('/*CATALOG*/',json.dumps(catalog,ensure_ascii=False)).replace('/*DATA*/',json.dumps(payload,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c'))
html=html.replace('/*COAT_RESEARCH*/',(data/'coat.js').read_text('utf8')).replace('/*COAT_DATA*/',json.dumps(research,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c'))
html=html.replace('/*TARGETS*/',(data/'targets.js').read_text('utf8'))
html=html.replace('/*ACHIEVEMENTS*/',(data/'achievements.js').read_text('utf8'))
html=html.replace('/*MISSIONS*/',(data/'missions.js').read_text('utf8'))
html=html.replace('/*NEED_ZONES*/',(data/'need_zones.js').read_text('utf8'))
html=html.replace('/*TRACK*/',(data/'track.js').read_text('utf8'))
html=html.replace('/*HUNTS*/',(data/'hunts.js').read_text('utf8'))
html=html.replace('/*BUTTON*/',(data/'button.js').read_text('utf8')).replace('/*BUTTON_CONFIG*/',json.dumps(button))
notes=(data/'release-notes.txt').read_text('utf-8-sig').strip()
html=html.replace('/*RELEASE_NOTES*/',json.dumps(notes,ensure_ascii=False).replace('<',r'\u003c'))
if desktop:
 site=storage/'site'
 site.mkdir(exist_ok=True)
 page=site/'index.html'
 from observations import update
 observed=update(storage,profile,build[0],[row for row in logs if build[0]!='unknown' and row[1]>=build[1]])
 html=html.replace('/*OBSERVATIONS*/',json.dumps(observed))
 for k in ['mapAliases','wildlifeGroups','bookData','extraLimits','logFurCodes']:
  html=html.replace('/*REF_'+k+'*/',json.dumps(readRef(k)).replace('<',r'\u003c'))
save(history,json.dumps(hist))
save(learning,json.dumps(memory))
save(page,html)
if '--open' in sys.argv or '--serve' in sys.argv:launch(out,root,multi,button)
if '--open' in sys.argv:os.startfile(page)
