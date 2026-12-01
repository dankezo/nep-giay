"""Package the playable build, reproducible source, review material and local launcher."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
bundle = root / "Nep-Giay-Ha-Noi.zip"
dist = root / "dist"
if not (dist / "index.html").exists():
    raise SystemExit("Run npm run build first")
launcher = """from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import urlopen
import os
import socket
import webbrowser
class LocalServer(ThreadingHTTPServer):
    allow_reuse_address = os.name != 'nt'
    def server_bind(self):
        if os.name == 'nt':
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()
game = Path(__file__).resolve().parent / 'game'
handler = partial(SimpleHTTPRequestHandler, directory=str(game))
for port in range(8176, 8192):
    address = f'http://127.0.0.1:{port}/'
    try:
        server = LocalServer(('127.0.0.1', port), handler)
    except OSError:
        try:
            with urlopen(address + 'index.html', timeout=.5) as response:
                existing = response.read(65536)
            if existing == (game / 'index.html').read_bytes():
                webbrowser.open(address)
                break
        except OSError:
            pass
        continue
    with server:
        print(address, flush=True)
        webbrowser.open(address)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
    break
else:
    raise SystemExit('Các cổng 8176–8191 đang bận. Local ports 8176–8191 are busy.')
"""
# Only these audited static files go to a public host or a playtest partner.
import subprocess, sys
subprocess.run([sys.executable, str(root / "tools/check_public.py"), str(dist)], check=True)
web = root / "Nep-Giay-Web.zip"
web_pending = web.with_suffix(".zip.partial")
with ZipFile(web_pending, "w", ZIP_DEFLATED, compresslevel=6) as archive:
    for item in sorted(dist.rglob("*")):
        if item.is_file():
            archive.write(item, item.relative_to(dist).as_posix())
with ZipFile(web_pending) as archive:
    if archive.testzip():
        raise ValueError("Invalid web ZIP")
web_pending.replace(web)
# Keep the release fingerprint with the owner's handover.
from hashlib import sha256
from json import dumps
proof=root / "evidence/hoan-thien"
proof.mkdir(exist_ok=True, parents=True)
fingerprints = {item.relative_to(dist).as_posix(): sha256(item.read_bytes()).hexdigest()
                for item in sorted(dist.rglob("*")) if item.is_file()}
(proof / "ban-web-sha256.json").write_text(dumps({"algorithm":"SHA-256","webZip":sha256(web.read_bytes()).hexdigest(),"files":fingerprints},indent=2)+"\n",encoding="utf-8")
pending = bundle.with_suffix(".zip.partial")
with ZipFile(pending, "w", ZIP_DEFLATED, compresslevel=6) as archive:
    for item in sorted(dist.rglob("*")):
        if item.is_file():
            archive.write(item, str(Path("game") / item.relative_to(dist)))
    source_dirs = ("core", "data", "docs", "prompts", "public", "render", "research",
                   "src", "styles", "tests", "tools", "evidence")
    for folder in source_dirs:
        for item in sorted((root / folder).rglob("*")):
            relative = item.relative_to(root)
            if item.is_file() and not any(p.startswith(".") or p == "__pycache__" for p in relative.parts):
                archive.write(item, relative.as_posix())
    for name in ("README.md", "README.vi.md", "README.zh-CN.md", "LICENSES.md",
                 "index.html", "package.json", "package-lock.json", "tsconfig.json",
                 "vite.config.ts", "vitest.config.ts", "playwright.config.ts", "eslint.config.mjs"):
        archive.write(root / name, name)
    for local_history in ("KE_HOACH_TRIEN_KHAI.md", "PRODUCTION_LOG.md"):
        if (root / local_history).is_file():
            archive.write(root / local_history, local_history)
    archive.writestr("start.py", launcher)
    archive.writestr("CHOI_NGAY.cmd", '@echo off\r\ncd /d "%~dp0"\r\nwhere py >nul 2>nul\r\nif errorlevel 1 (python start.py) else (py -3 start.py)\r\nif errorlevel 1 pause\r\n')
    archive.writestr("HUONG_DAN.txt", "Giải nén toàn bộ. Trên Windows đã có Python 3, mở CHOI_NGAY.cmd. Cửa sổ lệnh phục vụ trò chơi trên máy cho tới khi bạn đóng nó. Trên macOS/Linux chạy python3 start.py. Để đưa lên web, tải nội dung thư mục game lên máy chủ tĩnh. Mở evidence/khu-pho/index.html để xem các địa danh và ba phim. README.md hướng dẫn dựng lại từ mã nguồn. Các mẫu mở rộng nằm trong prompts.\n\nExtract all files. On Windows with Python 3, open CHOI_NGAY.cmd. On macOS/Linux run python3 start.py. Upload the contents of game to any static HTTPS host. Open evidence/khu-pho/index.html for the gallery and three films. README.md covers rebuilding the game. The prompts folder contains the extension guides.\n")
with ZipFile(pending) as archive:
    bad_member = archive.testzip()
    if bad_member is not None:
        raise ValueError("Invalid ZIP member: " + bad_member)
pending.replace(bundle)
print(bundle.name, bundle.stat().st_size)
