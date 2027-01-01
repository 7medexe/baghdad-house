# January 2027

## 1 January 2027, night: much lighter

Measured on the same machine, before and after. Pictures were compared from the same spots.

| | before | after |
|---|---|---|
| Downloaded before you can enter | 17.6 MB | 4.2 MB |
| Time to the door at 5 Mbit/s | 29.0 s | 7.3 s |
| Time to the door at 20 Mbit/s | 8.1 s | 2.3 s |
| Triangles, ground floor | 1.67 million | 0.78 million |
| Most triangles in one view, office | 953 000 | 22 000 |
| Most triangles in one view, street | 824 000 | 177 000 |

- Shapes are simplified within 4 mm, protecting the baked light; leaves are fewer and slightly larger.
- What can be seen was worked out in advance for every walkable spot and stair step. Checked from 510 random viewpoints: nothing visible goes missing. The old rule hid real things behind glass.
- The door opens on the front of the house; the rest of the ground floor follows by itself.
- One reflection look-up per pixel instead of two; the picture has a fixed budget of pixels and a few fixed sizes, so it no longer keeps changing size.
- Shaders are built without freezing the page, where the browser allows it. Plain materials are half size on phones.
- A 3 cm slit in the ceiling of two bedrooms is closed. Better standing spots in the apartment stairs, bathrooms, terrace, store and roof kitchen.
- **Not measured:** frame rate on a real iPhone or Mac.

## 1 January 2027, evening: the map crash

- **Cause:** the plan pictures were laid out at full size, which a phone with a 3x screen turns into layers of about 260 MB each, three of them at once. In Safari's engine, opening the map took the page from 1.43 GB to 2.99 GB. iPhones close a page that asks for that much.
- **Fix:** the whole plan is now one canvas the size of the screen. Opening it in the same test goes from 1.45 GB to 1.80 GB. Pictures are released when the plan closes, and a large one is fetched only for a floor you zoom into.
- The walk releases the light of hours and floors you are not in. First floor at midday after changing hours: textures 561 MB before, 388 MB after.
- One floor at a time on the plan, without faint copies of the others. The outside views have a readable bar. Your dot stays on the street.
- Saving a photo on a phone uses a smaller buffer.
- If a phone shuts the page while it is open, the next visit starts with a lighter picture by itself.
- **Tested** in Chromium and in WebKit (Safari's engine) on Linux: 12 fast openings, 30 random map moves, hours, rooms on all floors, stairs, share, photo, tour, rotation, language, shared link. **Not tested** on a real iPhone.

**The house**
- The apartments' light well is a real one on all three floors: open to the sky, planted, full-height glass to the twin bedroom and the hall, frosted glass to the bathroom. It is never listed as a room.
- The plot is a corner. The second street, the carved balcony that wraps the corner, the side loggia and the two tall screens follow the architect's renders.
- Three hours of light (midday, sunset, night), each baked separately. Morning is not made yet; adding it means one more bake and one more entry in `LOOK` and `TODS`.
- Rooms differ: guest room with samovar, office with the plan of the round city and a Samarra spiral, a water jar in the courtyard, bread in the kitchen, each apartment its own colours, a roof that looks over the quarter.
- The fountain falls in threads, with ripples where they land. Leaves move slightly.
- Facade panels that came out grey were a fault in the light cleaning; fixed.

**Using it**
- Controls cover 4.4% of a phone screen in the courtyard, down from 20.0% (390 x 844, sum of control boxes).
- Names sit on the doorways and are hidden by walls. Menu holds language, tour, share, photo, walking style, quality, less motion.
- Plan: furnished, drawn, or outside; your place and direction; walk there or go at once; the free area is measured from the real panels (fixes 650 x 470).
- No 3D, lost graphics, failed downloads: each has a message, a retry and a way on.

**Measured** (same machine, software rendering, old page then new)
| | before | after |
|---|---|---|
| Downloaded before you can enter | 15.7 MB | 17.6 MB |
| Requests in the first 25 s | 70 | 62 |
| Frames drawn per second while standing still in the office | 8 | 0 |

Automatic walks to all 48 places finished with no step into a wall.

**Not measured**: frame rate on a real phone, Safari on a real iPhone.

**Would help next**: the architect's 3D file, photographs of the furniture the family will really use.

Architecture and outside renders: Ard Al-Emara. Interiors are a design idea. Skies and some models: Poly Haven (CC0). Fonts: El Messiri, IBM Plex Sans Arabic (OFL).
