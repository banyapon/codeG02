# codeG02 — BONE WYRM 🐉🦴

▶️ **Showcase / Parallax demo:** https://banyapon.github.io/codeG02/

![key art](assets/img/keyart.webp)

## 🇹🇭 ภาษาไทย

**codeG02 · BONE WYRM** คือโปรเจกต์งานภาพ (art prototype) สำหรับเกม **Side-Scrolling Space Shooter**
ตัวละครหลักคือ **นักรบมังกรสีน้ำเงินสวมเกราะทองและเงิน** มีผู้ขี่ **ผมสีน้ำตาล**
สไตล์ภาพ: **sketch / rough ลงสีดิบ, Gothic โหด, อวกาศแห่งเนื้อและกระดูก**

- หน้า Title พร้อม Key Art และชื่อเกมด้วยฟอนต์ฟรี (Pirata One, OFL)
- เดโม Parallax **5 เลเยอร์**: Background 3 ชั้น + Foreground 2 ชั้น เลื่อนด้วยความเร็วต่างกัน
  เปิด/ปิดแต่ละเลเยอร์ และปรับความเร็วได้ (เหมาะใช้สอนเรื่อง Parallax)
- มังกรบังคับได้ด้วย ลูกศร / WASD ยิงด้วย Space หรือคลิก มีศัตรูตัวอย่าง 2 แบบ
- แกลเลอรีแสดง asset ทุกไฟล์

## 🇬🇧 English

**codeG02 · BONE WYRM** is the visual-development prototype for a gothic flesh-and-bone side-scrolling space shooter.
The hero is a **blue dragon in gold & silver armour ridden by a brown-haired warrior**.
The page has a title screen, a live **5-layer parallax demo** (3 background + 2 foreground; arrow keys/WASD to fly, Space/click to fire, per-layer toggles and a speed slider) and an art gallery.
Plain HTML + Canvas 2D, no build step.

## Assets (`assets/img/`)

| File | Size | Use |
|---|---|---|
| `keyart.webp` | 1280×720 | Key / title art |
| `player_dragon.webp` | 1027×562, transparent | Player sprite (side view, faces right) |
| `player_dragon_small.png` | 513×281, transparent | Small PNG version (favicon / engines) |
| `player_dragon_alt.webp` | 1159×628, transparent | Alternate pose |
| `enemy_bonewasp.webp` | transparent | Enemy: skull-headed bone wasp |
| `enemy_eyehorror.webp` | transparent | Enemy: ribcage eyeball horror |
| `bg1_far.webp` | 2560×720, opaque, seamless | Parallax BG 1 (far nebula) — speed ×0.08 |
| `bg2_mid.webp` | 2560×720, transparent, seamless | Parallax BG 2 (bone cathedrals) — ×0.25 |
| `bg3_near.webp` | 2560×720, transparent, seamless | Parallax BG 3 (rib debris) — ×0.55 |
| `fg1_spires.webp` | 2560×720, transparent, tileable | Foreground 1 (spires / tendrils) — ×1.3 |
| `fg2_tendrils.webp` | 2560×720, transparent, tileable | Foreground 2 (blurred silhouettes) — ×2.0 |

`assets/raw/` keeps the original generated images (green-screen versions). `tools_process.py`
re-builds `assets/img/` (chroma key + despill, mirror-tiling, cropping, WebP export):
`pip install pillow numpy && python3 tools_process.py`.

## Run locally

```bash
python3 -m http.server 8000   # open http://localhost:8000
```

## Credits & licenses

- **Art:** AI-generated (image generation model) from prompts by the author, then keyed, cleaned and tiled with `tools_process.py`. Prototype art — review before commercial use.
- **Title font:** [Pirata One](https://fonts.google.com/specimen/Pirata+One) © 2012 Rodrigo Fuenzalida, Nicolas Massi — **SIL Open Font License 1.1**, see [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt).
- Code: free to use for teaching.

## Project code naming

Prototypes are numbered **codeG01, codeG02, codeG03 …** — one repository per prototype
(codeG01 = card-deck RPG in Godot).

---
by Banyapon Poolsawas
