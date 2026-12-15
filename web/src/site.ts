/* Everything that moves on the site. Smooth scrolling (Lenis) drives GSAP's ScrollTrigger.
   The rule that keeps it smooth: every animation moves transform or opacity only, on a few large layers,
   and the rings draw one frame per change (src/sequence.ts). No filters, no backdrop blur, no layout in the loop. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { Page } from './components/Shared';
import { CHAPTERS, GALLERY } from './content';
import { canPlaySequence, createSequence } from './sequence';

gsap.registerPlugin(ScrollTrigger);

const $ = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!;
const $$ = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const small = innerWidth < 760 || !fine;
let lenis: Lenis | null = null;

export function start(page: Page) {
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.14, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis!.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  splitHeadings();
  chrome();
  nav(page);
  reveals();
  if (page === 'home') home();
  if (page === 'gallery') gallery();
  if (page === 'book') book();
  ctaMarquee();
  void document.body.offsetWidth;
  document.documentElement.classList.add('is-ready');
  addEventListener('load', () => ScrollTrigger.refresh());
}

const scrollTo = (target: string | number | HTMLElement) => {
  if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) });
  else if (typeof target === 'number') window.scrollTo(0, target);
  else (typeof target === 'string' ? $(target) : target)?.scrollIntoView();
};

/* Headings marked data-split: each word rises out of its own mask as the heading arrives */
function splitHeadings() {
  for (const el of $$('[data-split]')) {
    const walk = (node: Node): Node[] => {
      if (node.nodeType === 3) return (node.textContent ?? '').split(/(\s+)/).filter(Boolean).map((t) => {
        if (/^\s+$/.test(t)) return document.createTextNode(' ');
        const outer = document.createElement('span'); outer.className = 'mask__w';
        const inner = document.createElement('span'); inner.textContent = t; outer.append(inner);
        return outer;
      });
      const clone = node.cloneNode(false) as HTMLElement;
      node.childNodes.forEach((c) => walk(c).forEach((n) => clone.append(n)));
      return [clone];
    };
    const parts: Node[] = [];
    el.childNodes.forEach((c) => parts.push(...walk(c)));
    el.replaceChildren(...parts);
    el.classList.add('mask');
    if (reduced) continue;
    gsap.from($$('.mask__w > span', el), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: el, start: 'top 85%' } });
  }
}

/* Elements that settle into place once; cards that rise */
function reveals() {
  const els = $$('[data-reveal]');
  if (reduced) { els.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      const el = e.target as HTMLElement;
      el.style.transitionDelay = `${i * 90}ms`;
      el.classList.add('is-in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  els.forEach((el) => io.observe(el));
  for (const el of $$('[data-rise]')) gsap.from(el, { y: 90, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
}

/* The curtain between pages, the cursor and the magnetic buttons */
function chrome() {
  const curtain = $('#curtain');
  if (sessionStorage.getItem('curtain') === '1' && !reduced) {
    sessionStorage.removeItem('curtain');
    gsap.fromTo(curtain, { yPercent: 0 }, { yPercent: -100, duration: 1.1, ease: 'expo.inOut', delay: 0.1 });
  } else gsap.set(curtain, { yPercent: 100 });
  for (const a of $$<HTMLAnchorElement>('[data-page-link]')) {
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || reduced) return;
      e.preventDefault();
      sessionStorage.setItem('curtain', '1');
      gsap.fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: 0.8, ease: 'expo.inOut', onComplete: () => { location.href = a.href; } });
    });
  }
  addEventListener('pageshow', (e) => { if (e.persisted) gsap.set(curtain, { yPercent: 100 }); });

  for (const a of $$<HTMLAnchorElement>('a[href^="#"], a[href^="./#"]')) {
    const hash = a.getAttribute('href')!.replace('./', '');
    if (a.hasAttribute('data-page-link') || hash.length < 2) continue;
    a.addEventListener('click', (e) => { const t = document.querySelector<HTMLElement>(hash); if (t) { e.preventDefault(); scrollTo(hash === '#top' ? 0 : t); } });
  }

  const cursor = $('#cursor'), label = $('#cursorLabel');
  if (!fine || reduced) { cursor.remove(); return; }
  const cx = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' }), cy = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); cursor.classList.add('is-on'); }, { passive: true });
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
  for (const el of $$('[data-cursor]')) {
    el.addEventListener('pointerenter', () => { label.textContent = el.dataset.cursor!; cursor.classList.add('is-big'); });
    el.addEventListener('pointerleave', () => cursor.classList.remove('is-big'));
  }
  for (const el of $$('a, button')) {
    if (el.hasAttribute('data-cursor')) continue;
    el.addEventListener('pointerenter', () => cursor.classList.add('is-link'));
    el.addEventListener('pointerleave', () => cursor.classList.remove('is-link'));
  }
  for (const el of $$('[data-magnet]')) {
    const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' }), my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.35); my((e.clientY - r.top - r.height / 2) * 0.35); });
    el.addEventListener('pointerleave', () => { mx(0); my(0); });
  }
}

