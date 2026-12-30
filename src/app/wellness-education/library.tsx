// Dynamic content is populated by the shared page runtime, including after a Studio layout publication.
export function VideoLibrary() {
  return <section className="container edu-shelf" aria-label="Wellness video library">
    <div className="edu-top">
      <h2>Browse by topic</h2>
      <label className="edu-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input type="search" aria-label="Search videos" placeholder="Search videos" />
      </label>
    </div>
    <div className="edu-folders" role="group" aria-label="Video folders"></div>
    <p className="edu-result" role="status">Loading videos…</p>
    <div className="edu-grid"></div>
    <div className="edu-more"></div>
    <noscript>Enable JavaScript to browse the collection, or watch the clinic interview below.</noscript>
  </section>
}
