"""Turn the rendered rings into the frame sets the site plays as you scroll.

    python blender/to_frames.py [frames-folder]      (default: blender/rings)

Writes, all with transparency so the rings sit on whatever colour each chapter has:
  public/rings/l/f_###.webp   1080 square, desktop
  public/rings/s/f_###.webp   640 square, phones
  public/rings/t/f_###.webp   360 square, the light copies every screen keeps ready so the rings never wait
  public/rings/manifest.json  how many frames there are (the site reads it, so a new render needs no code change)
  public/assets/img/rings-first.webp   the first frame, shown while the rest load"""
import glob, json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'rings')
files = sorted(glob.glob(os.path.join(src, 'f_*.png')))
OUT = os.path.join(HERE, '..', 'public', 'rings')
sizes = {'l': (1080, 82), 's': (640, 78), 't': (360, 70)}
for d in sizes:
    os.makedirs(os.path.join(OUT, d), exist_ok=True)
    for old in glob.glob(os.path.join(OUT, d, '*.webp')): os.remove(old)
total = {d: 0 for d in sizes}
for i, f in enumerate(files):
    im = Image.open(f).convert('RGBA')
    for d, (w, q) in sizes.items():
        dst = os.path.join(OUT, d, 'f_%03d.webp' % i)
        im.resize((w, w), Image.LANCZOS).save(dst, 'WEBP', quality=q, alpha_quality=90, method=6)
        total[d] += os.path.getsize(dst)
json.dump({'count': len(files), 'width': 1080, 'height': 1080}, open(os.path.join(OUT, 'manifest.json'), 'w'))
Image.open(files[0]).convert('RGBA').resize((1080, 1080), Image.LANCZOS).save(
    os.path.join(HERE, '..', 'public', 'assets', 'img', 'rings-first.webp'), 'WEBP', quality=84, alpha_quality=90, method=6)
print(f'{len(files)} frames from {os.path.basename(src)}: ' + ', '.join(f'{d} {total[d] / 1e6:.1f} MB' for d in sizes))
