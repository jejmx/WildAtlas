"""Offline Steam achievements for the save owner. Never enumerate other accounts."""
import base64
import re
import struct
from . import missions

APP = '518790'
BASE = 76561197960265728
RULES = 0xB0E88E20
ERRORS = missions.ERRORS + (TypeError, AttributeError, OverflowError)


def decode(b):
    """Binary KeyValues subset used by the Steam schema and account cache."""
    pos = 0

    def string():
        nonlocal pos
        end = b.index(b'\0', pos)
        s = b[pos:end].decode('utf8')
        pos = end+1
        return s

    def read(level):
        nonlocal pos
        if level > 12:
            raise ValueError('Nested Steam cache')
        obj = {}
        while True:
            tag = b[pos]
            pos += 1
            if tag == 8:
                return obj
            key = string()
            if tag == 0:
                value = read(level+1)
            elif tag == 1:
                value = string()
            elif tag == 2:
                value = struct.unpack_from('<I', b, pos)[0]
                pos += 4
            else:
                raise ValueError('Unknown Steam cache format')
            obj[key] = value

    return read(0)


def icon(folder, name):
    if not re.fullmatch(r'[0-9a-f]{40}\.jpg',name):
        return ''
    try:
        with (folder/name[:-4]).open('rb') as stream:
            data = stream.read(65537)
        if data.startswith(b'\xff\xd8\xff') and len(data)<=65536:
            return base64.b64encode(data).decode('ascii')
    except OSError:
        pass
    return ''


def entries(schema, cache, folder):
    rows = []
    for group, record in schema.items():
        if record.get('type') != 'ACHIEVEMENTS':
            continue
        block = cache.get(group,{})
        flags = block.get('data')
        for bit, item in record.get('bits',{}).items():
            if not 0 <= int(bit) < 32:
                raise ValueError('Invalid Steam bit')
            stamp = block.get('AchievementTimes',{}).get(bit,0)
            unlocked = bool(flags & (1 << int(bit))) if isinstance(flags,int) else None
            if stamp and not unlocked:
                unlocked = None
            info = item['display']
            code = item['name']
            if not re.fullmatch(r'ach_\d+',code):
                continue
            def pair(field):
                return [info.get(field,{}).get(lang,'') for lang in ('schinese','english')]
            rows.append(dict(code=code,title=pair('name'),desc=pair('desc'),
                             hidden=bool(int(info.get('hidden',0))),unlocked=unlocked,
                             time=stamp if unlocked and isinstance(stamp,int) else 0,
                             icon=icon(folder,info.get('icon' if unlocked else 'icon_gray',''))))
    return rows


def collect(owner, libraries):
    if not re.fullmatch(r'\d{17}',owner) or not 0 < int(owner)-BASE < 2**32:
        return None
    for library in libraries:
        path = library/'appcache/stats'
        schema = path/f'UserGameStatsSchema_{APP}.bin'
        user = path/f'UserGameStats_{int(owner)-BASE}_{APP}.bin'
        try:
            if schema.stat().st_size > 4000000 or user.stat().st_size > 1000000:
                continue
            raw = user.read_bytes()
            cache = decode(raw)['cache']
            definitions = decode(schema.read_bytes())[APP]['stats']
            rows = entries(definitions,cache,path.parent/'achievementscache'/APP)
            if rows and raw==user.read_bytes():
                return dict(rows=rows,updated=int(user.stat().st_mtime),
                            pending=bool(cache.get('PendingChanges')))
        except ERRORS:
            continue
    return None


def attach_goals(result, doc, archives, known):
    """Only use matching, explicit game objectives. Steam alone controls unlocks."""
    saved = missions.progress(doc).get(0,{})
    if not saved:
        return
    for folder in archives:
        tables = dict(missions.resources(folder,[RULES]))
        if RULES in tables:
            break
    else:
        return
    b = tables[RULES]
    a = missions.body(b,b'HunterMissionData')
    names = missions.hash_names(b)
    rows = {x['code']:x for x in result['rows'] if x['unlocked'] is False}
    for j in missions.array(a,0,176):
        code = names.get(missions.u(a,j+16))
        key = missions.u(a,j)
        if code not in rows or key not in saved or not a[j+4]:
            continue
        state, values = saved[key]
        if state!=2:
            continue
        goals = []
        for k in missions.array(a,j+120,112):
            goal = missions.u(a,k+20)
            value = values.get(missions.u(a,k))
            if not value or not a[k+4] or not goal or value[1]>goal or value[0] not in (2,4):
                continue
            species = missions.animals(a,k,known)
            goals.append(dict(count=value[1],goal=goal,species=species))
        if len(goals)!=len(values):
            continue
        if len(goals)==1 and goals[0]['goal']>1:
            rows[code]['goals']=goals
        elif len(goals)>1 and all(len(g['species'])==1 and g['goal']==1 for g in goals):
            rows[code]['goals']=goals
