"""Synthetic discovered zones. Does not require a game installation."""
from pathlib import Path
import struct
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'src'))
from data import need_zones as zones


def document(*records):
    names = b'NeedZoneSave_3\0NeedZoneReserveData_3\0NeedZoneBaseData_3\0'
    data = bytearray(80 + 48 + len(records)*64)
    put = struct.pack_into
    put('<I', data, 12, 48)
    put('<I', data, 36, len(data))
    put('<I', data, 56, 80)
    data[80] = 1
    put('<I4xI', data, 88, 24, 1)
    put('<QI4xI', data, 104, 6, 48, len(records))
    for i, (guid, kind, slot, x) in enumerate(records):
        pos = 128 + i*64
        put('<fffII', data, pos, x, 999, -29, guid, kind)
        put('<QffIB', data, pos+24, i+1, 21, 1, 42, slot)
    return bytes(data) + names


def decode(*records):
    return zones.discovered(document(*records), {'0000002A': 'BISON'})


class ZoneTests(unittest.TestCase):
    def test_same_species_different_routes(self):
        index = decode((11, 2, 0, 100), (12, 2, 0, 200), (13, 1, 1, 300))
        self.assertEqual(zones.match(index, 6, 'BISON', [11]), ([(21, 1, 100, -29)], 0, 0))
        self.assertEqual(zones.match(index, 6, 'BISON', [12, 13]),
                         ([(21, 1, 200, -29)], [(21, 1, 300, -29)], 0))
        self.assertEqual(zones.match(index, 6, 'BISON', [99, 13]),
                         (0, [(21, 1, 300, -29)], 0))
        self.assertEqual(zones.match(index, 9, 'BISON', [11]), (0, 0, 0))
        self.assertEqual(zones.match(index, 6, 'DEER', [11]), (-2, 0, 0))
        self.assertEqual(zones.match(index, 6, 'BISON', [99, 11]), (-2, 0, 0))
        self.assertEqual(zones.match(index, 6, 'MALLARD', [99]), (-1, 0, 0))

    def test_conflicts_and_corruption(self):
        index = decode((8, 2, 0, 100), (8, 2, 0, 101), (9, 3, 1, float('nan')))
        self.assertEqual(zones.match(index, 6, 'BISON', [8, 9]), (-2, 0, -2))
        self.assertEqual(zones.match(index, 6, 'BISON', [0]), (-2, -2, -2))
        self.assertEqual(zones.match(None, 6, 'BISON', [8]), (-2, -2, -2))
        self.assertIsNone(zones.discovered(document()[:-10], {}))
        broken = bytearray(document())
        struct.pack_into('<I', broken, 120, 999999)
        self.assertIsNone(zones.discovered(broken, {}))
        self.assertEqual(decode(), {})

    def test_path_slots(self):
        data = struct.pack('<8xI4xI28xIII', 48, 3, 11, 0, 33)
        self.assertEqual(zones.paths(data, 0, True), (11, 0, 33))
        self.assertEqual(zones.paths(data, 0, False), ())
        self.assertEqual(zones.paths(data[:-1], 0, True), ())


if __name__ == '__main__':
    unittest.main()
