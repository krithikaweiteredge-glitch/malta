import { Cta } from '../components/Shared';
import { ALTAR, ALTAR_FILM, FILM } from '../content';

/* "The altar by the *sea*" → the starred word in italics */
const Title = ({ text }: { text: string }) => <>{text.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}</>;

export default function Altar() {
  return (
    <main id="top">
      <section className="altar" id="altar" aria-label="The wedding altar, scene by scene">
        <div className="altar__stage">
          {/* the scenes: real photographs (or Higgsfield clips made from them) that the camera moves through */}
          <div className="altar__scenes">
            {ALTAR.map((s, i) => (
              <figure className="altar__scene" key={s.n} data-scene={i} data-from={s.from.join(',')} data-to={s.to.join(',')}>
                {s.video
                  ? <video className="altar__media" src={s.video} poster={s.src} muted loop playsInline preload="metadata" aria-label={s.alt}></video>
                  : <img className="altar__media" src={s.src} alt={s.alt} decoding="async" fetchPriority={i === 0 ? 'high' : 'auto'} />}
              </figure>
            ))}
          </div>
          <div className="altar__grain" aria-hidden="true"></div>
          <div className="altar__bars" aria-hidden="true"><span></span><span></span></div>

          <div className="altar__hud" aria-hidden="true">
            <p className="altar__rec"><i></i>REC <span id="altarTc">00:00:00:00</span></p>
            <p className="altar__cam" id="altarCam">{ALTAR[0].cam}</p>
            <div className="altar__rail"><span id="altarRail"></span>{ALTAR.map((s, i) => <b key={s.n} style={{ left: `${(i / ALTAR.length) * 100}%` }}></b>)}</div>
          </div>

          <div className="altar__intro" id="altarIntro">
            <p className="eyebrow">(The altar)</p>
            <h1 className="altar__title" data-split>Where <em>forever</em> begins</h1>
            <p className="altar__hint"><span></span>Scroll</p>
          </div>

          <ol className="altar__chapters">
            {ALTAR.map((s) => (
              <li className="altar__chapter" key={s.n}>
                <p className="altar__n">{s.n}<span>/ {String(ALTAR.length).padStart(2, '0')}</span></p>
                <h2 className="altar__h"><Title text={s.title} /></h2>
                <p className="altar__line">{s.line}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="afilm">
        <p className="eyebrow">(Your wedding, on film)</p>
        <h2 className="h2" data-split>This is how <em>yours</em> will look</h2>
        <div className="afilm__frame">
          <video className="afilm__video" src={ALTAR_FILM || FILM.src} poster={FILM.poster} autoPlay muted loop playsInline preload="metadata"></video>
        </div>
      </section>

      <Cta />
    </main>
  );
}
