"""Verify the subsetted fonts cover every character the site renders."""
import re
from fontTools.ttLib import TTFont

SRC_FILES = [
    "src/config/site.ts",
    "src/components/site/intro.tsx",
    "src/components/site/experience.tsx",
    "src/components/site/catalogue.tsx",
    "src/components/site/sections.tsx",
    "src/components/site/chrome.tsx",
    "src/components/site/effects.tsx",
    "src/app/layout.tsx",
]

src = ""
for f in SRC_FILES:
    src += open(f, encoding="utf8").read()

# collect chars from string literals (single, double, backtick)
literals = re.findall(r'"([^"\\]*(?:\\.[^"\\]*)*)"' + r"|'([^'\\]*(?:\\.[^'\\]*)*)'" + r"|`([^`]*)`", src)
text = "".join(a + b + c for a, b, c in literals)
# runtime-generated chars: faNum digit table + common ASCII that JSX/classnames produce
text += "۰۱۲۳۴۵۶۷۸۹0123456789 ■□←×—…·*"

chars = sorted({c for c in text if c not in " \n\t\r"})

fonts = {}
for name in ["ruqaa-700", "amiri-400", "amiri-700", "gulzar-400"]:
    tt = TTFont(f"src/app/fonts/{name}.woff2")
    fonts[name] = tt.getBestCmap()

# default-ignorable / zero-width controls: the shaper handles these
# without a cmap entry (ZWNJ etc.) — not visible ink
IGNORABLE = lambda cp: 0x200B <= cp <= 0x200F or cp == 0x061C

all_ok = True
for name, cmap in fonts.items():
    missing = [c for c in chars if ord(c) not in cmap and not IGNORABLE(ord(c))]
    if missing:
        all_ok = False
        print(f"{name}: MISSING {len(missing)}: " + " ".join(f"{c}(U+{ord(c):04X})" for c in missing))
    else:
        print(f"{name}: all {len(chars)} chars covered")

print("RESULT:", "FULL COVERAGE" if all_ok else "GAPS FOUND")
