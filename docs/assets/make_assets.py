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
# A few dishes of the sample week (tests/fixtures/sample-week) by cell, (column, row); the
# other cells are scribbles. The list holds lines of its Monday note.
WORDS = {(2, 0): "pasta", (4, 0): "soup", (5, 0): "curry", (6, 0): "chicken"}
LIST = ["2 carrots", "ginger", "coconut milk"]


def scribble(s: Sketch, x: float, y: float, w: float, stroke: str) -> str:
    """A line of handwriting nobody needs to read."""
    pts, k = [], 0
    while k * 9 <= w:
        pts.append((x + k * 9 + s._j(1.5), y + (3.5 if k % 2 else -3.5) + s._j(1.5)))
        k += 1
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f}" + "".join(
        f" Q{(a[0] + b[0]) / 2:.1f} {b[1] * 1.0:.1f} {b[0]:.1f} {b[1]:.1f}" for a, b in zip(pts, pts[1:]))
    return (f'<path d="{d}" fill="none" stroke="{stroke}" stroke-width="2" stroke-linecap="round" '
            f'stroke-linejoin="round"/>')


def hero(t: dict) -> str:
    W, H, L, R = 1280, 640, 96, 1184
    s = Sketch(seed=5)
    body = [
        text("can a family plan a week", L, 150, 60, t["ink"]),
        text("of meals in five minutes?", L, 222, 60, t["ink"]),
    ]
    # the week board: seven days, lunch above dinner
    cw, ch, top = 100, 74, 340
    body.append(fill(t, L, top, 7 * cw, 2 * ch))
    for col in range(7):
        for row in range(2):
            x, y = L + col * cw, top + row * ch
            word = WORDS.get((col, row))
            if word:
                fits(word, 18, cw - 16)
                body.append(text(word, x + cw / 2, y + ch / 2 + 6, 18, t["ink"], "middle"))
            else:
                body.append(scribble(s, x + 22, y + ch / 2, cw - 44 - 12 * ((col + row) % 3), t["quiet"]))
    right = L + 7 * cw
    for k in range(8):
        body.append(s.line(L + k * cw, top, L + k * cw, top + 2 * ch, t["accent_line"]))
    for k in range(3):
        body.append(s.line(L, top + k * ch, right, top + k * ch, t["accent_line"]))
    # one list for the errand, two lines ticked off
    lx, ly, lw, lh = 930, 300, R - 930, 300
    body.append(s.arrow(right + 24, top + ch, lx - 24, top + ch, t["ink"]))
    body.append(fill(t, lx, ly, lw, lh))
    body.append(s.box(lx, ly, lw, lh, t["accent_line"]))
    for i in range(6):
        y = ly + 48 + i * 42
        body.append(f'<rect x="{lx + 26}" y="{y - 14}" width="16" height="16" rx="2" fill="none" '
                    f'stroke="{t["ink"]}" stroke-width="2"/>')
        if i < 2:
            body.append(s.line(lx + 26, y - 8, lx + 33, y + 2, t["ink"], rough=0.5)
                        + s.line(lx + 33, y + 2, lx + 46, y - 20, t["ink"], rough=0.5))
        if i < len(LIST):
            fits(LIST[i], 19, lw - 80)
            body.append(text(LIST[i], lx + 58, y + 1, 19, t["quiet"] if i < 2 else t["ink"]))
        else:
            body.append(scribble(s, lx + 62, y - 6, 110 + 30 * (i % 2), t["quiet"]))
    return svg(W, H, body, t["paper"], "can a family plan a week of meals in five minutes?")


# ---------------------------------------------------------------- hand-drawn: the parts of the app
def system(t: dict) -> str:
    W, H = 1280, 670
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

    # below: who shares it and what it learns
    bty, bth = 540, 100
    node(30, bty, 450, bth, "household", "invite link, live on every phone and ipad", ink)
    node(700, bty, 300, bth, "statistics", "how the family eats and shops", ink)
    for x in (165, 485):
        body.append(s.line(x, cy + chh + 8, x, bty - 8, quiet))
    body.append(s.arrow(590, cy + chh + 8, 770, bty - 8, ink))
    body.append(s.arrow(1200, cy + chh + 8, 1010, bty - 8, ink))
    return svg(W, H, body, t["paper"], "the parts of essensplan and how they connect")


def main() -> None:
    for name, t in THEMES.items():
        for stem, content in (("hero", hero(t)), ("system", system(t))):
            path = HERE / f"{stem}-{name}.svg"
            path.write_text(content, encoding="utf-8")
            print(f"wrote {path.relative_to(ROOT)} ({path.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
