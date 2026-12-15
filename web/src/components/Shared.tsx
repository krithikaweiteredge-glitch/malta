// The parts every page shares: the curtain between pages, the cursor, the header, the invitation and the footer.
import { ENQUIRY_EMAIL, SOCIAL } from '../content';

export type Page = 'home' | 'gallery' | 'book' | 'about';

const YEAR = new Date().getFullYear();

/* "#film" on the home page, "./#film" from elsewhere */
const homeLink = (page: Page, hash: string) => (page === 'home' ? hash : `./${hash}`);

const links = (page: Page) => [
  { label: 'Weddings', href: homeLink(page, '#weddings'), away: page !== 'home' },
  { label: 'The film', href: homeLink(page, '#film'), away: page !== 'home' },
  { label: 'Gallery', href: 'gallery.html', current: page === 'gallery', away: page !== 'gallery' },
  { label: 'Collections', href: homeLink(page, '#collections'), away: page !== 'home' },
  { label: 'About', href: 'about.html', current: page === 'about', away: page !== 'about' },
];

export const Chrome = () => (
  <>
    <div className="curtain" id="curtain" aria-hidden="true"><span className="curtain__word">Effects Tech</span></div>
    <div className="cursor" id="cursor" aria-hidden="true"><span id="cursorLabel" /></div>
  </>
);

export const Nav = ({ page }: { page: Page }) => (
  <header className="nav" id="nav">
    <a className="nav__logo" href={page === 'home' ? '#top' : './'} {...(page === 'home' ? {} : { 'data-page-link': '' })} aria-label="Effects Tech, home">
      Effects Tech<span>Malta</span>
    </a>
    <nav className="nav__links" aria-label="Pages">
      {links(page).map((l) => <a key={l.label} href={l.href} aria-current={l.current ? 'page' : undefined} {...(l.away ? { 'data-page-link': '' } : {})}>{l.label}</a>)}
    </nav>
    <a className="btn btn--line nav__cta" href="book.html" aria-current={page === 'book' ? 'page' : undefined} data-page-link>Enquire</a>
    <button className="nav__menu" type="button" id="menuBtn" aria-expanded="false" aria-controls="menu"><span>Menu</span><i aria-hidden="true" /></button>

    <div className="menu" id="menu" hidden>
      <nav aria-label="Menu">
        {[...links(page), { label: 'Enquire', href: 'book.html', away: true }].map((l, i) => (
          <a key={l.label} href={l.href} {...(l.away ? { 'data-page-link': '' } : {})}><span className="menu__n">0{i + 1}</span>{l.label}</a>
        ))}
      </nav>
      <p className="menu__mail"><a href={`mailto:${ENQUIRY_EMAIL}`}>{ENQUIRY_EMAIL}</a></p>
    </div>
  </header>
);

const PHRASE = ['Let us begin', 'your story', '✦'];

export const Cta = () => (
  <section className="cta" data-dark>
    <div className="cta__marquee" aria-hidden="true">
      <div className="cta__track" id="ctaTrack">
        {[0, 1, 2].map((k) => <span key={k}>{PHRASE[0]} <em>{PHRASE[1]}</em> <i>{PHRASE[2]}</i> </span>)}
      </div>
    </div>
    <div className="cta__in wrap">
      <p className="cta__text">A limited number of weddings each season. Tell us the date, the venues and the families; we reply to every enquiry personally.</p>
      <a className="round round--big" href="book.html" data-page-link data-magnet><span>Enquire<br />privately</span></a>
      <a className="cta__mail" href={`mailto:${ENQUIRY_EMAIL}`}>{ENQUIRY_EMAIL}</a>
    </div>
  </section>
);

export const Footer = ({ page }: { page: Page }) => (
  <footer className="footer" data-dark>
    <div className="wrap">
      <div className="footer__grid">
        <p className="footer__about">Weddings designed, produced and filmed in Malta: Valletta, Mdina, Gozo and the coast between.</p>
        <nav className="footer__col" aria-label="Explore">
          <h3>Explore</h3>
          {links(page).map((l) => <a key={l.label} href={l.href} {...(l.away ? { 'data-page-link': '' } : {})}>{l.label}</a>)}
          <a href="book.html" data-page-link>Enquire</a>
        </nav>
        <div className="footer__col">
          <h3>Enquiries</h3>
          <a href={`mailto:${ENQUIRY_EMAIL}`}>{ENQUIRY_EMAIL}</a>
          <p>Weddings across Malta &amp; Gozo</p>
        </div>
        <div className="footer__col">
          <h3>Follow</h3>
          {SOCIAL.map((s) => <a key={s.name} href={s.url} target="_blank" rel="noreferrer">{s.name} <span aria-hidden="true">↗</span></a>)}
        </div>
      </div>
      <p className="footer__word" aria-hidden="true">Effects <em>Tech</em></p>
      <div className="footer__bottom">
        <p>© {YEAR} Effects Tech</p>
        <p>Wedding design, films &amp; photography · Malta</p>
        <a href="#top" data-to-top>Back to the top ↑</a>
      </div>
    </div>
  </footer>
);
