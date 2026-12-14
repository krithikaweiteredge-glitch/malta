import { COLLECTIONS, FILM, GALLERY, GALLERY_TEASER, STORIES } from '../content';
import { Cta } from '../components/Shared';

export default function Home() {
  return (
    <>
      {/* Loader: a counter, then the shutters lift onto the film (first visit only) */}
      <div className="loader" id="loader" aria-hidden="true">
        <p className="loader__brand">Effects Tech</p>
        <p className="loader__line">Wedding films &amp; photography — Malta</p>
        <p className="loader__count"><span id="loaderCount">0</span><em>%</em></p>
      </div>

      <main>
        {/* Hero: the camera walks an aisle of real photographs into the film */}
        <section className="hero" id="top">
          <div className="hero__stick">
            <div className="hero__dim" />
            {/* the opening: a mandap path-traced in Blender, played with the scroll (src/opening/frames.ts, blender/mandap.py) */}
            <canvas className="hero__gl" id="heroGL" aria-hidden="true" />
            <div className="hero__ui" id="heroUi">
              <p className="hero__kicker"><span>Weddings, designed</span><span>&amp; filmed</span></p>
              <p className="hero__place">Valletta · Mdina · Gozo</p>
              <p className="hero__scroll"><span>Scroll</span> to walk the aisle</p>
            </div>
            <div className="hero__after" id="heroAfter">
              <p className="hero__eyebrow">Effects Tech · by private enquiry</p>
              <h1 className="hero__title"><span className="line"><span>Malta</span></span><span className="line"><em>Weddings</em></span></h1>
            </div>
          </div>
        </section>

        {/* Who we are */}
        <section className="intro">
          <div className="wrap sec-grid">
            <p className="eyebrow">Effects Tech · Malta</p>
            <div>
              <p className="intro__text" data-blur>
                For families who expect every detail to be right. We design, produce and film weddings in Malta, and
                keep them for the generations still to come. <em>Malta does the rest.</em>
              </p>
              <dl className="intro__facts">
                <div><dt>Design &amp; production</dt><dd>The mandap, stage, light and sound, by our own crews</dd></div>
                <div><dt>Films &amp; photography</dt><dd>Cinema cameras, drone and heirloom albums</dd></div>
                <div><dt>Private &amp; discreet</dt><dd>A small, senior team who know when to step back</dd></div>
              </dl>
              <a className="pill intro__more" href="about.html" data-page-link>More about us <span aria-hidden="true">→</span></a>
            </div>
          </div>
        </section>

        {/* The film */}
        <section className="film" id="film">
          <div className="wrap">
            <header className="sec-head">
              <p className="eyebrow">01 — The film</p>
              <h2 className="h2" data-split>Three days in Malta, <em>three minutes long</em></h2>
            </header>
            <div className="film__frame" data-cursor="Play" data-play>
              <video id="reelVideo" src={FILM.src} poster={FILM.poster} muted loop playsInline preload="metadata" />
              <span className="film__play"><span className="film__ring" aria-hidden="true" />Play with sound</span>
            </div>
          </div>
        </section>

        {/* Love stories */}
        <section className="stories" id="stories">
          <div className="wrap">
            <header className="sec-head">
              <p className="eyebrow">02 — Love stories</p>
              <h2 className="h2" data-split>Celebrations we <em>were trusted with</em></h2>
            </header>
            {STORIES.map((s, i) => (
              <article className={`story${i % 2 ? ' story--flip' : ''}`} key={s.n}>
                <figure className="story__media"><img src={s.src} alt={s.title} loading="lazy" /></figure>
                <div className="story__body">
                  <p className="story__n">{s.n}</p>
                  <h3 className="story__title">{s.title}</h3>
                  <p className="story__place">{s.place}<span>{s.tags.join(' · ')}</span></p>
                  <p className="story__text">{s.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* A look into the gallery page */}
        <section className="teaser">
          <div className="wrap">
            <header className="sec-head">
              <p className="eyebrow">03 — Gallery</p>
              <div className="sec-head__row">
                <h2 className="h2" data-split>{GALLERY.length} <em>photographs</em></h2>
                <a className="pill" href="gallery.html" data-page-link>Open the gallery <span aria-hidden="true">→</span></a>
              </div>
            </header>
            <div className="teaser__grid">
              {GALLERY_TEASER.map((src) => <a className="teaser__pic" href="gallery.html" data-page-link data-cursor="Open" key={src}><img src={src} alt="" loading="lazy" /></a>)}
            </div>
          </div>
        </section>

        {/* Collections */}
        <section className="collections" id="collections">
          <div className="wrap">
            <header className="sec-head">
              <p className="eyebrow">04 — Collections</p>
              <h2 className="h2" data-split>Three ways to <em>keep it</em></h2>
            </header>
          <ul className="collections__list">
            {COLLECTIONS.map((c, i) => (
              <li className="col" key={c.name} data-img={c.src}>
                <div className="col__row">
                  <span className="col__n">0{i + 1}</span>
                  <h3 className="col__name">{c.name}</h3>
                  <p className="col__line">{c.line}</p>
                  <span className="col__plus" aria-hidden="true" />
                </div>
                <div className="col__more"><div>
                  <ul>{c.items.map((it) => <li key={it}>{it}</li>)}</ul>
                  <a className="link" href={`book.html?collection=${c.name}`} data-page-link>Ask about {c.name}</a>
                </div></div>
              </li>
            ))}
          </ul>
          </div>
          <div className="collections__float" id="colFloat" aria-hidden="true"><img alt="" /></div>
        </section>

        <Cta />
      </main>

      {/* The film, with sound */}
      <div className="player" id="player" role="dialog" aria-modal="true" aria-label="Wedding film" hidden>
        <button className="player__close" type="button" id="playerClose">Close</button>
        <video id="playerVideo" src={FILM.src} poster={FILM.poster} controls playsInline preload="none" />
      </div>
    </>
  );
}
