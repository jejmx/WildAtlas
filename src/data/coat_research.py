"""Read-only observations from refresh.py. Only the atlas database is writable."""
from bisect import bisect_left
from collections import Counter, defaultdict
from contextlib import closing
from datetime import datetime
import hashlib
import json
import math
import os
from pathlib import Path
import re
import sqlite3
import struct
import zlib
from .population_rules import interpret_frame


def steam_libraries():
    # Respect a portable installation. Never record library paths or Steam user IDs.
    paths = []
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r'Software\Valve\Steam') as key:
            paths.append(Path(winreg.QueryValueEx(key, 'SteamPath')[0]))
    except (ImportError, OSError):
        pass
    for path in list(paths):
        try:
            vdf = (path/'steamapps/libraryfolders.vdf').read_text('utf8')
            paths.extend(Path(p.replace('\\\\','\\')) for p in re.findall(r'"path"\s+"([^"]+)"', vdf))
        except (OSError, UnicodeError):
            pass
    paths.extend(Path(f'{d}:/SteamLibrary') for d in 'CDEFG' if os.name=='nt')
    return list(dict.fromkeys(paths))


def steam_version():
    builds = set()
    for path in steam_libraries():
        try:
            text = (path/'steamapps/appmanifest_518790.acf').read_text('utf8')
            build, updated = [re.search(r'"'+k+r'"\s+"(\d+)"',text,re.I) for k in ('buildid','LastUpdated')]
            if build and updated:
                builds.add((build[1],int(updated[1])))
        except (OSError, UnicodeError):
            continue
    return builds.pop() if len(builds)==1 else ('unknown',0)


def predict(table, seed):
    roll = ((seed*214013 + 2531011) >> 16) & 32767
    slot = (roll * table['total']) >> 15
    for label, weight in table['entries']:
        if slot < weight:
            return label, weight / table['total'] < .003
        slot -= weight
    return '待核实', False


def pack_snapshot(animals):
    # Stable order makes copied slots with identical populations cheap to store.
    raw = json.dumps(sorted(animals), separators=(',', ':')).encode()
    return hashlib.sha256(raw).hexdigest(), zlib.compress(raw, 3)


