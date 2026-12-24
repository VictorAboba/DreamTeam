# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools[woff]>=4.50"]
# ///
"""DreamTeam logo: a star assembled by a swarm of dots, a few of them still flying in.

    uv run scripts/logo.py --font jetbrains-mono-latin-700-normal.woff

Without --font only the files with no wordmark are written. All of them:

- src/dreamteam/static/, the web interface: logo.svg (the header: the same star of fewer, larger dots, readable at
  30 px), logo-animated.svg (a copy of logo-mark-animated.svg, on the empty sessions page) and favicon.svg (a solid
  star with two dots, for 16 px). The terminal interface has its own star of braille dots, printed by --braille and
  kept in src/dreamteam/tui/theme.py (LOGO).
- docs/assets/, the README: the files below.

It writes docs/assets/logo-mark.svg (the star alone, one file for light and dark backgrounds) and
docs/assets/logo-light.svg / logo-dark.svg (the star with the "DreamTeam" wordmark, for GitHub's light and dark
themes), plus an -animated copy of each. The wordmark is JetBrains Mono Bold (SIL OFL,
github.com/JetBrains/JetBrainsMono) turned into outlines, because an SVG shown through <img> can't load fonts. Any
.ttf/.otf/.woff/.woff2 of it will do, but builds of the font differ by hundredths of a unit: the committed files come
from jetbrains-mono-latin-700-normal.woff of @fontsource/jetbrains-mono 5.3.0.

Every dot's place comes from a formula (a sunflower spiral cut to the star's outline), not from randomness, so the
star is the same on every run. In the animated files the dots start as a pale cloud around the star and swirl into
those places, the middle first and the rays last, and the grey stragglers arrive after them: CSS, played once, about
2.3 s, ending on exactly the static picture. With prefers-reduced-motion the static picture is shown at once. The cloud
and the timings come from seeded generators, so these files are also the same on every run."""

from __future__ import annotations

import argparse
import math
import random
import sys
from pathlib import Path

ACCENT = "#d97757"           # the accent of the board and the terminal UI
GREY = "#85858d"             # readable on white and on GitHub's dark background alike
TEXT_ON_LIGHT = "#1f2328"    # GitHub's text colours, light and dark theme
TEXT_ON_DARK = "#e6edf3"
GOLDEN_ANGLE = math.pi * (3 - math.sqrt(5))

SIZE = 64                    # the mark's viewBox is SIZE x SIZE
STAR = (31.0, 33.0)          # centre of the star
STAR_R = 31.5                # half its height; its width is STAR_W of that
STAR_W = 0.88
STAR_P = 0.56                # outline |x|^p + |y|^p = 1: below 1 the sides curve in and the rays sharpen
SPACING = 1.66               # distance between neighbouring dots, roughly SPACING * 1.77
DOT_R = (0.45, 1.4)          # dot radius at the outline and in the middle
# dots still on their way: (x, y, radius, opacity), along two arcs into the star
STRAGGLERS = [
    (46.6, 16.4, 1.2, .9), (50.6, 12.3, 1.05, .75), (54.9, 9.1, 0.92, .6), (59.4, 6.8, 0.78, .45), (63.4, 5.6, 0.62, .3),
    (14.6, 52.4, 1.1, .8), (10.8, 56.0, 0.9, .6), (7.0, 58.8, 0.72, .4),
]

# the header's mark: (spacing, dot radius, star's width, outline's exponent) as above, for a star of 31 around (32, 32)
SMALL = (2.6, (1.2, 3.0), 0.95, 0.62)
SMALL_STRAGGLERS = [(50.0, 14.0, 3.6, 1.0), (59.0, 6.0, 2.6, .7), (14.0, 50.0, 3.2, .85)]
FAVICON_STAR = "M32 2C34 22 42 30 62 32 42 34 34 42 32 62 30 42 22 34 2 32 22 30 30 22 32 2Z"
# the terminal's star: rows of characters (2 x 4 dots each), the radius from which a dot takes two braille dots and four,
# and the one from which its cell is bright
BRAILLE = (7, 0.95, 1.25, 0.85)

WORD = "DreamTeam"
CAP = 24.0                   # cap height of the wordmark, in the mark's units
GAP = 16.0                   # between the mark and the wordmark

