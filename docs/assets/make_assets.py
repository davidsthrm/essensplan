"""README visuals in light and dark: the hero (a week board turning into one shopping list) and the
hand-drawn sketch of the app's parts.

The dishes and lines are placeholders. Text is drawn as outlines from Geist (fonts/, SIL OFL 1.1), so the
SVGs need no font at view time. Needs fontTools (pip install fonttools).

    python3 docs/assets/make_assets.py
"""
import math
import random
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
FONT = TTFont(HERE / "fonts/Geist-Regular.ttf")
CMAP, GLYPHS, HMTX = FONT.getBestCmap(), FONT.getGlyphSet(), FONT["hmtx"]
UPM = FONT["head"].unitsPerEm

# Light: accent lines on paper. Dark (GitHub's dark theme): transparent background, lines in ink, the accent
# only as a 20 % fill, the lighter dark accent.
THEMES = {
    "light": {"paper": "#FAFAF7", "ink": "#1A1A1A", "quiet": "#8A8A85", "accent_line": "#6A994E", "fill": None},
    "dark": {"paper": None, "ink": "#E6EDF3", "quiet": "#8B949E", "accent_line": "#E6EDF3",
             "fill": ("#8DC26F", 0.2)},
}


# ---------------------------------------------------------------- text as outlines
def text_width(s: str, size: float) -> float:
    return sum(HMTX[CMAP[ord(c)]][0] for c in s) * size / UPM


def text(s: str, x: float, y: float, size: float, fill: str, anchor: str = "start") -> str:
    """Path for s with its baseline at y; anchor start / middle / end."""
    x -= {"start": 0, "middle": text_width(s, size) / 2, "end": text_width(s, size)}[anchor]
    advance = 0
    parts = []
    for c in s:
        name = CMAP[ord(c)]
        pen = SVGPathPen(GLYPHS)
        GLYPHS[name].draw(pen)
        if pen.getCommands():
            parts.append(f'<path transform="translate({advance:.0f} 0)" d="{pen.getCommands()}"/>')
        advance += HMTX[name][0]
    k = size / UPM
    return (f'<g fill="{fill}" transform="translate({x:.1f} {y:.1f}) scale({k:.5f} {-k:.5f})">'
            + "".join(parts) + "</g>")


def fill(t: dict, x: float, y: float, w: float, h: float) -> str:
    """The accent as a soft fill under a box, dark theme only."""
    if not t["fill"]:
        return ""
    color, opacity = t["fill"]
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}" fill-opacity="{opacity}"/>'


def svg(w: int, h: int, body: list[str], paper: str | None, title: str) -> str:
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
            f"<title>{title}</title>"
            f"<!-- text: Geist outlines, (c) The Geist Project Authors, SIL Open Font License 1.1 -->"
            + (f'<rect width="{w}" height="{h}" fill="{paper}"/>' if paper else "") + "".join(body) + "</svg>\n")


