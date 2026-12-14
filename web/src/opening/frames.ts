/* The opening: a mandap built and path-traced in Blender (blender/mandap.py), played as a sequence of frames that
   follows the scroll. Phones get a smaller set. Frames load coarse-to-fine, so the scroll always has a near one. */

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
  const g = canvas.getContext('2d')!;
  const frames: (HTMLImageElement | null)[] = Array(FRAME_COUNT).fill(null);

  const load = (i: number) => new Promise<void>((res) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { im.decode().catch(() => {}).finally(() => { frames[i] = im; res(); }); };
    im.onerror = () => res();
    im.src = `${dir}f_${String(i).padStart(3, '0')}.webp`;
  });
  // every 16th frame first, then every 8th, 4th, 2nd, then the rest: the walk is whole early and sharpens as it loads
  const order: number[] = [];
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < FRAME_COUNT; i += step) if (!order.includes(i)) order.push(i);
  if (!order.includes(FRAME_COUNT - 1)) order.splice(1, 0, FRAME_COUNT - 1);
  const first = load(0);
  const rest = (async () => {
    await first;
    const queue = order.filter((i) => i !== 0);
    const worker = async () => { while (queue.length) await load(queue.shift()!); };
    await Promise.all(Array.from({ length: small ? 2 : 4 }, worker));
  })();

  /* the nearest loaded frame at or before / after i */
  const near = (i: number, dirn: 1 | -1) => {
    for (let k = i; k >= 0 && k < FRAME_COUNT; k += dirn) if (frames[k]) return k;
    return -1;
  };

  let target = -0.04, current = -0.04, px = 0, py = 0, sx = 0, sy = 0, active = true, last = performance.now();
  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const cover = (im: HTMLImageElement, alpha: number, zoom: number) => {
    const W = canvas.width, H = canvas.height;
    const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * zoom;
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    g.globalAlpha = alpha;
    g.drawImage(im, (W - w) / 2 - sx * W * 0.012, (H - h) / 2 + sy * H * 0.012, w, h);
  };

  const tick = (now: number) => {
    requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!active) return;
    current += (target - current) * Math.min(1, dt * 5);
    sx += (px - sx) * Math.min(1, dt * 2); sy += (py - sy) * Math.min(1, dt * 2);
    const u = Math.min(1, Math.max(0, current)) * (FRAME_COUNT - 1);
    let a = near(Math.floor(u), -1), b = near(Math.ceil(u), 1);
    if (a < 0) a = b; if (b < 0) b = a;
    if (a < 0) return;
    // before the scroll starts, the camera sits a little further back
    const zoom = (reduced ? 1 : 1.03) * (1 + Math.max(0, -current) * 0.6);
    const t = b === a ? 0 : (u - a) / (b - a);
    g.globalCompositeOperation = 'source-over';
    cover(frames[a]!, 1, zoom);
    if (t > 0.01) cover(frames[b]!, t, zoom);
    g.globalAlpha = 1;
  };
  requestAnimationFrame(tick);

  void rest;
  return {
    ready: first,
    setProgress: (p) => { target = p; },
    setPointer: (x, y) => { if (!reduced) { px = x; py = y; } },
    setActive: (on) => { active = on; },
  };
}

export function canDraw() {
  return !!document.createElement('canvas').getContext('2d');
}
