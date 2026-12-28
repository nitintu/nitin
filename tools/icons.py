"""Export the shapes behind the project logos to icons.js, for styles that aren't pixel art.

Run this after changing tools/logos.py. art.js colours and finishes the shapes.
"""
import json
from math import cos, radians, sin

import logos

inks = []


def ink(color):
    if color not in inks:
        inks.append(color)
    return inks.index(color)


def n(value):
    return f"{value:.1f}".rstrip("0").rstrip(".")


def flat(points):
    if points and not isinstance(points[0], (tuple, list)):
        points = list(zip(points[::2], points[1::2]))
    return points


def poly(points):
    return "M" + "L".join(f"{n(x)} {n(y)}" for x, y in flat(points)) + "Z"


def oval(x, y, rx, ry):
    return f"M{n(x - rx)} {n(y)}a{n(rx)} {n(ry)} 0 1 0 {n(rx * 2)} 0a{n(rx)} {n(ry)} 0 1 0 {n(-rx * 2)} 0Z"


class Recorder(logos.Pen):
    """Stands in for the drawing pen and writes down each shape."""

    def __init__(self):
        self.shapes = []
        self.d = self

    def add(self, color, path, width=None):
        self.shapes.append([ink(color), path] + ([width] if width else []))

    def r(self, x, y, w, h, c):
        self.add(c, f"M{n(x)} {n(y)}h{n(w)}v{n(h)}h{n(-w)}Z")

    def p(self, c, *pts):
        self.add(c, poly(pts))

    def l(self, c, w, *pts):
        self.add(c, poly(pts)[:-1], w)

    def o(self, x, y, r, c, ry=None):
        self.add(c, oval(x, y, r, ry or r))

    # The few direct Pillow calls
    def pieslice(self, box, start, end, fill):
        x0, y0, x1, y1 = box
        cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
        at = lambda a: f"{n(cx + rx * cos(radians(a)))} {n(cy + ry * sin(radians(a)))}"
        large = int(end - start > 180)
        self.add(fill, f"M{n(cx)} {n(cy)}L{at(start)}A{n(rx)} {n(ry)} 0 {large} 1 {at(end)}Z")

    def rounded_rectangle(self, box, radius, fill):
        x0, y0, x1, y1 = box
        a = f"a{radius} {radius} 0 0 1 "
        w, h = x1 - x0 - radius * 2, y1 - y0 - radius * 2
        self.add(fill, f"M{x0 + radius} {y0}h{w}{a}{radius} {radius}v{h}{a}-{radius} {radius}h{-w}{a}-{radius} -{radius}v{-h}{a}{radius} -{radius}Z")

    def ellipse(self, box, fill):
        x0, y0, x1, y1 = box
        self.add(fill, oval((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2))

    def rectangle(self, box, fill):
        self.r(box[0], box[1], box[2] - box[0], box[3] - box[1], fill)

    def polygon(self, pts, fill):
        self.add(fill, poly(pts))

    def line(self, pts, fill, width=1):
        self.add(fill, poly(pts)[:-1], width)


# The first three come from tools/covers.py, which draws straight onto its background.
def cover0(g):
    top, mid, lit = "#161338", "#524488", "#e9c8ff"
    g.r(64, 29, 64, 57, top)
    g.r(67, 32, 58, 43, mid)
    g.r(74, 20, 43, 41, lit)
    g.r(78, 26, 15, 4, mid)
    for y, w in zip(range(35, 57, 5), (30, 22, 33, 26, 19)):
        g.r(78, y, w, 2, "#9266c3")
    g.r(59, 61, 73, 25, "#8264c1")
    g.r(59, 61, 73, 4, lit)
    g.r(63, 70, 15, 4, top)
    g.r(69, 78, 54, 5, top)
    g.p(lit, (76, 80), (114, 80), (108, 98), (69, 98))
    for y in range(84, 96, 4):
        g.r(75, y, 27, 1, mid)
    g.o(123, 51, 13, "#66f4c7")
    g.l(top, 3, (116, 51), (121, 56), (130, 46))


def cover1(g):
    top, mid, lit = "#071e38", "#194169", "#a3fffd"
    for x, y in ((46, 30), (144, 37), (42, 70), (155, 72), (96, 91)):
        g.l(lit, 1, (x, y), (96, y), (96, 52))
        g.o(x, y, 4, "#31c5ce")
        g.o(x, y, 2, lit)
    for y in (61, 48, 35):
        g.p(top, (62, y), (96, y + 16), (130, y), (130, y + 8), (96, y + 25), (62, y + 8))
        g.p(mid, (62, y), (96, y - 17), (130, y), (96, y + 17))
        g.l(lit, 2, (62, y), (96, y + 17), (130, y))
    g.p("#52edec", (96, 9), (113, 36), (96, 48), (79, 36))
    g.p(lit, (96, 9), (113, 36), (96, 30))
    g.p("#248fbc", (96, 30), (113, 36), (96, 48))


def cover2(g):
    g.p("#fff5dc", (49, 42), (150, 16), (104, 81), (89, 61), (72, 78), (74, 55))
    g.p("#ce6680", (74, 55), (150, 16), (89, 61), (72, 78))
    g.p("#ffd4a9", (89, 61), (150, 16), (104, 81))
    g.p("#833c64", (72, 78), (89, 61), (94, 68))


icons = {}
for name, draw in [
    ("cover0", cover0),
    ("cover1", cover1),
    ("cover2", cover2),
    *((name, parts[0]) for name, parts in logos.LOGOS.items()),
]:
    pen = Recorder()
    draw(pen)
    icons[name] = pen.shapes

with open("icons.js", "w", encoding="utf-8", newline="\n") as file:
    file.write("// Made by tools/icons.py from tools/logos.py. Edit that file instead.\n")
    file.write(f"const ICON_INKS = {json.dumps(inks)};\n")
    file.write("const ICONS = " + json.dumps(icons, separators=(",", ":")) + ";\n")
print(f"Wrote {len(icons)} icons, {len(inks)} colours")
