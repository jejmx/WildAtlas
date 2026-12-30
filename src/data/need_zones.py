"""Only join the active save's discovered zone records to its live groups."""
from collections import defaultdict
import math
import struct

# Species without a drink interval in COTW Companion animalszones.json
# (ZONE 1 there, NeedType 2 in the save). A discovered match takes precedence.
NO_DRINK = frozenset("""
AMERICAN_ALLIGATOR AMERICAN_MINK ANTELOPE_JACKRABBIT BLACK_CAIMAN BLACK_GROUSE
BOBWHITE_QUAIL CANADA_GOOSE CAPYBARA CHAMOIS CINNAMON_TEAL DUSKY_GROUSE
EASTERN_COTTONTAIL_RABBIT EASTERN_WILD_TURKEY EURASIAN_PINE_MARTEN EURASIAN_TEAL
EURASIAN_WIGEON EURASIAN_WOODCOCK EUROPEAN_BADGER EUROPEAN_HARE EUROPEAN_RABBIT
FERRUGINOUS_DUCK GADWALL GOLDENEYE GREENWINGED_TEAL GREYLAG_GOOSE HARLEQUIN_DUCK
HAZEL_GROUSE MAGPIE_GOOSE MALLARD MERRIAM_TURKEY MOUNTAIN_GOAT MOUNTAIN_HARE
NORTHERN_PINTAIL NORTH_AMERICAN_BEAVER RED_GROUSE RINGNECKED_PHEASANT
RIO_GRANDE_TURKEY ROCK_PTARMIGAN SALTWATER_CROCODILE SCRUB_HARE SIDE_STRIPED_JACKAL
SNOW_GOOSE SNOW_LEOPARD SOUTH_AMERICAN_TAPIR SPRINGBOK STUBBLE_QUAIL TAHR
TUFTED_DUCK TUNDRA_BEAN_GOOSE WESTERN_CAPERCAILLIE WHITE_TAILED_JACKRABBIT
WILLOW_PTARMIGAN WOOD_DUCK WOOLLY_HARE
""".split())

DRINK, FEED, REST = 2, 1, 3
KINDS = (DRINK, FEED, REST)


def _u(data, pos):
    return struct.unpack_from('<I', data, pos)[0]


def _array(data, pos, stride):
    off, count = struct.unpack_from('<I4xI', data, pos)
    if count and (not off or off + count * stride > len(data)):
        raise ValueError('Invalid zone array')
    return range(off, off + count * stride, stride)


def discovered(doc, species_ids):
    """Decode NeedZoneSave_3 only. None means unavailable, not an empty save."""
    if not doc:
        return None
    try:
        names = doc[_u(doc, 36) + _u(doc, 32):].split(b'\0')
        if not all(k in names for k in (b'NeedZoneSave_3', b'NeedZoneReserveData_3', b'NeedZoneBaseData_3')):
            return None
        off = _u(doc, _u(doc, 12) + 8)
        data = doc[off:]
        if not off or not data or data[0] != 1:
            return None
        index = defaultdict(set)
        for i in _array(data, 8, 24):
            reserve = struct.unpack_from('<Q', data, i)[0]
            for j in _array(data, i+8, 64):
                x, height, z, guid, kind = struct.unpack_from('<fffII', data, j)
                start, end, code, slot = struct.unpack_from('<ffIB', data, j+32)
                if kind not in KINDS or not guid:
                    continue
                species = species_ids.get(f'{code:08X}')
                # Silver Ridge uses the Mountain Lion localization for Puma.
                if reserve == 9 and code == 0xCADEB854:
                    species = 'PUMA'
                valid = (math.isfinite(x) and math.isfinite(z) and abs(x) < 100000
                         and abs(z) < 100000 and 0 <= start <= 24 and 0 <= end <= 24)
                index[reserve, guid].add((kind, slot, species, (start, end, x, z) if valid else None))
        return dict(index)
    except (ValueError, IndexError, struct.error):
        return None


def paths(data, group, supported):
    if not supported:
        return ()
    try:
        return tuple(_u(data, p) for p in _array(data, group+8, 4))
    except (ValueError, struct.error):
        return ()


def match(index, reserve, species, route):
    """One status per kind: 0 undiscovered, -1 no drink, -2 uncertain, else points."""
    absent = -1 if species in NO_DRINK else 0
    if index is None or not species or not any(route):
        return (absent or -2, -2, -2)
    result = []
    for kind in KINDS:
        points = set()
        uncertain = False
        for slot, guid in enumerate(route):
            candidates = set()
            for t, expected, animal, point in index.get((reserve, guid), ()):
                if t != kind:
                    continue
                if expected != slot or animal != species or point is None:
                    uncertain = True
                    continue
                candidates.add(point)
            if len(candidates) == 1:
                points.update(candidates)
            elif candidates:
                uncertain = True
        result.append(sorted(points) if points else -2 if uncertain else absent if kind == DRINK else 0)
    return tuple(result)
