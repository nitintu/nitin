"""Pixel-art project logos, drawn at 192x108 to match tools/covers.py."""
from math import cos, pi, sin
from pathlib import Path
from random import Random

from PIL import Image, ImageDraw, ImageFilter

W, H = 192, 108
OUT = Path("art/logos")
INK, CREAM, WHITE = "#120f2b", "#fff5dc", "#ffffff"
MINT, CYAN, BLUE, LILAC = "#66f4c7", "#52edec", "#3f8fd0", "#b69aff"
PURPLE, PINK, RED, ORANGE = "#8264c1", "#ff8fa8", "#e0526a", "#f7a35c"
GOLD, YELLOW, GREEN, LEAF = "#dba32e", "#ffd86b", "#3fae74", "#8fe388"
GREY, STEEL, SLATE, BROWN = "#a9b4cc", "#6c7a9c", "#39415f", "#8a5a3c"
# top, bottom, middle and light colours of each backdrop
SKIES = {
    "violet": ("#161338", "#a370f0", "#524488", "#e9c8ff"),
    "teal": ("#071e38", "#31c5ce", "#194169", "#a3fffd"),
    "sunset": ("#321433", "#f78a77", "#833c64", "#ffd4a9"),
    "green": ("#0a2430", "#5fc98a", "#1d5a55", "#d2ffc9"),
    "gold": ("#2b1a3a", "#eeb35a", "#8a4f58", "#ffeab0"),
    "blue": ("#0c1440", "#5c8df0", "#2c3f8c", "#cfe0ff"),
    "crimson": ("#1a0d1c", "#b83a4e", "#5a1f3b", "#ffc2b8"),
}
LOGOS = {}


def logo(name, sky, ground):
    def register(draw):
        LOGOS[name] = (draw, sky, ground)
        return draw
    return register


class Pen:
    def __init__(self, image):
        self.d = ImageDraw.Draw(image)

    def r(self, x, y, w, h, c):
        self.d.rectangle((x, y, x + w - 1, y + h - 1), fill=c)

    def p(self, c, *pts):
        self.d.polygon(pts, fill=c)

    def l(self, c, w, *pts):
        self.d.line(pts, fill=c, width=w)

    def o(self, x, y, r, c, ry=None):
        self.d.ellipse((x - r, y - (ry or r), x + r, y + (ry or r)), fill=c)

    def panel(self, x, y, w, h, bar, body=CREAM):
        """A small application window."""
        self.r(x, y, w, h, body)
        self.r(x, y, w, 9, bar)
        for i, c in enumerate((PINK, YELLOW, MINT)):
            self.r(x + 4 + i * 6, y + 3, 3, 3, c)

    def tick(self, x, y, c, w=3):
        self.l(c, w, (x, y), (x + 5, y + 5), (x + 14, y - 6))


