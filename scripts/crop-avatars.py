#!/usr/bin/env python3
"""Crop the two supplied 4x4 avatar sheets. Requires Pillow."""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageOps

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('sheet_one', type=Path)
parser.add_argument('sheet_two', type=Path)
parser.add_argument('--output', type=Path, default=Path(__file__).resolve().parents[1] / 'frontend/public/assets/avatars')
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)

layouts = [
    ((2400, 1792), [(165, 576), (721, 1132), (1277, 1689), (1834, 2245)], [(64, 461), (498, 895), (931, 1327), (1364, 1760)]),
    ((1024, 765), [(70, 245), (308, 483), (545, 720), (782, 957)], [(27, 196), (213, 382), (397, 566), (582, 751)]),
]
manifest = []
previews = []
for sheet_index, (source, (size, columns, rows)) in enumerate(zip([args.sheet_one, args.sheet_two], layouts)):
    with Image.open(source) as original:
        original = ImageOps.exif_transpose(original).convert('RGB')
        if original.size != size:
            raise ValueError(f'{source.name}: expected {size}, got {original.size}')
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        for row, (top, bottom) in enumerate(rows):
            for column, (left, right) in enumerate(columns):
                number = sheet_index * 16 + row * 4 + column + 1
                name = f'avatar-{number:02d}.webp'
                # Two source pixels retain each tile's outline; exclude gutters.
                box = (left - 2, top - 2, right + 3, bottom + 3)
                avatar = ImageOps.fit(original.crop(box), (256, 256), method=Image.Resampling.LANCZOS)
                avatar.save(args.output / name, 'WEBP', quality=92, method=6)
                manifest.append({'file': name, 'source': source.name, 'source_sha256': digest, 'row': row + 1, 'column': column + 1, 'crop': list(box)})
                previews.append(avatar)
(args.output / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(f'Saved {len(manifest)} individual 256×256 avatars to {args.output}')