/* The header: hides going down, returns going up; light or dark to suit the section beneath; a full-screen menu */
function nav(page: Page) {
  const header = $('#nav'), btn = $('#menuBtn'), menu = $('#menu');
  let last = 0;
  const onScroll = (y: number) => {
    header.classList.toggle('is-hidden', y > last && y > 200 && !header.classList.contains('is-open'));
    header.classList.toggle('is-scrolled', y > 40);
    last = y;
  };
  if (lenis) lenis.on('scroll', (l: Lenis) => onScroll(l.scroll)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  for (const s of $$('[data-dark]')) {
    ScrollTrigger.create({ trigger: s, start: 'top 40px', end: 'bottom 40px', onToggle: (st) => header.classList.toggle('is-dark', st.isActive) });
  }
  if (page !== 'home') header.classList.remove('is-dark');

  const setOpen = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    $('span', btn).textContent = open ? 'Close' : 'Menu';
    header.classList.toggle('is-open', open);
    if (open) { lenis?.stop(); menu.hidden = false; gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'expo.inOut' }); gsap.fromTo($$('nav a', menu), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.05, delay: 0.3 }); }
    else { lenis?.start(); gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'expo.inOut', onComplete: () => { menu.hidden = true; } }); }
  };
  btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => { if (!a.hasAttribute('data-page-link')) setOpen(false); }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && header.classList.contains('is-open')) setOpen(false); });
}

/* The invitation's line of type slides as the page scrolls */
function ctaMarquee() {
  const track = document.querySelector<HTMLElement>('#ctaTrack');
  if (!track || reduced) return;
  gsap.fromTo(track, { xPercent: 0 }, { xPercent: -33.333, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true } });
}

