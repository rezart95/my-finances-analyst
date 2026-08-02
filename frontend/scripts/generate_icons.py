"""One-off: generate the PWA/favicon icon set for the frontend.

Draws a simple flat icon (navy background, white ascending bar chart, cyan
trend line with a dot) at master resolution, then derives every size the
manifest/index.html/favicon reference. Re-run after changing colors/shapes
below; regenerated files overwrite frontend/public directly.

Usage:
    python frontend/scripts/generate_icons.py
"""
from pathlib import Path

from PIL import Image, ImageDraw

PUBLIC_DIR = Path(__file__).parent.parent / "public"

BACKGROUND = (17, 34, 64)  # deep navy
BAR_COLOR = (255, 255, 255)  # white
ACCENT_COLOR = (34, 211, 238)  # cyan


def draw_glyph(draw: ImageDraw.ImageDraw, size: int, margin_ratio: float) -> None:
    """Draw the ascending bar-chart + trend line glyph within a safe margin."""
    margin = size * margin_ratio
    content = size - 2 * margin

    bar_count = 4
    gap = content * 0.08
    bar_width = (content - gap * (bar_count - 1)) / bar_count
    heights = [0.35, 0.55, 0.72, 0.92]

    base_y = margin + content
    tops = []
    for i, h in enumerate(heights):
        x0 = margin + i * (bar_width + gap)
        x1 = x0 + bar_width
        bar_h = content * h
        y0 = base_y - bar_h
        radius = bar_width * 0.18
        draw.rounded_rectangle([x0, y0, x1, base_y], radius=radius, fill=BAR_COLOR)
        tops.append((x0 + bar_width / 2, y0 - content * 0.05))

    line_width = max(2, int(size * 0.018))
    draw.line(tops, fill=ACCENT_COLOR, width=line_width, joint="curve")
    dot_r = size * 0.028
    last_x, last_y = tops[-1]
    draw.ellipse(
        [last_x - dot_r, last_y - dot_r, last_x + dot_r, last_y + dot_r],
        fill=ACCENT_COLOR,
    )


def make_maskable(size: int) -> Image.Image:
    """Full-bleed square, glyph kept within the ~80% safe zone for Android masking."""
    img = Image.new("RGB", (size, size), BACKGROUND)
    draw = ImageDraw.Draw(img)
    draw_glyph(draw, size, margin_ratio=0.22)
    return img


def make_rounded(size: int, corner_ratio: float = 0.22) -> Image.Image:
    """Rounded-square icon for regular/any use (favicons, apple-touch-icon)."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [0, 0, size, size], radius=size * corner_ratio, fill=255
    )
    bg = Image.new("RGBA", (size, size), BACKGROUND + (255,))
    draw = ImageDraw.Draw(bg)
    draw_glyph(draw, size, margin_ratio=0.16)
    img.paste(bg, (0, 0), mask)
    return img


def main() -> None:
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)

    make_maskable(512).save(PUBLIC_DIR / "icon-maskable-512.png")
    make_rounded(512).save(PUBLIC_DIR / "logo512.png")
    make_rounded(192).save(PUBLIC_DIR / "logo192.png")
    make_rounded(180).save(PUBLIC_DIR / "apple-touch-icon.png")

    favicon_sizes = [16, 32, 48]
    favicon_frames = [make_rounded(s) for s in favicon_sizes]
    favicon_frames[0].save(
        PUBLIC_DIR / "favicon.ico",
        format="ICO",
        sizes=[(s, s) for s in favicon_sizes],
    )

    print(f"Wrote icons to {PUBLIC_DIR}")


if __name__ == "__main__":
    main()
