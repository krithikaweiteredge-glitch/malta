import { COLLECTIONS, ENQUIRY_EMAIL } from '../content';

export default function Book() {
  return (
    <main className="book page" id="top">
      <section className="book__intro">
        <p className="label" data-reveal>Private enquiry</p>
        <h1 className="phead__title" data-reveal>Tell us about <em>your day</em></h1>
        <p className="phead__intro" data-reveal>A few details are enough. We take on a limited number of weddings each season, and a member of our team will reply to you personally.</p>
        <p className="book__mail" data-reveal>Prefer to write? <a href={`mailto:${ENQUIRY_EMAIL}`}>{ENQUIRY_EMAIL}</a></p>
        <figure className="book__pic" data-reveal><img src="assets/img/p27_021.jpg" alt="White floral mandaps on a seafront terrace" /></figure>
      </section>

      <section className="book__panel" aria-label="Enquiry form" data-reveal>
        <form className="form" id="enquireForm" data-email={ENQUIRY_EMAIL}>
          <label><span>Your names</span><input name="names" required autoComplete="name" /></label>
          <label><span>Email</span><input name="email" type="email" required autoComplete="email" /></label>
          <label><span>Wedding date</span><input name="date" placeholder="Date or season" /></label>
          <label><span>Guests</span>
            <select name="guests" defaultValue=""><option value="">Not sure yet</option><option>Up to 50</option><option>50 – 150</option><option>150 – 300</option><option>300 +</option></select>
          </label>
          <label className="form__wide"><span>Venue or area</span><input name="venue" placeholder="Valletta, a palazzo, by the sea…" /></label>
          <label className="form__wide"><span>Collection</span>
            <select name="collection" defaultValue=""><option value="">Not sure yet</option>{COLLECTIONS.map((c) => <option key={c.name}>{c.name}</option>)}</select>
          </label>
          <label className="form__wide"><span>Your celebration</span><textarea name="message" rows={4} placeholder="The events, the families, what you imagine…" /></label>
          <button className="btn btn--dark form__send" type="submit">Send enquiry <span aria-hidden="true">→</span></button>
          <p className="form__done" id="formDone" role="status" hidden>Thank you. Your email app should open with your enquiry ready to send.</p>
        </form>
      </section>
    </main>
  );
}
