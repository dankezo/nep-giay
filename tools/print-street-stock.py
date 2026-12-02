"""Bake the street prints and their matching tangent normals. Requires Pillow and NumPy."""
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / 'styles/papercraft-autumn/stock'
SIZE = 1024
OUT.mkdir(exist_ok=True)
random = np.random.default_rng(240915)
y, x = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)


def field(cells):
    """Periodic interpolated noise, including the boundary between repeats."""
    values = random.uniform(-1, 1, (cells, cells)).astype(np.float32)
    k = np.arange(SIZE) * cells / SIZE
    i = k.astype(int)
    blend = k - i
    blend *= blend * (3 - 2 * blend)
    a = values[i[:, None], i] * (1-blend) + values[i[:, None], (i+1) % cells] * blend
    b = values[(i[:, None]+1) % cells, i] * (1-blend) + values[(i[:, None]+1) % cells, (i+1) % cells] * blend
    return a * (1-blend[:, None]) + b * blend[:, None]


def bake(name, rgb, height, relief):
    colour = np.uint8(np.clip(rgb, 0, 255))
    Image.fromarray(colour).save(OUT / (name+'.webp'), quality=88, method=6)
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * relief
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * relief
    normal = np.stack((-dx, dy, np.ones_like(dx)), axis=2)
    normal /= np.linalg.norm(normal, axis=2, keepdims=True)
    Image.fromarray(np.uint8((normal*.5+.5)*255)).save(OUT / (name+'-normal.webp'), quality=88, method=6)


# Mixed aggregate in worn bitumen. Tar repairs have smooth edges and a lower grain.
binder, wear, gravel, sand = (field(n) for n in (5, 13, 220, 371))
chips = np.clip((gravel-.17)*2.0, 0, 1)
pits = np.clip((-sand-.51)*3.3, 0, 1)
noise = random.normal(0, 2.5, (SIZE, SIZE))
tar = np.clip((field(4)+.26*field(10)-.38)*3.8, 0, 1)
rough = (gravel*9 + sand*6 + chips*14 - pits*11 + noise) * (1-.50*tar)
asphalt = 119 + binder*6 + wear*5 + rough - tar*10
bake('asphalt', np.stack((asphalt+2+chips*3, asphalt+3, asphalt+4-2*binder), axis=2),
     .15*wear + .53*chips - .24*pits + .16*sand - .10*tar, .72)

# Staggered lengths of sawn stone. Each slab has its own cut, colour and mineral band.
coarse, fine, grit = (field(n) for n in (13, 45, 218))
flecks = np.maximum(0, grit-.25)*23 - np.maximum(0, -grit-.44)*31
warp = field(34)*.82 + field(87)*.46
row_height = SIZE/10
stone_colour = np.empty((SIZE,SIZE,3))
stone_height = np.empty((SIZE,SIZE))
palette = np.array([[172,173,164],[162,171,170],[185,181,163],[151,160,157],[185,182,174]])
for row in range(10):
    yy = y - row*row_height
    lengths = random.uniform(.75,1.32,7)
    edges = np.r_[0, np.cumsum(lengths/lengths.sum()*SIZE)]
    xx = (x+(row*.43 % 1)*SIZE/7) % SIZE
    band = (yy>=0)&(yy<row_height)
    for col in range(7):
        chosen = band & (xx>=edges[col]) & (xx<edges[col+1])
        px = xx[chosen]-edges[col]; py = yy[chosen]
        ex = np.minimum(px, edges[col+1]-edges[col]-px)
        ey = np.minimum(py, row_height-py)
        edge = np.minimum(np.minimum(ex,ey), (ex+ey-random.uniform(2,10))*.707) + warp[chosen]
        lip = np.clip((edge-.5)/3.3,0,1)
        seam = np.clip((edge-.35)/1.8,0,1)
        # A few pale diagonal quartz seams continue through each stone but stop at its joint.
        vein_phase = px*.047 + py*.032 + 1.8*coarse[chosen] + .61*fine[chosen] + random.uniform(0,6)
        quartz = np.power(.5+.5*np.cos(vein_phase),22)*random.uniform(2,19)
        mineral = coarse[chosen]*9 + fine[chosen]*6 + flecks[chosen] + noise[chosen]*.8 + quartz
        dressed = palette[random.integers(len(palette))] + random.uniform(-7,7)
        lit = np.where((px<ex+1.5)|(py<ey+1.5), 14., -12.)
        face = dressed[None,:] + (mineral+(1-lip)*lit)[:,None]
        mortar = np.array([111,112,102]) + (fine[chosen]*6 + noise[chosen])[:,None]
        stone_colour[chosen] = mortar*(1-seam[:,None]) + face*seam[:,None]
        stone_height[chosen] = lip*1.15 + .16*grit[chosen] + .09*fine[chosen]
bake('paving', stone_colour, stone_height, .95)
