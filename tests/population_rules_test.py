"""Run with a copy of the release reference folder as the first argument."""
from pathlib import Path
import json
import struct
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'src'))
from data.population_rules import apply_rules, interpret_frame, medal, population_name
from data.coat_research import predict


def read(name):
    return json.loads((Path(sys.argv[1]) / (name + '.json')).read_text('utf8'))


hashes, rules = read('rules')
catalog = read('catalog')
levels = read('levels')['byHash']
apply_rules(hashes, rules, levels, catalog, read('extraLimits'))
distribution = read('distribution')['species']
for ids, reserves in [
    (['4AEF8190','BE4B71CC'], {9:'BIGHORN_SHEEP',19:'BIGHORN_SHEEP',11:'DESERT_BIGHORN_SHEEP',22:'DESERT_BIGHORN_SHEEP'}),
    (['A58D7467','258D2BF1'], {6:'CARIBOU',19:'WOODLAND_CARIBOU'}),
    (['2D774864','515D01C1'], {10:'FERAL_PIG',16:'FERAL_PIG',12:'WILD_HOG',22:'WILD_HOG'}),
]:
    for code in ids:
        raw = hashes[str(int(code, 16))]
        for reserve, key in reserves.items():
            name = population_name(reserve, raw)
            assert reserve in distribution[key] and catalog['aliases'][name][0] == key
            assert interpret_frame(reserve, [[raw,1,42]]) == [[name,1,42]]
            assert population_name(reserve, name) == name
        assert population_name(999, raw) == raw

for name, limits in [('Mountain Goat',[52.72,84.12,107.67]),('Snow Goose',[2.8,3.4,3.85])]:
    assert rules[name][1] == limits
    assert medal(rules, name, 0) == 0
    for rank, threshold in enumerate(limits, 2):
        assert medal(rules, name, threshold) == rank
        bits = struct.unpack('<I', struct.pack('<f', threshold))[0]
        for delta in [-1,0,1]:
            score = struct.unpack('<f', struct.pack('<I', bits+delta))[0]
            assert medal(rules, name, score) == rank - int(delta < 0)
assert medal(rules, 'Mountain Goat', 90) == 3
assert levels['D9CA14CA'][1][0] == 550
for reserve in (6, 9):
    bison = population_name(reserve, hashes[str(int('D9CA14CA', 16))])
    assert bison == 'Plains Bison'
    assert [medal(rules, bison, s) for s in (110, 130, 172.2145, 184)] == [1, 2, 3, 4]
assert predict(rules['Raccoon'][2]['2'], 3071381379) == ('Piebald Blonde', True)
assert all(0 < silver < gold < diamond for _,(silver,gold,diamond),_ in rules.values())
print('Reserve variants, old frames, medal boundaries, raccoon pattern and',len(rules),'threshold sets passed.')

