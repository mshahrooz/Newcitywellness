// Both native exports and Studio publications use the same handler in page-runtime.js.
export function ContactForm() {
  return (
    <form className="contact-page-form" method="post" aria-describedby="contact-form-note">
      <p id="contact-form-note">General inquiries are saved in the clinic’s private inbox and sent through FormSubmit for email delivery. Please leave out medical, insurance and payment details.</p>
      <div className="contact-page-fields">
        <label>First name<input name="firstName" autoComplete="given-name" maxLength={80} /></label>
        <label>Last name<input name="lastName" autoComplete="family-name" maxLength={80} /></label>
        <label>Email <span aria-hidden="true">*</span><input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
        <label className="contact-message">Message <span aria-hidden="true">*</span><textarea name="message" rows={4} maxLength={1000} required /></label>
      </div>
      <label className="contact-trap" aria-hidden="true">Leave blank<input name="_honey" type="text" tabIndex={-1} autoComplete="off" /></label>
      <div className="contact-form-actions">
        <button className="btn btn-gold" type="submit" disabled>Send Message <span className="arrow" aria-hidden="true">→</span></button>
        <p>* Required</p>
      </div>
      <p className="contact-draft-status" role="status" aria-live="polite" />
      <noscript>Please enable JavaScript or call the clinic at 845-579-2428.</noscript>
    </form>
  )
}