# ---------------------------------------------------------------- hand-drawn strokes
class Sketch:
    """Rough, Excalidraw-like strokes: every line drawn twice with small random offsets and a slight bow."""

    def __init__(self, seed: int):
        self.rng = random.Random(seed)

    def _j(self, r: float) -> float:
        return self.rng.uniform(-r, r)

    def line(self, x1, y1, x2, y2, stroke, width=2.2, rough=2.0, dash=False) -> str:
        out = []
        length = math.hypot(x2 - x1, y2 - y1) or 1
        nx, ny = -(y2 - y1) / length, (x2 - x1) / length
        for _ in range(2):
            a = (x1 + self._j(rough), y1 + self._j(rough))
            b = (x2 + self._j(rough), y2 + self._j(rough))
            bow = self._j(min(6, length * 0.012))
            c = ((a[0] + b[0]) / 2 + nx * bow + self._j(1), (a[1] + b[1]) / 2 + ny * bow + self._j(1))
            out.append(f'<path d="M{a[0]:.1f} {a[1]:.1f} Q{c[0]:.1f} {c[1]:.1f} {b[0]:.1f} {b[1]:.1f}" '
                       f'fill="none" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round"'
                       + (' stroke-dasharray="9 9"' if dash else "") + "/>")
        return "".join(out)

    def box(self, x, y, w, h, stroke, dash=False) -> str:
        o = 4  # corners overshoot a little, as drawn by hand
        return "".join([
            self.line(x - o, y, x + w + o, y, stroke, dash=dash),
            self.line(x + w, y - o, x + w, y + h + o, stroke, dash=dash),
            self.line(x + w + o, y + h, x - o, y + h, stroke, dash=dash),
            self.line(x, y + h + o, x, y - o, stroke, dash=dash),
        ])

    def arrow(self, x1, y1, x2, y2, stroke, dash=False) -> str:
        ang = math.atan2(y2 - y1, x2 - x1)
        head = "".join(self.line(x2, y2, x2 - 16 * math.cos(ang + s), y2 - 16 * math.sin(ang + s), stroke, rough=1)
                       for s in (0.45, -0.45))
        return self.line(x1, y1, x2, y2, stroke, dash=dash) + head




def fits(s: str, size: float, room: float) -> None:
    assert text_width(s, size) <= room, f"{s!r} is {text_width(s, size):.0f} px, room {room:.0f}"


# ---------------------------------------------------------------- hero: a week board becomes one list
WEEK = [  # (day, lunch, dinner): the sample week of the fixtures; None: nobody eats at home
    ("mon", "leftovers", "supper"), ("tue", None, "tomatoes"), ("wed", "pasta", "sausage"),
    ("thu", "skipped", "prawns"), ("fri", "soup", "toast"), ("sat", "curry", None),
    ("sun", "chicken", "apple cake"),
]
LIST = [("vegetables", ["spring onions", "ginger", "2 carrots"]), ("tins", ["400 ml coconut milk"]),
        ("dairy", ["200 ml cream", "200 g yoghurt"])]


def hero(t: dict) -> str:
    W, H, L, R = 1280, 640, 96, 1184
    s = Sketch(seed=5)
    body = [
        text("essensplan", L, 92, 24, t["quiet"]),
        text("can a family plan a week", L, 168, 56, t["ink"]),
        text("of meals in five minutes?", L, 234, 56, t["ink"]),
        text("all about planning, shopping and one fridge.", L, 282, 26, t["quiet"]),
    ]
    # the week board: seven days, lunch above dinner
    cw, ch, top = 94, 62, 410
    for i, (day, *meals) in enumerate(WEEK):
        x = L + i * cw
        body.append(text(day, x + cw / 2, top - 16, 17, t["quiet"], "middle"))
        for j, meal in enumerate(meals):
            label = meal or "away"
            color = t["quiet"] if label in ("away", "skipped") else t["ink"]
            fits(label, 16, cw - 12)
            body.append(text(label, x + cw / 2, top + j * ch + ch / 2 + 6, 16, color, "middle"))
    right = L + 7 * cw
    body.insert(4, fill(t, L, top, 7 * cw, 2 * ch))
    for k in range(8):
        body.append(s.line(L + k * cw, top, L + k * cw, top + 2 * ch, t["accent_line"]))
    for k in range(3):
        body.append(s.line(L, top + k * ch, right, top + k * ch, t["accent_line"]))
    # one list, sorted by the sections of the shop
    lx, ly, lw, lh = 900, 326, R - 900, 284
    body.append(s.arrow(right + 24, top + ch, lx - 24, top + ch, t["ink"]))
    body.append(fill(t, lx, ly, lw, lh))
    body.append(s.box(lx, ly, lw, lh, t["accent_line"]))
    y = ly + 40
    body.append(text("supermarket, monday", lx + 24, y, 19, t["ink"]))
    for section, lines in LIST:
        y += 30
        body.append(text(section, lx + 24, y, 16, t["quiet"]))
        for line in lines:
            y += 22
            fits(line, 18, lw - 64)
            body.append(text(line, lx + 44, y, 18, t["ink"]))
    assert y < ly + lh - 10
    return svg(W, H, body, t["paper"], "can a family plan a week of meals in five minutes?")