# the animation
CLOUD_R = 30.5               # the cloud's radius: it stays inside the mark's square and off the wordmark
TURN = (70.0, 30.0)          # degrees a dot turns about the star's centre on its way: +TURN[1] in the middle, ±9
FLY = 1.2                    # seconds a star dot flies; it sets off within 0.6 s, the middle first
STRAY = (0.55, 1.75)         # the stragglers: when the first sets off, how long each flies
STRAY_PATH = (14.0, 10.0)    # they come from that much further out along their arcs: radius, degrees
EASE = "cubic-bezier(.45,.05,.25,1)"


def num(x: float) -> str:
    return f"{x:.2f}".rstrip("0").rstrip(".")


def swarm_dots() -> list[tuple[float, float, float]]:
    """(x, y, r) of the star's dots: a sunflower spiral, kept inside the outline, larger towards the middle."""
    cx, cy = STAR
    dots, i = [], 0
    while (r := SPACING * math.sqrt(i + 0.5)) <= STAR_R:
        x, y = cx + r * math.cos(i * GOLDEN_ANGLE), cy + r * math.sin(i * GOLDEN_ANGLE)
        i += 1
        v = (abs(x - cx) / (STAR_R * STAR_W)) ** STAR_P + (abs(y - cy) / STAR_R) ** STAR_P
        if v <= 1:
            dots.append((x, y, DOT_R[0] + (DOT_R[1] - DOT_R[0]) * (1 - v) ** 0.7))
    return dots


def mark_body() -> str:
    star = "".join(f'<circle cx="{num(x)}" cy="{num(y)}" r="{num(r)}"/>' for x, y, r in swarm_dots())
    flying = "".join(f'<circle cx="{num(x)}" cy="{num(y)}" r="{num(r)}" opacity="{num(o)}"/>'
                     for x, y, r, o in STRAGGLERS)
    return f'<g fill="{ACCENT}">{star}</g><g fill="{GREY}">{flying}</g>'


def small_body() -> str:
    """The mark for small sizes: a sunflower like swarm_dots(), of fewer and larger dots."""
    spacing, (r0, r1), width, p = SMALL
    dots, i = [], 0
    while (r := spacing * math.sqrt(i + 0.5)) <= 31:
        x, y = r * math.cos(i * GOLDEN_ANGLE), r * math.sin(i * GOLDEN_ANGLE)
        i += 1
        v = (abs(x) / (31 * width)) ** p + (abs(y) / 31) ** p
        if v <= 1:
            dots.append((32 + x, 32 + y, r0 + (r1 - r0) * (1 - v) ** 0.7))
    star = "".join(f'<circle cx="{num(x)}" cy="{num(y)}" r="{num(r)}"/>' for x, y, r in dots)
    return f'<g fill="{ACCENT}">{star}</g>{small_stragglers()}'


def small_stragglers() -> str:
    flying = "".join(f'<circle cx="{num(x)}" cy="{num(y)}" r="{num(r)}" opacity="{num(o)}"/>'
                     for x, y, r, o in SMALL_STRAGGLERS)
    return f'<g fill="{GREY}">{flying}</g>'


def braille() -> list[tuple[str, str, str]]:
    """(centre, rays, stragglers) of each row of the terminal's mark: braille characters, a space where a layer has
    nothing. The dots are those of the logo, each in the place nearest to its own. Braille has one size of dot, so a
    larger dot of the logo takes two or four of them, and the cells with only small ones go to the dimmer rays."""
    rows, two, four, bright = BRAILLE
    scale, star = rows * 4 / SIZE, {}
    for x, y, r in swarm_dots():
        dx, dy = (0.5 if r >= two else 0.0), (0.5 if r >= four else 0.0)
        for px, py in {(int(x * scale + a), int(y * scale + b)) for a in (-dx, dx) for b in (-dy, dy)}:
            star[px, py] = max(r, star.get((px, py), 0))
    flying = {(int(x * scale), int(y * scale)): 0.0 for x, y, _, _ in STRAGGLERS}
    cols = max(x for x, _ in [*star, *flying]) // 2 + 1
    bits = ((0x01, 0x08), (0x02, 0x10), (0x04, 0x20), (0x40, 0x80))
    res = []
    for row in range(rows):
        layers = [[" "] * cols for _ in range(3)]
        for col in range(cols):
            cell = {(i, j): (col * 2 + i, row * 4 + j) for i in range(2) for j in range(4)}
            dots = star if any(at in star for at in cell.values()) else flying
            on = {ij: dots[at] for ij, at in cell.items() if at in dots}
            if on:
                layer = 2 if dots is flying else 0 if max(on.values()) >= bright else 1
                layers[layer][col] = chr(0x2800 + sum(bits[j][i] for i, j in on))
        res.append(tuple("".join(layer) for layer in layers))
    return res


