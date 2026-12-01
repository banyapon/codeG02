"""Asset pipeline for codeG02: chroma-key green backgrounds, make layers
horizontally seamless (mirror), crop sprites, export optimized WebP/PNG."""
import numpy as np
from PIL import Image, ImageFilter

RAW, OUT = "assets/raw/", "assets/img/"

def key_green(path, soft=40.0):
    """Return RGBA with green screen removed + green spill suppressed."""
    im = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    excess = g - np.maximum(r, b)              # how "green" a pixel is
    # Reference excess of the background = median over the border pixels.
    border = np.concatenate([excess[0], excess[-1], excess[:, 0], excess[:, -1]])
    ref = np.median(border)
    lo, hi = ref * 0.35, ref * 0.35 + soft      # ramp: opaque below lo, clear above hi
    alpha = np.clip((hi - excess) / (hi - lo), 0, 1)
    # despill: clamp green to max(r, b) where it was dominant
    g2 = np.minimum(g, np.maximum(r, b))       # despill everywhere (kills olive tint)
    out = np.dstack([r, g2, b, alpha * 255]).astype(np.uint8)
    img = Image.fromarray(out, "RGBA")
    # shrink alpha by 1px to kill the green fringe
    a = img.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    img.putalpha(a)
    return img

def seamless(img):
    """Mirror horizontally -> image twice as wide whose ends match exactly."""
    w, h = img.size
    out = Image.new(img.mode, (w * 2, h))
    out.paste(img, (0, 0))
    out.paste(img.transpose(Image.FLIP_LEFT_RIGHT), (w, 0))
    return out

def crop_alpha(img, pad=8):
    x0, y0, x1, y1 = img.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
    return img.crop((max(0, x0 - pad), max(0, y0 - pad), min(img.width, x1 + pad), min(img.height, y1 + pad)))

def save(img, name, q=82):
    img.save(OUT + name + ".webp", "WEBP", quality=q, method=6)
    print("wrote", name, img.size)

# key art + far layer (opaque)
key = Image.open(RAW + "keyart.jpg").convert("RGB")
save(key, "keyart", 85)
save(seamless(Image.open(RAW + "bg_far.jpg").convert("RGB")), "bg1_far", 80)
# transparent layers
def tint(img, k, tint=(1.0, 1.0, 1.0)):
    """Atmospheric depth: darken (k<1) and tint the RGB of a layer, keep alpha."""
    a = np.asarray(img).astype(np.float32)
    a[..., :3] *= np.array(tint, np.float32) * k
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")

save(seamless(tint(key_green(RAW + "bg_mid.jpg"), 0.62, (1.0, 0.9, 1.1))), "bg2_mid", 82)
save(seamless(tint(key_green(RAW + "bg_near.jpg"), 0.85)), "bg3_near", 82)

def fade_x(img, f=90):
    """Fade alpha to 0 over f px at the left and right edges of a chunk."""
    a = np.asarray(img.getchannel("A")).astype(np.float32)
    ramp = np.ones(img.width, np.float32)
    ramp[:f] = np.linspace(0, 1, f); ramp[-f:] = np.linspace(1, 0, f)
    img.putalpha(Image.fromarray((a * ramp[None, :]).astype(np.uint8)))
    return img

def spaced_strip(img, cuts, positions, width=2560):
    """Foreground: cut side clusters out and lay them along a wide transparent
    strip with big gaps, so the layer can tile without a mirrored 'wall'."""
    strip = Image.new("RGBA", (width, img.height), (0, 0, 0, 0))
    for (x0, x1), px in zip(cuts, positions):
        strip.alpha_composite(fade_x(img.crop((x0, 0, x1, img.height))), (px, 0))
    return strip

f1 = key_green(RAW + "fg1.jpg")
save(spaced_strip(f1, [(0, 420), (640, 1280)], [150, 1250]), "fg1_spires", 82)
f2 = key_green(RAW + "fg2.jpg")
save(spaced_strip(f2, [(0, 380), (860, 1280)], [600, 1900]), "fg2_tendrils", 82)
# sprites
p = crop_alpha(key_green(RAW + "player.jpg"))
save(p, "player_dragon", 88)
p.resize((p.width // 2, p.height // 2), Image.LANCZOS).save(OUT + "player_dragon_small.png", optimize=True)
alt = crop_alpha(key_green(RAW + "player_alt.jpg").transpose(Image.FLIP_LEFT_RIGHT))
save(alt, "player_dragon_alt", 85)
en = key_green(RAW + "enemies.jpg")
save(crop_alpha(en.crop((0, 0, 520, 720))), "enemy_bonewasp", 88)
save(crop_alpha(en.crop((520, 0, 1280, 720))), "enemy_eyehorror", 88)
