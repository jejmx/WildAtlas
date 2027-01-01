"""Read game campaign progress and resolve definitions from local game archives."""
from pathlib import Path
import struct
import re

# TAB resource IDs, indexed by reserve (independent of physical archive offsets).
TABLES = {
    0:0x9499BACB, 1:0xE85B2F1A, 2:0x0374D3D7,
    3:0xE70461A3, 4:0xC1E69AED, 6:0xF4BF4737, 8:0x76ECED24,
    9:0x7433B547, 10:0x1CE44467, 11:0x0FE39D5C, 12:0x3A9EF0A1,
    13:0x1AF7E409, 14:0xB6D11BC2, 16:0xA85A98D5, 17:0xD83F6A67,
    18:0x62F09B14, 19:0xA06837B8, 20:0x5DBE3228, 21:0x8BE08457,
    22:0xC29A36C0,
}
TEXT = 0xB8D20A3C
ERRORS = (OSError, ValueError, IndexError, struct.error, KeyError)


def u(data, pos):
    return struct.unpack_from('<I', data, pos)[0]


def array(data, pos, stride, limit=10000):
    offset, _, count = struct.unpack_from('<III', data, pos)
    if count and (not offset or count > limit or offset+count*stride > len(data)):
        raise ValueError('Invalid mission array')
    return range(offset, offset+count*stride, stride)


def body(doc, kind):
    start = u(doc, u(doc, 12)+8)
    if not start or kind+b'\0' not in doc[u(doc, 36)+u(doc, 32):]:
        raise ValueError('Unknown mission layout')
    return doc[start:u(doc, 12)]


def progress(doc):
    a = body(doc, b'MissionManager_1')
    if not a[0] or b'MissionSaveData_1\0' not in doc:
        raise ValueError('Unrecognized save')
    result = {}
    for slot in array(a, 56, 104, 128):
        reserve = u(a, slot)
        rows = {}
        for j in array(a, slot+88, 96):
            objectives = {u(a,k): (a[k+9],u(a,k+4)) for k in array(a,j+80,96)}
            rows[u(a,j)] = (a[j+9], objectives)
        if rows:
            result[reserve] = rows
    return result


def resources(folder, wanted):
    # Try the usual indexes first; game patches may relocate entries.
    first = [folder/'game36.tab', folder/'game75.tab']
    pending = set(wanted)
    for tab in first + [p for p in folder.glob('game*.tab') if p not in first]:
        if not pending:
            break
        try:
            raw = tab.read_bytes()
            for key, off, size in struct.iter_unpack('<III',raw[12:]):
                if key not in pending or size > (64000000 if key == TEXT else 4000000):
                    continue
                with tab.with_suffix('.arc').open('rb') as fp:
                    fp.seek(off)
                    doc = fp.read(size)
                if doc[:4] == b' FDA' and len(doc) == size:
                    pending.remove(key)
                    yield key, doc
        except (OSError,struct.error):
            continue


def display_units(text):
    return re.sub(r'\{([dw]):\s*(\d+(?:\.\d+)?)\}',lambda m:
                  m[2]+(' kg' if m[1]=='w' else ' m'),text)


def strings(doc, needed):
    a = body(doc,b'StringLookup')
    base = u(a,16)
    languages = array(a,0,32)
    result = {}
    for index in (9,0):
        table = {}
        for p in array(a,languages[index],8,100000):
            key = u(a,p)
            if key in needed:
                start = base+u(a,p+4)
                end = a.find(b'\0',start,start+32000)
                if end >= start:
                    text = a[start:end].decode('utf8').strip()
                    table[key] = display_units(text)
        result[index] = table
    return {k:[result[9].get(k,''),result[0].get(k,'')] for k in needed}


def animals(a, objective, known):
    matches = []
    for p in array(a,objective+64,16):
        rule = u(a,p)
        if u(a,p+8)!=0x28E09669 or u(a,rule)!=0x72450FB5 or u(a,rule+8)!=0x2F24C333:
            continue
        for k in array(a,rule+16,8):
            start = u(a,k)
            end = a.find(b'\0',start,start+96)
            if end > start:
                species = a[start:end].decode('ascii','ignore').upper()
                species = {'EURASIAN_BROWN_BEAR':'BROWN_BEAR',
                           'SOUTHEASTERN_IBEX':'SOUTHEASTERN_SPANISH_IBEX'}.get(species,species)
                if species in known and species not in matches:
                    matches.append(species)
    return matches


def hash_names(doc):
    p = u(doc,28)
    names = {}
    for _ in range(u(doc,24)):
        end = doc.index(b'\0',p)
        names[u(doc,end+1)] = doc[p:end].decode('utf8','replace')
        p = end+9
    return names


def definitions(doc, saved, known):
    a = body(doc,b'HunterMissionData')
    names = hash_names(doc)
    rows = []
    for j in array(a,0,176):
        id_ = u(a,j)
        kind = names.get(u(a,j+12))
        if not a[j+4] or not a[j+6] or kind not in ('Main','Side'):
            continue
        state, values = saved.get(id_,(None,{}))
        objectives = []
        for k in array(a,j+120,112):
            if not a[k+4] or not a[k+6]:
                continue
            status,count = values.get(u(a,k),(None,None))
            objectives.append(dict(title=u(a,k+12),state=status,count=count,
                                   goal=u(a,k+20),species=animals(a,k,known)))
        rows.append(dict(id=id_,side=kind=='Side',state=state,title=u(a,j+16),
                         code=names.get(u(a,j+16),'').split('_')[0].upper(),
                         summary=u(a,j+24),description=u(a,j+28),objectives=objectives,
                         required=[u(a,k) for k in array(a,j+88,4)],
                         optional=[u(a,k) for k in array(a,j+104,4)]))
    return rows


def collect(doc, folders, known):
    saved = progress(doc)
    tables = {TABLES[r]:r for r in saved if r in TABLES}
    if not saved:
        return {'maps':{},'missing':[]}
    for folder in folders:
        if not folder.is_dir():
            continue
        docs = dict(resources(folder, [*tables,TEXT]))
        if TEXT not in docs:
            continue
        maps = {}
        for key, reserve in tables.items():
            try:
                rows = definitions(docs[key],saved[reserve],known)
                if rows and any(r['state'] is not None for r in rows):
                    maps[reserve] = rows
            except ERRORS:
                continue
        if not maps:
            continue
        refs = []
        for rows in maps.values():
            for row in rows:
                refs.extend((row,k) for k in ('title','summary','description'))
                refs.extend((obj,'title') for obj in row['objectives'])
        texts = strings(docs[TEXT], {r[k] for r,k in refs})
        for r,k in refs:
            r[k] = texts[r[k]]
        return {'maps':maps,'missing':sorted(saved.keys()-maps.keys())}
    return None
