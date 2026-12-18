"""Join hunting logs to unambiguous specimen and population observations."""
from collections import defaultdict
import math,struct,hashlib

def harvests(logs,links,book,research,catalog,local,grade,stamp):
    names=defaultdict(list)
    for name,alias in catalog['aliases'].items():
        names[alias[0]].append(name)
    hits=defaultdict(list)
    for i,k in enumerate(links):
        if k is not None:hits[k].append(i)
    samples=defaultdict(list)
    for y in research['samples']:
        t=research['tracking'].get(y['map'],{})
        if not any(not p['alert'] and p['start']<y['time']<p['end'] for p in t.get('periods',[])):continue
        samples[y['time'],y['name'],y['score'],y['actual']].append(y)
    result=[]
    for key in sorted(logs,key=lambda x:(x[1],x[0],x[2],x[3]),reverse=True):
        raw,t,v,h=key
        score=struct.unpack('<f',raw)[0]
        if not math.isfinite(score) or score<0:continue
        sp=local['speciesId'].get(f'{h:08X}')
        name=names[sp][0] if len(names[sp])==1 else None
        coat=local['furId'].get(f'{v:08X}')
        date=stamp(t)
        matches=samples[date,name,score,coat]
        y=matches[0] if len(matches)==1 else None
        i=hits[key][0] if len(hits[key])==1 else None
        b=book[i] if i is not None else None
        if b and (b[14]!='猎获日志' or b[16] or b[1]!=name):b=None;i=None
        collision=bool(y and b and (y['map']!=b[0] or y['sex']!=b[2]))
        if collision:y=b=i=None
        m=y['map'] if y else b[0] if b else None
        g=y['sex'] if y else b[2] if b else 0
        sexes=catalog['D'].get(sp,{}).get(coat,'')
        valid=bool(name and sexes and (not g or str(g) in sexes))
        rank=grade(name,score) if name else -1
        if valid and coat.startswith('FABLED_'):rank=5
        event_id=hashlib.sha256(raw+struct.pack('<III',t,v,h)).hexdigest()[:32]
        result.append(dict(id=event_id,name=name or '#unknown',map=m,sex=g,time=date,score=round(score,7),rawScore=score,
            actual=coat,valid=valid,rank=rank,spec=i,seed=y['seed'] if y else None,
            pred=y['pred'] if y else None,conflict=collision))
    return result
