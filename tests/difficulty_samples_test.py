"""Run directly with Python. No real profile or game files are needed."""
from pathlib import Path
import sqlite3
import struct
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'src'))
from data.difficulty_samples import specimen_fields, collect_difficulty

def specimen(time, diff, offset=0):
    data = bytearray(104 + offset)
    struct.pack_into('<Ixx', data, offset, 412)
    struct.pack_into('<ff', data, offset+8, 549.079, diff)
    struct.pack_into('<I', data, offset+48, time)
    struct.pack_into('<f', data, offset+56, 172.2145)
    struct.pack_into('<I', data, offset+64, 9)
    return specimen_fields(data, offset)

row = [9, 'Plains Bison', 2, 3, 172.2145, 549.079, 0, 0, '2026-01-01', 1,
       'abc', '', '', '', '猎获日志', '', False, 0, 172.2145]
link = dict(spec=0, id='a'*32, actual='GREY', valid=True)
a = specimen(100, .1171)
b = specimen(101, 0.0)
db = sqlite3.connect(':memory:')
def collect(rows, links=(), build='1'):
    return collect_difficulty(db, rows, [row]*len(rows), links, build)

assert collect([a, a]) == []
assert collect([specimen(5, float('nan')), specimen(6, -1), specimen(7, 3)]) == []
first = collect([a], [link])[0]
assert first['actual']=='GREY' and first['huntId']==link['id']
assert first['difficulty']==a[3] and first['weight']==a[2] and first['settlement']==3
row[7]=1
assert collect([specimen(100,.1171,16)], build='2')==[first]
assert collect([])==[first]
row[14]='种群推定'
latest=collect([b,a])
assert len(latest)==2 and latest[0]['difficulty']==0 and latest[1]==first
assert latest[0]['actual'] is None and latest[0]['source']=='种群推定'
assert collect([b],[link])[0]['huntId']==link['id']
db.close()
print('Difficulty samples passed: identity, duplicate, invalid, zero, rotation and persistence.')
