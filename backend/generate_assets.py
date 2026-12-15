import math
import os
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "public", "assets"))


def lerp_gradient(w: int, h: int, top_rgb, mid_rgb, bot_rgb):
    y = np.linspace(0.0, 1.0, h)[:, None, None]
    t1 = np.clip(y * 2.0, 0.0, 1.0)
    t2 = np.clip((y - 0.5) * 2.0, 0.0, 1.0)
    top = np.array(top_rgb, dtype=np.float32)
    mid = np.array(mid_rgb, dtype=np.float32)
    bot = np.array(bot_rgb, dtype=np.float32)
    arr = np.where(y < 0.5, top * (1 - t1) + mid * t1, mid * (1 - t2) + bot * t2)
    arr = np.broadcast_to(arr, (h, w, 3)).astype(np.uint8)
    return Image.fromarray(arr, mode="RGB").convert("RGBA")


def draw_fluffy_cloud(img: Image.Image, cx: int, cy: int, scale: float, tint=(255, 255, 255), alpha=235):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    puffs = [
        (0, 0, 75), (-58, 18, 56), (62, 16, 58), (-28, -32, 54), (32, -26, 50),
        (-95, 36, 42), (98, 34, 42), (0, 26, 68),
    ]
    # soft sky-blue shadow base
    for dx, dy, r in puffs:
        rr = int(r * scale)
        x = int(cx + dx * scale)
        y = int(cy + dy * scale + 10 * scale)
        d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=(210, 232, 252, int(alpha * 0.55)))
    for dx, dy, r in puffs:
        rr = int(r * scale)
        x = int(cx + dx * scale)
        y = int(cy + dy * scale)
        d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=(tint[0], tint[1], tint[2], alpha))
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius=max(1, int(3 * scale))))
    return Image.alpha_composite(img, overlay)


def draw_hill(img: Image.Image, points, color, blur=0):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    d.polygon(points, fill=color)
    if blur > 0:
        overlay = overlay.filter(ImageFilter.GaussianBlur(radius=blur))
    return Image.alpha_composite(img, overlay)


def draw_sparkles(img: Image.Image, count=45, seed=42, color=(255, 248, 200)):
    rng = random.Random(seed)
    w, h = img.size
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    for _ in range(count):
        x = rng.randint(10, w - 10)
        y = rng.randint(10, int(h * 0.85))
        r = rng.randint(2, 6)
        a = rng.randint(130, 240)
        d.ellipse((x - r * 2, y - r * 2, x + r * 2, y + r * 2), fill=(*color, a // 4))
        d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, a))
    return Image.alpha_composite(img, overlay)


def draw_castle_silhouette(img: Image.Image, cx: int, base_y: int, scale=1.0, body=(255, 249, 240, 245), roof=(79, 134, 247, 255)):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    s = scale
    # main keep
    d.rectangle((cx - int(70 * s), base_y - int(95 * s), cx + int(70 * s), base_y), fill=body)
    # towers
    for tx, th, tw in [(-95, 130, 34), (95, 130, 34), (-40, 155, 32), (40, 155, 32), (0, 195, 42)]:
        x0 = cx + int((tx - tw / 2) * s)
        x1 = cx + int((tx + tw / 2) * s)
        y0 = base_y - int(th * s)
        d.rectangle((x0, y0, x1, base_y), fill=body)
        d.polygon([(x0 - int(5 * s), y0), (cx + int(tx * s), y0 - int(42 * s)), (x1 + int(5 * s), y0)], fill=roof)
    # arch gate
    d.pieslice((cx - int(22 * s), base_y - int(48 * s), cx + int(22 * s), base_y), 180, 360, fill=(251, 191, 36, 230))
    d.rectangle((cx - int(22 * s), base_y - int(24 * s), cx + int(22 * s), base_y), fill=(251, 191, 36, 230))
    return Image.alpha_composite(img, overlay)


