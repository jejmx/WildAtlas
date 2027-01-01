"""Synthetic Steam caches. No Steam login or game files required."""
from pathlib import Path
import struct
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'src'))
from data import achievements as steam


def encode(tree):
    b = bytearray()
    for k,v in tree.items():
        b.append({dict:0,str:1,int:2}[type(v)])
        b.extend(k.encode()+b'\0')
        if isinstance(v,dict):
            b.extend(encode(v))
        elif isinstance(v,int):
            b.extend(struct.pack('<I',v))
        else:
            b.extend(v.encode()+b'\0')
    return bytes(b)+b'\x08'


class SteamTest(unittest.TestCase):
    def test_profile_isolation_and_bits(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)/'appcache/stats'
            folder.mkdir(parents=True)
            bits = {str(k):{'name':f'ach_{k:03d}', 'display':{
                'name':{'schinese':'成就','english':'Test'},'hidden':1}}
                for k in (0,31)}
            defs = {'3':{'type':'ACHIEVEMENTS','bits':bits},'7':{'type':'INT'}}
            (folder/'UserGameStatsSchema_518790.bin').write_bytes(encode({'518790':{'stats':defs}}))
            account = folder/'UserGameStats_42_518790.bin'
            account.write_bytes(encode({'cache':{'3':{'data':1<<31,'AchievementTimes':{'31':1700000000}}}}))
            def read(n):
                return steam.collect(str(steam.BASE+n),[Path(tmp)])
            self.assertIsNone(read(43))
            self.assertIsNone(steam.collect('not-steam',[Path(tmp)]))
            first,last = read(42)['rows']
            self.assertEqual(first['title'],['成就','Test'])
            self.assertFalse(first['unlocked'])
            self.assertTrue(last['unlocked'])
            self.assertEqual(last['time'],1700000000)
            self.assertTrue(first['hidden'])
            account.write_bytes(encode({'cache':{}}))
            self.assertTrue(all(r['unlocked'] is None for r in read(42)['rows']))
            account.write_bytes(b'\0cache\0\2broken\0')
            self.assertIsNone(read(42))

    def test_inconsistent_time(self):
        defs={'3':{'type':'ACHIEVEMENTS','bits':{'1':{'name':'ach_001','display':{}}}}}
        cache={'3':{'data':0,'AchievementTimes':{'1':1700000000}}}
        row,=steam.entries(defs,cache,Path('.'))
        self.assertIsNone(row['unlocked'])
        self.assertEqual(row['time'],0)


if __name__ == '__main__':
    unittest.main()
