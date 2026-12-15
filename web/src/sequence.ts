/* A Blender render played as you scroll: the rings (blender/rings.py), frames with transparency.

   Built so it never stutters or sticks:
   - the motion is continuous: between two rendered frames the next is blended over the last
     (added together, so the see-through edges stay clean), and the rings glide instead of stepping;
   - a light copy of every frame (t/) loads first and stays decoded, so there is always a frame to show, however fast the scroll;
   - the full frames (l/ on desktop, s/ on phones) are decoded off the main thread around the current one, ahead of it,
     and take over from the light copies as the scroll slows;
   - drawing is one or two drawImage calls per change, on a canvas no bigger than the frames. Nothing else runs.
   The frame count comes from <folder>/manifest.json, written by blender/to_frames.py. */

export type Sequence = {
  ready: Promise<void>;
  count: () => number;
  setProgress: (p: number) => void;
  onLoad: (cb: (fraction: number) => void) => void;
};

type Bm = ImageBitmap | null;

export function createSequence(canvas: HTMLCanvasElement, folder: string, small: boolean): Sequence {
  const base = `${import.meta.env.BASE_URL}${folder}/`;
  const full = small ? 's' : 'l';
  const g = canvas.getContext('2d')!;
  let frameW = 1080;
  const AHEAD = small ? 16 : 24;
  let N = 0, lo: Bm[] = [], hi: Bm[] = [], hiBlob: (Blob | null)[] = [];
  const decoding = new Set<number>();
  let u = 0, dir = 1, loLoaded = 0, drawn = '', lastU = 0, speed = 0;
  const listeners: ((f: number) => void)[] = [];
  const stats = { frames: 0, light: 0 };
  (window as unknown as { __seq: typeof stats }).__seq = stats;

  const url = (set: string, i: number) => `${base}${set}/f_${String(i).padStart(3, '0')}.webp`;
  const get = (set: string, i: number) => fetch(url(set, i)).then((r) => (r.ok ? r.blob() : null)).catch(() => null);

  /* full frames: keep the ones around the camera decoded, more of them ahead than behind; let the rest go */
  const decodeHi = (i: number) => {
    const b = hiBlob[i];
    if (!b || hi[i] || decoding.has(i)) return;
    decoding.add(i);
    createImageBitmap(b).then((bm) => {
      if (Math.abs(i - u) <= AHEAD + 8) hi[i] = bm; else bm.close();
    }).catch(() => {}).finally(() => decoding.delete(i));
  };
  const keep = () => {
    const c = Math.round(u);
    for (let k = 0; k < N; k++) if (hi[k] && Math.abs(k - c) > AHEAD + 8) { hi[k]!.close(); hi[k] = null; }
    for (let d = 0; d <= AHEAD; d++) {
      const fwd = c + d * dir, back = c - Math.ceil(d / 3) * dir;   // three ahead for every one behind
      if (fwd >= 0 && fwd < N) decodeHi(fwd);
      if (back >= 0 && back < N) decodeHi(back);
    }
  };

  const ready = fetch(`${base}manifest.json`).then((r) => r.json()).then(async (m: { count: number; width: number }) => {
    N = m.count; frameW = m.width || frameW; resize(); lo = Array(N).fill(null); hi = Array(N).fill(null); hiBlob = Array(N).fill(null);
    // the first frame, sharp, before anything else
    const b0 = await get(full, 0);
    if (b0) { hiBlob[0] = b0; hi[0] = await createImageBitmap(b0); }
    // every light copy, in order of need (coarse to fine), decoded as it lands
    const order: number[] = [];
    for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!order.includes(i)) order.push(i);
    if (!order.includes(N - 1)) order.splice(1, 0, N - 1);
    const loQueue = [...order];
    const loWorker = async () => {
      while (loQueue.length) {
        const i = loQueue.shift()!, b = await get('t', i);
        if (b) lo[i] = await createImageBitmap(b).catch(() => null);
        loLoaded++; listeners.forEach((cb) => cb(loLoaded / N));
      }
    };
    // then the full frames, the same way
    const hiQueue = order.filter((i) => i !== 0);
    const hiWorker = async () => { while (hiQueue.length) { const i = hiQueue.shift()!; hiBlob[i] = await get(full, i); keep(); } };
    void Promise.all(Array.from({ length: 6 }, loWorker)).then(() => Promise.all(Array.from({ length: small ? 3 : 5 }, hiWorker)));
  });

  // a canvas bigger than the frames only costs fill rate
  const resize = () => {
    const scale = Math.min(devicePixelRatio || 1, (small ? 640 : frameW) / Math.max(1, canvas.clientWidth), 2);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    g.imageSmoothingQuality = 'high';
    drawn = '';
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  /* the best picture of frame i: the full frame, else its light copy, else the nearest light copy.
     While the rings are moving fast the light copies are used: they are already on the graphics card,
     and at that speed nobody can see the difference. The full frames take over as it slows. */
  const pick = (i: number): [Bm, string] => {
    if (hi[i] && speed < 0.4 * N / 120) return [hi[i], `h${i}`];   // under about a fifth of the sequence a second
    if (lo[i]) return [lo[i], `l${i}`];
    for (let d = 1; d < N; d++) { if (lo[i - d]) return [lo[i - d], `l${i - d}`]; if (lo[i + d]) return [lo[i + d], `l${i + d}`]; }
    return [null, ''];
  };
  const fit = (im: ImageBitmap, alpha: number) => {
    const W = canvas.width, H = canvas.height, s = Math.min(W / im.width, H / im.height), w = im.width * s, h = im.height * s;
    g.globalAlpha = alpha;
    g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  };

  const tick = () => {
    requestAnimationFrame(tick);
    if (!N) return;
    speed = speed * 0.8 + Math.abs(u - lastU) * 0.2;   // frames per screen refresh, smoothed
    lastU = u;
    const a = Math.floor(u), b = Math.min(N - 1, a + 1), f = u - a;
    const [ia, ka] = pick(a);
    if (!ia) return;
    const [ib, kb] = f > 0.02 && b !== a ? pick(b) : [null, ''];
    const key = `${ka}|${kb}|${ib ? f.toFixed(2) : ''}`;
    if (key === drawn) return;
    g.clearRect(0, 0, canvas.width, canvas.height);
    if (ib && kb !== ka) {
      g.globalCompositeOperation = 'lighter';     // (1 - f)·a + f·b: an exact blend, see-through edges included
      fit(ia, 1 - f); fit(ib, f);
      g.globalCompositeOperation = 'source-over';
    } else fit(ia, 1);
    g.globalAlpha = 1;
    drawn = key;
    stats.frames++; if (ka[0] === 'l') stats.light++;
  };
  requestAnimationFrame(tick);

  return {
    ready,
    count: () => N,
    setProgress: (p) => {
      if (!N) return;
      const next = Math.min(1, Math.max(0, p)) * (N - 1);
      if (next !== u) { dir = next > u ? 1 : -1; const moved = Math.round(next) !== Math.round(u); u = next; if (moved) keep(); }
    },
    onLoad: (cb) => { listeners.push(cb); },
  };
}

export const canPlaySequence = () => !!document.createElement('canvas').getContext('2d') && typeof createImageBitmap === 'function';
