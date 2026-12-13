import type { ReactNode } from "react"
import { editorImage, editorValue } from "../../content/editor-model"
import { EditorBlocks } from "../editor-blocks"
import { BuilderMain, NativeSection, FieldText, SiteCopy, BuilderAnchor } from "../builder-page"
import Link from "next/link"
import { SiteHeader } from "../site-header"
import { SiteFooter } from "../site-footer"
import { type PublishedService } from "./service-links"
import "../wellness.css"
import "./services.css"
import "./service-detail.css"

const bookingUrl = "https://acusimple.com/bookings/8635"
const clinicPhone = "tel:+18455792428"

type ServiceDetailProps = {
  id: PublishedService
  title: string
  shortTitle: string
  description: string
  intro: ReactNode
  heroPhoto?: { path: string; width: number; height: number }
  photo: { path: string; height: number; alt: string }
  supplement?: ReactNode
  supplementTitle?: string
  practiceHeading?: string
  bookingCopy: string
}

function BookingLink({ id }: { id: PublishedService }) {
  return <a className="btn btn-gold" href={bookingUrl} target="_blank" rel="noopener noreferrer"><SiteCopy scope={id} id={"detail-btn"}>Book Appointment </SiteCopy><span className="arrow" aria-hidden="true">→</span></a>
}

export function ServiceDetailPage({ id, title, shortTitle, description, intro, heroPhoto, photo, supplement, supplementTitle, practiceHeading, bookingCopy }: ServiceDetailProps) {
  const aboutId = `about-${id}`
  const treatmentImage = `${process.env.BASE_PATH || ""}/images/services/${photo.path}`
  const heroImage = editorImage(id, "hero", {
    src: heroPhoto ? `${process.env.BASE_PATH || ""}/images/services/${heroPhoto.path}` : "",
    width: heroPhoto?.width ?? 1600, height: heroPhoto?.height ?? 900, alt: "",
  })
  return (
    <div className={`ncw ncw-services ncw-service-detail detail-${id}`}>
      <SiteHeader current="services" currentService={id} />
      <BuilderMain page={id} id="main-content">
        <NativeSection id="hero" label="Service hero"><section className={heroImage.src ? "page-hero page-hero--photo" : "page-hero"} aria-labelledby={`${id}-title`}>
          {heroImage.src && (
            <div className="page-hero-photo" aria-hidden="true">
              <img data-editor-image="hero" {...heroImage} fetchPriority="high" />
            </div>
          )}
          <svg className="page-hero-art" viewBox="0 0 84 74" fill="none" aria-hidden="true">
            <path d="M42 68C41 48 41 25 42 7" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
            <path d="M42 65C28 53 17 37 11 21C27 22 39 34 42 51C45 34 57 22 73 21C67 37 56 53 42 65Z" stroke="currentColor" strokeWidth="0.9" strokeLinejoin="round" />
            <path d="M42 59C30 45 29 25 42 7C55 25 54 45 42 59Z" stroke="currentColor" strokeWidth="0.9" strokeLinejoin="round" />
            <path d="M8 43C18 55 29 63 42 68C55 63 66 55 76 43" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
          </svg>
          <div className="container">
            <div className="page-hero-copy">
              <nav aria-label="Breadcrumb">
                <ol className="crumbs">
                  <li><Link href="/"><SiteCopy scope={id} id={"detail-link"}>Home</SiteCopy></Link></li>
                  <li><Link href="/services/"><SiteCopy scope={id} id={"detail-link-2"}>Services</SiteCopy></Link></li>
                  <li aria-current="page"><SiteCopy scope={id} id={"detail-li"}>{shortTitle}</SiteCopy></li>
                </ol>
              </nav>
              <h1 id={`${id}-title`} data-editor-field="hero-title">{editorValue(id, "hero-title", title)}</h1>
              <div className="gold-rule" aria-hidden="true" />
              <p data-editor-field="hero-description"><FieldText page={id} id={"hero-description"}>{editorValue(id, "hero-description", description)}</FieldText></p>
            </div>
          </div>
        </section></NativeSection>

        <NativeSection id="index" label="On this page"><div className="acu-index">
          <nav className="container" aria-label="On this page">
            <ul>
              <li><a href={`#${aboutId}`}>Overview</a></li>
              {supplement && <li><a href="#learn-more">{supplementTitle}</a></li>}
              <li><Link href="/faqs/">FAQs</Link></li>
              <li><a href="#schedule">Booking</a></li>
            </ul>
            <Link className="acu-all-services" href="/services/"><span aria-hidden="true">←</span><SiteCopy scope={id} id={"detail-acu-all-services"}> View All Services</SiteCopy></Link>
          </nav>
        </div></NativeSection>

        <NativeSection id="practice" label="The practice"><section className="block block--paper acu-section" id={aboutId} aria-labelledby="acu-about-title">
          <div className="container acu-editorial">
            <div className="copy acu-article">
              <span className="eyebrow"><SiteCopy scope={id} id={"detail-eyebrow"}>The Practice</SiteCopy></span>
              <h2 id="acu-about-title" className="section-title" data-editor-field="practice-heading"><FieldText page={id} id={"practice-heading"}>{editorValue(id, "practice-heading", practiceHeading || `What Is ${shortTitle}?`)}</FieldText></h2>
              <div className="gold-rule" aria-hidden="true" />
              {intro}
              <Link className="first-visit-link" href="/faqs/#first-session">Your first visit <span aria-hidden="true">→</span></Link>
            </div>
            <figure className="frame frame--right acu-treatment-photo">
              <img data-editor-image="treatment"
                {...editorImage(id, "treatment", {
                  src: `${treatmentImage}-1000.webp`,
                  srcSet: `${treatmentImage}-640.webp 640w, ${treatmentImage}-1000.webp 1000w`,
                  width: 1000, height: photo.height, alt: photo.alt,
                })}
                sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 760px) calc(100vw - 40px), (max-width: 1304px) 41vw, 520px"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section></NativeSection>

        {supplement && <NativeSection id="learn-more" label={supplementTitle || "More information"}>
          <section className="service-supplement" id="learn-more" aria-label={supplementTitle}>
            <div className="container">{supplement}</div>
          </section>
        </NativeSection>}

        <NativeSection id="contact" label="Get in touch"><section className="cta-band" id="schedule" aria-labelledby="acu-cta-title">
          <div className="container cta-inner">
            <h2 id="acu-cta-title" data-editor-field="closing-heading"><FieldText page={id} id={"closing-heading"}>{editorValue(id, "closing-heading", "Schedule a Visit")}</FieldText></h2>
            <p data-editor-field="closing-copy"><FieldText page={id} id={"closing-copy"}>{editorValue(id, "closing-copy", bookingCopy)}</FieldText></p>
            <div className="cta-actions"><BookingLink id={id} /><a className="cta-phone" href={clinicPhone}><SiteCopy scope={id} id={"detail-cta-phone"}>845-579-2428</SiteCopy></a></div>
          </div>
        </section></NativeSection>
        <EditorBlocks page={id} />
      </BuilderMain>
      <SiteFooter />
    </div>
  )
}
