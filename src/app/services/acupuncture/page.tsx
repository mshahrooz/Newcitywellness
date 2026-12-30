import { BuilderAnchor, SiteCopy } from "../../builder-page"
import type { Metadata } from "next"
import { ServiceDetailPage } from "../service-detail-page"

export const metadata: Metadata = {
  title: "Acupuncture in New City, NY | New City Acupuncture & Wellness Center",
  description: "Learn about acupuncture with Mordechai Genut, MS, L.Ac., AAPC, in New City, NY. Find out what to expect at your first visit and book an appointment.",
}

export default function AcupuncturePage() {
  return (
    <ServiceDetailPage
      id="acupuncture"
      title="Acupuncture"
      shortTitle="Acupuncture"
      description="Personalized acupuncture in New City, NY, with Mordechai Genut, MS, L.Ac., AAPC"
      heroPhoto={{ path: "acupuncture/hero-electro-needling.webp", width: 1600, height: 1000 }}
      photo={{ path: "acupuncture/treatment", height: 667, alt: "Fine acupuncture needles being placed along a patient’s upper back" }}
      bookingCopy="Have a question about acupuncture? Call the center or book your visit online."
      intro={
        <>
          <BuilderAnchor page="acupuncture" section="practice" id="intro-after-1"><p><SiteCopy scope="acupuncture" id="intro-copy-1">Acupuncture uses very fine, sterile, single-use needles. Mordechai listens to what brought you in and asks about your health history before selecting points for your treatment. You can ask questions and let him know how you feel throughout the visit.</SiteCopy></p></BuilderAnchor>
          <h3>How Does Acupuncture Work?</h3>
          <BuilderAnchor page="acupuncture" section="practice" id="intro-after-2"><p><SiteCopy scope="acupuncture" id="intro-copy-2">In the traditional framework, <em>qi</em> (pronounced “chee”) is often described as vital energy. It is understood to move through pathways called meridians. Traditional Chinese medicine describes 12 primary meridians, with specific points along them that practitioners select based on the individual.</SiteCopy></p></BuilderAnchor>
          <BuilderAnchor page="acupuncture" section="practice" id="intro-after-3"><p><SiteCopy scope="acupuncture" id="intro-copy-3">Modern researchers study acupuncture from a different perspective, including how it affects the nervous system and pain signaling. Evidence varies by condition. </SiteCopy></p></BuilderAnchor>
          <h3>What Can Acupuncture Help With?</h3><p>We discuss your individual concerns, including pain and other symptoms, and whether acupuncture may fit your care plan. <a href={(process.env.BASE_PATH || "")+"/conditions-treated/"}>Explore conditions</a>.</p>
          <h3>What Does Acupuncture Feel Like?</h3><p>You may notice a brief sensation, heaviness or warmth. Let your practitioner know if you feel uncomfortable.</p>
          <h3>Gentle Acupuncture &amp; Acupressure for Children</h3><p>Ask about age-appropriate gentle techniques and needle-free acupressure. We consider your child's comfort and coordinate with their medical care.</p>
          <h3>My Approach to Acupuncture</h3><p>I take time to understand your concerns and adapt care to your needs.</p>
        </>
      }
    />
  )
}
