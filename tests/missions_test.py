"""Regression checks for read-only campaign progress; no save required."""
from pathlib import Path
import struct
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'src'))
from data import missions


def fixture():
    a = bytearray(720)
    a[0] = 1
    struct.pack_into('<I4xI', a, 56, 80, 2)
    for i, reserve in enumerate((0, 16)):
        slot = 80 + i*104
        row = 288 + i*192
        struct.pack_into('<I', a, slot, reserve)
        struct.pack_into('<I4xI', a, slot+88, row, 1)
        struct.pack_into('<I5xB', a, row, 41, 4 if i == 0 else 2)
        struct.pack_into('<I4xI', a, row+80, row+96, 1)
        struct.pack_into('<IIxB', a, row+96, 3, 10 if i == 0 else 7, 4 if i == 0 else 2)
    doc = bytearray(80)+a+bytearray(24)
    struct.pack_into('<I', doc, 12, 800)
    struct.pack_into('<I', doc, 808, 80)
    struct.pack_into('<I', doc, 36, len(doc))
    return doc+b'MissionManager_1\0MissionSaveData_1\0'


class MissionsTest(unittest.TestCase):
    def test_same_id_different_reserves(self):
        data = missions.progress(fixture())
        self.assertEqual(data[0][41], (4, {3:(4,10)}))
        self.assertEqual(data[16][41], (2, {3:(2,7)}))

    def test_absent_install_or_corrupt_save(self):
        doc = fixture()
        self.assertIsNone(missions.collect(doc, [], set()))
        struct.pack_into('<I', doc, 80+56+8, 0xffffffff)
        with self.assertRaises(ValueError):
            missions.progress(doc)
        with self.assertRaises(ValueError):
            missions.progress(fixture().replace(b'MissionSaveData_1', b'MissionSaveData_9'))

    def test_units(self):
        self.assertEqual(missions.display_units('{w:25} / {d: 75}'), '25 kg / 75 m')


if __name__ == '__main__':
    unittest.main()
