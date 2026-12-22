# Video studio

Project for vertical cartoon shorts (Remotion + three.js), set up for the `cartoon-3d-short` skill.

## Setup

```bash
npm install
```

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
```

## Check that rendering works

```bash
npm run smoke
```

The result is `out/smoke.mp4`. Rendering it with `--props='{"red":true}'` should give a solid red video,
which shows that custom effects are applied.

The scripts in `scripts/` read `CHROME_PATH` and `REMOTION_GL`, not `remotion.config.ts`.
In a cloud session set them to the Chromium path in `remotion.config.ts` and `swangle`.

## Not included yet

- 3D models for the rail, bridge and palace templates; sky images for court and diorama.
- The `npm run director` planning tool, `gold_check.py` and the Minecraft source.
- ElevenLabs API key for `scripts/eleven_voice.py` (put it in `.env`, which Git ignores).

`scripts/` is copied from the `cartoon-3d-short` skill (MIT, see `scripts/LICENSE-cartoon-3d-short`).
