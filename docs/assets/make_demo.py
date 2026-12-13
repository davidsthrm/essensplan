"""The README's demo loop as a GIF, from the frames `e2e/demo.spec.ts` records.

Record first (against the tests' own Supabase project, see docs/dev.md):

    npm run e2e:look -- e2e/demo.spec.ts --project tablet-landscape
    python3 docs/assets/make_demo.py

The screencast sends a frame only when the page changes; this samples it at a fixed rate,
holds the last frame and writes docs/assets/demo.gif. Needs Pillow.
"""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
FRAMES = ROOT / "test-results/demo/frames.json"
OUT = ROOT / "docs/assets/demo.gif"
FPS, WIDTH, HOLD_END = 12, 720, 1.5


def main() -> None:
    frames = json.loads(FRAMES.read_text())
    t0 = frames[0]["at"]
    times = [f["at"] - t0 for f in frames]
    end = times[-1] + HOLD_END
    out, i, step = [], 0, 1 / FPS
    t = 0.0
    while t <= end:
        while i + 1 < len(frames) and times[i + 1] <= t:
            i += 1
        out.append(i)
        t += step
    cache: dict[int, Image.Image] = {}

    def frame(k: int) -> Image.Image:
        if k not in cache:
            im = Image.open(ROOT / frames[k]["file"]).convert("RGB")
            im = im.resize((WIDTH, round(im.height * WIDTH / im.width)), Image.LANCZOS)
            cache[k] = im.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        return cache[k]

    # one GIF frame per change, with its duration, instead of repeated identical frames
    runs: list[tuple[int, int]] = []
    for k in out:
        if runs and runs[-1][0] == k:
            runs[-1] = (k, runs[-1][1] + 1)
        else:
            runs.append((k, 1))
    images = [frame(k) for k, _ in runs]
    durations = [round(n * 1000 / FPS) for _, n in runs]
    images[0].save(OUT, save_all=True, append_images=images[1:], duration=durations, loop=0,
                   optimize=True, disposal=1)
    print(f"wrote {OUT.relative_to(ROOT)}: {len(images)} frames, {sum(durations) / 1000:.1f} s, "
          f"{OUT.stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