# ---------------------------------------------------------------- hand-drawn: the parts of the app
def system(t: dict) -> str:
    W, H = 1280, 720
    s = Sketch(seed=11)
    body = []

    def node(x, y, w, h, title, sub, stroke, dash=False, core=False):
        if core:
            body.append(fill(t, x, y, w, h))
        body.append(s.box(x, y, w, h, stroke, dash))
        fits(title, 26, w - 24)
        fits(sub, 18, w - 24)
        body.append(text(title, x + w / 2, y + h / 2 - 2, 26, t["quiet"] if dash else t["ink"], "middle"))
        body.append(text(sub, x + w / 2, y + h / 2 + 28, 18, t["quiet"], "middle"))
        return x, y, w, h

    def label(s_, x, y):
        body.append(text(s_, x, y, 17, t["quiet"], "middle"))

    ink, quiet = t["ink"], t["quiet"]
    # the core chain, left to right
    cy, chh = 280, 110
    lib = node(30, cy, 270, chh, "recipe library", "search, tags, season", t["accent_line"], core=True)
    week = node(350, cy, 270, chh, "week board", "suggestions, leftovers", t["accent_line"], core=True)
    notes = node(670, cy, 270, chh, "shopping notes", "one per errand, by section", t["accent_line"], core=True)
    shop = node(990, cy, 260, chh, "in the shop", "tick off, also offline", t["accent_line"], core=True)
    mid = cy + chh / 2
    for a, b in ((lib, week), (week, notes), (notes, shop)):
        body.append(s.arrow(a[0] + a[2] + 8, mid, b[0] - 8, mid, ink))

    # what feeds them, above
    ty, th = 60, 100
    photos = node(30, ty, 290, th, "cookbook photos", "read by claude, checked twice", ink)
    home = node(560, ty, 250, th, "at home", "what is there is left out", ink)
    ran = node(860, ty, 250, th, "ran out", "goes on the next note", ink)
    body.append(s.arrow(165, ty + th + 8, 165, cy - 8, ink))
    body.append(s.arrow(685, ty + th + 8, 760, cy - 8, ink))
    body.append(s.arrow(985, ty + th + 8, 860, cy - 8, ink))

    # what was not bought goes back to a later note
    by = cy + chh + 46
    xs, xn = 1120, 840
    body.append(s.line(xs, cy + chh + 8, xs, by, ink))
    body.append(s.line(xs, by, xn, by, ink))
    body.append(s.arrow(xn, by, xn, cy + chh + 8, ink))
    label("not bought: a later note", (xs + xn) / 2, by + 26)

    # below: who shares it, what it learns, what is still to build
    bty, bth = 540, 100
    house = node(30, bty, 450, bth, "household", "invite link, live on every phone and ipad", ink)
    stats = node(600, bty, 300, bth, "statistics", "how the family eats and shops", ink)
    receipt = node(990, bty, 260, bth, "receipt photo", "next, not built yet", quiet, dash=True)
    for x in (165, 485):
        body.append(s.line(x, cy + chh + 8, x, bty - 8, quiet))
    body.append(s.arrow(590, cy + chh + 8, 680, bty - 8, ink))
    body.append(s.arrow(1180, cy + chh + 8, 1180, bty - 8, quiet, dash=True))
    body.append(s.arrow(990 - 8, bty + bth / 2, 900 + 8, bty + bth / 2, quiet, dash=True))
    body.append(text("dashed: specified, not built yet", 30, 690, 17, quiet))
    return svg(W, H, body, t["paper"], "the parts of essensplan and how they connect")


def main() -> None:
    for name, t in THEMES.items():
        for stem, content in (("hero", hero(t)), ("system", system(t))):
            path = HERE / f"{stem}-{name}.svg"
            path.write_text(content, encoding="utf-8")
            print(f"wrote {path.relative_to(ROOT)} ({path.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