def backdrop(sky, ground, rng):
    top, bottom, mid, lit = SKIES[sky]
    im = Image.new("RGB", (W, H))
    g = Pen(im)
    a, b = (tuple(bytes.fromhex(c[1:])) for c in (top, bottom))
    for y in range(H):
        g.r(0, y, W, 1, tuple(round(m + (n - m) * y / H) for m, n in zip(a, b)))
    for i in range(80):
        x, y = rng.randint(0, W - 1), rng.randint(0, 80)
        g.r(x, y, 1, 1, lit)
        if i % 14 == 0:
            g.r(x - 1, y, 3, 1, lit)
            g.r(x, y - 1, 1, 3, lit)
    if ground == "city":
        for z, c in enumerate((mid, top)):
            for x in range(0, W, 10):
                y = rng.randint(50, 86) + z * 18
                g.r(x, y, 10, H, c)
                for wx in range(x + 2, x + 9, 3):
                    for wy in range(y + 3, H, 5):
                        if rng.random() < 0.3:
                            g.r(wx, wy, 1, 2, lit)
    elif ground == "grid":
        for x in range(-300, 500, 35):
            g.l(mid, 1, (96, 69), (x, H))
        for y in (69, 71, 75, 81, 90, 104):
            g.r(0, y, W, 1, mid)
    elif ground == "clouds":
        for y, c in ((64, mid), (80, bottom), (93, lit)):
            for x in range(-15, 211, 7):
                g.o(x, y + 11 * sin(x * 0.04) + rng.randint(1, 13), 14, c)
            g.r(0, min(y + 24, 105), W, H, c)
    elif ground == "hills":
        for y, c, f in ((62, mid, 0.035), (82, top, 0.05)):
            for x in range(W):
                g.r(x, int(y + 9 * sin(x * f + y) + 3 * sin(x * 0.17)), 1, H, c)
    elif ground == "water":
        g.r(0, 70, W, H, mid)
        for i in range(70):
            y = rng.randint(71, H)
            g.r(rng.randint(0, W), y, rng.randint(3, 4 + (y - 68) // 3), 1, lit if i % 3 == 0 else bottom)
    return im


def render(name):
    draw, sky, ground = LOGOS[name]
    im = backdrop(sky, ground, Random(name))
    layer = Image.new("RGBA", (W, H))
    draw(Pen(layer))
    alpha = layer.getchannel("A")
    im.paste(SKIES[sky][0], (3, 4), alpha.filter(ImageFilter.MaxFilter(3)))
    im.paste(INK, (0, 0), alpha.filter(ImageFilter.MaxFilter(5)))
    im.paste(layer, (0, 0), alpha)
    return im


# AI & tools
@logo("codewarden", "violet", "grid")
def _(g):
    g.p(PURPLE, (96, 10), (132, 21), (132, 56), (120, 78), (96, 96), (72, 78), (60, 56), (60, 21))
    g.p(LILAC, (96, 10), (96, 96), (72, 78), (60, 56), (60, 21))
    g.p("#2b2358", (96, 18), (125, 27), (125, 54), (115, 72), (96, 87), (77, 72), (67, 54), (67, 27))
    g.l(MINT, 4, (86, 39), (74, 51), (86, 63))
    g.l(MINT, 4, (106, 39), (118, 51), (106, 63))
    g.l(YELLOW, 4, (100, 36), (92, 66))


@logo("portallens", "teal", "city")
def _(g):
    g.panel(48, 18, 78, 62, BLUE)
    g.r(54, 33, 20, 40, GREY)
    for y in (33, 44, 55, 66):
        g.r(79, y, 40, 6, "#c9d5ea")
    g.l(BROWN, 8, (121, 75), (140, 95))
    g.l(ORANGE, 4, (121, 75), (140, 95))
    g.o(108, 58, 23, GOLD)
    g.o(108, 58, 18, "#b9fbff")
    g.o(102, 51, 5, WHITE)
    g.tick(101, 60, GREEN, 4)


@logo("tracekit", "sunset", "clouds")
def _(g):
    g.panel(46, 16, 100, 76, RED, "#241c40")
    g.l(MINT, 3, (54, 34), (61, 40), (54, 46))
    for y, w, c in ((38, 30, CREAM), (50, 44, LILAC), (60, 26, YELLOW), (70, 36, PINK), (80, 20, MINT)):
        g.r(66, y, w, 3, c)
    # the bug being traced
    for dy in (-9, 0, 9):
        g.l(INK, 2, (108, 64 + dy), (140, 64 + dy))
    g.o(124, 64, 11, RED, 14)
    g.r(123, 52, 2, 26, INK)
    g.o(124, 49, 6, INK)
    for x, y in ((118, 60), (130, 60), (119, 70), (129, 70)):
        g.r(x - 1, y, 3, 3, INK)


@logo("forma", "blue", "grid")
def _(g):
    g.panel(44, 14, 104, 78, PURPLE)
    g.r(44, 23, 22, 69, SLATE)
    for y, c in ((28, PINK), (41, YELLOW), (54, MINT), (67, CYAN)):
        g.r(50, y, 10, 9, c)
    g.r(72, 29, 70, 18, LILAC)
    g.r(72, 53, 32, 32, CYAN)
    g.r(110, 53, 32, 13, YELLOW)
    g.r(110, 72, 32, 13, PINK)
    g.p(INK, (117, 57), (117, 83), (123, 78), (128, 88), (133, 86), (128, 76), (136, 75))
    g.p(WHITE, (119, 61), (119, 79), (124, 74), (129, 84), (130, 83), (126, 73), (131, 73))


@logo("designstudio", "sunset", "hills")
def _(g):
    g.r(52, 14, 88, 62, BROWN)
    g.r(56, 18, 80, 54, CREAM)
    g.o(74, 33, 8, YELLOW)
    g.p(CYAN, (56, 71), (82, 41), (108, 71))
    g.p(PURPLE, (88, 71), (112, 47), (135, 71))
    g.l(BROWN, 5, (66, 76), (56, 98))
    g.l(BROWN, 5, (126, 76), (136, 98))
    g.l(ORANGE, 6, (112, 52), (140, 22))
    g.l(GREY, 6, (107, 57), (112, 52))
    g.p(RED, (98, 67), (104, 54), (111, 61))
    for x, y in ((122, 86), (130, 90)):
        g.r(x, y, 3, 3, MINT)


@logo("docqa", "teal", "clouds")
def _(g):
    g.p(CREAM, (54, 10), (92, 10), (106, 24), (106, 94), (54, 94))
    g.p(GREY, (92, 10), (92, 24), (106, 24))
    for y, w in ((22, 26), (31, 40), (40, 36), (72, 40), (81, 28)):
        g.r(60, y, w, 3, STEEL)
    for i, (h, c) in enumerate(((8, PINK), (15, YELLOW), (11, MINT), (19, BLUE))):
        g.r(61 + i * 10, 67 - h, 7, h, c)
    g.r(98, 32, 44, 36, PURPLE)
    g.p(PURPLE, (104, 66), (104, 79), (118, 66))
    g.r(113, 38, 14, 4, YELLOW)
    g.r(125, 40, 4, 9, YELLOW)
    g.r(118, 48, 8, 4, YELLOW)
    g.r(118, 50, 4, 6, YELLOW)
    g.r(118, 59, 4, 4, YELLOW)


@logo("archivelens", "gold", "city")
def _(g):
    g.r(56, 14, 80, 82, BROWN)
    g.r(59, 17, 74, 76, "#6b4030")
    for y in (19, 45, 71):
        g.r(62, y, 68, 21, ORANGE)
        g.r(62, y, 68, 3, YELLOW)
        g.r(86, y + 12, 20, 4, INK)
        g.r(87, y + 5, 18, 5, CREAM)
    g.r(66, 38, 60, 9, CREAM)
    for x, c in ((69, BLUE), (81, RED), (93, GREEN), (105, PURPLE)):
        g.r(x, 33, 10, 13, c)
        g.r(x + 2, 36, 6, 2, WHITE)
    g.r(62, 45, 68, 21, ORANGE)
    g.r(62, 45, 68, 3, YELLOW)
    g.r(86, 57, 20, 4, INK)


@logo("chatbot", "violet", "clouds")
def _(g):
    g.r(94, 10, 4, 10, GREY)
    g.o(96, 10, 4, YELLOW)
    g.r(62, 20, 68, 50, CYAN)
    g.r(62, 62, 68, 8, BLUE)
    g.r(55, 34, 7, 20, STEEL)
    g.r(130, 34, 7, 20, STEEL)
    g.r(69, 27, 54, 34, INK)
    for x in (78, 104):
        g.r(x, 35, 10, 11, MINT)
        g.r(x + 2, 37, 3, 3, WHITE)
    g.r(87, 53, 18, 3, MINT)
    g.r(74, 74, 44, 20, LILAC)
    for x in (84, 94, 104):
        g.r(x, 81, 5, 5, INK)


# Enterprise
@logo("opschat", "gold", "hills")
def _(g):
    g.r(48, 14, 76, 48, CREAM)
    g.p(CREAM, (58, 60), (58, 76), (74, 60))
    for i, h in enumerate((10, 18, 14, 25, 30)):
        g.r(56 + i * 9, 55 - h, 6, h, (BLUE, CYAN, GREEN, ORANGE, RED)[i])
    g.r(103, 24, 15, 3, GREY)
    g.r(103, 32, 12, 3, GREY)
    g.r(88, 54, 58, 34, PURPLE)
    g.p(PURPLE, (134, 86), (134, 99), (120, 86))
    g.o(104, 71, 7, YELLOW)
    for k in range(8):
        a = k * pi / 4
        g.l(YELLOW, 2, (104 + 9 * cos(a), 71 + 9 * sin(a)), (104 + 12 * cos(a), 71 + 12 * sin(a)))
    for y, w in ((63, 20), (70, 16), (77, 20)):
        g.r(121, y, w, 3, WHITE)


@logo("docuflow", "blue", "clouds")
def _(g):
    g.r(66, 10, 60, 50, CREAM)
    for y, w in ((17, 30), (24, 46), (31, 40), (38, 46)):
        g.r(73, y, w, 3, STEEL)
    g.r(52, 42, 88, 52, ORANGE)
    g.p(YELLOW, (52, 94), (96, 60), (140, 94))
    g.p(GOLD, (52, 42), (96, 74), (52, 92))
    g.p(GOLD, (140, 42), (96, 74), (140, 92))
    g.p(YELLOW, (52, 93), (88, 68), (104, 68), (140, 93))
    g.o(132, 38, 12, RED)
    g.p(WHITE, (125, 40), (132, 31), (139, 40))
    g.r(130, 39, 5, 7, WHITE)


@logo("hse", "sunset", "city")
def _(g):
    g.d.pieslice((56, 18, 136, 104), 180, 360, fill=YELLOW)
    g.d.pieslice((56, 18, 100, 104), 180, 270, fill="#ffe99a")
    g.r(88, 14, 16, 46, ORANGE)
    g.r(92, 14, 4, 46, YELLOW)
    g.r(48, 60, 96, 9, GOLD)
    g.r(48, 60, 96, 3, YELLOW)
    g.p(GREEN, (96, 64), (112, 69), (112, 83), (96, 98), (80, 83), (80, 69))
    g.r(93, 71, 6, 18, WHITE)
    g.r(87, 77, 18, 6, WHITE)


@logo("quality", "green", "hills")
def _(g):
    g.r(56, 16, 68, 80, BROWN)
    g.r(61, 23, 58, 68, CREAM)
    g.r(78, 11, 24, 13, STEEL)
    g.r(86, 8, 8, 6, GREY)
    for y in (36, 51, 66):
        g.r(66, y - 5, 11, 11, "#c9ecd6")
        g.l(GREEN, 2, (67, y), (71, y + 4), (78, y - 6))
        g.r(82, y - 1, 30, 3, STEEL)
    g.p(RED, (113, 78), (109, 99), (120, 93), (131, 99), (127, 78))
    g.o(120, 72, 15, GOLD)
    g.o(120, 72, 11, YELLOW)
    g.tick(113, 73, INK, 3)


@logo("dpr", "gold", "city")
def _(g):
    g.r(68, 14, 7, 80, YELLOW)
    for y in range(18, 92, 10):
        g.l(BROWN, 2, (68, y), (74, y + 7))
    g.r(50, 22, 88, 6, YELLOW)
    g.p(YELLOW, (71, 8), (75, 14), (71, 22), (67, 14))
    g.r(50, 22, 12, 14, STEEL)
    g.l(CREAM, 1, (118, 28), (118, 46))
    g.r(108, 46, 21, 8, RED)
    for i, h in enumerate((14, 24, 34)):
        x = 86 + i * 18
        g.r(x, 94 - h, 15, h, (BLUE, CYAN, MINT)[i])
        for y in range(97 - h, 92, 7):
            g.r(x + 3, y, 3, 3, INK)
            g.r(x + 9, y, 3, 3, INK)
    g.r(48, 94, 96, 4, SLATE)


@logo("esg", "green", "clouds")
def _(g):
    g.o(96, 60, 36, BLUE)
    g.o(90, 54, 27, CYAN)
    g.p(GREEN, (66, 45), (80, 34), (96, 42), (90, 55), (78, 60), (70, 72), (62, 58))
    g.p(GREEN, (104, 58), (122, 50), (129, 62), (118, 82), (106, 74))
    g.r(84, 80, 14, 7, GREEN)
    g.r(94, 16, 4, 30, "#2a7d50")
    g.p(LEAF, (96, 32), (78, 28), (70, 10), (90, 13))
    g.p(GREEN, (98, 27), (118, 24), (127, 8), (106, 9))
    g.l("#2a7d50", 1, (95, 31), (77, 15))
    g.l(LEAF, 1, (99, 26), (119, 13))


@logo("rental", "sunset", "hills")
def _(g):
    g.l(YELLOW, 8, (84, 58), (112, 22), (136, 44))
    g.l(ORANGE, 3, (84, 58), (112, 22), (136, 44))
    g.p(STEEL, (128, 42), (144, 42), (146, 58), (130, 62), (124, 52))
    for x in (128, 135, 142):
        g.r(x, 60, 3, 5, GREY)
    g.r(50, 48, 44, 26, YELLOW)
    g.r(50, 66, 44, 8, GOLD)
    g.r(74, 32, 22, 32, YELLOW)
    g.r(78, 37, 14, 15, CYAN)
    g.r(80, 39, 4, 6, WHITE)
    g.r(54, 53, 14, 3, INK)
    g.r(54, 59, 14, 3, INK)
    g.d.rounded_rectangle((46, 74, 104, 95), 10, fill=SLATE)
    for x in (56, 69, 82, 95):
        g.o(x, 85, 5, GREY)
        g.o(x, 85, 2, INK)


@logo("hydrogen", "teal", "grid")
def _(g):
    g.l(CREAM, 6, (74, 54), (118, 54))
    for x in (68, 124):
        g.o(x, 54, 25, BLUE)
        g.o(x - 2, 51, 21, CYAN)
        g.o(x - 9, 41, 5, WHITE)
        g.r(x - 9, 45, 5, 22, INK)
        g.r(x + 5, 45, 5, 22, INK)
        g.r(x - 5, 53, 11, 5, INK)
    g.p(YELLOW, (100, 14), (86, 40), (96, 40), (91, 58), (108, 32), (98, 32))
    for x, y in ((86, 87), (99, 92), (111, 85)):
        g.o(x, y, 3, MINT)


@logo("solarsight", "sunset", "hills")
def _(g):
    for k in range(12):
        a = k * pi / 6
        g.l(YELLOW, 3, (122 + 17 * cos(a), 30 + 17 * sin(a)), (122 + 22 * cos(a), 30 + 22 * sin(a)))
    g.o(122, 30, 14, ORANGE)
    g.o(120, 28, 11, YELLOW)
    g.r(92, 78, 6, 18, STEEL)
    g.r(78, 94, 34, 4, GREY)
    g.p(CREAM, (62, 38), (120, 38), (138, 82), (46, 82))
    g.p("#234a9c", (65, 41), (118, 41), (133, 79), (51, 79))
    g.p(BLUE, (65, 41), (91, 41), (74, 79), (51, 79))
    for t in (0.33, 0.66):
        g.l(CREAM, 1, (65 + 53 * t, 41), (51 + 82 * t, 79))
        y = 41 + 38 * t
        g.l(CREAM, 1, (65 - 14 * t, y), (118 + 15 * t, y))


@logo("omfinance", "green", "city")
def _(g):
    for i, h in enumerate((16, 27, 22, 40, 52)):
        x = 50 + i * 14
        g.r(x, 92 - h, 11, h, GREEN)
        g.r(x, 92 - h, 4, h, LEAF)
    g.l(CREAM, 3, (52, 62), (70, 48), (84, 55), (112, 24))
    g.p(CREAM, (106, 18), (120, 14), (117, 29))
    for y in (90, 82, 74):
        g.o(130, y, 14, GOLD, 6)
        g.o(130, y - 3, 14, YELLOW, 5)
    g.o(128, 50, 15, GOLD)
    g.o(127, 49, 12, YELLOW)
    g.r(121, 42, 13, 2, BROWN)
    g.r(121, 47, 13, 2, BROWN)
    g.l(BROWN, 2, (124, 43), (130, 46), (122, 51), (131, 57))


@logo("inventory", "blue", "city")
def _(g):
    for x, y in ((50, 58), (98, 58), (74, 20)):
        g.r(x, y, 44, 36, ORANGE)
        g.r(x, y, 44, 6, YELLOW)
        g.r(x + 36, y + 6, 8, 30, "#c9743d")
        g.r(x + 18, y, 8, 15, CREAM)
        g.r(x + 5, y + 24, 12, 7, CREAM)
        for k in range(0, 10, 3):
            g.r(x + 6 + k, y + 25, 1, 5, INK)
    g.p(YELLOW, (104, 32), (97, 43), (102, 43), (98, 52), (108, 40), (103, 40))


@logo("solartwin", "violet", "grid")
def _(g):
    # one physical block and its glowing digital copy
    def block(x, y, top, left, right, line):
        g.p(top, (x, y), (x + 23, y - 12), (x + 46, y), (x + 23, y + 12))
        g.p(left, (x, y), (x + 23, y + 12), (x + 23, y + 40), (x, y + 28))
        g.p(right, (x + 46, y), (x + 23, y + 12), (x + 23, y + 40), (x + 46, y + 28))
        g.l(line, 1, (x + 11, y - 6), (x + 34, y + 6))
        g.l(line, 1, (x + 35, y - 6), (x + 12, y + 6))
    block(44, 50, BLUE, ORANGE, "#c9743d", CREAM)
    block(102, 34, "#174f6c", "#103a58", "#0d2c4a", CYAN)
    for a in (((102, 34), (125, 22), (148, 34), (125, 46), (102, 34)), ((102, 34), (102, 62), (125, 74), (148, 62), (148, 34)), ((125, 46), (125, 74))):
        g.l(CYAN, 2, *a)
    for i in range(3):
        g.r(92 + i * 5, 68 - i * 4, 3, 3, MINT)


@logo("fan4ever", "green", "hills")
def _(g):
    g.l(BROWN, 6, (76, 66), (56, 94))
    g.l(RED, 6, (66, 80), (56, 94))
    g.o(90, 40, 25, RED, 28)
    g.o(90, 40, 20, "#1d5a55", 23)
    for k in range(-16, 17, 6):
        s = (1 - (k / 21) ** 2) ** 0.5
        g.l(CREAM, 1, (90 + k, 40 - 22 * s), (90 + k, 40 + 22 * s))
        g.l(CREAM, 1, (90 - 19 * s, 40 + k), (90 + 19 * s, 40 + k))
    g.p(WHITE, (112, 58), (134, 44), (144, 62), (122, 76))
    g.l(GREY, 1, (118, 66), (138, 50))
    g.l(GREY, 1, (120, 71), (142, 58))
    g.l(BLUE, 2, (121, 54), (130, 71))
    g.o(114, 70, 8, CREAM)
    g.o(112, 72, 5, ORANGE)


# Apps
@logo("opsforge", "crimson", "city")
def _(g):
    g.p(STEEL, (52, 58), (134, 58), (134, 66), (112, 73), (112, 82), (124, 94), (70, 94), (82, 82), (82, 73), (64, 70))
    g.r(66, 58, 68, 4, GREY)
    g.l(BROWN, 7, (98, 48), (138, 28))
    g.p(GREY, (76, 40), (92, 26), (108, 46), (92, 57))
    g.p(WHITE, (76, 40), (92, 26), (96, 31), (80, 45))
    for x, y in ((70, 48), (64, 38), (76, 22), (112, 54), (122, 48), (60, 52), (108, 18)):
        g.r(x, y, 4, 4, YELLOW)
        g.r(x + 1, y + 1, 2, 2, WHITE)
    g.r(88, 72, 18, 4, ORANGE)


@logo("sprintforge", "blue", "grid")
def _(g):
    for i, (c, n) in enumerate(((PINK, 3), (YELLOW, 2), (MINT, 3))):
        x = 46 + i * 35
        g.r(x, 14, 30, 80, SLATE)
        g.r(x, 14, 30, 7, c)
        for j in range(n):
            g.r(x + 4, 26 + j * 21, 22, 16, CREAM)
            g.r(x + 7, 30 + j * 21, 14, 2, STEEL)
            g.r(x + 7, 35 + j * 21, 7, 3, c)
    g.p(YELLOW, (106, 44), (84, 74), (96, 74), (90, 99), (114, 65), (101, 65))
    g.p(WHITE, (106, 44), (90, 70), (94, 70))


@logo("folio", "teal", "city")
def _(g):
    g.r(54, 42, 84, 54, CREAM)
    for i in range(7):
        x = 50 + i * 13
        c = RED if i % 2 == 0 else CREAM
        g.r(x, 16, 14, 22, c)
        g.d.pieslice((x, 30, x + 13, 46), 0, 180, fill=c)
    g.r(62, 56, 34, 28, BLUE)
    g.r(65, 59, 28, 22, CYAN)
    g.l(WHITE, 2, (68, 74), (80, 61))
    g.r(104, 54, 26, 42, BROWN)
    g.r(108, 58, 18, 16, YELLOW)
    g.r(123, 78, 3, 4, YELLOW)
    g.r(68, 85, 22, 6, GREEN)


@logo("bookflow", "violet", "hills")
def _(g):
    g.r(50, 20, 80, 72, CREAM)
    g.r(50, 20, 80, 16, RED)
    for x in (64, 112):
        g.r(x, 13, 5, 14, GREY)
    for j in range(4):
        for i in range(6):
            c = MINT if (i, j) in ((1, 1), (4, 0), (2, 3)) else "#d5cfe6"
            g.r(56 + i * 12, 42 + j * 12, 8, 8, c)
    g.o(126, 74, 20, PURPLE)
    g.o(126, 74, 16, WHITE)
    g.l(INK, 3, (126, 63), (126, 75), (135, 79))
    for x, y in ((125, 59), (125, 87), (111, 73), (139, 73)):
        g.r(x, y, 2, 2, STEEL)


@logo("curiosprint", "blue", "clouds")
def _(g):
    for k in range(9):
        a = pi + k * pi / 8
        g.l(YELLOW, 3, (96 + 37 * cos(a), 42 + 37 * sin(a)), (96 + 43 * cos(a), 42 + 43 * sin(a)))
    g.o(96, 40, 28, GOLD)
    g.o(94, 38, 24, YELLOW)
    g.p(YELLOW, (78, 58), (114, 58), (107, 76), (85, 76))
    g.o(84, 28, 6, WHITE)
    g.l(ORANGE, 3, (88, 74), (86, 52), (96, 58), (106, 52), (104, 74))
    for y, w, c in ((76, 24, GREY), (82, 24, STEEL), (88, 18, GREY), (94, 10, STEEL)):
        g.r(96 - w // 2, y, w, 5, c)


@logo("saha", "sunset", "clouds")
def _(g):
    g.o(80, 38, 20, RED)
    g.o(112, 38, 20, RED)
    g.p(RED, (61, 44), (131, 44), (96, 84))
    g.r(80, 38, 32, 16, RED)
    g.o(75, 32, 6, PINK)
    g.o(96, 43, 7, CREAM)
    g.d.pieslice((82, 50, 110, 80), 180, 360, fill=CREAM)
    # cupped hands
    g.p(ORANGE, (48, 62), (57, 62), (68, 80), (90, 87), (90, 99), (66, 97), (52, 84))
    g.p(ORANGE, (144, 62), (135, 62), (124, 80), (102, 87), (102, 99), (126, 97), (140, 84))
    g.l(YELLOW, 2, (51, 64), (55, 83), (68, 93))
    g.l(YELLOW, 2, (141, 64), (137, 83), (124, 93))


# Games
@logo("fishing", "teal", "water")
def _(g):
    g.p(ORANGE, (128, 48), (150, 28), (145, 50), (150, 74))
    g.p(ORANGE, (80, 28), (104, 12), (114, 32))
    g.o(94, 50, 42, BLUE, 24)
    g.o(92, 45, 37, CYAN, 17)
    g.o(90, 63, 28, CREAM, 8)
    g.p(ORANGE, (92, 54), (110, 60), (94, 70))
    g.l(BLUE, 3, (76, 32), (82, 50), (76, 67))
    g.o(65, 44, 6, WHITE)
    g.r(63, 42, 5, 5, INK)
    for x in (92, 104, 116):
        g.l(BLUE, 2, (x, 38), (x + 4, 44), (x, 50))
    g.l(CREAM, 1, (46, 0), (46, 54))
    g.l(GREY, 2, (46, 52), (46, 64), (52, 64), (54, 58))


@logo("qieternal", "green", "clouds")
def _(g):
    g.o(96, 42, 34, GOLD)
    g.o(96, 42, 31, "#ffeab0")
    # robed cultivator seated in meditation
    g.p(WHITE, (96, 40), (112, 50), (117, 78), (75, 78), (80, 50))
    g.p(MINT, (96, 40), (102, 52), (96, 74), (90, 52))
    g.o(96, 82, 34, WHITE, 11)
    g.r(74, 82, 44, 4, "#bfe9da")
    g.r(84, 72, 24, 5, "#f2c39b")
    g.r(82, 66, 28, 4, GREEN)
    g.o(96, 31, 10, "#f2c39b")
    g.d.pieslice((85, 18, 107, 40), 180, 360, fill=INK)
    g.o(96, 17, 5, INK)
    g.r(88, 16, 17, 2, YELLOW)
    g.r(90, 32, 4, 1, INK)
    g.r(98, 32, 4, 1, INK)
    for x, y in ((62, 58), (130, 56), (68, 22), (124, 20), (56, 40), (136, 38)):
        g.o(x, y, 3, MINT)
        g.r(x - 1, y - 1, 2, 2, WHITE)


@logo("cybertron", "crimson", "grid")
def _(g):
    g.p(BLUE, (58, 18), (70, 26), (70, 66), (58, 58))
    g.p(BLUE, (134, 18), (122, 26), (122, 66), (134, 58))
    g.p(BLUE, (70, 26), (84, 14), (108, 14), (122, 26), (122, 74), (108, 94), (84, 94), (70, 74))
    g.p(CYAN, (90, 8), (102, 8), (105, 34), (96, 42), (87, 34))
    g.p(GREY, (76, 56), (92, 62), (100, 62), (116, 56), (116, 73), (104, 88), (88, 88), (76, 73))
    g.p(YELLOW, (75, 41), (91, 48), (91, 55), (77, 51))
    g.p(YELLOW, (117, 41), (101, 48), (101, 55), (115, 51))
    g.r(94, 50, 4, 16, WHITE)
    for y in (71, 77, 83):
        g.r(87, y, 18, 2, SLATE)


@logo("hightable", "crimson", "city")
def _(g):
    g.o(96, 54, 43, BROWN)
    g.o(96, 54, 41, GOLD)
    g.o(94, 52, 37, YELLOW)
    g.o(96, 54, 33, GOLD)
    for k in range(24):
        a = k * pi / 12
        g.r(int(95 + 38 * cos(a)), int(53 + 38 * sin(a)), 2, 2, BROWN)
    # a long table beneath a crown
    g.p(CREAM, (76, 45), (74, 25), (86, 35), (96, 21), (106, 35), (118, 25), (116, 45))
    g.r(76, 47, 40, 4, CREAM)
    g.r(70, 57, 52, 7, BROWN)
    g.r(70, 57, 52, 2, CREAM)
    g.r(76, 64, 5, 15, BROWN)
    g.r(111, 64, 5, 15, BROWN)
    g.r(94, 64, 4, 12, BROWN)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name in LOGOS:
        render(name).save(OUT / f"{name}.png", optimize=True)
    print(f"Drew {len(LOGOS)} logos")
