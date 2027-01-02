#!/usr/bin/env python3
"""Build the 3000studios.vip cinema media from assets already in the repo.

Outputs (apps/web/public/media/cinema/):
  opening-film-16x9.mp4   60 s, 1280x720, the one-minute studio showcase film
  opening-film-9x16.mp4   60 s, 720x1280, the same film cut for phones
  opening-film-poster.jpg first frame of the finale, used as the poster
  loops/<topic>.mp4       8 s silent 854x480 loops for cards and page heroes
  loops/<topic>.jpg       poster frame for each loop

Free tools only: Python 3 + Pillow + ffmpeg. Run from anywhere:
  python3 apps/web/scripts/make_cinema_media.py
"""
from __future__ import annotations

import math
import os
import random
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

WEB = Path(__file__).resolve().parents[1]
PUB = WEB / "public"
MEDIA = PUB / "media"
OUT = MEDIA / "cinema"
LOOPS = OUT / "loops"
FPS = 30

FONT_DIRS = ["/usr/share/fonts/opentype/inter", "/usr/share/fonts/truetype/dejavu"]


def font(size: int, weight: str = "Black") -> ImageFont.FreeTypeFont:
    for d in FONT_DIRS:
        for name in (f"InterDisplay-{weight}.otf", f"Inter-{weight}.otf", "DejaVuSans-Bold.ttf"):
            p = Path(d) / name
            if p.exists():
                return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


def run(cmd: list[str]) -> None:
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-4000:])
        raise SystemExit(f"command failed: {' '.join(cmd[:6])} ...")


