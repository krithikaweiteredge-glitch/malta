import { ABOUT, SERVICES } from '../content';

export default function About() {
  return (
    <main id="top" className="page">
      <section className="phead wrap">
        <p className="label" data-reveal>About us</p>
        <h1 className="phead__title" data-reveal>The house behind <em>the film</em></h1>
        <p className="phead__intro" data-reveal>{ABOUT.lead}</p>
      </section>

      <figure className="about__wide wrap" data-reveal>
        <img src="assets/img/p53_044.jpg" alt="The harbour towns lighting up at dusk" />
      </figure>

      {/* Our story */}
      <section className="about wrap">
        <p className="label" data-reveal>Our story</p>
        <div>
          <div className="about__text" data-reveal>{ABOUT.story.map((p) => <p key={p}>{p}</p>)}</div>
          <dl className="about__stats">
            {ABOUT.stats.map((s) => <div key={s.label} data-reveal><dt>{s.value}</dt><dd>{s.label}</dd></div>)}
          </dl>
        </div>
      </section>

      {/* What we do */}
      <section className="services wrap">
        <header className="head" data-reveal>
          <p className="label">What we do</p>
          <h2 className="h2">One house, <em>the whole celebration</em></h2>
        </header>
        <ol className="services__list">
          {SERVICES.map((s, i) => (
            <li key={s.title} data-reveal>
              <span className="services__n">0{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* The founder */}
      <section className="founder wrap">
        <figure className="founder__pic" data-reveal>
          <img src="assets/img/sarosh-patel.png" alt="Sarosh Patel, founder of Effects Tech" width={400} height={400} loading="lazy" />
        </figure>
        <div data-reveal>
          <p className="label">The founder</p>
          <h2 className="h2">Sarosh <em>Patel</em></h2>
          <div className="about__text">{ABOUT.founder.map((p) => <p key={p}>{p}</p>)}</div>
          <p className="founder__sign">{ABOUT.motto}</p>
        </div>
      </section>

      {/* How it works */}
      <section className="steps wrap">
        <header className="head" data-reveal>
          <p className="label">How it works</p>
          <h2 className="h2">From your first <em>message</em></h2>
        </header>
        <ol className="steps__list">
          {ABOUT.steps.map((s, i) => (
            <li key={s.title} data-reveal>
              <span className="services__n">0{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

    </main>
  );
}
