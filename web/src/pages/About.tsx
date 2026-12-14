import { Cta } from '../components/Shared';
import { ABOUT } from '../content';

export default function About() {
  return (
    <main id="top">
      <section className="ghero ghero--short">
        <p className="eyebrow">About us</p>
        <h1 className="ghero__title" data-split>The people behind <em>the film</em></h1>
        <p className="ghero__intro">{ABOUT.motto}</p>
      </section>

      {/* Our story */}
      <section className="aboutx">
        <div className="wrap sec-grid">
          <p className="eyebrow">Our story</p>
          <div>
            <p className="aboutx__lead" data-blur>{ABOUT.lead}</p>
            <div className="aboutx__text">{ABOUT.story.map((p) => <p key={p}>{p}</p>)}</div>
            <dl className="aboutx__stats">
              {ABOUT.stats.map((s) => <div key={s.label}><dt>{s.value}</dt><dd>{s.label}</dd></div>)}
            </dl>
          </div>
        </div>
      </section>

      {/* What we do */}
      <section className="aboutx">
        <div className="wrap">
          <header className="sec-head">
            <p className="eyebrow">01 — What we do</p>
            <h2 className="h2" data-split>One team, <em>the whole day</em></h2>
          </header>
          <div className="aboutx__cards">
            {ABOUT.services.map((s, i) => (
              <article key={s.title}>
                <p className="aboutx__n">0{i + 1}</p>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* The founder */}
      <section className="aboutx">
        <div className="wrap">
          <header className="sec-head">
            <p className="eyebrow">02 — The founder</p>
            <h2 className="h2" data-split>Sarosh <em>Patel</em></h2>
          </header>
          <div className="aboutx__founder">
            <img className="aboutx__portrait" src="assets/img/sarosh-patel.png" alt="Sarosh Patel, founder of Effects Tech" width={400} height={400} loading="lazy" />
            <div className="aboutx__text">
              {ABOUT.founder.map((p) => <p key={p}>{p}</p>)}
              <p className="aboutx__sign">Founder, Effects Tech</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="aboutx">
        <div className="wrap">
          <header className="sec-head">
            <p className="eyebrow">03 — How it works</p>
            <h2 className="h2" data-split>From your first <em>message</em></h2>
          </header>
          <ol className="aboutx__steps">
            {ABOUT.steps.map((s, i) => (
              <li key={s.title}>
                <span className="aboutx__n">0{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Cta />
    </main>
  );
}
