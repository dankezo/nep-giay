"""Rebuild the offline soundtrack from Kevin MacLeod’s credited recordings."""
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request, urlopen
from subprocess import run
import json
import shutil
import tempfile

root = Path(__file__).resolve().parents[1]
tracks = [('he-nang', 'Local Forecast - Slower', 'USUAN1300011'),
          ('vit-tren-ho', 'Bossa Antigua', 'USUAN1700069'),
          ('chuyen-tau-dem', 'George Street Shuffle', 'USUAN1300035')]
music = root / 'public/music'
manifest = []
with tempfile.TemporaryDirectory() as tmp:
    for key, title, code in tracks:
        url = 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/' + quote(title) + '.mp3'
        raw = Path(tmp) / (code + '.mp3')
        with urlopen(Request(url, headers={'User-Agent': 'NepGiay soundtrack preparation'}), timeout=45) as response, raw.open('wb') as stream:
            shutil.copyfileobj(response, stream)
        run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(raw), '-vn', '-map_metadata', '-1',
             '-af', 'loudnorm=I=-21:LRA=8:TP=-2,afade=t=in:d=1.4', '-ar', '44100', '-b:a', '96k',
             '-metadata', 'artist=Kevin MacLeod', '-metadata', 'title=' + title,
             '-metadata', 'copyright=Creative Commons Attribution 4.0', str(Path(tmp)/(key+'.mp3'))],check=True)
        manifest.append(dict(id=key, title=title, artist='Kevin MacLeod', instrumental=True,
                             source='https://incompetech.com/music/royalty-free/index.html?isrc='+code,
                             license='https://creativecommons.org/licenses/by/4.0/', changes='Level normalization, fade-in, MP3 transcode'))
    for key, _, _ in tracks:
        shutil.copyfile(Path(tmp)/(key+'.mp3'), music/(key+'.mp3'))
(music/'records.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