def turned(vx: float, vy: float, a: float) -> tuple[float, float]:
    """The vector turned by a radians (clockwise on screen, as CSS rotate() turns it)."""
    c, s = math.cos(a), math.sin(a)
    return c * vx - s * vy, s * vx + c * vy


def offset(x: float, y: float, sx: float, sy: float, a: float) -> tuple[float, float]:
    """(dx, dy) such that rotate(a) translate(dx, dy) about the star's centre moves (x, y) to (sx, sy)."""
    cx, cy = STAR
    vx, vy = turned(sx - cx, sy - cy, -a)
    return vx - (x - cx), vy - (y - cy)


def cloud(n: int) -> list[tuple[float, float]]:
    """n points spread loosely over a disc around the star: a sunflower shaken a little."""
    cx, cy = STAR
    rnd, points = random.Random(5), []
    for i in range(n):
        r = CLOUD_R * math.sqrt((i + 0.5) / n) * (0.85 + 0.3 * rnd.random())
        a = i * GOLDEN_ANGLE * 1.37 + rnd.uniform(-0.5, 0.5)
        points.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return points


def flights() -> list[tuple[float, float, float, float]]:
    """For each star dot: (dx, dy, turn in degrees, delay in seconds). rotate(turn) translate(dx, dy) about the star's
    centre puts the dot in the cloud; the animation takes that transform back to none, which carries the dot along an
    arc. Each dot gets the free cloud point nearest to where its turn would start it, the outer dots choosing first."""
    cx, cy = STAR
    dots, rnd = swarm_dots(), random.Random(11)
    dist = [math.hypot(x - cx, y - cy) / STAR_R for x, y, _ in dots]
    turns, wanted = [], []
    for (x, y, _), d in zip(dots, dist):
        a = math.radians(TURN[0] + TURN[1] * (1 - d) + rnd.uniform(-9, 9))
        k = 1.25 + 0.5 * (1 - d)  # the middle starts further out, so the cloud is a cloud and not a bigger star
        vx, vy = turned(x - cx, y - cy, a)
        turns.append(a)
        wanted.append((cx + vx * k, cy + vy * k))
    free, start = cloud(len(dots)), {}
    for i in sorted(range(len(dots)), key=lambda i: -dist[i]):
        wx, wy = wanted[i]
        start[i] = free.pop(min(range(len(free)), key=lambda j: (free[j][0] - wx) ** 2 + (free[j][1] - wy) ** 2))
    res = []
    for i, ((x, y, _), d, a) in enumerate(zip(dots, dist, turns)):
        res.append((*offset(x, y, *start[i], a), math.degrees(a), 0.4 * d + rnd.uniform(0, 0.2)))
    return res


def stray_flights() -> list[tuple[float, float, float, float]]:
    """The same for the stragglers: each comes from further out along its own arc, the inner ones of an arc first."""
    cx, cy = STAR
    res = []
    for k, (x, y, _, _) in enumerate(STRAGGLERS):
        r, a = math.hypot(x - cx, y - cy) + STRAY_PATH[0], math.atan2(y - cy, x - cx)
        turn = math.radians(STRAY_PATH[1])
        dx, dy = offset(x, y, cx + r * math.cos(a + turn), cy + r * math.sin(a + turn), turn)
        res.append((dx, dy, STRAY_PATH[1], STRAY[0] + 0.05 * (k if k < 5 else k - 5)))
    return res


