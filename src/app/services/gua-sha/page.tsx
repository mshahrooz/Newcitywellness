import { BuilderAnchor, SiteCopy } from "../../builder-page"
import type { Metadata } from "next"
import { ServiceDetailPage } from "../service-detail-page"

export const metadata: Metadata = {
  title: "Gua Sha in New City, NY | New City Wellness",
  description: "Learn how Gua Sha is performed at New City Acupuncture & Wellness Center, why it may leave temporary marks, and what to expect at your visit.",
}

export default function GuaShaPage() {
  return (
    <ServiceDetailPage
      id="gua-sha"
      title="Gua Sha"
      shortTitle="Gua Sha"
      description="A traditional Chinese medicine technique that uses a smooth-edged tool to apply pressure across the skin."
      heroPhoto={{ path: "guasha.webp", width: 768, height: 768 }}
      photo={{ path: "gua-sha/treatment", height: 650, alt: "Practitioner using a smooth-edged Gua Sha tool on a patient’s upper back" }}
      bookingCopy="Curious about Gua Sha? Call the center to ask whether it’s right for you, or book your visit online."
      intro={
        <>
          <BuilderAnchor page="gua-sha" section="practice" id="intro-after-1"><p><SiteCopy scope="gua-sha" id="intro-copy-1">Gua Sha is a hands-on practice in traditional Chinese medicine. A practitioner moves a smooth tool, sometimes shaped like a spoon, across the skin in short strokes. The clinic offers it as an option for people with muscle tightness or soreness.</SiteCopy></p></BuilderAnchor>
          <h3><SiteCopy scope="gua-sha" id="expect-heading">What to Expect</SiteCopy></h3>
          <BuilderAnchor page="gua-sha" section="practice" id="intro-after-2"><p><SiteCopy scope="gua-sha" id="intro-copy-2">The strokes can leave tiny spots called petechiae. The marks range from pink or red to purple and typically fade over a few days. Your practitioner can explain where marks might appear and adjust the pressure during the session.</SiteCopy></p></BuilderAnchor>
        </>
      }
    />
  )
}
