/* The opening: a mandap built and path-traced in Blender (blender/mandap.py), played as a sequence of frames that
   follows the scroll. The compressed frames all download early (coarse-to-fine, so the walk is whole at once and
   sharpens); only the frames around the camera are kept decoded, off the main thread, so drawing never waits. */

export type Opening = {
  ready: Promise<void>;
  setProgress: (p: number) => void;
  setPointer: (x: number, y: number) => void;
  setActive: (on: boolean) => void;
};

export const FRAME_COUNT = 120;

export function createOpening(canvas: HTMLCanvasElement, opts: { small: boolean; reduced: boolean }): Opening {
  const { small, reduced } = opts;
  const dir = `${import.meta.env.BASE_URL}opening/`;
  const g = canvas.getContext('2d', { alpha: false })!;
  const blobs: (Blob | null)[] = Array(FRAME_COUNT).fill(null);
  const bitmaps: (ImageBitmap | null)[] = Array(FRAME_COUNT).fill(null);
  const decoding = new Set<number>();
  const WINDOW = small ? 10 : 18;   // frames kept decoded either side of the camera
  const bitmapOpts: ImageBitmapOptions = small ? { resizeWidth: 960, resizeHeight: 540, resizeQuality: 'high' } : {};

  const decode = (i: number) => {
    const b = blobs[i];
    if (!b || bitmaps[i] || decoding.has(i)) return Promise.resolve();
    decoding.add(i);
    return createImageBitmap(b, bitmapOpts)
      .catch(() => createImageBitmap(b))   // browsers without resize options
      .then((bm) => { if (Math.abs(i - Math.round(pos())) <= WINDOW + 4) bitmaps[i] = bm; else bm.close(); })
      .catch(() => {})
      .finally(() => { decoding.delete(i); });
  };

  const fetchFrame = (i: number) =>
    fetch(`${dir}f_${String(i).padStart(3, '0')}.webp`).then((r) => (r.ok ? r.blob() : null)).then((b) => { blobs[i] = b; }).catch(() => {});

  // every 16th frame first, then every 8th, 4th, 2nd, then the rest
  const order: number[] = [];
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < FRAME_COUNT; i += step) if (!order.includes(i)) order.push(i);
  if (!order.includes(FRAME_COUNT - 1)) order.splice(1, 0, FRAME_COUNT - 1);
  const first = fetchFrame(0).then(() => decode(0));
  void (async () => {
    await first;
    const queue = order.filter((i) => i !== 0);
    const worker = async () => { while (queue.length) { const i = queue.shift()!; await fetchFrame(i); schedule(); } };
    await Promise.all(Array.from({ length: small ? 3 : 6 }, worker));
  })();

  let target = -0.04, current = -0.04, px = 0, py = 0, sx = 0, sy = 0, active = true, last = performance.now(), dirty = true;
  const pos = () => Math.min(1, Math.max(0, current)) * (FRAME_COUNT - 1);

  /* keep the frames around the camera decoded, the nearest first and a little further ahead in the direction of travel;
     let the rest go */
  let lastPos = 0, scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      const c = Math.round(pos()), ahead = pos() >= lastPos ? 1 : -1;
      lastPos = pos();
      for (let k = 0; k < FRAME_COUNT; k++) if (bitmaps[k] && Math.abs(k - c) > WINDOW + 4) { bitmaps[k]!.close(); bitmaps[k] = null; }
      for (let d = 0; d <= WINDOW; d++) {
        for (const i of [c + d * ahead, c - d * ahead]) if (i >= 0 && i < FRAME_COUNT) void decode(i).then(() => { if (Math.abs(i - pos()) < 2) dirty = true; });
      }
    });
  };

  /* the nearest decoded frame at or before / after i */
  const near = (i: number, dirn: 1 | -1) => {
    for (let k = i; k >= 0 && k < FRAME_COUNT; k += dirn) if (bitmaps[k]) return k;
    return -1;
  };

  // the frames are 1280 wide: a canvas past that only costs fill rate, so it stays near the frame size
  const resize = () => {
    const scale = Math.min(devicePixelRatio, Math.max(1, 1280 / Math.max(1, canvas.clientWidth)));
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    g.imageSmoothingQuality = 'high';
    dirty = true;
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const cover = (im: ImageBitmap, alpha: number, zoom: number) => {
    const W = canvas.width, H = canvas.height;
    const s = Math.max(W / im.width, H / im.height) * zoom;
    const w = im.width * s, h = im.height * s;
    g.globalAlpha = alpha;
    g.drawImage(im, (W - w) / 2 - sx * W * 0.012, (H - h) / 2 + sy * H * 0.012, w, h);
  };

  let drawn = '';
  const tick = (now: number) => {
    requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!active) return;
    // the scroll is already eased upstream; this only rounds off the last few pixels
    current += (target - current) * Math.min(1, dt * 14);
    if (Math.abs(target - current) < 1e-5) current = target;
    sx += (px - sx) * Math.min(1, dt * 2); sy += (py - sy) * Math.min(1, dt * 2);
    const u = pos();
    if (Math.abs(u - lastPos) > 0.5) schedule();
    let a = near(Math.floor(u), -1), b = near(Math.ceil(u), 1);
    if (a < 0) a = b; if (b < 0) b = a;
    if (a < 0) return;
    // before the scroll starts, the camera sits a little further back
    const zoom = (reduced ? 1 : 1.03) * (1 + Math.max(0, -current) * 0.6);
    const t = b === a ? 0 : (u - a) / (b - a);
    const key = `${a}|${b}|${t.toFixed(3)}|${zoom.toFixed(4)}|${sx.toFixed(4)}|${sy.toFixed(4)}`;
    if (key === drawn && !dirty) return;
    drawn = key; dirty = false;
    cover(bitmaps[a]!, 1, zoom);
    if (t > 0.01) cover(bitmaps[b]!, t, zoom);
    g.globalAlpha = 1;
  };
  requestAnimationFrame(tick);

  return {
    ready: first,
    setProgress: (p) => { target = p; },
    setPointer: (x, y) => { if (!reduced) { px = x; py = y; } },
    setActive: (on) => { active = on; if (on) dirty = true; },
  };
}

export function canDraw() {
  return !!document.createElement('canvas').getContext('2d') && typeof createImageBitmap === 'function';
}
