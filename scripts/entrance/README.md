# Animated entrance

A Higgsfield-made logo reveal of about 4 seconds that plays once per visit
before a public page shows. House rule since December 6, 2026: every public app
gets one, wearing its own mark.

## Adding one to a page

One plain script tag, first thing in `<head>`:

```html
<script src="/entrance/entrance.js?v=2" data-key="tw" data-mark="/brand/favicon.svg"
  data-wide="/entrance/tw-wide.mp4?v=1" data-tall="/entrance/tw-tall.mp4?v=1"></script>
```

`data-key` names the piece (once per visit per key), `data-mark` is the crisp
SVG that takes over at the end, `data-bg` overrides the cream `#F7F0E4`.

## Making the clips

1. Render end-frame plates of the mark on the page colour, 1280x720 and
   720x1280, mark at 42% of the short side:
   `node scripts/entrance/frames.mjs <out dir>` (edit the `marks` list).
2. Upload them to Higgsfield and run Seedance 2.5, `mode: omni_reference`,
   the plate as `end_image`, 4 s, 720p, `generate_audio: false`, one 16:9 and
   one 9:16.
3. Prompt as plain motion graphics: "Clean motion graphics logo animation on a
   plain cream background..." Wording about ink or letters writing themselves
   was falsely flagged as sensitive twice.
4. Encode: `ffmpeg -i raw.mp4 -an -c:v libx264 -preset slow -crf 26
   -pix_fmt yuv420p -movflags +faststart out.mp4`. If the clip's background
   drifts from the page colour, add `-vf lutrgb=r=val+3:g=val+4:b=val+4` (tune
   by sampling a corner with ffmpeg and `od -An -tx1`).

## What the script guarantees

A real dialog with focus on a 48px Skip button (Escape and tap-anywhere work
too), the page behind made inert; plays the clip at 1.35x (`data-rate`); gives
up if the video has not started in 1 s; ends by 6 s regardless; turning the
phone mid-entrance ends it; reduced motion and `?noentrance` skip it; the video
fills the screen and a cream layer carrying the real SVG mark fades in at the
end, so the last logo on screen is never an AI redraw.