def make_meadow(path: str):
    w, h = 1280, 720
    img = lerp_gradient(w, h, (28, 128, 224), (92, 184, 248), (195, 238, 255))
    img = draw_fluffy_cloud(img, 240, 210, 2.2)
    img = draw_fluffy_cloud(img, 1080, 250, 2.0)
    img = draw_fluffy_cloud(img, 640, 120, 1.3, alpha=180)

    # Distant blue mountains
    pts_mtn = [(0, 490), (220, 415), (420, 455), (650, 395), (900, 445), (1120, 390), (1280, 430), (1280, 720), (0, 720)]
    img = draw_hill(img, pts_mtn, (105, 165, 215, 220), blur=2)
    img = draw_castle_silhouette(img, 1020, 440, scale=0.45)

    # Mid lush sunlit slope
    pts_mid = [(0, 410)]
    for x in range(0, 1281, 40):
        y = int(420 + 135 * (x / 1280.0) + 18 * math.sin(x / 180.0))
        pts_mid.append((x, y))
    pts_mid += [(1280, 720), (0, 720)]
    img = draw_hill(img, pts_mid, (124, 188, 62, 255))

    # Foreground vibrant meadow hill (Ghibli curve matching screenshot)
    pts_fg = [(0, 365)]
    for x in range(0, 1281, 32):
        t = x / 1280.0
        y = int(370 + 230 * (t ** 1.15) - 25 * math.sin(t * math.pi))
        pts_fg.append((x, y))
    pts_fg += [(1280, 720), (0, 720)]
    img = draw_hill(img, pts_fg, (98, 168, 44, 255))

    # Wildflowers & grass texture dots
    rng = random.Random(7)
    d = ImageDraw.Draw(img)
    for _ in range(260):
        x = rng.randint(0, w)
        t = x / 1280.0
        min_y = int(385 + 230 * (t ** 1.15) - 25 * math.sin(t * math.pi))
        y = rng.randint(min(min_y, h - 20), h - 8)
        col = rng.choice([(255, 245, 140), (255, 255, 255), (156, 215, 78), (74, 142, 32)])
        r = rng.randint(2, 5)
        d.ellipse((x - r, y - r, x + r, y + r), fill=(*col, 220))

    img = draw_sparkles(img, count=24, seed=11)
    img.convert("RGB").save(path, quality=92)


def make_world_alphabet(path: str):
    w, h = 960, 600
    img = lerp_gradient(w, h, (38, 166, 154), (129, 212, 165), (212, 245, 178))
    img = draw_fluffy_cloud(img, 200, 120, 1.3)
    img = draw_fluffy_cloud(img, 760, 140, 1.4)
    # Enchanted rolling hills + giant tree canopies
    img = draw_hill(img, [(0, 420), (320, 360), (640, 410), (960, 350), (960, 600), (0, 600)], (67, 160, 71, 255))
    img = draw_hill(img, [(0, 470), (280, 440), (620, 490), (960, 435), (960, 600), (0, 600)], (46, 125, 50, 255))
    d = ImageDraw.Draw(img)
    # Magical giant tree trunks & glowing canopies
    for tx, ty, sc in [(160, 460, 1.0), (800, 455, 1.1), (480, 430, 1.3)]:
        d.rectangle((tx - int(22 * sc), ty - int(150 * sc), tx + int(22 * sc), ty + 40), fill=(121, 85, 72, 255))
        for dx, dy, r, col in [
            (0, -175, 85, (56, 142, 60, 245)),
            (-55, -145, 65, (76, 175, 80, 245)),
            (55, -145, 65, (102, 187, 106, 245)),
            (0, -215, 68, (129, 199, 132, 245)),
        ]:
            rr = int(r * sc)
            d.ellipse((tx + int(dx * sc) - rr, ty + int(dy * sc) - rr, tx + int(dx * sc) + rr, ty + int(dy * sc) + rr), fill=col)
    img = draw_sparkles(img, count=55, seed=101, color=(255, 245, 160))
    img.convert("RGB").save(path, quality=92)


def make_world_numbers(path: str):
    w, h = 960, 600
    img = lerp_gradient(w, h, (29, 118, 224), (96, 165, 250), (224, 242, 254))
    img = draw_fluffy_cloud(img, 180, 150, 1.4)
    img = draw_fluffy_cloud(img, 760, 130, 1.5)
    img = draw_hill(img, [(0, 430), (240, 390), (500, 420), (760, 385), (960, 415), (960, 600), (0, 600)], (102, 187, 106, 255))
    img = draw_castle_silhouette(img, 480, 420, scale=1.1, body=(255, 251, 235, 250), roof=(245, 158, 11, 255))
    # Bridge arc
    d = ImageDraw.Draw(img)
    d.arc((220, 410, 740, 580), 190, 350, fill=(251, 191, 36, 255), width=18)
    img = draw_sparkles(img, count=45, seed=202, color=(253, 224, 71))
    img.convert("RGB").save(path, quality=92)


def make_world_maths(path: str):
    w, h = 960, 600
    img = lerp_gradient(w, h, (30, 27, 75), (76, 29, 149), (109, 40, 217))
    d = ImageDraw.Draw(img)
    # Glowing crystals
    rng = random.Random(303)
    for cx, cy, col in [(130, 500, (56, 189, 248)), (250, 520, (244, 114, 182)), (720, 510, (52, 211, 153)), (850, 490, (251, 191, 36)), (480, 530, (167, 139, 250))]:
        for dx, h_c in [(-24, 90), (0, 145), (26, 105)]:
            pts = [(cx + dx - 18, cy), (cx + dx, cy - h_c), (cx + dx + 18, cy)]
            d.polygon(pts, fill=(*col, 225))
    img = draw_hill(img, [(0, 480), (480, 515), (960, 475), (960, 600), (0, 600)], (49, 46, 129, 255))
    img = draw_sparkles(img, count=70, seed=304, color=(196, 181, 253))
    img.convert("RGB").save(path, quality=92)


