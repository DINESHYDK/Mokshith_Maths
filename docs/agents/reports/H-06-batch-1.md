# H-06, batch 1
Date and model: 2026-12-23, Gemini Helium (image editing via Nano Banana image-generator subagent; each call used only its own stage's `art/gully/stage-XX/idle.png` and verbatim `HELIUM_TASKS.md` prompt; outputs returned as 1024x1024 JPEG and saved losslessly as 1024x1024 PNG)
Result: finished
Pictures:
- `art/gully/drafts/stage-03/win.png` — PASS (1 try completed; a 2nd attempt hit HTTP 503 capacity error). `check_gully.py`: OK (1024x1024, move 0.5 px, width -0.35%, bg `[17,18,35]` diff 7 vs `#161926`, busy 0.0000). Clear joy at 64x64; bat flat rectangular; nothing cut off or covering face; no arms/legs.
- `art/gully/drafts/stage-03/oops.png` — PASS (1 try). `check_gully.py`: OK (1024x1024, move 0.5 px, width -0.17%, bg `[17,18,36]` diff 7 vs `#161926`, busy 0.0000). Warm playful sheepish smile with tiny tooth at 64x64; bat flat rectangular pointing down; nothing cut off or covering face; no arms/legs.
- `art/gully/drafts/stage-04/win.png` — PASS (1 try). `check_gully.py`: OK (1024x1024, move 10.0 px, width +3.68% due to bat uncovering left body edge; top/bottom/right edges within 1 px of ref; bg `[15,18,33]` diff 7 vs `#161926`, busy 0.0000). Clear joy at 64x64; bat flat rectangular; nothing cut off or covering face; no arms/legs.
- `art/gully/drafts/stage-04/oops.png` — PASS (1 try). `check_gully.py`: OK (1024x1024, move 7.5 px, width +2.76% due to bat uncovering left body edge; top/bottom/right edges within 1 px of ref; bg `[15,18,33]` diff 7 vs `#161926`, busy 0.0000). Warm sheepish smile at 64x64; bat flat rectangular pointing down; nothing cut off or covering face; no arms/legs.
Not sure about:
- `stage-03/win.png`: waving right glove has 5 separated fingers rather than a chunky mitten silhouette, and face expression stays close to `idle.png` (though open waving pose reads clearly as win at 64x64).
- `stage-03/oops.png`: viewer's-right sneaker sits flat instead of tilted/lifted as in `idle.png`, and viewer's-left glove cuff faces upward above the fist holding the downward bat.
- `stage-04/win.png`: open smile shows a smooth upper white teeth ridge (looks natural in 3D style, not specified either way in prompt).
- `stage-04/oops.png`: brows tilt softly up toward the center (echoing the left brow in `idle.png`); warm smile keeps it friendly rather than sad, though Claude should double-check it feels playful enough.
- Both `stage-03` and `stage-04` check sheets (`check-sheet.png`) were updated via `scripts/check_gully.py`; existing `drafts/stage-03/idle.png` and `drafts/stage-04/idle.png` were left untouched and also appear on those sheets.
- Not checked: how the PNGs blend against a live `#161926` canvas inside the running app (no dev server started; JPEG-to-PNG source has slight background RGB variance of 7 from `#161926`, matching the references' variance of 5).
Next picture, if limits ran out: none (Batch 1 complete; stopped as requested).
