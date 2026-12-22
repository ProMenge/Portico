---
name: gen-images
description: Generate the Portico site images locally with FLUX.2 klein 4B (ComfyUI) from art-direction/prompts.json, review them and import the approved ones. Needs the owner's PC with ComfyUI.
disable-model-invocation: true
argument-hint: "[--only id,id] [--count n]"
---

Local and free. Never switch to a paid image API unless the owner asks.

1. Read `art-direction/guide.md`. Run `npm install` if `node_modules` is missing.
2. Check ComfyUI at http://127.0.0.1:8188. If it is off, ask the owner to start `run_nvidia_gpu.bat` in the ComfyUI folder, or start it in the background.
3. First run only: generate `--only home-hero,request-door,journal-billing` and show them, so the look is approved before the rest.
4. `npm run images:local -- $ARGUMENTS` (3 candidates per image; safe to stop and resume).
5. `npm run images:review`, then look at every sheet in `art-direction/.raw/local/sheets/`. Apply "Checking a candidate" from the guide. If none of an image's candidates pass, tighten its prompt and rerun it with `--more`.
6. Show the owner your picks and the review page. Wait for approval.
7. `npm run images:pick -- id=A id=B`, then commit `public/images/generated/` in its own commit and push the work branch.
