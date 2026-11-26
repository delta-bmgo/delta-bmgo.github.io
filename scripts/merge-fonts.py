"""Merge a punctuation-only ASCII sliver of each latin subset into the
arabic subset, producing one self-contained woff2 per family+weight."""
import os
import subprocess
import tempfile

from fontTools.merge import Merger
from fontTools.ttLib import TTFont

MEDIA = ".next/dev/static/media"
OUT = "src/app/fonts"

# latin subset source per family+weight
LATIN = {
    "ruqaa-700": "86edf9f828ca22c4-s.a2b1e247.woff2",
    "amiri-400": "648474ecaeaf4c9a-s.p.caba5483.woff2",
    "amiri-700": "1062333f2bd32cfe-s.p.7f0fdb38.woff2",
    "gulzar-400": "a1cd924f7baedcf6-s.p.c31ad562.woff2",
}

# ASCII + the latin-file specials actually used by the site
LATIN_RANGE = "U+0020-007E,U+00AB,U+00B7,U+00D7,U+2010-2027"

for name, latin_src in LATIN.items():
    with tempfile.TemporaryDirectory() as tmp:
        arabic_ttf = os.path.join(tmp, "arabic.ttf")
        latin_ttf = os.path.join(tmp, "latin.ttf")
        out_ttf = os.path.join(tmp, "merged.ttf")

        # decompress the already-subsetted arabic woff2 to ttf
        f = TTFont(f"{OUT}/{name}.woff2")
        f.flavor = None
        f.save(arabic_ttf)

        # subset the latin file to the punctuation sliver, as ttf
        subprocess.run(
            [
                "pyftsubset",
                f"{MEDIA}/{latin_src}",
                f"--output-file={latin_ttf}",
                f"--unicodes={LATIN_RANGE}",
                "--layout-features=*",
                "--drop-tables+=DSIG",
            ],
            check=True,
        )

        merged = Merger().merge([arabic_ttf, latin_ttf])
        merged.flavor = "woff2"
        merged.save(f"{OUT}/{name}.woff2")

        size = os.path.getsize(f"{OUT}/{name}.woff2")
        print(f"{name}: {size / 1024:.0f}KB")

        # sanity: merged cmap covers arabic + ascii (zero-width controls
        # like ZWNJ are default-ignorable — the shaper handles them
        # without a cmap entry, so they are excluded)
        cmap = TTFont(f"{OUT}/{name}.woff2").getBestCmap()
        test = "سلام کای، پروژه‌ها ۰۱۲۳۴۵۶۷۸۹ ( ) . — … · × 1 2 3 e s c *"
        missing = [
            c
            for c in test
            if c != " " and not (0x200B <= ord(c) <= 0x200F) and ord(c) not in cmap
        ]
        assert not missing, f"{name} missing after merge: {missing}"

print("MERGE OK")
