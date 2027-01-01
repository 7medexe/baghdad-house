# Performance report, 1 to 2 January 2027

The look, rooms, interface and sound are unchanged. This pass only changed how the house is stored, loaded and drawn.

**How it was measured.** Chromium and WebKit (Safari's engine) on a Linux machine with two processor cores and *no graphics card*. Downloads, memory, draw calls, triangles, uploads and the page's own work per frame are real measurements. Frame rate on a real iPhone or Mac was **not** measured. The phone and Mac figures below use those screens' sizes and settings.

## What was slow

1. Graphics memory: 168 to 450 MB. Baked light took 36 MB a sheet, and grey materials were stored in full colour.
2. Downloading did not follow the visitor: 9.5 MB while only looking at the welcome screen.
3. Half the triangles of the upper floors, and a quarter of the ground floor's, could never be seen from anywhere.
4. The drawing loop never slept: 60 wake-ups a second in a silent, still room.
5. Hitches while walking: the page stopped to ask the graphics card its limits at every upload, several uploads fell in one frame, and route finding made thousands of small objects.
6. Any change to the site made returning visitors download the whole house again.

## Measured, before and after

| | before | after |
|---|---|---|
| Downloaded before you can enter | 4.21 MB | 3.58 MB |
| Downloaded while waiting 15 s at the door | 9.53 MB | 3.58 MB |
| Downloaded after entering, standing still | 12.93 MB | 8.46 MB |
| Door opens at 5 Mbit/s | 7.3 s | 6.3 s |
| Second visit | not comparable | 0 MB |
| After a small code update | everything again | 0.09 MB |
| Whole house on the server (data files) | 35 MB | 31 MB |
| Graphics memory, iPhone settings, by room | 168 to 327 MB | 122 to 178 MB |
| ... at its highest, while the hour changes | 254 MB | 189 MB |
| Graphics memory, MacBook settings, by room | 372 to 451 MB | 184 to 291 MB |
| One sheet of baked light | 36 MB | 12.4 to 13.5 MB |
| Triangles in the street view (phone) | 176 000 | 70 000 |
| Triangles in the whole house | 1.46 million | 1.05 million |
| Settings sent to the card per frame | 590 to 1 240 | 160 to 300 |
| Page's own work per frame (slowed four times) | 2.8 ms | 1.8 ms |
| Short-lived memory while walking | 9 MB a second | 1 to 4 MB a second |
| Longest hitch on the stairs (slowed four times) | 174 ms | 151 ms |
| Wake-ups, still, closed room | 60 a second | 0 |
| Pictures drawn, still, street or courtyard | 30 a second | 20 after 8 s, 13 after 25 s |

Not better: draw calls are about the same (phone street 79 to 61, reception 169 to 171, desktop reception 193 to 225), and the slowest 1% of frames while a new floor loads is about the same on this machine.

## The same picture

189 views, old against new, at the same spot, moment and hour: median similarity (SSIM) 0.994, mean difference about 1 step in 255. In no view are more than 0.2% of pixels off by more than 40 steps. `perf/same-views.jpg` shows the old version on top and the new one below.
579 random viewpoints were drawn with and without leaving out unseen pieces: at most 0.28% of pixels differ.

## What changed

- **Only what can be seen is shipped.** Every triangle was checked from every walkable spot and stair step. What is only seen from afar is simplified to about one phone pixel, and the street uses lighter copies of what stands behind the gate. Glass and curtains now have visibility too.
- **Parcels by room.** The ground you can reach in the next few seconds is fetched first, nearest first. Unwanted downloads are dropped. If a parcel is late you wait a moment at the doorway instead of walking into an unfinished room.
- **Baked light** keeps full brightness detail and half the colour detail in one channel, and is unpacked in strips. **Grey materials** use one channel.
- **One set of drawing sheets** per window size. Changing quality no longer builds anything.
- **Quality** steps down when frames keep coming late, and up only while you stand still. A phone in battery saving mode (30 pictures a second) is not mistaken for a slow one.
- **The loop** slows in steps when you stand still and stops in closed rooms, after one last picture at full sharpness.
- **Files carry their fingerprint in their names**, and a small worker keeps them for the next visit.

## Tried and dropped

- Rounding distant shapes to 2 mm: saved 1% and added corners.
- Hardware texture formats (ASTC, BC7): much larger downloads for a further saving that is not needed now.

## Tested

Five full rounds of the house: graphics memory ends each round at the same 130.5 MB. Walk to all 47 other places: reached, no step into a wall. Graphics card taken away while walking and at the door: recovers. 0.8 Mbit/s walk: nothing drawn unfinished. Changing floors and hours while loading. Failed file, then retry. Helper threads that never answer. No network on a later visit.

## Not verified

Frame rate, heat and battery on a real iPhone 18 Pro or MacBook Air M3, Safari on iOS itself, and sound by ear.
