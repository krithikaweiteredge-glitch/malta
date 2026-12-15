import { GALLERY, GALLERY_FILTERS } from '../content';

export default function Gallery() {
  return (
    <>
      <main id="top" className="page">
        <section className="phead wrap">
          <p className="label" data-reveal>Gallery · {GALLERY.length} photographs</p>
          <h1 className="phead__title" data-reveal>The <em>photographs</em></h1>
          <p className="phead__intro" data-reveal>Ceremonies on the bastions, portraits at golden hour, receptions in baroque salons. A few of the moments families have trusted us to keep in Malta.</p>
        </section>

        <section className="gallery wrap" id="wall">
          <div className="gallery__filters" role="tablist" aria-label="Filter photographs">
            {GALLERY_FILTERS.map((f, i) => (
              <button key={f} type="button" role="tab" className={`chip${i === 0 ? ' is-on' : ''}`} aria-selected={i === 0} data-filter={f}>
                {f}<sup>{f === 'All' ? GALLERY.length : GALLERY.filter((p) => p.cat === f).length}</sup>
              </button>
            ))}
          </div>
          <ul className="gallery__grid" id="galleryGrid">
            {GALLERY.map((p, i) => (
              <li className="gallery__item" key={p.src} data-cat={p.cat}>
                <button type="button" className="gallery__btn" data-gallery={i} aria-label={`View: ${p.alt}`}>
                  <img src={p.src} alt={p.alt} loading="lazy" decoding="async" />
                </button>
                <p className="gallery__cap"><span>{p.cat}</span>{String(i + 1).padStart(2, '0')}</p>
              </li>
            ))}
          </ul>
        </section>

      </main>

      {/* Photograph viewer */}
      <div className="viewer" id="viewer" role="dialog" aria-modal="true" aria-label="Photograph" hidden>
        <button className="viewer__close" type="button" id="viewerClose">Close</button>
        <figure className="viewer__fig"><img id="viewerImg" alt="" /></figure>
        <p className="viewer__cap"><em id="viewerCat"></em><span id="viewerAlt"></span><span id="viewerCount"></span></p>
        <button className="viewer__nav viewer__nav--prev" type="button" id="viewerPrev" aria-label="Previous photograph">←</button>
        <button className="viewer__nav viewer__nav--next" type="button" id="viewerNext" aria-label="Next photograph">→</button>
      </div>
    </>
  );
}