def animated_mark_body() -> str:
    cx, cy = STAR

    def circle(attrs: str, dx: float, dy: float, turn: float, delay: float) -> str:
        return f'<circle {attrs} style="--x:{num(dx)};--y:{num(dy)};--a:{round(turn)};--t:{num(delay)}s"/>'

    star = "".join(circle(f'cx="{num(x)}" cy="{num(y)}" r="{num(r)}"', *f)
                   for (x, y, r), f in zip(swarm_dots(), flights()))
    flying = "".join(circle(f'cx="{num(x)}" cy="{num(y)}" r="{num(r)}" opacity="{num(o)}"', *f)
                     for (x, y, r, o), f in zip(STRAGGLERS, stray_flights()))
    # Without the media query (or with reduced motion) nothing moves and the circles simply stand in their places.
    style = ("<style>@media (prefers-reduced-motion:no-preference){"
             f"circle{{transform-box:view-box;transform-origin:{num(cx)}px {num(cy)}px;"
             f"animation:f var(--d,{num(FLY)}s) {EASE} var(--t) both}}"
             "@keyframes f{from{transform:rotate(calc(var(--a)*1deg)) translate(calc(var(--x)*1px),calc(var(--y)*1px));"
             "opacity:var(--o,.35)}}}</style>")
    return (f'{style}<g fill="{ACCENT}">{star}</g>'
            f'<g fill="{GREY}" style="--o:0;--d:{num(STRAY[1])}s">{flying}</g>')


def wordmark(font_path: Path) -> tuple[str, float]:
    """The wordmark as one path with its cap height CAP and baseline at y=CAP; returns (d, width)."""
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.ttLib import TTFont

    font = TTFont(str(font_path))
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    scale = CAP / (font["OS/2"].sCapHeight or font["head"].unitsPerEm * 0.7)
    x, parts = 0.0, []
    for ch in WORD:
        name = cmap[ord(ch)]
        pen = SVGPathPen(glyphs, ntos=num)
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x, CAP)))
        parts.append(pen.getCommands())
        x += glyphs[name].width * scale
    return " ".join(parts), x


def svg(width: float, body: str) -> str:
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {num(width)} {SIZE}" width="{num(width)}" '
            f'height="{SIZE}" role="img" aria-label="DreamTeam"><title>DreamTeam</title>{body}</svg>\n')


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    root = Path(__file__).resolve().parents[1]
    ap.add_argument("--font", type=Path, help="JetBrains Mono Bold: .ttf, .otf, .woff or .woff2 (none: no wordmark)")
    ap.add_argument("--out", type=Path, default=root / "docs" / "assets")
    ap.add_argument("--ui", type=Path, default=root / "src" / "dreamteam" / "static")
    ap.add_argument("--braille", action="store_true", help="only print the terminal's star, as theme.LOGO holds it")
    args = ap.parse_args()
    if args.braille:
        sys.stdout.reconfigure(encoding="utf-8")
        for layers in braille():
            print(f"    {layers!r},")
        return
    args.out.mkdir(parents=True, exist_ok=True)

    favicon = f'<path d="{FAVICON_STAR}" fill="{ACCENT}"/>{small_stragglers()}'
    for name, body in (("logo", small_body()), ("logo-animated", animated_mark_body()), ("favicon", favicon)):
        (args.ui / f"{name}.svg").write_text(svg(SIZE, body), encoding="utf-8")
    print(f"wrote logo.svg, logo-animated.svg, favicon.svg to {args.ui}")
    d, w = wordmark(args.font) if args.font else ("", 0.0)
    written = []
    for suffix, mark in (("", mark_body()), ("-animated", animated_mark_body())):
        (args.out / f"logo-mark{suffix}.svg").write_text(svg(SIZE, mark), encoding="utf-8")
        written.append(f"logo-mark{suffix}.svg")
        if not args.font:
            continue
        for theme, color in (("light", TEXT_ON_LIGHT), ("dark", TEXT_ON_DARK)):
            text = f'<path transform="translate({num(SIZE + GAP)} {num((SIZE - CAP) / 2)})" d="{d}" fill="{color}"/>'
            (args.out / f"logo-{theme}{suffix}.svg").write_text(svg(SIZE + GAP + w + 1, mark + text), encoding="utf-8")
            written.append(f"logo-{theme}{suffix}.svg")
    print(f"{len(swarm_dots())} dots; wrote {', '.join(written)} to {args.out}")


if __name__ == "__main__":
    main()
