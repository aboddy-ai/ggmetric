#!/usr/bin/env python3
"""
Make an article's box-art cover: a 900x1200 (3:4) JPG for the article cards, so every card on /articles and the
home shelves has the same shape as game box art. See .cursor/desk/ARTICLE-IMAGES.md.

Two modes:

  fit   Any wide image (a screenshot, key art, a press banner). The image sits full-width in the middle of the
        portrait frame over a blurred, darkened fill of itself, so nothing gets cropped.
        python3 scripts/article-cover.py fit public/articles/<slug>/hero.jpg public/articles/<slug>/cover.jpg

  card  A text card (our "style card" look: dark gradient, colored edge bars, big bold lines). Lines come from a
        small JSON spec, drawn large enough to read on a 176px-wide card.
        python3 scripts/article-cover.py card spec.json public/articles/<slug>/cover.jpg

  Card spec:
  {
    "left_bar": "#ebbd4f",             optional accent bar on the left edge
    "right_bar": "#e5564b",            optional accent bar on the right edge
    "tint": "#1a120a",                 optional bottom-right gradient tint
    "logo": "public/.../logo.png",     optional image placed at the top right
    "lines": [
      {"text": "KONAMI STYLE", "size": 120, "color": "#ffffff", "bold": true, "gap": 40},
      ...
    ]
  }
  Lines wrap to the card width; "gap" is the space after the line.

SVG input works if cairosvg is installed (pip install cairosvg).
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

W, H = 900, 1200
FONT_DIRS = [
    "/usr/share/fonts/truetype/liberation",
    "C:/Windows/Fonts",
    "/Library/Fonts",
    "/System/Library/Fonts/Supplemental",
]
FONTS = {True: ["LiberationSans-Bold.ttf", "arialbd.ttf", "Arial Bold.ttf"], False: ["LiberationSans-Regular.ttf", "arial.ttf", "Arial.ttf"]}


def font(size: int, bold: bool) -> ImageFont.FreeTypeFont:
    for folder in FONT_DIRS:
        for name in FONTS[bold]:
            path = Path(folder) / name
            if path.exists():
                return ImageFont.truetype(str(path), size)
    return ImageFont.load_default(size)


def load(path: str) -> Image.Image:
    if path.lower().endswith(".svg"):
        import cairosvg  # type: ignore

        out = Path("/tmp") / (Path(path).stem + "-render.png")
        cairosvg.svg2png(url=path, write_to=str(out), output_width=1600)
        path = str(out)
    return Image.open(path).convert("RGB")


def cover_fill(img: Image.Image) -> Image.Image:
    """Scale to cover 900x1200, center-crop."""
    scale = max(W / img.width, H / img.height)
    big = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    x, y = (big.width - W) // 2, (big.height - H) // 2
    return big.crop((x, y, x + W, y + H))


def fit(src: str, dst: str, zoom: float = 1.4) -> None:
    img = load(src)
    # Background: the image itself, blurred and darkened (blur at quarter size, then scale back up).
    bg = cover_fill(img).resize((W // 4, H // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(6))
    bg = ImageEnhance.Brightness(bg.resize((W, H), Image.BILINEAR)).enhance(0.45)
    # Foreground: a bit wider than the card (zoom) so the middle of a wide image fills the box; edges trim off.
    fw = round(W * zoom)
    fh = round(img.height * fw / img.width)
    fg = img.resize((fw, fh), Image.LANCZOS)
    left = (fw - W) // 2
    fg = fg.crop((left, 0, left + W, fh))
    bg.paste(fg, (0, (H - fh) // 2))
    save(bg, dst)


def hex_rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))  # type: ignore[return-value]


def card(spec_path: str, dst: str) -> None:
    spec = json.loads(Path(spec_path).read_text(encoding="utf-8"))
    base = Image.new("RGB", (W, H), (11, 12, 13))
    # Diagonal gradient toward the tint color in the bottom-right corner.
    tint = hex_rgb(spec.get("tint", "#141414"))
    mask = Image.new("L", (W, H))
    mask.putdata([min(255, (x + y) * 255 // (W + H) + 20) for y in range(H) for x in range(W)])
    base = Image.composite(Image.new("RGB", (W, H), tint), base, mask)
    draw = ImageDraw.Draw(base)
    if spec.get("left_bar"):
        draw.rectangle((0, 0, 17, H), fill=hex_rgb(spec["left_bar"]))
    if spec.get("right_bar"):
        draw.rectangle((W - 18, 0, W, H), fill=hex_rgb(spec["right_bar"]))
    x, max_w = 70, W - 140
    top = 120
    if spec.get("logo"):
        logo = Image.open(spec["logo"]).convert("RGBA")
        lw = min(360, logo.width)
        logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
        base.paste(logo, (W - 70 - lw, 70), logo)
        top = 90 + logo.height + 50
    # Lay out first (wrapping, and shrinking any single word too wide for the card), then center vertically.
    blocks: list[tuple[ImageFont.FreeTypeFont, tuple[int, int, int], list[str], int]] = []
    for line in spec["lines"]:
        size = line.get("size", 48)
        f = font(size, line.get("bold", False))
        while size > 24 and max(draw.textlength(w, font=f) for w in line["text"].split()) > max_w:
            size -= 4
            f = font(size, line.get("bold", False))
        rows: list[str] = []
        row = ""
        for word in line["text"].split():
            test = f"{row} {word}".strip()
            if draw.textlength(test, font=f) <= max_w or not row:
                row = test
            else:
                rows.append(row)
                row = word
        rows.append(row)
        blocks.append((f, hex_rgb(line.get("color", "#ffffff")), rows, line.get("gap", 30)))
    total = sum(round(f.size * 1.15) * len(rows) + gap for f, _, rows, gap in blocks) - blocks[-1][3]
    y = max(top, (H - total) // 2)
    for f, color, rows, gap in blocks:
        for text in rows:
            draw.text((x, y), text, font=f, fill=color)
            y += round(f.size * 1.15)
        y += gap
    if y > H - 40:
        print(f"warning: text runs to {y}px, past the bottom of the card; shorten or shrink lines", file=sys.stderr)
    save(base, dst)


def save(img: Image.Image, dst: str) -> None:
    Path(dst).parent.mkdir(parents=True, exist_ok=True)
    img.save(dst, "JPEG", quality=86, progressive=True)
    print(f"wrote {dst} ({img.width}x{img.height})")


if __name__ == "__main__":
    if len(sys.argv) != 4 or sys.argv[1] not in ("fit", "card"):
        print(__doc__)
        sys.exit(1)
    (fit if sys.argv[1] == "fit" else card)(sys.argv[2], sys.argv[3])
