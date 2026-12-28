"""Optional map data preparation. See docs/Earth.md for inputs.

Usage: python tools/earth_data.py INPUT_DIRECTORY OUTPUT_FILE
The release compiler uses the committed outputs, without this tool.
"""

from pathlib import Path
import argparse
import base64
import glob
import io
import json
import os
import zipfile

import numpy as np
import shapefile
from PIL import Image, ImageDraw

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("inputs", type=Path)
parser.add_argument("output", type=Path)
args = parser.parse_args()
output = args.output.resolve()

os.chdir(args.inputs)


def reader(pattern):
    matches = glob.glob(f"ne_*_{pattern}.zip")
    if len(matches) != 1:
        raise ValueError(f"Expected a single archive for {pattern}")
    return shapefile.Reader(matches[0])


def parts(shape):
    ends = [*shape.parts, len(shape.points)]
    for start, end in zip(ends, ends[1:]):
        yield [((p[0] + 180) * 6, (90 - p[1]) * 6) for p in shape.points[start:end]]


def image():
    return Image.new("L", (2160, 1080))


def encode(img, fmt, **kwargs):
    stream = io.BytesIO()
    img.save(stream, fmt, **kwargs)
    return (
        "data:image/"
        + fmt.lower()
        + ";base64,"
        + base64.b64encode(stream.getvalue()).decode()
    )


with zipfile.ZipFile("NE2_50M_SR_W.zip") as f:
    im = Image.open(
        io.BytesIO(f.read(next(n for n in f.namelist() if n.endswith(".tif"))))
    )
    base = im.resize((4320, 2160), Image.Resampling.LANCZOS)
    overview = encode(
        base.resize((2160, 1080), Image.Resampling.LANCZOS), "JPEG", quality=93
    )
    tiles = [
        encode(base.crop((u, v, u + 360, v + 360)), "JPEG", quality=91)
        for v in range(0, 2160, 360)
        for u in range(0, 4320, 360)
    ]
    del im, base


def masks():
    ids = image()
    d = ImageDraw.Draw(ids)
    m = np.zeros((1080, 2160), np.uint16)
    for i, shape in enumerate(reader("admin_0_countries").iterShapes()):
        for pts in parts(shape):
            if len(pts) > 2:
                d.polygon(pts, i + 1)
    for k, name in enumerate(
        [
            "rivers_lake_centerlines",
            "lakes",
            "ports",
            "airports",
            "roads",
            "railroads",
            "urban_areas",
            "admin_0_disputed_areas",
            "admin_0_boundary_lines_disputed_areas",
        ]
    ):
        print(name, flush=True)
        im = image()
        d = ImageDraw.Draw(im)
        for s in reader(name).iterShapes():
            if k in [2, 3]:
                for p in s.points:
                    d.ellipse(
                        (
                            (p[0] + 180) * 6 - 2,
                            (90 - p[1]) * 6 - 2,
                            (p[0] + 180) * 6 + 2,
                            (90 - p[1]) * 6 + 2,
                        ),
                        1,
                    )
            else:
                for pts in parts(s):
                    if len(pts) < 2:
                        continue
                    if k in [1, 6, 7]:
                        d.polygon(pts, 1)
                    else:
                        d.line(pts, 1, 2 if k in [0, 8] else 1)
        m |= np.array(im, dtype=np.uint16) << k
    return encode(
        Image.merge(
            "RGB",
            (
                ids,
                Image.fromarray((m % 256).astype("uint8")),
                Image.fromarray((m >> 8).astype("uint8")),
            ),
        ),
        "PNG",
    )


def dem():
    from scipy.io import netcdf_file

    with netcdf_file("topo", mmap=True) as f:
        z = f.variables["z"]
        if z.shape != (10801, 21601):
            raise ValueError("Expected the grid-registered ETOPO1 ice surface")
        a = z[:10800, :21600].reshape(1080, 10, 2160, 10).mean(axis=(1, 3))
        if f.variables["y"][0] < 0:
            a = a[::-1]
        a = (a / 5).round().astype(int) + 3000
        del z
        return encode(
            Image.fromarray(
                np.stack((a // 256, a % 256, a * 0), axis=2).astype("uint8")
            ),
            "PNG",
        )


countries = []
for r in reader("admin_0_countries").iterRecords():
    countries.append(
        [
            round(r.LABEL_X, 3),
            round(r.LABEL_Y, 3),
            r.NAME_ZH,
            r.NAME_EN,
            r.ISO_A3_EH,
            r.CONTINENT,
        ]
    )
if len(countries) > 255:
    raise ValueError("Region join IDs exceed eight-bit raster capacity")
cities = sorted(
    [
        [
            round(r.LONGITUDE, 3),
            round(r.LATITUDE, 3),
            r.NAME_ZH or r.NAME,
            r.NAME_EN or r.NAME,
            r.POP_MAX,
            r.ADM0CAP,
        ]
        for r in reader("populated_places").iterRecords()
    ],
    key=lambda c: -c[4],
)


data = dict(
    base=overview,
    tiles=tiles,
    mask=masks(),
    height=dem(),
    wb={},
    cities=cities,
    countries=countries,
)
with output.open("w", encoding="utf-8", newline="\n") as out:
    out.write(
        "/* Map sources, dates and licensing in docs/Earth.md */\nwindow.EarthData="
    )
    json.dump(data, out, ensure_ascii=False, separators=(",", ":"))
    out.write(";\n")