function home() {
  /* ---- The rings: pinned in the middle while each chapter of the wedding passes around them ---- */
  const canvas = $<HTMLCanvasElement>('#ringsCanvas'), poster = $('#ringsPoster');
  const rings = !reduced && canPlaySequence() ? createSequence(canvas, 'rings', small) : null;
  if (rings) void rings.ready.then(() => gsap.to(poster, { opacity: 0, duration: 0.5, delay: 0.2, onComplete: () => poster.remove() }));
  else canvas.remove();

  const header = $('.nav');
  const END = 0.88;                     // the rings settle together here; the closing title takes the rest
  const at = (c: { at: number }) => c.at * END;
  /* Nothing here switches: every layer moves at a steady rate the whole way down, so the scroll reads as one long shot.
     The colour is always on its way to the next chapter's, the words drift across, the photographs float past. */
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  tl.to('#ringsIntro', { opacity: 0, y: -80, duration: 0.08 }, 0);
  tl.to('#ringsHint', { opacity: 0, duration: 0.03 }, 0);
  tl.to('.rings__word--intro span', { opacity: 0, xPercent: -18, duration: 0.12 }, 0);
  CHAPTERS.forEach((c, i) => {
    const pk = at(c), prev = i ? at(CHAPTERS[i - 1]) : 0.03;
    // the colour turns from the last chapter's to this one's over the whole stretch between them
    tl.fromTo(`[data-bg="${i}"]`, { opacity: 0 }, { opacity: 1, duration: pk - prev, ease: 'sine.inOut' }, prev);
    // the word glides right to left behind the rings, fading at either end
    const word = `[data-word="${i}"] span`, w0 = pk - 0.075, wLen = 0.15;
    tl.fromTo(word, { xPercent: 18 }, { xPercent: -18, duration: wLen }, w0);
    tl.fromTo(word, { opacity: 0 }, { opacity: 1, duration: 0.055, ease: 'sine.out' }, w0);
    tl.to(word, { opacity: 0, duration: 0.055, ease: 'sine.in' }, w0 + wLen - 0.055);
    // the chapter's words rise slowly through their moment and hand over to the next
    const el = $(`[data-chapter="${i}"]`), t0 = pk - 0.068, tLen = 0.13;
    tl.fromTo(el, { y: 60 }, { y: -60, duration: tLen }, t0);
    tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.04, ease: 'sine.out' }, t0);
    tl.to(el, { opacity: 0, duration: 0.04, ease: 'sine.in' }, t0 + tLen - 0.04);
    // the photographs drift up past the rings at different depths
    $$(`[data-float="${i}"]`).forEach((f, k) => {
      const depth = [1, 1.45, 0.75][k], f0 = pk - 0.15 + k * 0.012;
      tl.fromTo(f, { yPercent: 130 * depth }, { yPercent: -130 * depth, duration: 0.3 }, f0);
      tl.fromTo(f, { opacity: 0 }, { opacity: 1, duration: 0.06, ease: 'sine.out' }, f0);
      tl.to(f, { opacity: 0, duration: 0.06, ease: 'sine.in' }, f0 + 0.21);
    });
  });
  tl.fromTo('[data-bg="end"]', { opacity: 0 }, { opacity: 1, duration: 0.06 }, END - 0.08);
  tl.fromTo('.rings__stage', { yPercent: 0, scale: 1 }, { yPercent: innerWidth < 760 ? 24 : 16, scale: 0.84, duration: 0.1, ease: 'power2.inOut' }, END - 0.08);
  tl.fromTo('#ringsEnd', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, END - 0.02);
  tl.fromTo('#ringsEnd .mask__w > span', { yPercent: 115 }, { yPercent: 0, duration: 0.07, stagger: 0.015, ease: 'power3.out' }, END - 0.01);
  tl.fromTo('#ringsEnd .label, .rings__endline', { opacity: 0 }, { opacity: 1, duration: 0.04 }, END + 0.03);
  tl.to({}, { duration: Math.max(0.01, 1 - tl.duration()) });
  const ringsSection = $('.rings');
  ScrollTrigger.create({
    trigger: ringsSection, start: 'top top', end: 'bottom bottom', animation: tl, scrub: reduced ? true : 0.5,
    onUpdate: (st) => {
      rings?.setProgress(Math.min(1, st.progress / END));
      const light = st.progress >= END - 0.05;   // the closing title sits on light stone
      header.classList.toggle('is-dark', !light);
      ringsSection.classList.toggle('is-light', light);
    },
  });

  /* the opening words rise; on the first visit of the session, after the loader */
  const loader = $('#loader'), count = $('#loaderCount');
  const rise = () => gsap.fromTo('#ringsIntro .mask__w > span', { yPercent: 115 }, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.08 });
  if (sessionStorage.getItem('seen') || reduced) { loader.remove(); rise(); }
  else {
    sessionStorage.setItem('seen', '1');
    lenis?.stop();
    const shown = { v: 0 }, target = { v: 0 };
    rings?.onLoad((f) => { target.v = Math.min(1, f / 0.3); });   // a third of the light copies is plenty to begin
    const t0 = performance.now();
    const step = () => {
      const minT = Math.min(1, (performance.now() - t0) / 1800);
      const goal = Math.min(rings ? target.v : 1, minT) || 0, timedOut = performance.now() - t0 > 7000;
      shown.v += ((timedOut ? 1 : goal) - shown.v) * 0.12;
      count.textContent = String(Math.round(shown.v * 100));
      if (shown.v < 0.995) requestAnimationFrame(step);
      else {
        count.textContent = '100';
        gsap.to(loader, { yPercent: -100, duration: 1.1, ease: 'expo.inOut', delay: 0.15, onComplete: () => { loader.remove(); lenis?.start(); } });
        gsap.delayedCall(0.7, rise);
      }
    };
    requestAnimationFrame(step);
  }

  /* ---- The manifesto lights up word by word ---- */
  const words = $$('#manifesto > span');
  if (!reduced) {
    gsap.fromTo(words, { opacity: 0.12 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top 78%', end: 'bottom 45%', scrub: true } });
    gsap.fromTo('.manifesto__float--a', { yPercent: 40 }, { yPercent: -60, ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.manifesto__float--b', { yPercent: 80 }, { yPercent: -90, ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  counters();

  /* ---- Selected weddings: the page scrolls down, the track travels sideways ---- */
  const section = $('.hscroll'), track = $('#hTrack');
  const distance = () => Math.max(0, track.scrollWidth - innerWidth);
  const size = () => { section.style.height = `${distance() + innerHeight}px`; };
  size();
  ScrollTrigger.addEventListener('refreshInit', size);
  const hx = gsap.to(track, { x: () => -distance(), ease: 'none', scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 0.3, invalidateOnRefresh: true } });
  if (!reduced) {
    for (const img of $$('.hpanel__pic img')) {
      gsap.fromTo(img, { xPercent: -9 }, { xPercent: 9, ease: 'none', scrollTrigger: { trigger: img.parentElement!, containerAnimation: hx, start: 'left right', end: 'right left', scrub: true } });
    }
  }

  /* ---- The film: the frame opens to fill the screen ---- */
  const frame = $('#filmFrame'), preview = $<HTMLVideoElement>('#filmPreview');
  if (!reduced) {
    gsap.timeline({ scrollTrigger: { trigger: '.filmz', start: 'top top', end: 'bottom bottom', scrub: 0.3 } })
      .fromTo(frame, { scale: 0.36 }, { scale: innerWidth < 760 ? 1 : 0.84, ease: 'power2.inOut', duration: 1 }, 0)   // stops short of full screen: the film is 656 px wide
      .fromTo('.filmz__word--l', { xPercent: 0 }, { xPercent: -200, ease: 'power2.in', duration: 0.8 }, 0)
      .fromTo('.filmz__word--r', { xPercent: 0 }, { xPercent: 200, ease: 'power2.in', duration: 0.8 }, 0)
      .fromTo('.filmz__copy', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.25 }, 0.8)
      .to({}, { duration: 0.3 });
  }
  ScrollTrigger.create({
    trigger: '.filmz', start: 'top bottom', end: 'bottom top',
    onToggle: (st) => {
      if (st.isActive) { if (preview.preload !== 'auto') { preview.preload = 'auto'; preview.currentTime = 48; } void preview.play().catch(() => {}); }
      else preview.pause();
    },
  });
  const player = $('#player'), pv = $<HTMLVideoElement>('#playerVideo');
  const open = () => { player.hidden = false; lenis?.stop(); gsap.fromTo(player, { opacity: 0 }, { opacity: 1, duration: 0.5 }); pv.currentTime = 0; void pv.play().catch(() => {}); $('#playerClose').focus(); };
  const close = () => { if (player.hidden) return; pv.pause(); lenis?.start(); gsap.to(player, { opacity: 0, duration: 0.4, onComplete: () => { player.hidden = true; } }); };
  $$('[data-play]').forEach((b) => b.addEventListener('click', open));
  $('#playerClose').addEventListener('click', close);
  player.addEventListener('click', (e) => { if (e.target === player) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  /* ---- What we do ---- */
  follow();

  /* ---- The archive's columns drift at different speeds ---- */
  if (!reduced) {
    for (const col of $$('.columns__col')) {
      const s = Number(col.dataset.speed);
      gsap.fromTo(col, { yPercent: s }, { yPercent: -s, ease: 'none', scrollTrigger: { trigger: '.columns', start: 'top bottom', end: 'bottom top', scrub: true } });
    }
  }
}

/* The numbers count up once, as they arrive */
function counters() {
  for (const el of $$('[data-count]')) {
    const to = Number(el.dataset.count);
    if (reduced) continue;
    const o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, { v: to, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' }, onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-GB'); } });
  }
}

/* What we do: on a pointer that can hover, the row's photograph follows it down the list */
function follow() {
  const list = $('#rows'), box = $('#follow'), img = $<HTMLImageElement>('img', box);
  if (!fine) return;
  const fx = gsap.quickTo(box, 'x', { duration: 0.6, ease: 'power3' }), fy = gsap.quickTo(box, 'y', { duration: 0.6, ease: 'power3' });
  list.addEventListener('pointermove', (e) => { fx(e.clientX); fy(e.clientY); });
  $$('.row', list).forEach((row) => row.addEventListener('pointerenter', (e) => {
    if (img.getAttribute('src') !== row.dataset.img) img.src = row.dataset.img!;
    if (!box.classList.contains('is-on')) { gsap.set(box, { x: e.clientX, y: e.clientY }); }
    box.classList.add('is-on');
  }));
  list.addEventListener('pointerleave', () => box.classList.remove('is-on'));
}

function gallery() {
  const items = $$('.gallery__item'), chips = $$<HTMLButtonElement>('[data-filter]');
  let shown = items;
  chips.forEach((chip) => chip.addEventListener('click', () => {
    const f = chip.dataset.filter!;
    chips.forEach((c) => { const on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-selected', String(on)); });
    shown = items.filter((it) => f === 'All' || it.dataset.cat === f);
    items.forEach((it) => { it.hidden = !shown.includes(it); });
    ScrollTrigger.refresh();
    if (!reduced) gsap.fromTo(shown, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.03 });
  }));

  /* A viewer that steps through what the filter shows */
  const viewer = $('#viewer'), img = $<HTMLImageElement>('#viewerImg');
  let at = 0;
  const show = (k: number) => {
    at = (k + shown.length) % shown.length;
    const i = Number($('[data-gallery]', shown[at]).dataset.gallery), p = GALLERY[i];
    img.src = p.src; img.alt = p.alt;
    $('#viewerCat').textContent = p.cat; $('#viewerAlt').textContent = p.alt;
    $('#viewerCount').textContent = `${String(at + 1).padStart(2, '0')} / ${String(shown.length).padStart(2, '0')}`;
  };
  const open = (k: number) => { show(k); viewer.hidden = false; lenis?.stop(); gsap.fromTo(viewer, { opacity: 0 }, { opacity: 1, duration: 0.4 }); $('#viewerClose').focus(); };
  const close = () => { if (viewer.hidden) return; lenis?.start(); gsap.to(viewer, { opacity: 0, duration: 0.35, onComplete: () => { viewer.hidden = true; } }); };
  $$('[data-gallery]').forEach((b) => b.addEventListener('click', () => open(shown.indexOf(b.closest('.gallery__item') as HTMLElement))));
  $('#viewerClose').addEventListener('click', close);
  $('#viewerPrev').addEventListener('click', () => show(at - 1));
  $('#viewerNext').addEventListener('click', () => show(at + 1));
  viewer.addEventListener('click', (e) => { if (e.target === viewer || e.target === $('.viewer__fig')) close(); });
  let touchX = 0;
  viewer.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - touchX; if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1)); });
  addEventListener('keydown', (e) => {
    if (viewer.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
}

function book() {
  const form = $<HTMLFormElement>('#enquireForm');
  // "Enquire about Gold" on the home page arrives with that collection already chosen
  const wanted = new URLSearchParams(location.search).get('collection');
  const collection = form.elements.namedItem('collection') as HTMLSelectElement;
  if (wanted && [...collection.options].some((o) => o.value === wanted)) collection.value = wanted;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form), v = (k: string) => String(d.get(k) ?? '').trim();
    const body = [`Names: ${v('names')}`, `Email: ${v('email')}`, `Date: ${v('date')}`, `Guests: ${v('guests')}`, `Venue: ${v('venue')}`, `Collection: ${v('collection')}`, '', v('message')].join('\n');
    location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(`Malta wedding — ${v('names')}`)}&body=${encodeURIComponent(body)}`;
    $('#formDone').hidden = false;
  });
}
