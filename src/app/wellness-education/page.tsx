import { BuilderMain, NativeSection } from "../builder-page"
import { SiteHeader } from "../site-header"
import { SiteFooter } from "../site-footer"
import { VideoLibrary } from "./library"
import "../wellness.css"
import "./education.css"

const title = "Wellness Education Videos | New City Acupuncture & Wellness Center"
const description = "Explore short wellness videos by topic, watch Mordechai Genut’s interview and join our WhatsApp wellness education group."
export const metadata = { title, description, openGraph: { title, description }, twitter: { title, description } }

export default function EducationPage() {
  return (
    <div className="ncw ncw-services ncw-education">
      <SiteHeader current="education" />
      <BuilderMain page="wellness-education" id="main-content">
        <NativeSection id="hero" label="Hero"><section className="edu-hero" aria-labelledby="edu-title">
          <img src={`${process.env.BASE_PATH || ""}/images/education/hero-wellness.webp`} srcSet={`${process.env.BASE_PATH || ""}/images/education/hero-wellness-mobile.webp 768w, ${process.env.BASE_PATH || ""}/images/education/hero-wellness.webp 1536w`} sizes="(max-width: 760px) 100vw, 66vw" alt="" width={1536} height={1024} fetchPriority="high" />
          <div className="container">
            <span className="eyebrow">Video library</span>
            <h1 id="edu-title">Wellness Education</h1>
            <p>Find a quiet moment in your day. Choose a short practice to follow along with, or explore a new topic at your own pace.</p>
            <a href="https://chat.whatsapp.com/CAVA0CZ3FOH5ynfZUuRSWB" className="btn" target="_blank" rel="noopener noreferrer">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M4 17a9.5 9.5 0 1 1 3.4 3.3L2 22z"/><path d="M8 7q-2 4 3 8t6 0l-3-2-1 1q-2-1-3-3l1-1-1-3z" fill="currentColor" strokeWidth=".7"/>
              </svg>
              Join our WhatsApp group <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section></NativeSection>
        <NativeSection id="videos" label="Video library"><VideoLibrary /></NativeSection>
        <NativeSection id="interview" label="Clinic interview"><section className="edu-interview container">
          <img src={`${process.env.BASE_PATH || ""}/images/home/practitioner-portrait.webp`} width={411} height={410} loading="lazy" alt="Mordechai Genut" />
          <div>
            <span className="eyebrow">Clinic interview</span>
            <h2>Meet Mordechai Genut, MS, L.Ac., AAPC</h2>
            <p>Hear Mordechai describe his approach to acupuncture and holistic care.</p>
          </div>
          <a className="btn" href="https://www.youtube.com/watch?v=S9VzSPUnXMs" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>
        </section></NativeSection>
        <NativeSection id="note" label="Education note"><p className="edu-note container">These videos are for general education. For advice about your own care, speak with a qualified health professional.</p></NativeSection>
      </BuilderMain>
      <SiteFooter />
    </div>
  )
}
