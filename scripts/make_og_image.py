"""
Generates the Open Graph card.

Runs at build time so the social preview matches the site rather than being a
screenshot that drifts out of date. Pillow is only needed for this script, so
it is not a project dependency.

The brand typefaces are looked up in IMAGEHERO_FONT_DIR first, then in the
system font directory, then it falls back to Arial. Point the environment
variable at a directory holding BricolageGrotesque.ttf and DMMono-Regular.ttf
to get the real thing.
"""
import math
import os

from PIL import Image, ImageDraw, ImageFont

WIDTH, HEIGHT = 1200, 630

BASE = (20, 22, 26)
INK = (232, 234, 237)
MUTED = (153, 161, 169)
FAINT = (106, 113, 122)
ACCENT = (255, 107, 61)
STEEL = (126, 154, 168)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT = os.path.join(ROOT, "public", "og-image.png")

FONT_DIRS = [
    os.environ.get("IMAGEHERO_FONT_DIR", ""),
    os.path.join(os.environ.get("TEMP", "/tmp"), "imagehero-fonts"),
    os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts"),
    "/usr/share/fonts/truetype/dejavu",
    "/System/Library/Fonts",
]


def find_font(*names):
    for directory in FONT_DIRS:
        if not directory or not os.path.isdir(directory):
            continue
        for name in names:
            path = os.path.join(directory, name)
            if os.path.exists(path):
                return path
    return None


def load_font(names, size, weight=None):
    path = find_font(*names)
    if not path:
        return ImageFont.load_default()

    loaded = ImageFont.truetype(path, size)

    # Variable fonts expose their weight axis; pin it so the card matches the
    # site's type scale.
    if weight is not None:
        try:
            axes = loaded.get_variation_axes()
            values = []
            for axis in axes:
                name = axis.get("name")
                if isinstance(name, bytes):
                    name = name.decode("utf-8", "ignore")
                if name == "Weight":
                    values.append(weight)
                elif name == "Width":
                    values.append(100)
                elif name == "Optical size":
                    values.append(min(96, size))
                else:
                    values.append(axis.get("default", axis.get("minimum", 0)))
            loaded.set_variation_by_axes(values)
        except (OSError, AttributeError):
            pass

    return loaded


def display(size, weight=700):
    return load_font(
        ("BricolageGrotesque.ttf", "Bricolage.ttf", "arialbd.ttf", "Arial Bold.ttf"),
        size,
        weight,
    )


def mono(size):
    return load_font(("DMMono-Regular.ttf", "DMMono.ttf", "cour.ttf", "Courier New.ttf"), size)


def body(size):
    return load_font(("arial.ttf", "Arial.ttf", "DejaVuSans.ttf"), size)


def sprocket_rail(y, color, opacity=0.2):
    """The perforated edge that runs along the top and bottom of the design."""
    overlay = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    rail = ImageDraw.Draw(overlay)
    x = 28
    while x < WIDTH - 40:
        rail.rounded_rectangle(
            [x, y, x + 22, y + 11], radius=3, fill=color + (int(255 * opacity),)
        )
        x += 36
    return overlay


def gradient(size, top, bottom):
    """A vertical two-stop gradient."""
    width, height = size
    ramp = Image.new("RGB", (1, height))
    pixels = ramp.load()
    for y in range(height):
        t = y / max(1, height - 1)
        pixels[0, y] = (
            int(top[0] + (bottom[0] - top[0]) * t),
            int(top[1] + (bottom[1] - top[1]) * t),
            int(top[2] + (bottom[2] - top[2]) * t),
        )
    return ramp.resize((width, height))


def landscape(size):
    """The same dusk scene the site draws for its live demo."""
    width, height = size
    image = gradient(size, (36, 51, 61), (225, 82, 31))
    draw = ImageDraw.Draw(image)

    sun = height * 0.115
    draw.ellipse(
        [width * 0.69 - sun, height * 0.4 - sun, width * 0.69 + sun, height * 0.4 + sun],
        fill=(255, 198, 133),
    )

    ridges = [(0.66, (75, 60, 59)), (0.78, (45, 38, 40)), (0.9, (25, 21, 23))]
    for level, color in ridges:
        points = [(0, height)]
        base = height * level
        for step in range(33):
            x = width * step / 32
            y = base - math.sin(step / 32 * math.pi * 2.3 + level * 10) * height * 0.045
            points.append((x, y))
        points.append((width, height))
        draw.polygon(points, fill=color)

    return image


def main():
    image = Image.new("RGBA", (WIDTH, HEIGHT), BASE + (255,))
    image = Image.alpha_composite(image, sprocket_rail(44, FAINT))
    image = Image.alpha_composite(image, sprocket_rail(HEIGHT - 55, FAINT))
    draw = ImageDraw.Draw(image)

    # The mark: a film frame with an exposed accent area.
    draw.rounded_rectangle([78, 78, 132, 132], radius=7, outline=INK, width=3)
    draw.rounded_rectangle([91, 91, 119, 119], radius=2, fill=ACCENT)
    for offset in (84, 102, 120):
        draw.rounded_rectangle([offset, 60, offset + 6, 65], radius=1, fill=FAINT)
        draw.rounded_rectangle([offset, 145, offset + 6, 150], radius=1, fill=FAINT)

    draw.text((152, 74), "ImageHero", font=display(44, 600), fill=INK)

    draw.text((78, 182), "Compress images without", font=display(60, 700), fill=INK)
    draw.text((78, 250), "ever leaving your machine.", font=display(60, 700), fill=ACCENT)

    draw.text(
        (78, 342),
        "Compress, resize and convert JPEG, PNG and WebP in your browser.",
        font=body(25),
        fill=MUTED,
    )
    draw.text(
        (78, 384),
        "NO UPLOADS  ·  NO ACCOUNTS  ·  NO TRACKING",
        font=mono(17),
        fill=FAINT,
    )

    # A contact sheet of exposures, bottom right.
    frame_w, frame_h = 108, 72
    gap = 12
    start_x = WIDTH - 78 - (frame_w * 4 + gap * 3)
    start_y = 436

    scene = landscape((frame_w, frame_h)).convert("RGBA")
    dim = scene.point(lambda v: int(v * 0.72)).convert("RGBA")
    tiles = [
        scene,
        dim,
        gradient((frame_w, frame_h), STEEL, BASE).convert("RGBA"),
        gradient((frame_w, frame_h), ACCENT, (120, 40, 20)).convert("RGBA"),
    ]
    labels = ["PNG", "JPEG 85", "JPEG 60", "WEBP"]

    label_font = mono(11)
    for index, tile in enumerate(tiles):
        x = start_x + index * (frame_w + gap)
        image.paste(tile, (x, start_y))
        draw.rectangle([x, start_y, x + frame_w - 1, start_y + frame_h - 1], outline=(40, 44, 52))
        draw.text((x, start_y + frame_h + 7), labels[index], font=label_font, fill=FAINT)

    os.makedirs(os.path.dirname(OUTPUT), exist_ok=True)
    image.convert("RGB").save(OUTPUT, "PNG", optimize=True)
    print("wrote", OUTPUT)


if __name__ == "__main__":
    main()
