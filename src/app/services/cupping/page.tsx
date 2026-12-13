import { BuilderAnchor, SiteCopy } from "../../builder-page"
import type { Metadata } from "next"
import { ServiceDetailPage } from "../service-detail-page"

export const metadata: Metadata = {
  title: "Cupping in New City, NY | New City Acupuncture & Wellness Center",
  description: "Learn how cupping uses suction, what the temporary marks mean, and what to expect at your first visit to New City Acupuncture & Wellness Center.",
}

export default function CuppingPage() {
  return (
    <ServiceDetailPage
      id="cupping"
      title="Cupping"
      shortTitle="Cupping"
      description="A traditional suction-cup therapy in New City, NY. Learn what it feels like and what to expect at your visit."
      heroPhoto={{ path: "cupping/hero-cupping-therapy.webp", width: 1440, height: 961 }}
      photo={{ path: "cupping/treatment", height: 665, alt: "Suction cups placed on a patient’s back during cupping therapy" }}
      bookingCopy="Have a question about cupping? Call the center or book your visit online."
      intro={
        <>
          <BuilderAnchor page="cupping" section="practice" id="intro-after-1"><p><SiteCopy scope="cupping" id="intro-copy-1">Cupping is a traditional therapy that uses suction to gently draw the skin into cups placed on the body. People often ask about it for sore or stiff muscles, including after exercise.</SiteCopy></p></BuilderAnchor>
          <BuilderAnchor page="cupping" section="practice" id="intro-after-2"><p><SiteCopy scope="cupping" id="intro-copy-2">There are two common ways to create the suction. Traditional heated cupping uses warmth to create a partial vacuum inside the cup, while air cupping uses a pump without heat. Both can leave temporary round marks where the cups were placed.</SiteCopy></p></BuilderAnchor>
          <BuilderAnchor page="cupping" section="practice" id="intro-after-3"><p><SiteCopy scope="cupping" id="intro-copy-3">Some people find cupping relaxing. Research suggests it may help with pain, but the evidence is limited. If you’re unsure whether it’s right for you, ask the clinic what to expect. </SiteCopy><a href="https://www.nccih.nih.gov/health/cupping"><SiteCopy scope="cupping" id="intro-copy-4">Read the NIH overview of cupping.</SiteCopy></a></p></BuilderAnchor>
        </>
      }
    />
  )
}
