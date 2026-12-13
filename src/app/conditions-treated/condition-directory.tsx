import { conditionGroups } from "./conditions-data"
import { SiteCopy } from "../builder-page"

// Keep original fragment identifiers so bookmarked categories still open.
const categories = {
  musculoskeletal: ["Musculoskeletal pain", "M9 4a3 3 0 1 0-5 4 3 3 0 0 0 4 5l4-4M15 20a3 3 0 1 0 5-4 3 3 0 0 0-4-5l-4 4M8 13l5-5M16 11l-5 5"],
  emotional: ["Stress & emotional health", "M9 21v-4a8 8 0 1 1 10-8l2 4h-3v4h-4v4 M8 9q4-7 7 0t-7 0Z"],
  digestive: ["Digestive issues", "M9 2v6c0 4 4-2 7-1 6 1 5 12-2 12H9l-2 3M5 22v-4c0-3 4-3 4-6S6 9 6 6V2"],
  "womens-health": ["Women’s health", "M18 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0M12 14v8M8 18h8"],
  neurological: ["Neurological", "M12 4c-3-4-8 0-7 3-4 3-3 7 0 9-1 5 5 7 7 3 2 4 8 2 7-3 3-2 4-6 0-9 1-3-4-7-7-3v15M5 7l3 2m11-2-3 2m-11 7 3-2m11 2-3-2"],
  respiratory: ["Respiratory", "M12 2v10M12 12l-5 4m5-4 5 4M9 7C5 6 1 18 3 20s6 0 6-3V7M15 7c4-1 8 11 6 13s-6 0-6-3V7"],
  prenatal: ["Prenatal care", "M12 20S3 14 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12ZM9 11h6m-3-3v6"],
  postpartum: ["Postpartum", "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 2c-6 6 6 6 4 1M8 12h.1m7.9 0h.1M9 16q3 3 6 0"],
  urogenital: ["Urogenital", "M12 2C8 7 5 11 5 14a7 7 0 0 0 14 0c0-3-3-7-7-12ZM9 14c0 2 1 3 3 3"],
  skin: ["Skin conditions", "M3 7l9-4 9 4-9 4-9-4ZM3 12l9 4 9-4M3 17l9 4 9-4"],
  "general-wellness": ["General wellness", "M3 21 16 8M6 18C-1 5 14 7 21 3c-1 9-2 19-15 15Z"],
} as const

export function ConditionDirectory() {
  return (
    <section className="condition-finder" id="directory" aria-labelledby="directory-title">
      <div className="container">
        <div className="find-head">
          <h2 className="section-title" id="directory-title">Browse by category</h2>
          <label className="find-field">
            <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m16 16 5 5"/></svg>
            <input type="search" aria-label="Search conditions" id="condition-query" placeholder="Search for back pain, IBS, stress…" autoComplete="off" aria-controls="conditions-list" />
          </label>
        </div>
        <p className="find-status" role="status" />
        <div id="conditions-list">
          {Object.entries(categories).map(([id, [label, path]]) => {
            const group = conditionGroups.find(group => group.id === id)!
            return (
              <details className="condition-section" key={id} id={id}>
                <summary>
                  <svg width="25" height="25" viewBox="0 0 24 24" strokeWidth="1.6" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
                  <SiteCopy scope="conditions" id={"directory-title-" + id}>{label}</SiteCopy>
                </summary>
                <ul>
                  {group.topics.map((topic, index) => <li key={topic}><SiteCopy scope="conditions" id={`directory-topic-${id}-${index}`}>{topic}</SiteCopy></li>)}
                </ul>
                {"note" in group && <p>{group.note}</p>}
              </details>
            )
          })}
        </div>
        <aside id="did-you-know">
          <h3>Did you know?</h3>
          <p>Evidence for acupuncture varies by condition. Use this list to start a conversation with your practitioner. Continue your medical care and prescribed treatments. For an emergency, call 911.</p>
          <a href="https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety" className="text-link">NIH guide to acupuncture ↗</a>
        </aside>
      </div>
    </section>
  )
}