def collect(path, frames, logs, catalog, local, rules, version):
    build, updated = version
    # Store raw observations. Re-evaluate predictions after rule changes.
    rev = hashlib.sha256(json.dumps({n:v[2] for n,v in rules.items() if n!="Wild Hog" or v[2]},
                                 sort_keys=True).encode()).hexdigest()[:10]
    with closing(sqlite3.connect(path)) as db, db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS populations (digest TEXT PRIMARY KEY, body BLOB);
        CREATE TABLE IF NOT EXISTS frames (
          build TEXT, reserve INTEGER, ts INTEGER, digest TEXT,
          PRIMARY KEY(build,reserve,ts,digest));
        CREATE TABLE IF NOT EXISTS harvests (
          build TEXT, score BLOB, ts INTEGER, coat INTEGER, species INTEGER,
          PRIMARY KEY(build,score,ts,coat,species));
        """)
        for (reserve, ts, digest), body in frames.items():
            if ts//10**9 < updated:
                continue
            db.execute('INSERT OR IGNORE INTO populations VALUES(?,?)',(digest,body))
            db.execute('INSERT OR IGNORE INTO frames VALUES(?,?,?,?)',(build,reserve,ts,digest))
        db.executemany('INSERT OR IGNORE INTO harvests VALUES(?,?,?,?,?)',
                       ((build,b,t,v,h) for b,t,v,h in logs if t>=updated))
        stored = db.execute('SELECT score,ts,coat,species FROM harvests WHERE build=? AND ts>=?',
                            (build,updated)).fetchall()
        by_map = defaultdict(list)
        for m,t,d in db.execute('SELECT reserve,ts,digest FROM frames WHERE build=? AND ts>=? ORDER BY ts',
                                (build,updated*10**9)):
            by_map[m].append((t//10**9,d))

        def load(digest):
            body = db.execute('SELECT body FROM populations WHERE digest=?',(digest,)).fetchone()[0]
            return json.loads(zlib.decompress(body))

        paired, skipped = pair(by_map, load, stored, catalog, local, rules)
        return dict(build=build, revision=rev, samples=paired, skipped=skipped,
                    frames=sum(map(len,by_map.values())), logs=len(stored))


def pair(by_map, load, logs, catalog, local, rules):
    """Check all possible maps. Never choose an individual based on predicted colour."""
    aliases = defaultdict(list)
    for n, (key,*_) in catalog['aliases'].items():
        aliases[key].append(n)
    events = defaultdict(list)
    skipped = Counter()
    for raw,t,v,h in sorted(set(logs),key=lambda x:(x[1],x[0],x[2],x[3])):
        key = local['speciesId'].get(f'{h:08X}')
        score = struct.unpack('<f',raw)[0]
        if len(aliases[key])!=1 or not math.isfinite(score) or score<=0:
            skipped['invalid']+=1
            continue
        events[aliases[key][0],raw.hex()].append((t,v,key))

    # Keep only the score matches and seed sightings needed to check disappearances.
    possible = defaultdict(list)
    ambiguous = set()
    for m, frames in by_map.items():
        times = [t for t,d in frames]
        if not times:
            continue
        before = defaultdict(list)
        for k,entries in events.items():
            for t,v,key in entries:
                i = bisect_left(times,t)
                if i:
                    before[i-1].append((k,t))
        if not before:
            continue
        # Scan backwards so a reappearance, including a restored save, vetoes the match.
        later = set()
        next_species = set()
        duplicates = Counter(times)
        for i in range(len(frames)-1,min(before)-1,-1):
            ts,digest = frames[i]
            animals = interpret_frame(m, load(digest))
            if i in before:
                hits = defaultdict(list)
                seeds = Counter()
                for n,g,seed,raw,flag in animals:
                    seeds[n,seed]+=1
                    if (n,raw) in events:
                        hits[n,raw].append((g,seed,flag))
                for k,t in before[i]:
                    n = k[0]
                    if not hits[k]:
                        continue
                    if (len(hits[k])!=1 or duplicates[ts]>1 or i+1==len(times)
                        or times[i+1]==t or duplicates[times[i+1]]>1 or n not in next_species):
                        ambiguous.add(k)
                        continue
                    g,seed,flag = hits[k][0]
                    if flag or not seed or seeds[n,seed]!=1 or (n,seed) in later:
                        ambiguous.add(k)
                        continue
                    possible[k].append((m,g,seed,ts,times[i+1],frames[i][1],frames[i+1][1]))
            next_species = {x[0] for x in animals}
            later.update((x[0],x[2]) for x in animals)

    result = []
    stamp = lambda t:datetime.fromtimestamp(t).strftime('%Y-%m-%d %H:%M:%S')
    for k,entries in events.items():
        n,raw = k
        if len(entries)!=1 or k in ambiguous or len(possible[k])>1:
            skipped['ambiguous']+=len(entries)
            continue
        if not possible[k]:
            skipped['missing']+=1
            continue
        m,g,seed,start,end,prior,post = possible[k][0]
        t,v,key = entries[0]
        actual = local['furId'].get(f'{v:08X}')
        rule = rules.get(n,[None,None,{}])[2].get(str(g))
        if not rule or str(g) not in catalog['D'].get(key,{}).get(actual,''):
            skipped['unknown']+=1
            continue
        predicted = catalog['F'].get(predict(rule,seed)[0])
        if not predicted:
            skipped['unknown']+=1
            continue
        result.append(dict(map=m,name=n,sex=g,seed=seed,score=struct.unpack('<f',bytes.fromhex(raw))[0],
                           before=stamp(start),time=stamp(t),after=stamp(end),pred=predicted,actual=actual,
                           evidence=dict(raw=raw,prior=prior,post=post,lead=t-start,lag=end-t,coat=f'{v:08X}')))
    return sorted(result,key=lambda x:x['time'],reverse=True), skipped
