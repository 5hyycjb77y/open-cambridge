"""Original pavement artwork. Rows are defect or repair, columns are variants."""
import math
import random
from PIL import Image, ImageDraw, ImageFilter

rng = random.Random(311)
atlas = Image.new('RGBA', (1024, 1024))
for n in range(16):
    kind = n // 4
    tile = Image.new('RGBA', (256, 256))
    ink = ImageDraw.Draw(tile)
    def fracture(x, y, angle, length, width):
        chain = [(x, y)]
        for j in range(length):
            heading = angle + rng.gauss(0, .49)
            x += math.cos(heading) * 5
            y += math.sin(heading) * 5
            if math.hypot(x - 128, y - 128) > 113:
                break
            chain.append((x, y))
            if width > 1 and j > 1 and rng.random() < .21:
                fracture(x, y, heading + rng.choice([-1, 1]), 9, 1)
        ink.line(chain, (68, 52, 41, 53), width + 4)
        ink.line([(x + 1, y + 1) for x, y in chain], (211, 198, 171, 148), width + 1)
        ink.line(chain, (25, 21, 19, 219), width)

    if kind in (0, 1, 3):
        for k in range(3 + n % 3):
            fracture(128, 128, k * 2.4 + n, 23, 3 if kind < 3 else 5)
    if kind in (0, 2):
        ring = []
        for j in range(145):
            a = math.tau * j / 145
            r = 72 + 7 * math.sin(5*a+n) + 11 * math.cos(3*a+2*n) + rng.gauss(0, 4)
            ring.append((128 + r*math.cos(a), 128 + .74*r*math.sin(a)))
        ink.polygon(ring, (34, 31, 29, 205), (112, 109, 99, 145), 3)
        ink.polygon([(128 + (x-128)*.91, 132 + (y-128)*.9) for x,y in ring],
                    (49, 43, 38, 229) if not kind else (60, 61, 62, 164))
    for y in range(256):
        for x in range(256):
            r, g, b, a = tile.getpixel((x, y))
            if not a:
                continue
            noise = int(rng.gauss(0, 18) + (rng.random() < .045) * 49)
            if kind == 0:
                noise += int((y - 128) * .33)
            if kind == 3:
                a //= 2
            tile.putpixel((x, y), (r + noise, g + noise, b + noise, a))
    atlas.paste(tile.filter(ImageFilter.GaussianBlur(.48)), (n % 4 * 256, kind * 256))
atlas.save('walk/pavement-311.webp', quality=89, method=6)
