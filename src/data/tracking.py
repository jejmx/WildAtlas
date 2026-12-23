"""Derive per-reserve transitions from versioned atlas observations."""
from collections import Counter, defaultdict
from contextlib import closing
from datetime import datetime
from .population_rules import interpret_frame
import json, sqlite3, struct, zlib

def compare(before, after):
    old,new=Counter(map(tuple,before)),Counter(map(tuple,after))
    plus,minus=new-old,old-new
    # Seeds alone are insufficient. Quarantine collisions and changes to a seed's attributes.
    counts=lambda seq:Counter(x[2] for x in seq)
    a,b=counts(before),counts(after)
    def reliable(x):
        return x[2] and a[x[2]]+b[x[2]]==1
    changes=[(sign,x) for sign,delta in [(1,plus),(-1,minus)] for x in delta if reliable(x)]
    return changes,plus.total()+minus.total()-len(changes),minus.total(),plus.total()

def transitions(path,version,extra,current,rules,grade,predict):
    build,updated=version
    if build=='unknown':return {}
    stamp=lambda t:datetime.fromtimestamp(t//10**9).strftime('%Y-%m-%d %H:%M:%S')
    with closing(sqlite3.connect(path)) as db, db:
        db.execute('CREATE TABLE IF NOT EXISTS individual_details(digest TEXT PRIMARY KEY, details BLOB)')
        db.executemany('INSERT OR IGNORE INTO individual_details VALUES(?,?)',extra.items())
        groups=defaultdict(list)
        for m,t,d in db.execute('SELECT reserve,ts,digest FROM frames WHERE build=? AND ts>=? ORDER BY reserve,ts',(build,updated*10**9)):
            groups[m].append((t,d))
        def load(d):
            raw,meta=db.execute('SELECT body,details FROM populations LEFT JOIN individual_details USING(digest) WHERE digest=?',(d,)).fetchone()
            return json.loads(zlib.decompress(raw)),json.loads(zlib.decompress(meta)) if meta else {}
        result={}
        for m,(now,head) in current.items():
            seq=groups[m]
            if not seq:continue
            rollback=seq[-1][0]>now
            seq=[(t,d) for t,d in seq if t<=now]
            times=Counter(t//10**9 for t,d in seq)
            periods=[]
            seen=set()
            prev=None
            for t,d in seq:
                animals,meta=load(d)
                interpret_frame(m, animals)
                if prev:
                    start,prior,old,details=prev
                    changes,unknown,lost,gained=compare(old,animals)
                    alert=''
                    if times[t//10**9]>1 or times[start//10**9]>1:alert='同一秒存在多份快照'
                    elif d!=prior and d in seen:alert='检测到历史种群再次出现，可能发生回档'
                    elif max(lost/max(len(old),1),gained/max(len(animals),1))>=.3:alert='地图个体更替达到 30%，可能重置了种群'
                    else:
                        totals=Counter(x[0] for x in old)
                        gone=Counter(x[0] for sign,x in changes if sign<0)
                        if any(totals[n]>=10 and v>=totals[n]*.8 for n,v in gone.items()):
                            alert='单一物种大量消失，可能发生种群重置'
                    if rollback:alert='当前存档早于已记录的快照，可能发生回档'
                    events=[]
                    if not alert:
                        for sign,(n,g,seed,raw,flag) in changes:
                            score=struct.unpack('<f',bytes.fromhex(raw))[0]
                            rule=rules.get(n,[None,None,{}])[2].get(str(g))
                            fur,rare=predict(rule,seed) if rule and flag==0 else ('待核实',False)
                            weight,level,maximum=(meta if sign>0 else details).get(str(seed),[None,0,0])
                            events.append([m,n,g,5 if flag==1 else grade(n,score),round(score,7),weight,fur,int(rare),seed,level,sign,maximum,score])
                    periods.append(dict(start=stamp(start),end=stamp(t),before=len(old),after=len(animals),
                                        excluded=unknown,alert=alert,events=events))
                prev=t,d,animals,meta
                seen.add(d)
            result[m]=dict(periods=periods,rollback=rollback,now=stamp(now),ambiguous=times[now//10**9]>1)
        return result
