import { Fragment } from 'react';
import { CHAPTERS, COLLECTIONS, COLUMNS, FILM, GALLERY, NUMBERS, SERVICES, STORIES } from '../content';

/* "Roses, set *by hand*" → the starred words in italics */
const Title = ({ text }: { text: string }) => <>{text.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}</>;

/* A line of type whose words rise out of a mask */
const Lines = ({ text, className = '' }: { text: string; className?: string }) => (
  <span className={`mask ${className}`}>
    {text.split(' ').map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span className="mask__w"><span>{w}</span></span></Fragment>)}
  </span>
);

const MANIFESTO = 'For families who expect every detail to be right, we design, produce and film weddings in Malta, and keep them for the generations still to come.';

export default function Home() {
  return (
    <>
      {/* Loader: the rings load while the counter runs (first visit of the session) */}
      <div className="loader" id="loader" aria-hidden="true">
        <p className="loader__brand">Effects Tech</p>
        <p className="loader__count"><span id="loaderCount">0</span></p>
        <p className="loader__line">Wedding film &amp; photography · Malta</p>
      </div>

      <main>
        {/* The rings: pinned in the middle while the wedding changes around them, chapter by chapter */}
        <section className="rings" id="top" data-dark>
          <div className="rings__stick">
            <div className="rings__bg" aria-hidden="true">
              {CHAPTERS.map((c, i) => <i key={c.word} data-bg={i} style={{ background: c.color }} />)}
              <i className="rings__stone" data-bg="end" />
            </div>

            <p className="rings__word rings__word--intro" aria-hidden="true"><span>Forever</span></p>
            {CHAPTERS.map((c, i) => <p className="rings__word" key={c.word} data-word={i} aria-hidden="true"><span>{c.word}</span></p>)}

            {CHAPTERS.map((c, i) => c.photos.map((src, k) => (
              <figure className={`float float--${k}`} key={`${i}-${k}`} data-float={i} data-k={k}>
                <img src={src} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
              </figure>
            )))}

            <div className="rings__stage">
              <img className="rings__poster" id="ringsPoster" src="assets/img/rings-first.webp" alt="" aria-hidden="true" />
              <canvas className="rings__canvas" id="ringsCanvas" aria-label="Two gold wedding rings turning as you scroll" />
            </div>

            <div className="rings__intro" id="ringsIntro">
              <p className="label">Effects Tech · Malta</p>
              <h1 className="rings__h1"><Lines text="Weddings, filmed" /><br /><Lines text="like heirlooms" className="it" /></h1>
            </div>
            <p className="rings__hint" id="ringsHint"><span className="walk__line" aria-hidden="true" />Scroll</p>

            {CHAPTERS.map((c, i) => (
              <div className="chapter" key={c.word} data-chapter={i}>
                <p className="label"><span>{c.n}</span> {c.word}</p>
                <h2 className="chapter__title"><Title text={c.title} /></h2>
                <p className="chapter__line">{c.line}</p>
              </div>
            ))}

            <div className="rings__end" id="ringsEnd">
              <p className="label">Wedding design, film &amp; photography</p>
              <h2 className="rings__title"><Lines text="Two rings," /> <Lines text="one story" className="it" /></h2>
              <p className="rings__endline">Designed, produced and filmed in Malta, for the families who will watch it for generations.</p>
            </div>

            <div className="rings__hud" aria-hidden="true">
              {CHAPTERS.map((c, i) => <span key={c.word} data-tick={i}>{c.n}</span>)}
              <span className="rings__rail"><i id="ringsRail" /></span>
            </div>
          </div>
        </section>

        {/* The house, in one sentence that lights up as you read it */}
        <section className="manifesto" data-light>
          <img className="manifesto__float manifesto__float--a" src="assets/img/p27_021.jpg" alt="" aria-hidden="true" loading="lazy" />
          <img className="manifesto__float manifesto__float--b" src="assets/img/still-portrait.jpg" alt="" aria-hidden="true" loading="lazy" />
          <div className="wrap">
            <p className="label">Effects Tech · Malta</p>
            <p className="manifesto__text" id="manifesto">{MANIFESTO.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
            <dl className="numbers">
              {NUMBERS.map((n) => (
                <div key={n.label}>
                  <dt><span data-count={n.value}>{n.value.toLocaleString('en-GB')}</span>{n.suffix}</dt>
                  <dd>{n.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Selected weddings: scroll down, travel sideways */}
        <section className="hscroll" id="weddings" data-dark>
          <div className="hscroll__stick">
            <div className="hscroll__track" id="hTrack">
              <div className="hpanel hpanel--intro">
                <p className="label">Selected weddings · {String(STORIES.length).padStart(2, '0')}</p>
                <h2 className="display">Celebrations we were <em>trusted with</em></h2>
                <p className="hpanel__hint">Keep scrolling <span aria-hidden="true">→</span></p>
              </div>
              {STORIES.map((s) => (
                <article className="hpanel hpanel--story" key={s.n}>
                  <figure className="hpanel__pic" data-cursor="View"><img src={s.src} alt={s.alt} loading="lazy" decoding="async" /></figure>
                  <div className="hpanel__body">
                    <p className="hpanel__n">{s.n}</p>
                    <h3 className="hpanel__title">{s.title}</h3>
                    <p className="hpanel__meta">{s.place} · {s.tags.join(' · ')}</p>
                    <p className="hpanel__text">{s.text}</p>
                  </div>
                </article>
              ))}
              <a className="hpanel hpanel--end" href="gallery.html" data-page-link>
                <span className="label">The gallery</span>
                <span className="display">See all {GALLERY.length} <em>photographs</em></span>
                <span className="round" aria-hidden="true">→</span>
              </a>
            </div>
            <div className="hscroll__bar" aria-hidden="true"><i id="hBar" /></div>
          </div>
        </section>

        {/* The film: the frame opens to fill the screen */}
        <section className="filmz" id="film" data-dark>
          <div className="filmz__stick">
            <p className="filmz__word filmz__word--l" aria-hidden="true">The</p>
            <p className="filmz__word filmz__word--r" aria-hidden="true"><em>film</em></p>
            <button className="filmz__frame" id="filmFrame" type="button" data-play data-cursor="Play" aria-label="Play the wedding film with sound">
              <video id="filmPreview" src={FILM.src} poster={FILM.poster} muted loop playsInline preload="none" />
              <span className="filmz__shade" aria-hidden="true" />
              <span className="filmz__copy">
                <span className="label">Three days in Malta</span>
                <span className="filmz__title">Three minutes <em>long</em></span>
                <span className="round round--play" aria-hidden="true">▶</span>
              </span>
            </button>
          </div>
        </section>

        {/* What we do: a photograph follows the pointer down the list */}
        <section className="services" data-light>
          <div className="wrap">
            <header className="head">
              <p className="label">What we do</p>
              <h2 className="display" data-split>One house, <em>the whole celebration</em></h2>
            </header>
            <ol className="rows" id="rows">
              {SERVICES.map((s, i) => (
                <li className="row" key={s.title} data-img={s.src}>
                  <span className="row__n">0{i + 1}</span>
                  <h3 className="row__title">{s.title}</h3>
                  <p className="row__text">{s.text}</p>
                  <img className="row__pic" src={s.src} alt="" loading="lazy" />
                </li>
              ))}
            </ol>
          </div>
          <div className="follow" id="follow" aria-hidden="true"><img alt="" /></div>
        </section>

        {/* From the archive: three columns drifting at different speeds */}
        <section className="columns" data-dark>
          <div className="columns__grid" aria-hidden="true">
            {COLUMNS.map((col, i) => (
              <div className="columns__col" key={i} data-speed={[-14, 12, -22][i]}>
                {col.map((src) => <img key={src} src={src} alt="" loading="lazy" decoding="async" />)}
              </div>
            ))}
          </div>
          <div className="columns__copy">
            <p className="label">From the archive</p>
            <h2 className="display">{GALLERY.length} <em>photographs</em></h2>
            <a className="btn btn--light" href="gallery.html" data-page-link data-magnet>Open the gallery <span aria-hidden="true">→</span></a>
          </div>
        </section>

        {/* Collections */}
        <section className="collections" id="collections" data-light>
          <div className="wrap">
            <header className="head">
              <p className="label">Collections</p>
              <h2 className="display" data-split>Three ways to <em>keep it</em></h2>
            </header>
            <div className="collections__grid">
              {COLLECTIONS.map((c, i) => (
                <article className={`col${i === 2 ? ' col--dark' : ''}`} key={c.name} data-rise>
                  <p className="col__n">0{i + 1}</p>
                  <h3 className="col__name">{c.name}</h3>
                  <p className="col__line">{c.line}</p>
                  <ul>{c.items.map((it) => <li key={it}>{it}</li>)}</ul>
                  <a className="col__link" href={`book.html?collection=${c.name}`} data-page-link>Enquire about {c.name} <span aria-hidden="true">→</span></a>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* The film, with sound */}
      <div className="player" id="player" role="dialog" aria-modal="true" aria-label="Wedding film" hidden>
        <button className="player__close" type="button" id="playerClose">Close</button>
        <video id="playerVideo" src={FILM.src} poster={FILM.poster} controls playsInline preload="none" />
      </div>
    </>
  );
}
