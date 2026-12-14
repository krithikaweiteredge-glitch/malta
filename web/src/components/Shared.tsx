// The parts every page shares: the cursor, the shutters (page changes), the nav, the call to action and the footer.
import { ENQUIRY_EMAIL, SOCIAL } from '../content';

export type Page = 'home' | 'gallery' | 'book' | 'about' | 'altar';

const YEAR = new Date().getFullYear();

/* Links that leave this page go through the shutters (data-page-link); links within it scroll smoothly. */
const homeLink = (page: Page, hash: string) => (page === 'home' ? hash : `./${hash}`);

export const Marquee = ({ words, className = '', reverse = false }: { words: string[]; className?: string; reverse?: boolean }) => (
  <div className={`marquee ${className}`} data-marquee={reverse ? -1 : 1}>
    <div className="marquee__track">
      {[0, 1, 2].map((k) => (
        <span className="marquee__set" key={k} aria-hidden={k > 0}>
          {words.map((w) => <span className="marquee__item" key={w}>{w}<i>✦</i></span>)}
        </span>
      ))}
    </div>
  </div>
);

export const Chrome = () => (
  <>
    <div className="shutters" id="shutters" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} />)}</div>
    <div className="cursor" id="cursor" aria-hidden="true"><span id="cursorLabel"></span></div>
  </>
);

export const Nav = ({ page }: { page: Page }) => {
  const pageLink = page === 'home' ? {} : { 'data-page-link': '' };
  return (
    <header className="nav" id="nav">
      <a className="nav__logo" href={page === 'home' ? '#top' : './'} {...pageLink}>Effects Tech<sup>Malta</sup></a>
      <nav className="nav__links" aria-label="Pages">
        <a href="altar.html" className={page === 'altar' ? 'is-current' : ''} aria-current={page === 'altar' ? 'page' : undefined} {...(page === 'altar' ? {} : { 'data-page-link': '' })}>The altar</a>
        <a href={homeLink(page, '#film')} {...pageLink}>The film</a>
        <a href={homeLink(page, '#stories')} {...pageLink}>Stories</a>
        <a href="gallery.html" className={page === 'gallery' ? 'is-current' : ''} aria-current={page === 'gallery' ? 'page' : undefined} {...(page === 'gallery' ? {} : { 'data-page-link': '' })}>Gallery</a>
        <a href={homeLink(page, '#collections')} {...pageLink}>Collections</a>
        <a href="about.html" className={page === 'about' ? 'is-current' : ''} aria-current={page === 'about' ? 'page' : undefined} data-page-link>About us</a>
      </nav>
      <a className="nav__book" href="book.html" aria-current={page === 'book' ? 'page' : undefined} data-page-link>Enquire</a>
    </header>
  );
};

export const Cta = () => (
  <section className="cta">
    <p className="eyebrow">A limited number of weddings each season</p>
    <h2 className="cta__title" data-split>Let us begin<br /><em>your</em> story</h2>
    <a className="magnet" href="book.html" data-page-link data-magnet>Enquire privately <span aria-hidden="true">→</span></a>
  </section>
);

export const Footer = ({ page }: { page: Page }) => {
  const away = page === 'home' ? {} : { 'data-page-link': '' };
  return (
    <footer className="footer">
      <div className="footer__in">
        {/* the invitation: the studio's inbox, large enough to be the point of the footer */}
        <div className="footer__top">
          <div>
            <p className="footer__kicker">For private enquiries</p>
            <a className="footer__mail" href={`mailto:${ENQUIRY_EMAIL}`}>{ENQUIRY_EMAIL}</a>
          </div>
          <a className="footer__book" href="book.html" data-page-link>Enquire <span aria-hidden="true">→</span></a>
        </div>

        <div className="footer__grid">
          <div className="footer__brand">
            <p className="footer__logo">Effects Tech<em>.</em></p>
            <p className="footer__about">Weddings designed, produced and filmed in Malta: Valletta, Mdina, Gozo and the coast between.</p>
          </div>
          <nav className="footer__col footer__col--wide" aria-label="Explore">
            <h3>Explore</h3>
            <div>
              <a href={page === 'home' ? '#top' : './'} {...away}>Home</a>
              <a href="altar.html" data-page-link>The altar</a>
              <a href={homeLink(page, '#film')} {...away}>The film</a>
              <a href={homeLink(page, '#stories')} {...away}>Love stories</a>
              <a href="gallery.html" {...(page === 'gallery' ? {} : { 'data-page-link': '' })}>Gallery</a>
              <a href={homeLink(page, '#collections')} {...away}>Collections</a>
              <a href="about.html" data-page-link>About us</a>
              <a href="book.html" data-page-link>Enquire</a>
            </div>
          </nav>
          <div className="footer__col">
            <h3>Contact</h3>
            <a href={`mailto:${ENQUIRY_EMAIL}`}>{ENQUIRY_EMAIL}</a>
            <p>Weddings across Malta &amp; Gozo</p>
            <p>Silver · Gold · Platinum</p>
          </div>
          <div className="footer__col">
            <h3>Follow</h3>
            {SOCIAL.map((s) => <a key={s.name} href={s.url} target="_blank" rel="noreferrer">{s.name} <span aria-hidden="true">↗</span><span className="footer__handle">{s.handle}</span></a>)}
          </div>
        </div>

        <div className="footer__bottom">
          <p>© {YEAR} Effects Tech. All rights reserved.</p>
          <p>Wedding films &amp; photography · Malta</p>
          <a href="#top" data-to-top>Back to the top <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
};