def ease(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def ease_out(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 1 - (1 - t) ** 3


# ---------------------------------------------------------------- assets
BOOKS = sorted((PUB / "covers" / "books").glob("*.webp"))
CLEAN_SONGS = [
    "betty-boom-boom", "fix-your-lane", "i-grind-big-hustle", "just-do-you-boo",
    "lets-hear-it-for-king-j", "not-giving-up-tonight", "oooo-weee", "ride-smooth",
    "so-fresh-so-cosmic", "waynes-world", "wi-fi-fridge", "i-always-feel-like",
    "outkast-3000-studios-style", "waynes-world-laid-back-weezy-mix",
]
SONGS = [MEDIA / "covers" / f"{s}.jpg" for s in CLEAN_SONGS if (MEDIA / "covers" / f"{s}.jpg").exists()]
# Face-free brand art only (owner, 2027-01-02: no shot of his face anywhere in
# the opener). The emblem is the 3K Studios chrome mark, the podcast card is
# the gold-and-emerald podcast crest.
LOGO = MEDIA / "brand" / "3000-studios-emblem.png"
PODCAST_ART = MEDIA / "brand" / "podcast-emblem.jpg"
AERO_TRAILER = MEDIA / "aeropocalypse" / "trailer-v3b.mp4"
AERO_SRC = WEB / "media-src" / "aeropocalypse"
AERO_CINEMATIC = AERO_SRC / "cinematic-3000.mp4"   # 3000 STUDIOS warp + game logo
AERO_SPLASH = AERO_SRC / "opener-splash.mp4"       # game emblem burst
AERO_BOSSES = AERO_SRC / "trailer-web.mp4"         # boss battles, fire stage
THEME = MEDIA / "previews" / "3000-studios-podcast-theme-song-preview.mp4"
SHOP = {k: MEDIA / "shop" / f"hero-{k}.mp4" for k in ("apparel", "music", "services")}

GOLD = (242, 200, 103)
CYAN = (62, 232, 255)
VIOLET = (155, 107, 255)
ROSE = (255, 61, 127)


def load_cover(p: Path, w: int) -> Image.Image:
    im = Image.open(p).convert("RGB")
    h = round(im.height * w / im.width)
    return im.resize((w, h), Image.LANCZOS)


def round_logo(size: int) -> Image.Image:
    return Image.open(LOGO).convert("RGBA").resize((size, size), Image.LANCZOS)


# ---------------------------------------------------------------- text
def gradient(w: int, h: int, top: tuple, bottom: tuple) -> Image.Image:
    g = Image.new("RGB", (1, h))
    for y in range(h):
        k = y / max(1, h - 1)
        g.putpixel((0, y), tuple(int(top[i] + (bottom[i] - top[i]) * k) for i in range(3)))
    return g.resize((w, h))


def text_layer(W: int, H: int, lines: list[tuple[str, int, str, tuple | None]], y0: float,
               align: str = "center", x0: float = 0.5, glow: tuple = GOLD, alpha: float = 1.0,
               spacing: float = 0.25) -> Image.Image:
    """lines: (text, size, weight, fill or None for molten gold)."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    if alpha <= 0:
        return layer
    mask_all = Image.new("L", (W, H), 0)
    y = y0 * H
    placed = []
    for text, size, weight, fill in lines:
        f = font(size, weight)
        bbox = f.getbbox(text)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        if align == "center":
            x = x0 * W - tw / 2
        else:
            x = x0 * W
        placed.append((text, f, x - bbox[0], y - bbox[1], fill, tw, th))
        ImageDraw.Draw(mask_all).text((x - bbox[0], y - bbox[1]), text, font=f, fill=255)
        y += th + size * spacing
    glow_l = Image.new("RGBA", (W, H), glow + (0,))
    glow_l.putalpha(mask_all.filter(ImageFilter.GaussianBlur(max(6, W // 120))).point(lambda v: int(v * 0.85)))
    layer = Image.alpha_composite(layer, glow_l)
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    for text, f, x, yy, fill, tw, th in placed:
        sd.text((x + 3, yy + 4), text, font=f, fill=(0, 0, 0, 200))
    layer = Image.alpha_composite(layer, shadow.filter(ImageFilter.GaussianBlur(3)))
    for text, f, x, yy, fill, tw, th in placed:
        m = Image.new("L", (W, H), 0)
        ImageDraw.Draw(m).text((x, yy), text, font=f, fill=255)
        if fill is None:
            box = m.getbbox() or (0, 0, W, H)
            g = gradient(box[2] - box[0] + 2, box[3] - box[1] + 2, (255, 246, 214), (199, 142, 38))
            col = Image.new("RGB", (W, H))
            col.paste(g, (box[0], box[1]))
        else:
            col = Image.new("RGB", (W, H), fill)
        c = col.convert("RGBA")
        c.putalpha(m)
        layer = Image.alpha_composite(layer, c)
    if alpha < 1:
        a = layer.getchannel("A").point(lambda v: int(v * alpha))
        layer.putalpha(a)
    return layer


# ---------------------------------------------------------------- frame pipes
class Pipe:
    def __init__(self, path: Path, W: int, H: int, crf: int = 16):
        self.p = subprocess.Popen(
            ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
             "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", str(crf),
             "-pix_fmt", "yuv420p", str(path)],
            stdin=subprocess.PIPE,
        )

    def put(self, im: Image.Image) -> None:
        assert self.p.stdin
        self.p.stdin.write(im.convert("RGB").tobytes())

    def close(self) -> None:
        assert self.p.stdin
        self.p.stdin.close()
        if self.p.wait() != 0:
            raise SystemExit("ffmpeg pipe failed")


def render(path: Path, W: int, H: int, dur: float, fn, crf: int = 16) -> None:
    pipe = Pipe(path, W, H, crf)
    n = int(round(dur * FPS))
    for i in range(n):
        pipe.put(fn(i / FPS, i / max(1, n - 1)))
    pipe.close()


# ---------------------------------------------------------------- scenes
class Stars:
    def __init__(self, n: int, seed: int = 7):
        rnd = random.Random(seed)
        self.s = [(rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(0.05, 1.0), rnd.random()) for _ in range(n)]

    def draw(self, im: Image.Image, t: float, speed: float = 0.35, streak: float = 0.0) -> None:
        W, H = im.size
        d = ImageDraw.Draw(im)
        cx, cy = W / 2, H / 2
        for x, y, z0, hue in self.s:
            z = (z0 - t * speed) % 1.0 + 0.02
            px, py = cx + x / z * W * 0.18, cy + y / z * H * 0.18
            if not (0 <= px < W and 0 <= py < H):
                continue
            b = int(255 * min(1, (1 - z) * 1.4))
            col = (b, int(b * 0.9), int(b * (0.75 if hue < 0.5 else 1.0)))
            r = max(1, int((1 - z) * 3))
            if streak > 0:
                z2 = z + streak * 0.05
                qx, qy = cx + x / z2 * W * 0.18, cy + y / z2 * H * 0.18
                d.line((qx, qy, px, py), fill=col, width=r)
            else:
                d.ellipse((px - r, py - r, px + r, py + r), fill=col)


def nebula(W: int, H: int, t: float, tint=(GOLD, VIOLET, CYAN)) -> Image.Image:
    small = Image.new("RGB", (64, 36), (4, 5, 14))
    d = ImageDraw.Draw(small)
    for i, c in enumerate(tint):
        a = t * 0.35 + i * 2.1
        x = 32 + math.cos(a) * 20
        y = 18 + math.sin(a * 1.3) * 10
        d.ellipse((x - 16, y - 12, x + 16, y + 12), fill=tuple(int(v * 0.32) for v in c))
    return small.filter(ImageFilter.GaussianBlur(6)).resize((W, H), Image.BICUBIC)


def vignette(W: int, H: int) -> Image.Image:
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).ellipse((-W * 0.25, -H * 0.35, W * 1.25, H * 1.35), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(min(W, H) // 5))
    black = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    black.putalpha(m.point(lambda v: 255 - v))
    return black


def scene_emblem(W: int, H: int, final: bool = False):
    stars = Stars(420 if W > H else 360, 11 if final else 3)
    size = int(min(W, H) * (0.46 if W > H else 0.56))
    logo = round_logo(size)
    vig = vignette(W, H)
    portrait = H > W
    if final:
        title = [("3000 STUDIOS", int(W * (0.085 if not portrait else 0.12)), "Black", None)]
        sub = [("GAMES  ·  BOOKS  ·  MUSIC  ·  PODCAST  ·  APPS  ·  WEB", int(W * (0.018 if not portrait else 0.03)), "Bold", (235, 240, 255))]
        url = [("3000studios.vip", int(W * (0.03 if not portrait else 0.055)), "ExtraBold", CYAN)]
    else:
        title = [("3000 STUDIOS", int(W * (0.07 if not portrait else 0.11)), "Black", None)]
        sub = [("P R E S E N T S", int(W * (0.02 if not portrait else 0.035)), "Bold", (235, 240, 255))]
        url = []
    lay_title = text_layer(W, H, title, 0.70 if not portrait else 0.66)
    lay_sub = text_layer(W, H, sub, 0.83 if not portrait else 0.76, glow=CYAN)
    lay_url = text_layer(W, H, url, 0.89 if not portrait else 0.82, glow=CYAN) if url else None

    def fn(t: float, k: float) -> Image.Image:
        im = nebula(W, H, t + (5 if final else 0))
        stars.draw(im, t, speed=0.25 if final else 0.55, streak=0 if final else max(0, 1 - t / 2.5))
        im = im.convert("RGBA")
        grow = ease_out(t / 2.2)
        s = int(size * (0.55 + 0.45 * grow))
        lg = logo.resize((s, s), Image.LANCZOS)
        ring = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        cx, cy = W // 2, int(H * (0.37 if not portrait else 0.38))
        rd = ImageDraw.Draw(ring)
        pulse = 0.5 + 0.5 * math.sin(t * 3.2)
        for i, c in enumerate((GOLD, CYAN, VIOLET)):
            rr = s / 2 + 10 + i * 9 + pulse * 6
            ang = t * (60 + i * 25) * (1 if i % 2 == 0 else -1)
            rd.arc((cx - rr, cy - rr, cx + rr, cy + rr), ang, ang + 250 - i * 40, fill=c + (220,), width=3)
        ring = Image.alpha_composite(ring.filter(ImageFilter.GaussianBlur(4)), ring)
        im = Image.alpha_composite(im, ring)
        fade = ease(t / 0.9)
        lgf = lg.copy()
        lgf.putalpha(lg.getchannel("A").point(lambda v: int(v * fade)))
        im.alpha_composite(lgf, (cx - s // 2, cy - s // 2))
        # light sweep across the emblem
        sweep = (t * 0.6) % 1.6 - 0.3
        sw = Image.new("L", (W, H), 0)
        sx = int(W * sweep)
        ImageDraw.Draw(sw).polygon([(sx, 0), (sx + W // 14, 0), (sx - W // 10, H), (sx - W // 6, H)], fill=70)
        spot = Image.new("RGBA", (W, H), (255, 244, 210, 0))
        spot.putalpha(sw.filter(ImageFilter.GaussianBlur(20)))
        im = Image.alpha_composite(im, spot)
        ta = ease((t - 1.0) / 0.9)
        if ta > 0:
            lt = lay_title.copy()
            lt.putalpha(lay_title.getchannel("A").point(lambda v: int(v * ta)))
            im = Image.alpha_composite(im, lt)
        sa = ease((t - 1.8) / 0.8)
        if sa > 0:
            ls = lay_sub.copy()
            ls.putalpha(lay_sub.getchannel("A").point(lambda v: int(v * sa)))
            im = Image.alpha_composite(im, ls)
        if lay_url is not None:
            ua = ease((t - 2.6) / 0.8)
            if ua > 0:
                lu = lay_url.copy()
                lu.putalpha(lay_url.getchannel("A").point(lambda v: int(v * ua)))
                im = Image.alpha_composite(im, lu)
        im = Image.alpha_composite(im, vig)
        return im

    return fn


def scene_books(W: int, H: int, with_title: bool = True, mode: str = "columns"):
    rnd = random.Random(21 if mode == "columns" else 33)
    portrait = H > W
    cw = int(W / (7 if not portrait else 4.2)) if mode == "columns" else int(W / (9 if not portrait else 5))
    covers = [load_cover(p, cw) for p in rnd.sample(BOOKS, min(len(BOOKS), 90))]
    ch = covers[0].height
    vig = vignette(W, H)
    title = text_layer(W, H, [("310 BOOKS", int(W * (0.075 if not portrait else 0.12)), "Black", None),
                              ("3000 STUDIOS PRESS  ·  FICTION  ·  GUIDES  ·  EXAM PREP", int(W * (0.018 if not portrait else 0.03)), "Bold", (240, 240, 255))],
                       0.38 if not portrait else 0.40) if with_title else None
    cols = int(W / (cw + 14)) + 2
    speeds = [rnd.uniform(40, 95) * (1 if i % 2 else -1) for i in range(cols)]
    offsets = [rnd.uniform(0, ch) for _ in range(cols)]
    # floating mode: particles of covers rising with depth
    floaters = [(rnd.uniform(0, 1), rnd.uniform(0, 1), rnd.uniform(0.35, 1.0), rnd.randrange(len(covers)), rnd.uniform(-10, 10)) for _ in range(38)]

    def fn(t: float, k: float) -> Image.Image:
        im = nebula(W, H, t + 1.7, (VIOLET, GOLD, CYAN)).convert("RGBA")
        if mode == "columns":
            for ci in range(cols):
                x = ci * (cw + 14) - cw // 2
                off = (offsets[ci] + t * speeds[ci]) % (ch + 14)
                y = -ch + off
                j = ci * 7
                while y < H:
                    im.paste(covers[j % len(covers)], (int(x), int(y)))
                    y += ch + 14
                    j += 1
            dim = Image.new("RGBA", (W, H), (6, 6, 18, 150 if with_title else 70))
            im = Image.alpha_composite(im, dim)
        else:
            order = sorted(floaters, key=lambda f: f[2])
            for fx, fy, z, idx, rot in order:
                y = ((fy - t * 0.05 * z) % 1.2) - 0.1
                x = fx + math.sin(t * 0.6 + idx) * 0.02
                s = int(cw * (0.5 + z * 0.9))
                c = covers[idx].resize((s, int(s * ch / cw)), Image.BILINEAR).convert("RGBA")
                c = c.rotate(rot + math.sin(t + idx) * 6, expand=True, resample=Image.BILINEAR)
                if z < 0.6:
                    c = c.filter(ImageFilter.GaussianBlur(2))
                a = int(255 * (0.45 + z * 0.55))
                c.putalpha(c.getchannel("A").point(lambda v, a=a: min(v, a)))
                im.alpha_composite(c, (int(x * W - c.width / 2), int(y * H - c.height / 2)))
        if title is not None:
            a = ease((t - 0.4) / 0.8)
            lt = title.copy()
            lt.putalpha(title.getchannel("A").point(lambda v: int(v * a)))
            im = Image.alpha_composite(im, lt)
        return Image.alpha_composite(im, vig)

    return fn


def scene_music(W: int, H: int, with_title: bool = True, mode: str = "ring"):
    portrait = H > W
    size = int(min(W, H) * (0.38 if not portrait else 0.42))
    covers = [load_cover(p, size).convert("RGBA") for p in SONGS]
    vig = vignette(W, H)
    rnd = random.Random(5)
    bars = 48
    phases = [rnd.uniform(0, 6.28) for _ in range(bars)]
    title = text_layer(W, H, [("ORIGINAL MUSIC", int(W * (0.065 if not portrait else 0.1)), "Black", None),
                              ("STREAMING ON EVERY MAJOR PLATFORM", int(W * (0.018 if not portrait else 0.03)), "Bold", (240, 240, 255))],
                       0.70 if not portrait else 0.70, glow=VIOLET) if with_title else None

    def fn(t: float, k: float) -> Image.Image:
        im = nebula(W, H, t + 3.1, (VIOLET, ROSE, CYAN)).convert("RGBA")
        cx, cy = W / 2, H * (0.36 if with_title else 0.46)
        n = len(covers)
        items = []
        if mode == "ring":
            for i, c in enumerate(covers):
                a = (i / n) * math.tau + t * 0.45
                depth = (math.cos(a) + 1) / 2
                x = cx + math.sin(a) * W * (0.36 if not portrait else 0.34)
                sc = 0.45 + depth * 0.6
                items.append((depth, c, x, cy, sc))
        else:  # film strip across the frame
            gap = size * 0.62
            for i, c in enumerate(covers):
                x = ((i * gap - t * 90) % (n * gap)) - gap
                items.append((0.6, c, x, cy, 0.58))
        for depth, c, x, y, sc in sorted(items, key=lambda it: it[0]):
            s = int(size * sc)
            img = c.resize((s, s), Image.BILINEAR)
            if depth < 0.5:
                img = Image.blend(img, Image.new("RGBA", img.size, (8, 8, 20, 255)), 0.55 - depth)
            im.alpha_composite(img, (int(x - s / 2), int(y - s / 2)))
        # equalizer
        eq = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(eq)
        bw = W / bars
        base = H * (0.98 if not with_title else 0.98)
        for i in range(bars):
            v = abs(math.sin(t * 5 + phases[i])) * 0.6 + abs(math.sin(t * 2.3 + i * 0.4)) * 0.4
            bh = H * 0.16 * v
            col = tuple(int(GOLD[j] * (1 - i / bars) + CYAN[j] * (i / bars)) for j in range(3))
            d.rectangle((i * bw + 2, base - bh, (i + 1) * bw - 2, base), fill=col + (200,))
        im = Image.alpha_composite(im, eq.filter(ImageFilter.GaussianBlur(5)))
        im = Image.alpha_composite(im, eq)
        if title is not None:
            a = ease((t - 0.4) / 0.8)
            lt = title.copy()
            lt.putalpha(title.getchannel("A").point(lambda v: int(v * a)))
            im = Image.alpha_composite(im, lt)
        return Image.alpha_composite(im, vig)

    return fn


def scene_podcast(W: int, H: int, with_title: bool = True):
    portrait = H > W
    art = Image.open(PODCAST_ART).convert("RGB")
    vig = vignette(W, H)
    scale = max(W / art.width, H / art.height) * 1.15
    bg = art.resize((int(art.width * scale), int(art.height * scale)), Image.BILINEAR).filter(ImageFilter.GaussianBlur(28))
    bg = Image.eval(bg, lambda v: int(v * 0.42))
    card0 = int(min(W * 0.78, H * 0.56) if portrait else H * (0.56 if with_title else 0.72))
    cy = int(H * (0.36 if with_title else 0.46))
    title = text_layer(W, H, [("THE 3000 STUDIOS PODCAST", int(W * (0.055 if not portrait else 0.062)), "Black", None),
                              ("FOLLOW AND SUBSCRIBE  ·  EVERY EPISODE", int(W * (0.018 if not portrait else 0.03)), "Bold", (240, 240, 255))],
                       0.70 if not portrait else 0.66, glow=CYAN) if with_title else None

    def fn(t: float, k: float) -> Image.Image:
        ox = (bg.width - W) / 2 + math.sin(t * 0.5) * 24
        oy = (bg.height - H) / 2 + math.cos(t * 0.4) * 14
        im = bg.crop((int(ox), int(oy), int(ox) + W, int(oy) + H)).convert("RGBA")
        cs = int(card0 * (0.9 + 0.1 * ease_out(t / 1.4) + 0.04 * k))
        card = art.resize((cs, cs), Image.LANCZOS).convert("RGBA")
        m = Image.new("L", (cs, cs), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, cs, cs), radius=cs // 14, fill=255)
        card.putalpha(m.point(lambda v: int(v * ease(t / 0.7))))
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow)
        x0, y0 = W // 2 - cs // 2, cy - cs // 2
        gd.rounded_rectangle((x0 - 8, y0 - 8, x0 + cs + 8, y0 + cs + 8), radius=cs // 12, outline=(80, 255, 160, 200), width=6)
        im = Image.alpha_composite(im, glow.filter(ImageFilter.GaussianBlur(16)))
        im.alpha_composite(card, (x0, y0))
        wave = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(wave)
        mid = H * (0.9 if with_title else 0.88)
        pts = []
        for x in range(0, W + 8, 8):
            y = mid + math.sin(x * 0.03 + t * 7) * 18 * abs(math.sin(x * 0.006 + t * 1.4)) + math.sin(x * 0.11 - t * 9) * 5
            pts.append((x, y))
        d.line(pts, fill=(80, 255, 160, 230), width=3)
        im = Image.alpha_composite(im, wave.filter(ImageFilter.GaussianBlur(6)))
        im = Image.alpha_composite(im, wave)
        if title is not None:
            al = ease((t - 0.4) / 0.8)
            lt = title.copy()
            lt.putalpha(title.getchannel("A").point(lambda v: int(v * al)))
            im = Image.alpha_composite(im, lt)
        return Image.alpha_composite(im, vig)

    return fn


def scene_code(W: int, H: int, accent=CYAN, label: str = "apps"):
    rnd = random.Random(hash(label) & 0xFFFF)
    f = font(max(12, W // 60), "Medium")
    words = ["fn", "render()", "const", "=>", "EQ.boost", "bass", "await", "deploy", "worker", "edge",
             "useState", "<Canvas/>", "shader", "60fps", "audio.gain", "stream", "ship()", "3000", "api/v2", "cache"]
    lines = [[rnd.choice(words) for _ in range(rnd.randint(2, 6))] for _ in range(60)]
    vig = vignette(W, H)
    nodes = [(rnd.uniform(0.08, 0.92), rnd.uniform(0.12, 0.88)) for _ in range(14)]

    def fn(t: float, k: float) -> Image.Image:
        im = Image.new("RGBA", (W, H), (5, 7, 16, 255))
        d = ImageDraw.Draw(im)
        step = W // 20
        sh = (t * 30) % step
        for x in range(-step, W + step, step):
            d.line((x + sh, 0, x + sh, H), fill=(20, 34, 60, 255))
        for y in range(-step, H + step, step):
            d.line((0, y + sh, W, y + sh), fill=(20, 34, 60, 255))
        lh = f.size + 8
        scroll = (t * 40) % lh
        for i, ln in enumerate(lines):
            y = i * lh - scroll - (int(t * 40 / lh) % len(lines)) * 0
            yy = (y - t * 40) % (len(lines) * lh) - lh
            if yy > H:
                continue
            txt = "  ".join(ln)
            c = accent if i % 5 == 0 else (120, 150, 190)
            d.text((W * 0.06, yy), txt, font=f, fill=c + (170,))
        net = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        nd = ImageDraw.Draw(net)
        pts = [(x * W + math.sin(t + i) * 14, y * H + math.cos(t * 0.8 + i) * 12) for i, (x, y) in enumerate(nodes)]
        for i, p in enumerate(pts):
            for q in pts[i + 1:i + 3]:
                nd.line((p, q), fill=accent + (120,), width=2)
            r = 5 + 3 * math.sin(t * 3 + i)
            nd.ellipse((p[0] - r, p[1] - r, p[0] + r, p[1] + r), fill=GOLD + (230,))
        im = Image.alpha_composite(im, net.filter(ImageFilter.GaussianBlur(5)))
        im = Image.alpha_composite(im, net)
        return Image.alpha_composite(im, vig)

    return fn


# ---------------------------------------------------------------- video segments
def aero_segment(path: Path, W: int, H: int, start: float, dur: float, title: bool, fill: bool = False,
                 src: Path | None = None, center: bool = False) -> None:
    portrait = H > W
    src = src or AERO_TRAILER
    if portrait or fill:
        vf = f"[0:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},setsar=1[v]"
    else:
        xpos = "(W-w)/2" if center else "(W-w)*0.62"
        vf = (f"[0:v]split[a][b];[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=24:4,eq=brightness=-0.18[bg];"
              f"[b]scale=-2:{H}[fg];[bg][fg]overlay={xpos}:0,fps={FPS},setsar=1[v]")
    inputs = ["-ss", str(start), "-t", str(dur), "-i", str(src)]
    if title:
        lay = text_layer(W, H, [("AEROPOCALYPSE:", int(W * (0.06 if not portrait else 0.1)), "Black", None),
                                ("ONLINE", int(W * (0.06 if not portrait else 0.1)), "Black", None),
                                ("25 STAGES  ·  24 BOSSES", int(W * (0.02 if not portrait else 0.035)), "Bold", (240, 240, 255)),
                                ("FREE ON GOOGLE PLAY", int(W * (0.02 if not portrait else 0.035)), "ExtraBold", CYAN)],
                         0.3 if not portrait else 0.07, align="left" if not portrait else "center",
                         x0=0.06 if not portrait else 0.5, glow=ROSE)
        png = path.with_suffix(".title.png")
        lay.save(png)
        inputs += ["-loop", "1", "-t", str(dur), "-i", str(png)]
        vf += f";[1:v]format=rgba,fade=in:st=0.6:d=0.8:alpha=1[t];[v][t]overlay=0:0[v2]"
        out = "[v2]"
    else:
        out = "[v]"
    run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", vf, "-map", out, "-an",
         "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", str(FPS), str(path)])


def shop_segment(path: Path, W: int, H: int, dur_each: float) -> None:
    ins = []
    parts = []
    for i, k in enumerate(("apparel", "music", "services")):
        ins += ["-t", str(dur_each), "-i", str(SHOP[k])]
        if H > W:
            # phones: keep the whole wide shot (its titles sit edge to edge) over a blurred fill
            parts.append(f"[{i}:v]split[a{i}][b{i}];[a{i}]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=20:3,eq=brightness=-0.2[bg{i}];"
                         f"[b{i}]scale={W}:-2[fg{i}];[bg{i}][fg{i}]overlay=0:(H-h)/2,fps={FPS},setsar=1,format=yuv420p[s{i}]")
        else:
            parts.append(f"[{i}:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},setsar=1,format=yuv420p[s{i}]")
    xf = 0.5
    graph = ";".join(parts) + f";[s0][s1]xfade=transition=slideleft:duration={xf}:offset={dur_each - xf}[x1];" \
        f"[x1][s2]xfade=transition=slideleft:duration={xf}:offset={2 * dur_each - 2 * xf}[v]"
    run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", graph, "-map", "[v]", "-an",
         "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-r", str(FPS), str(path)])


def probe_dur(p: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True)
    return float(r.stdout.strip())


def build_film(W: int, H: int, out: Path, tmp: Path, crf: int) -> None:
    tag = f"{W}x{H}"
    xf = 0.6
    segs: list[tuple[Path, str]] = []

    def gen(name: str, dur: float, fn) -> Path:
        p = tmp / f"{tag}-{name}.mp4"
        render(p, W, H, dur, fn)
        return p

    # Face-free cut (owner, 2027-01-02): game cinematics and gameplay lead,
    # then books, music, podcast crest, shop, and the 3K emblem finale.
    s0 = tmp / f"{tag}-00-cinematic.mp4"
    aero_segment(s0, W, H, 0.0, 5.0, False, src=AERO_CINEMATIC, center=True)
    s1 = gen("01-emblem", 5.0, scene_emblem(W, H))
    s2a = tmp / f"{tag}-02a-splash.mp4"
    aero_segment(s2a, W, H, 0.2, 3.8, False, src=AERO_SPLASH, center=True)
    s2 = tmp / f"{tag}-02-aero.mp4"
    aero_segment(s2, W, H, 6.0, 11.5, True, src=AERO_BOSSES)
    s3 = gen("03-books", 9.0, scene_books(W, H))
    s4 = gen("04-music", 9.0, scene_music(W, H))
    s5 = gen("05-podcast", 5.0, scene_podcast(W, H))
    s6 = tmp / f"{tag}-06-shop.mp4"
    shop_segment(s6, W, H, 3.2)
    s7 = gen("07-finale", 8.5, scene_emblem(W, H, final=True))
    clips = [s0, s1, s2a, s2, s3, s4, s5, s6, s7]
    trans = ["fadewhite", "circleclose", "zoomin", "circleopen", "slideup", "radial", "smoothleft", "fadewhite"]
    durs = [probe_dur(c) for c in clips]
    ins: list[str] = []
    for c in clips:
        ins += ["-i", str(c)]
    graph = []
    prev = "[0:v]"
    acc = durs[0]
    for i in range(1, len(clips)):
        off = acc - xf
        label = f"[x{i}]"
        graph.append(f"{prev}[{i}:v]xfade=transition={trans[i - 1]}:duration={xf}:offset={off:.3f}{label}")
        prev = label
        acc = off + durs[i]
    total = acc
    graph.append(f"{prev}fade=in:st=0:d=0.6,fade=out:st={total - 1.2:.3f}:d=1.2,format=yuv420p[v]")
    graph.append(f"[{len(clips)}:a]atrim=0:{total:.3f},afade=in:st=0:d=0.8,afade=out:st={total - 2.5:.3f}:d=2.5[a]")
    run(["ffmpeg", "-v", "error", "-y", *ins, "-i", str(THEME), "-filter_complex", ";".join(graph),
         "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", str(crf),
         "-profile:v", "high", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
         "-movflags", "+faststart", "-r", str(FPS), str(out)])
    print(f"film {out.name}: {probe_dur(out):.1f}s {out.stat().st_size / 1e6:.1f} MB")


def shrink_film(src: Path, out: Path, vbit: str) -> None:
    """Two-pass to a fixed budget (about 7 MB a minute) so phones start fast."""
    log = str(src.with_suffix(""))
    common = ["-c:v", "libx264", "-preset", "slow", "-b:v", vbit, "-maxrate", "1400k", "-bufsize", "2800k",
              "-profile:v", "high", "-pix_fmt", "yuv420p", "-passlogfile", log]
    run(["ffmpeg", "-v", "error", "-y", "-i", str(src), *common, "-pass", "1", "-an", "-f", "mp4", os.devnull])
    run(["ffmpeg", "-v", "error", "-y", "-i", str(src), *common, "-pass", "2", "-c:a", "aac", "-b:a", "112k",
         "-movflags", "+faststart", str(out)])
    for f in Path(log).parent.glob(Path(log).name + "*.log*"):
        f.unlink()
    print(f"film {out.name}: {out.stat().st_size / 1e6:.1f} MB")


def home_hero_loop(_film: Path | None = None) -> None:
    """12 s silent montage for the home hero: game, books, music, no titles
    (the hero carries its own headline)."""
    out = LOOPS / "home.mp4"
    W, H = 1280, 720
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        a = tmp / "a.mp4"
        aero_segment(a, W, H, 22.0, 4.6, False, fill=True)
        b = tmp / "b.mp4"
        render(b, W, H, 4.6, scene_books(W, H, with_title=False, mode="columns"), crf=20)
        c = tmp / "c.mp4"
        render(c, W, H, 4.6, scene_music(W, H, with_title=False, mode="ring"), crf=20)
        g = ";".join(f"[{i}:v]fps=24,scale={W}:{H},setsar=1,format=yuv420p[c{i}]" for i in range(3))
        g += ";[c0][c1]xfade=transition=fade:duration=0.8:offset=3.8[x];[x][c2]xfade=transition=fade:duration=0.8:offset=7.6,format=yuv420p[v]"
        run(["ffmpeg", "-v", "error", "-y", "-i", str(a), "-i", str(b), "-i", str(c), "-filter_complex", g, "-map", "[v]", "-an",
             "-c:v", "libx264", "-preset", "slow", "-crf", "33", "-profile:v", "main", "-movflags", "+faststart", str(out)])
    run(["ffmpeg", "-v", "error", "-y", "-ss", "5.5", "-i", str(out), "-frames:v", "1", "-q:v", "5", str(LOOPS / "home.jpg")])
    print(f"loop home: {out.stat().st_size / 1e3:.0f} KB")


def loop_from_frames(name: str, fn, dur: float = 8.0, W: int = 854, H: int = 480) -> None:
    raw = LOOPS / f"{name}.raw.mp4"
    render(raw, W, H, dur, fn, crf=18)
    finish_loop(raw, name)


def finish_loop(src: Path, name: str, start: float = 0.0, dur: float = 8.0, vf_extra: str = "") -> None:
    out = LOOPS / f"{name}.mp4"
    vf = f"scale=854:480:force_original_aspect_ratio=increase,crop=854:480,fps=24{vf_extra},format=yuv420p"
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(start), "-t", str(dur), "-i", str(src), "-vf", vf, "-an",
         "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-profile:v", "main", "-movflags", "+faststart", str(out)])
    run(["ffmpeg", "-v", "error", "-y", "-ss", "1.5", "-i", str(out), "-frames:v", "1", "-q:v", "5", str(LOOPS / f"{name}.jpg")])
    if src.name.endswith(".raw.mp4"):
        src.unlink()
    print(f"loop {name}: {out.stat().st_size / 1e3:.0f} KB")


def build_loops(tmp: Path) -> None:
    LOOPS.mkdir(parents=True, exist_ok=True)
    W, H = 854, 480
    # Aeropocalypse gameplay, landscape composite
    aero = tmp / "aero-loop-src.mp4"
    aero_segment(aero, W, H, 20.0, 8.0, False, fill=True)
    finish_loop(aero, "aeropocalypse")
    loop_from_frames("books", scene_books(W, H, with_title=False, mode="columns"))
    loop_from_frames("library", scene_books(W, H, with_title=False, mode="float"))
    loop_from_frames("music", scene_music(W, H, with_title=False, mode="ring"))
    loop_from_frames("video", scene_music(W, H, with_title=False, mode="strip"))
    loop_from_frames("podcast", scene_podcast(W, H, with_title=False))
    loop_from_frames("apps", scene_code(W, H, CYAN, "apps"))
    loop_from_frames("projects", scene_code(W, H, VIOLET, "projects"))
    loop_from_frames("studio", scene_emblem(W, H, final=False), dur=6.0)
    finish_loop(SHOP["apparel"], "shop")
    finish_loop(SHOP["services"], "hire")
    finish_loop(SHOP["music"], "beats")


def build_thumbs() -> None:
    """Small covers for the 3D book tornado (public/covers/books/thumb)."""
    out = PUB / "covers" / "books" / "thumb"
    out.mkdir(parents=True, exist_ok=True)
    for p in BOOKS:
        t = out / p.name
        if t.exists():
            continue
        im = Image.open(p).convert("RGB")
        im.resize((168, round(im.height * 168 / im.width)), Image.LANCZOS).save(t, "WEBP", quality=72, method=6)
    print(f"thumbs: {len(list(out.glob('*.webp')))}")


def main() -> None:
    if not BOOKS or not SONGS or not LOGO.exists() or not AERO_TRAILER.exists() or not THEME.exists() \
            or not all(p.exists() for p in (AERO_CINEMATIC, AERO_SPLASH, AERO_BOSSES, PODCAST_ART)):
        raise SystemExit("missing source media in apps/web/public")
    OUT.mkdir(parents=True, exist_ok=True)
    only = set(sys.argv[1:])
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        if not only or "thumbs" in only:
            build_thumbs()
        if not only or "loops" in only:
            build_loops(tmp)
        if "faceloops" in only:
            LOOPS.mkdir(parents=True, exist_ok=True)
            loop_from_frames("podcast", scene_podcast(854, 480, with_title=False))
            loop_from_frames("studio", scene_emblem(854, 480, final=False), dur=6.0)
        if "shrink" in only:
            for name in ("opening-film-16x9.mp4", "opening-film-9x16.mp4"):
                src = tmp / name
                shutil.copy(OUT / name, src)
                shrink_film(src, OUT / name, "820k")
            home_hero_loop(OUT / "opening-film-16x9.mp4")
        if "filmtall" in only:
            tall_raw = tmp / "film-tall.mp4"
            build_film(720, 1280, tall_raw, tmp, 20)
            shrink_film(tall_raw, OUT / "opening-film-9x16.mp4", "820k")
            run(["ffmpeg", "-v", "error", "-y", "-ss", "2.0", "-i", str(OUT / "opening-film-9x16.mp4"),
                 "-frames:v", "1", "-q:v", "4", str(OUT / "opening-film-poster-9x16.jpg")])
        if not only or "film" in only:
            wide_raw, tall_raw = tmp / "film-wide.mp4", tmp / "film-tall.mp4"
            build_film(1280, 720, wide_raw, tmp, 20)
            build_film(720, 1280, tall_raw, tmp, 20)
            shrink_film(wide_raw, OUT / "opening-film-16x9.mp4", "820k")
            shrink_film(tall_raw, OUT / "opening-film-9x16.mp4", "820k")
            home_hero_loop(wide_raw)
            run(["ffmpeg", "-v", "error", "-y", "-ss", "2.0", "-i", str(OUT / "opening-film-16x9.mp4"),
                 "-frames:v", "1", "-q:v", "4", str(OUT / "opening-film-poster.jpg")])
            run(["ffmpeg", "-v", "error", "-y", "-ss", "2.0", "-i", str(OUT / "opening-film-9x16.mp4"),
                 "-frames:v", "1", "-q:v", "4", str(OUT / "opening-film-poster-9x16.jpg")])


if __name__ == "__main__":
    main()
