# Learner avatars

32 individual WebP portraits cropped from the two user-supplied sheets, with the original character artwork preserved. Every file is 256 × 256 pixels.

- `avatar-01.webp` through `avatar-16.webp`: `avatars-1.jpeg`, left to right, top to bottom.
- `avatar-17.webp` through `avatar-32.webp`: `avatars-2.jpeg`, left to right, top to bottom.

[manifest.json](manifest.json) records source hashes and pixel crop coordinates. [crop-avatars.py](../../../../scripts/crop-avatars.py) reproduces the set with Pillow:

```sh
python3 scripts/crop-avatars.py /path/to/avatars-1.jpeg /path/to/avatars-2.jpeg
```

The [avatar catalog](../../../src/data/avatars.js) defines stable IDs and descriptive picker labels. Existing emoji IDs remain readable from old profiles and backups and resolve to these portraits for display. New choices store an `avatar-##` ID; no image data is embedded in classroom backups.