def make_world_colours(path: str):
    w, h = 960, 600
    img = lerp_gradient(w, h, (56, 189, 248), (186, 230, 253), (254, 249, 195))
    img = draw_fluffy_cloud(img, 180, 180, 1.3)
    img = draw_fluffy_cloud(img, 780, 170, 1.3)
    d = ImageDraw.Draw(img)
    rainbow = [(239, 68, 68), (249, 115, 22), (250, 204, 21), (34, 197, 94), (59, 130, 246), (168, 85, 247)]
    for i, col in enumerate(rainbow):
        pad = i * 18
        d.arc((120 + pad, 120 + pad, 840 - pad, 760 - pad), 180, 360, fill=(*col, 225), width=18)
    img = draw_hill(img, [(0, 430), (300, 395), (660, 420), (960, 390), (960, 600), (0, 600)], (132, 204, 22, 255))
    img = draw_sparkles(img, count=50, seed=404)
    img.convert("RGB").save(path, quality=92)


def make_world_animals(path: str):
    w, h = 960, 600
    img = lerp_gradient(w, h, (20, 184, 166), (74, 222, 128), (220, 252, 231))
    img = draw_fluffy_cloud(img, 240, 110, 1.2)
    img = draw_fluffy_cloud(img, 720, 125, 1.3)
    img = draw_hill(img, [(0, 410), (360, 370), (700, 405), (960, 375), (960, 600), (0, 600)], (22, 163, 74, 255))
    d = ImageDraw.Draw(img)
    # Waterfall ribbon
    d.rectangle((430, 385, 520, 600), fill=(125, 211, 252, 235))
    d.ellipse((390, 520, 560, 595), fill=(186, 230, 253, 210))
    img = draw_sparkles(img, count=45, seed=505)
    img.convert("RGB").save(path, quality=92)


def make_world_underwater(path: str):
    w, h = 960, 600
    img = lerp_gradient(w, h, (6, 182, 212), (14, 116, 144), (15, 23, 42))
    d = ImageDraw.Draw(img)
    # Sunbeams underwater
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for x in [180, 420, 680]:
        od.polygon([(x - 30, 0), (x + 50, 0), (x + 170, 560), (x - 90, 560)], fill=(186, 230, 253, 42))
    img = Image.alpha_composite(img, overlay)
    img = draw_hill(img, [(0, 490), (260, 465), (620, 500), (960, 470), (960, 600), (0, 600)], (253, 224, 171, 240))
    # Bubbles
    rng = random.Random(606)
    bd = ImageDraw.Draw(img)
    for _ in range(42):
        bx = rng.randint(30, w - 30)
        by = rng.randint(40, h - 60)
        br = rng.randint(6, 22)
        bd.ellipse((bx - br, by - br, bx + br, by + br), outline=(224, 242, 254, 190), width=2)
    img.convert("RGB").save(path, quality=92)


def make_world_castle(path: str):
    w, h = 960, 600
    img = lerp_gradient(w, h, (67, 56, 202), (139, 92, 246), (251, 207, 232))
    img = draw_fluffy_cloud(img, 200, 170, 1.3, tint=(255, 240, 250))
    img = draw_fluffy_cloud(img, 760, 160, 1.4, tint=(255, 240, 250))
    img = draw_hill(img, [(0, 445), (480, 415), (960, 445), (960, 600), (0, 600)], (74, 222, 128, 255))
    img = draw_castle_silhouette(img, 480, 435, scale=1.35, body=(255, 248, 255, 255), roof=(236, 72, 153, 255))
    img = draw_sparkles(img, count=85, seed=707, color=(254, 240, 138))
    img.convert("RGB").save(path, quality=92)


def main():
    os.makedirs(os.path.join(OUT_ROOT, "scenes"), exist_ok=True)
    os.makedirs(os.path.join(OUT_ROOT, "worlds"), exist_ok=True)
    make_meadow(os.path.join(OUT_ROOT, "scenes", "hero-meadow.jpg"))
    make_world_castle(os.path.join(OUT_ROOT, "scenes", "castle-crystal.jpg"))
    make_world_alphabet(os.path.join(OUT_ROOT, "worlds", "world1-alphabet.jpg"))
    make_world_numbers(os.path.join(OUT_ROOT, "worlds", "world2-numbers.jpg"))
    make_world_maths(os.path.join(OUT_ROOT, "worlds", "world3-maths.jpg"))
    make_world_colours(os.path.join(OUT_ROOT, "worlds", "world4-colours.jpg"))
    make_world_animals(os.path.join(OUT_ROOT, "worlds", "world5-animals.jpg"))
    make_world_underwater(os.path.join(OUT_ROOT, "worlds", "world6-underwater.jpg"))
    make_world_castle(os.path.join(OUT_ROOT, "worlds", "world7-castle.jpg"))
    print("Generated all scene and world artwork assets successfully.")


if __name__ == "__main__":
    main()
