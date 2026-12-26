"""Build version.json from the exact Windows release ZIP, without network access."""
import argparse
import hashlib
import json
import re
import zipfile
from pathlib import Path

def entry(package, beta):
    match = re.fullmatch(r'WildAtlas-(v\d+\.\d+\.\d+)-Windows-x64\.zip', package.name)
    if not match:
        raise ValueError('Use a release ZIP named WildAtlas-vX.Y.Z-Windows-x64.zip')
    version = match[1]
    tag = version + ('-beta' if beta else '')
    with zipfile.ZipFile(package) as z:
        folder = package.stem + '/'
        notes = z.read(folder+'data/release-notes.txt').decode('utf-8-sig').strip()
        if version not in notes or 'preview' in notes.lower().splitlines()[0]:
            raise ValueError('Check the release notes version')
        if z.testzip() is not None or folder+'WildAtlas.Update.exe' not in z.namelist():
            raise ValueError('Invalid update archive')
    base = 'https://github.com/jejmx/WildAtlas/releases/download/'
    return dict(tag_name=tag, prerelease=beta, draft=False, body=notes, assets=[dict(
        name=package.name, state='uploaded', size=package.stat().st_size,
        digest='sha256:'+hashlib.sha256(package.read_bytes()).hexdigest(),
        browser_download_url=base+tag+'/'+package.name)])

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('stable', type=Path)
    parser.add_argument('--beta', type=Path)
    parser.add_argument('--output', type=Path, default=Path('version.json'))
    args = parser.parse_args()
    releases = [entry(args.stable, False)]
    if args.beta:
        releases.append(entry(args.beta, True))
    args.output.write_bytes((json.dumps(releases, ensure_ascii=False, indent=2)+'\n').encode())
