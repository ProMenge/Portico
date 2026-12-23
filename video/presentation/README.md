# Presentation video

A 60-second silent walk through Portico, a silent 15-second loop for the repository README, and a 1600×1200
cover image. The scenes are listed in [STORYBOARD.md](STORYBOARD.md).

**Concept project.** The firm, people, requests and payments are invented, and the photos are AI-generated.

## What is real on screen

- Every app screen in `assets/shots` is a capture of the running app at 2×, with the seed data.
- The captures were taken against a local stand-in for Supabase, not the live database. The states
  (new, awaiting payment, paid) were set on that stand-in. No Claude or Stripe call was made.
- Typing, taps, camera moves and highlights are animated over those captures.
- Stripe's own checkout page is not shown.

## Build

Needs Node 22.19+ and FFmpeg with FFprobe, on the PATH or in `HYPERFRAMES_FFMPEG_PATH` and
`HYPERFRAMES_FFPROBE_PATH`.

```bash
npm run dev                                       # preview
npm run check                                     # layout, motion and contrast checks
npm run render -- --output renders/portico.mp4    # full video, a few minutes
bash loop.sh                                      # 15-second loop, from the full render
```

`cover.html` is the source of `cover.png`: open it at 1600×1200 and take a screenshot.
`renders/` is not committed.
