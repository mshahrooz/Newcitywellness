import type { Metadata } from "next"
import { editorImage, editorValue } from "../../content/editor-model"
import { EditorBlocks } from "../editor-blocks"
import { BuilderMain, NativeSection, FieldText, SiteCopy, BuilderAnchor } from "../builder-page"
import Link from "next/link"
import { SiteHeader } from "../site-header"
import { SiteFooter } from "../site-footer"
import { FaqAccordion } from "./faq-accordion"
import "../wellness.css"
import "../services/services.css"
import "./faqs.css"

export const metadata: Metadata = {
  title: "Acupuncture FAQs in New City, NY | New City Wellness",
  description: "Find answers about your first acupuncture visit, what the needles feel like, safety, appointment length, and how your care plan is made.",
}

const questions = [["Understanding Acupuncture", [["what-is-acupuncture", "What is acupuncture?", "Acupuncture uses very fine, sterile needles at selected points. Your practitioner tailors care to you."], ["pain", "Does acupuncture hurt?", "Sensations vary. Some people feel a brief pinch or pressure. Tell us about any discomfort."], ["safety", "Is acupuncture safe?", "Sterile single-use needles and appropriate assessment help reduce risks. Tell us about your medical history and medicines."], ["what-it-may-help", "What can acupuncture help with?", "Discuss your concerns and whether acupuncture may fit your care. Evidence varies by condition."], ["needle-fear", "What if I’m afraid of needles?", "Let us know. We can discuss gentle techniques and needle-free options."]]], ["Your First Visit", [["first-session", "What can I expect at my first session?", "We discuss your concerns, medical history and goals, and develop an individualized plan."], ["prepare", "How should I prepare for my appointment?", "Wear comfortable clothing and bring relevant medical information. Ask the clinic if you have specific concerns."], ["clothing", "Will I need to remove my clothing?", "We discuss access to treatment areas and respect your comfort and privacy."], ["duration", "How long does an acupuncture appointment last?", "The initial appointment lasts approximately one hour. Follow-up appointments generally last 45–60 minutes."]]], ["Treatment & Follow-Up Care", [["number-of-treatments", "How many treatments will I need?", "This depends on your circumstances and response. We review progress together."], ["other-care", "Can I receive acupuncture while receiving other medical care?", "Discuss ongoing care and medication with your healthcare providers. Continue prescribed treatments."], ["after-treatment", "How might I feel after treatment?", "Experiences vary. Some people feel relaxed or have mild soreness. Contact the clinic if you are concerned."]]], ["Acupuncture for Children", [["pediatric", "Do you offer acupuncture for children?", "Ask about gentle, age-appropriate treatment options."], ["child-needles", "Does my child have to receive needles?", "Needle-free acupressure may be considered depending on comfort and needs."]]], ["Insurance & Payment", [["insurance", "Does health insurance cover acupuncture?", "Benefits vary. Our office can check out-of-network acupuncture coverage."], ["self-pay", "Can I receive treatment without insurance?", "Yes, self-pay treatment is available."]]], ["Appointments & Scheduling", [["consultation", "Is a consultation available before starting treatment?", "Contact our office to discuss consultation options."], ["booking", "How do I schedule an appointment?", "Use our online appointment calendar or call the clinic."], ["cancellation", "What is your cancellation policy?", "Please check the booking system or contact us for our current cancellation policy."]]]] as const

export default function FaqsPage() {
  const heroImage = `${process.env.BASE_PATH || ""}/images/faqs/hero-herbal-medicine.webp`
  return (
    <div className="ncw ncw-services ncw-faqs">
      <SiteHeader current="faqs" />
      <BuilderMain page={"faqs"} id="main-content">
        <NativeSection id="hero" label="FAQs hero"><section className="page-hero page-hero--photo" aria-labelledby="faq-title">
          <div className="page-hero-photo" aria-hidden="true">
            <img data-editor-image="hero" {...editorImage("faqs", "hero", { src: heroImage, width: 1200, height: 800, alt: "" })} fetchPriority="high" />
          </div>
          <svg className="page-hero-art" viewBox="0 0 84 74" fill="none" stroke="currentColor" strokeWidth=".9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M42 68C41 48 41 25 42 7M42 65C28 53 17 37 11 21C27 22 39 34 42 51C45 34 57 22 73 21C67 37 56 53 42 65ZM42 59C30 45 29 25 42 7C55 25 54 45 42 59ZM8 43C18 55 29 63 42 68C55 63 66 55 76 43" />
          </svg>
          <div className="container">
            <div className="page-hero-copy">
              <nav aria-label="Breadcrumb">
                <ol className="crumbs"><li><Link href="/"><SiteCopy scope={"faqs"} id={"faqs-link-2"}>Home</SiteCopy></Link></li><li aria-current="page"><SiteCopy scope={"faqs"} id={"faqs-li-5"}>FAQs</SiteCopy></li></ol>
              </nav>
              <h1 id="faq-title" data-editor-field="hero-title">{editorValue("faqs", "hero-title", "FAQs")}</h1>
              <div className="gold-rule" aria-hidden="true" />
              <p data-editor-field="hero-description"><FieldText page={"faqs"} id={"hero-description"}>{editorValue("faqs", "hero-description", "Answers to common questions about acupuncture, from your first session to how many treatments you may need.")}</FieldText></p>
            </div>
          </div>
        </section></NativeSection>

        <NativeSection id="questions" label="Frequently asked questions"><FaqAccordion groups={questions} /></NativeSection>

        <NativeSection id="ask" label="Ask us">
          <section className="cta-band" id="ask-us" aria-labelledby="ask-title">
            <div className="container cta-inner">
              <h2 id="ask-title">Still have a question?</h2>
              <div className="cta-actions">
                <Link className="btn btn-gold" href="/contact-us/#contact-details">Contact Us <span aria-hidden="true">→</span></Link>
              </div>
            </div>
          </section>
        </NativeSection>
        <EditorBlocks page={"faqs"} />
      </BuilderMain>
      <SiteFooter />
    </div>
  )
}
