"""
Builds the static "Fraunces Soft" font files the app ships with.

Why: Google's static Fraunces files (and @expo-google-fonts/fraunces) only
include the default SOFT=0 style. Check-In uses Fraunces' softer style
(SOFT axis = 100), so we cut our own static instances from the variable font.

Usage (only needed if you want to change the look):
  pip install fonttools brotli
  npm pack @fontsource-variable/fraunces && tar xzf fontsource-variable-fraunces-*.tgz
  python3 scripts/build-fraunces-soft.py package/files
"""
import sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else "package/files")
OUT = Path(__file__).resolve().parent.parent / "assets" / "fonts"
OPSZ = 40   # optical size: sturdy enough for 20pt, refined at 44pt
SOFT = 100  # the soft, rounded style
WONK = 0    # no leaning "wonky" letters

INSTANCES = [
    ("fraunces-latin-full-normal.woff2", 400, "FrauncesSoft-Regular"),
    ("fraunces-latin-full-italic.woff2", 400, "FrauncesSoft-Italic"),
    ("fraunces-latin-full-normal.woff2", 600, "FrauncesSoft-SemiBold"),
]

def rename(font, family, full):
    for rec in font["name"].names:
        if rec.nameID in (1, 16):
            rec.string = family
        elif rec.nameID in (4, 6):
            rec.string = full

for src, weight, name in INSTANCES:
    vf = TTFont(SRC / src)
    inst = instantiateVariableFont(vf, {"opsz": OPSZ, "wght": weight, "SOFT": SOFT, "WONK": WONK}, updateFontNames=False)
    inst.flavor = None
    rename(inst, name, name)
    OUT.mkdir(parents=True, exist_ok=True)
    inst.save(OUT / f"{name}.ttf")
    print("wrote", OUT / f"{name}.ttf")
