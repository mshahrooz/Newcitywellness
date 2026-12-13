import { BuilderAnchor, SiteCopy } from "../../builder-page"
import type { Metadata } from "next"
import { ServiceDetailPage } from "../service-detail-page"

export const metadata: Metadata = {
  title: "Acupuncture in New City, NY | New City Acupuncture & Wellness Center",
  description: "Learn about acupuncture with Mordechai Genut, MS, L.Ac., in New City, NY. Find out what to expect at your first visit and book an appointment.",
}

export default function AcupuncturePage() {
  return (
    <ServiceDetailPage
      id="acupuncture"
      title="Acupuncture"
      shortTitle="Acupuncture"
      description="Personalized acupuncture in New City, NY, with Mordechai Genut, MS, L.Ac."
      heroPhoto={{ path: "acupuncture/hero-electro-needling.webp", width: 1600, height: 1000 }}
      photo={{ path: "acupuncture/treatment", height: 667, alt: "Fine acupuncture needles being placed along a patient’s upper back" }}
      bookingCopy="Have a question about acupuncture? Call the center or book your visit online."
      intro={
        <>
          <BuilderAnchor page="acupuncture" section="practice" id="intro-after-1"><p><SiteCopy scope="acupuncture" id="intro-copy-1">Acupuncture uses very fine, sterile, single-use needles. Mordechai listens to what brought you in and asks about your health history before selecting points for your treatment. You can ask questions and let him know how you feel throughout the visit.</SiteCopy></p></BuilderAnchor>
          <BuilderAnchor page="acupuncture" section="practice" id="intro-after-2"><p><SiteCopy scope="acupuncture" id="intro-copy-2">In the traditional framework, <em>qi</em> (pronounced “chee”) is often described as vital energy. It is understood to move through pathways called meridians. Traditional Chinese medicine describes 12 primary meridians, with specific points along them that practitioners select based on the individual.</SiteCopy></p></BuilderAnchor>
          <BuilderAnchor page="acupuncture" section="practice" id="intro-after-3"><p><SiteCopy scope="acupuncture" id="intro-copy-3">Modern researchers study acupuncture from a different perspective, including how it affects the nervous system and pain signaling. Evidence varies by condition. </SiteCopy><a href="https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety"><SiteCopy scope="acupuncture" id="intro-copy-4">Read the NIH overview of acupuncture.</SiteCopy></a></p></BuilderAnchor>
        </>
      }
    />
  )
}
