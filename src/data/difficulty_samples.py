"""Local, profile-scoped observations. Never use observations to assign levels."""
from collections import Counter
import hashlib
import json
import math
import struct


def specimen_fields(data, offset):
    # trophyAnimal_9: use the same base for mounted and temporary specimens.
    weight, difficulty = struct.unpack_from('<ff', data, offset + 8)
    timestamp = struct.unpack_from('<I', data, offset + 48)[0]
    # Type, sex, weight, harvested time, raw trophy score and reserve survive
    # moving a temporary harvest into a lodge. Do not depend on array position.
    identity = b''.join(data[offset+i:offset+j] for i, j in
                        ((0, 4), (5, 6), (8, 12), (48, 52), (56, 60), (64, 68)))
    return hashlib.sha256(identity).hexdigest()[:32], timestamp, weight, difficulty


def collect_difficulty(db, fields, book, hunts, build):
    db.execute('CREATE TABLE IF NOT EXISTS difficulty_samples '
               '(id TEXT PRIMARY KEY, payload TEXT NOT NULL)')
    samples = {key: json.loads(value) for key, value in
               db.execute('SELECT id,payload FROM difficulty_samples')}
    by_spec = {h['spec']: h for h in hunts if h.get('spec') is not None}
    counts = Counter(row[0] for row in fields)
    for i, ((key, timestamp, weight, difficulty), row) in enumerate(zip(fields, book, strict=True)):
        if (counts[key] != 1 or not timestamp or not 0 < weight < math.inf
                or not 0 <= difficulty <= 2 or not math.isfinite(row[18])):
            continue
        link = by_spec.get(i)
        prior = samples.get(key, {})
        # Keep a reliable association even after the game rotates its short log.
        if prior.get('huntId') and not link:
            continue
        source = row[14]
        sample = dict(id=key, time=row[8], timestamp=timestamp, name=row[1], sex=row[2],
                      map=row[0], weight=weight, difficulty=difficulty, score=row[18],
                      settlement=4-row[9] if 0 <= row[9] <= 4 else None,
                      failed=bool(row[17]), source=source, warning=bool(row[16]),
                      actual=link['actual'] if link and link.get('valid') else None,
                      huntId=link['id'] if link else None,
                      firstSeenBuild=prior.get('firstSeenBuild', build))
        if sample != prior:
            db.execute('INSERT OR REPLACE INTO difficulty_samples VALUES(?,?)',
                       (key, json.dumps(sample, allow_nan=False)))
            samples[key] = sample
    return sorted(samples.values(), key=lambda x: (-x['timestamp'], x['id']))
