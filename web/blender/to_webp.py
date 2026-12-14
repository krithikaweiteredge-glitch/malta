"""Turn the rendered frames (blender/frames/f_###.png) into the web set (public/opening/f_###.webp)."""
import glob, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'public', 'opening')
os.makedirs(OUT, exist_ok=True)
total = 0
for f in sorted(glob.glob(os.path.join(HERE, 'frames', 'f_*.png'))):
    dst = os.path.join(OUT, os.path.basename(f)[:-4] + '.webp')
    Image.open(f).convert('RGB').save(dst, 'WEBP', quality=76, method=6)
    total += os.path.getsize(dst)
print(f'{len(os.listdir(OUT))} frames, {total / 1e6:.1f} MB')
