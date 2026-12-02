"""Verify the exact directory intended for publication, including copied public files."""
from pathlib import Path
from subprocess import run
import json
import re
import sys

project = Path(__file__).resolve().parents[1]
public = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else project / "dist"
run([sys.executable, str(project / "tools/vendor/antiRea/verify-build.py"), str(public)], check=True)
permitted = {"index.html", "lakeside-piano.mp3", "licenses/credits.md", "licenses/WORLD.md", "licenses/world.json",
             "licenses/papercraft-MIT.txt", "licenses/three-MIT.txt", "licenses/Playfair-Display-OFL.txt",
             "licenses/Source-Sans-3-OFL.txt"}
seen = set()
for item in public.rglob("*"):
    path = item.relative_to(public).as_posix()
    if item.is_symlink():
        raise SystemExit("Unexpected symbolic link: " + path)
    if not item.is_file():
        continue
    seen.add(path)
    street_print = re.fullmatch(r"assets/(asphalt|paving)(-normal)?-[\w-]{8}\.webp", path)
    if path not in permitted and not street_print and not re.fullmatch(r"assets/[\w-]+-[\w-]{8}\.(js|css|woff2)", path):
        raise SystemExit("Unexpected public file: " + path)
    if item.suffix == ".js" and "atlasReview" in item.read_text(encoding="utf-8"):
        raise SystemExit("Internal review API in " + path)
# Old JavaScript left on a static host is still downloadable after an upgrade.
bundles = {path for path in seen if path.startswith("assets/") and Path(path).suffix in {".js", ".css"}}
queue = ["index.html"]
unreferenced = set(bundles)
while queue:
    text = (public / queue.pop()).read_text(encoding="utf-8")
    found = {path for path in unreferenced if Path(path).name in text}
    queue.extend(found)
    unreferenced.difference_update(found)
if unreferenced:
    raise SystemExit("Superseded or unreferenced bundles: " + ", ".join(sorted(unreferenced)))
if missing := permitted - seen:
    raise SystemExit("Missing public files: " + ", ".join(sorted(missing)))
print(json.dumps({"publicFiles":len(seen),"reviewAPI":False,"sourceMaps":False}))
