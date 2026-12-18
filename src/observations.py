"""Local journal evidence only. No external species, fur or threshold lookups."""
import sqlite3,struct,math,hashlib,json
from contextlib import closing

def update(store,profile,build,rows):
    path=store/('observations-'+profile+'.sqlite3')
    with closing(sqlite3.connect(path)) as db,db:
        db.execute('''CREATE TABLE IF NOT EXISTS observations(
          build TEXT, event TEXT, species TEXT, coat TEXT, score REAL,
          PRIMARY KEY(build,event))''')
        for raw,ts,coat,species in rows:
            score=struct.unpack('<f',raw)[0]
            if not math.isfinite(score) or score<0:continue
            event=hashlib.sha256(json.dumps([raw.hex(),ts,coat,species]).encode()).hexdigest()
            db.execute('INSERT OR IGNORE INTO observations VALUES(?,?,?,?,?)',
                       (build,event,f'{species:08X}',f'{coat:08X}',score))
        return db.execute('''SELECT species,coat,count(*),min(score),max(score)
            FROM observations WHERE build=? GROUP BY species,coat ORDER BY 3 DESC,1,2''',(build,)).fetchall()

