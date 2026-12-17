Northern Gothic War Chieftain — organized sprite sheets

CHARACTER ANIMATIONS
- 9 actions, each supplied as one transparent PNG sprite sheet.
- One movement animation is included: run.png. There is no separate walk animation.
- Four direction rows in this order: north, south, east, west.
- Eight frames per direction (Idle also retains eight frames per direction).
- Each frame is 256 x 256 pixels, RGBA.
- Frames are sampled evenly from each original directional sequence, retaining the first and last source frames.
- Original frame canvas coordinates are preserved; no per-frame cropping or vertical repositioning was applied. This preserves the original canvas placement and avoids artificial vertical shifts in skill animations.

VISUAL EFFECTS
- Kept separate from character body animations in the vfx/ folder.
- One horizontal sprite sheet per effect; source direction is south.

METADATA
- animation-index.json lists frame dimensions, direction order, source frame counts, selected source indices, and VFX details.

LICENSE
- See LICENSE.txt. Credit elie automata.
- Commercial and non-commercial use and modifications allowed. Distribution only within finished projects; no standalone resale or redistribution of original or modified assets.

No game-engine code, audio, or gameplay logic is included.


VFX optimization: each of the 3 VFX sheets contains 8 frames selected evenly from the original sequence, including the first and last frames. Frame size remains 256x256. Original source frame counts and selected indices are recorded in animation-index.json.
