"""Reserve-specific interpretations of the immutable reference tables."""

import struct

# Only split known shared identifiers on their documented reserves. Keep the
# original population key in compressed snapshots so old digests stay valid.
VARIANTS = {
    9: {'Desert Bighorn Sheep': 'RM Bighorn Sheep'},
    19: {'Desert Bighorn Sheep': 'RM Bighorn Sheep', 'Caribou': 'Caribou #2'},
    12: {'Feral Pig': 'Wild Hog'},
    22: {'Feral Pig': 'Wild Hog'},
}


def population_name(reserve, name):
    return VARIANTS.get(reserve, {}).get(name, name)


def interpret_frame(reserve, animals):
    for row in animals:
        row[0] = population_name(reserve, row[0])
    return animals


# Population and harvest scores are binary32. Match representable boundaries
# without rounding a score below the threshold up to the displayed decimal.
def medal(rules, name, score):
    if score <= 0:
        return 0
    if name not in rules:
        return -1
    limits = rules[name][1]
    if name in ('Mountain Goat', 'Snow Goose'):
        limits = [min(x, struct.unpack('<f', struct.pack('<f', x))[0]) for x in limits]
    return 1 + sum(score >= threshold for threshold in limits)


def apply_rules(hashes, rules, levels, catalog, extra):
    # Waypoint cotw/data/species_stats.json, Mountain Goat, hash 42832763.
    # Companion's goat thresholds disagree with this table and observed scores.
    rules['Mountain Goat'][1] = [52.72, 84.12, 107.67]
    # Two zero placeholders previously promoted every positive score to gold.
    rules['Snow Goose'][1] = [2.8, 3.4, 3.85]
    # Additional population IDs from the same table, distinct from log IDs.
    for alt, base in [('BE4B71CC', '4AEF8190'), ('515D01C1', '2D774864'), ('FC491917', 'E53D3987')]:
        hashes.setdefault(str(int(alt, 16)), hashes[str(int(base, 16))])
        levels.setdefault(alt, levels[base])
    catalog['populationVariants'] = VARIANTS
    catalog['aliases']['Wild Hog'] = ['WILD_HOG', '野猪', '野猪']
    # Do not apply Australian feral pig fur weights to North American hogs.
    rules['Wild Hog'] = ['野猪', extra['WILD_HOG'], {}]

