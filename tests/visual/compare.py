from pathlib import Path
import json
import shutil
import sys
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[2]
baseline = root / "tests/visual/__baselines__"
baseline.mkdir(exist_ok=True)
report = []
for camera in json.loads((root / "tests/golden_cameras.json").read_text(encoding="utf-8")):
    for style in ("papercraft-autumn", "swap-test"):
        name = f"{style}-{camera['id']}.png"
        current = root / "evidence" / name
        reference = baseline / name
        if "--update" in sys.argv:
            shutil.copyfile(current, reference)
        def pixels(path):
            with Image.open(path) as img:
                return np.array(img.convert("RGB").resize((224, 128),Image.Resampling.BOX), dtype=float) / 255
        difference = np.abs(pixels(current) - pixels(reference))
        rms = float(np.sqrt(np.square(difference).mean()))
        area = float((difference.max(axis=2) > 0.10).mean())
        report.append(dict(view=name,rms=round(rms,4),changedArea=round(area,4),passed=rms<0.035 and area<0.055))
(root / "evidence/visual-check.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
print(f"{sum(x['passed'] for x in report)}/{len(report)} camera comparisons passed.")
sys.exit(0 if all(x['passed'] for x in report) else 1)
