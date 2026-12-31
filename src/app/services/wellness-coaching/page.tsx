import type { Metadata } from "next"
import Link from "next/link"
import { NativeSection, SiteCopy } from "../../builder-page"
import { ServiceDetailPage } from "../service-detail-page"
import "./coaching.css"

export const metadata: Metadata = {
  title: "Wellness Coaching in New City, NY | New City Acupuncture & Wellness Center",
  description: "Explore one-on-one wellness coaching with Mordechai Genut in New City or online. Talk through a decision, set a boundary or make a plan for a personal goal.",
}

const areas = [
  ["Decisions", "Weigh your options", "Talk through a decision and sort out which priorities are yours and which come from other people."],
  ["Boundaries", "Make room for your needs", "Think through a request you find hard to decline and practice how you might respond."],
  ["Goals", "Follow through", "Identify what keeps getting in the way of a goal. Choose a smaller step and a way to hold yourself accountable."],
]

function Copy({ id, children }: { id: string; children: string }) {
  return <SiteCopy scope="wellness-coaching" id={`coaching-${id}`}>{children}</SiteCopy>
}

export default function WellnessCoachingPage() {
  return (
    <ServiceDetailPage
      id="wellness-coaching"
      title="Wellness Coaching"
      shortTitle="Wellness Coaching"
      description="One-on-one support for the decisions, habits and relationships that shape your everyday life."
      heroPhoto={{ path: "hero-botanical.webp", width: 1365, height: 540 }}
      photo={{ path: "wellness-coaching/conversation", height: 563, alt: "A coach taking notes during a conversation" }}
      practiceHeading="What Is Wellness Coaching?"
      intro={
        <>
          <p><Copy id="intro">Sometimes you know what you want to change but keep running into the same obstacle. Other times, the hardest part is deciding what you want in the first place.</Copy></p>
          <p><Copy id="definition">Wellness coaching is a series of conversations about what matters to you and how you want to act on it. You bring a question or a goal. Together we work out what you can try between sessions.</Copy></p>
          <a className="first-visit-link" href="#schedule"><Copy id="start">Schedule a coaching session</Copy> →</a>
        </>
      }
      extraSections={[
        <NativeSection key="help" id="learn-more" label="How coaching can help">
          <section className="coach-band coach-areas" id="learn-more">
            <div className="container">
              <h2><Copy id="help">How Coaching Can Help You</Copy></h2>
              <div className="coach-columns">
                {areas.map(([key, label, text]) => (
                  <article key={key}>
                    <span className="eyebrow"><Copy id={key}>{key}</Copy></span>
                    <h3><Copy id={key+"-title"}>{label}</Copy></h3>
                    <p><Copy id={key+"-text"}>{text}</Copy></p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </NativeSection>,
        <NativeSection key="approach" id="coaching-approach" label="Coaching approach">
          <section className="coach-band coach-method">
            <div className="container coach-pair">
              <h2><Copy id="approach">My Coaching Approach</Copy></h2>
              <div>
                <p><Copy id="method">I start by listening. If you tell me you need more time for yourself, I’m curious about what a typical week looks like, when you last had that time and what made it possible.</Copy></p>
                <p><Copy id="method-next">We use those details to find an approach that fits your life. You decide what to try and what kind of accountability would help.</Copy></p>
                <p className="coach-note"><Copy id="note">Coaching is separate from psychotherapy and medical care and does not replace either.</Copy></p>
              </div>
            </div>
          </section>
        </NativeSection>,
        <NativeSection key="sessions" id="coaching-sessions" label="What to expect">
          <section className="coach-band coach-steps">
            <div className="container">
              <h2><Copy id="sessions">What to Expect From Your Sessions</Copy></h2>
              <ol className="coach-columns">
                <li><h3><Copy id="first">Choose a focus</Copy></h3><p><Copy id="first-text">Bring a decision, a challenge or a moment from your week that you’d like to understand better.</Copy></p></li>
                <li><h3><Copy id="second">Try one change</Copy></h3><p><Copy id="second-text">Leave with a specific action, a time to try it and a plan for obstacles you can already see.</Copy></p></li>
                <li><h3><Copy id="third">Check in together</Copy></h3><p><Copy id="third-text">At your next session, we look at what happened and decide what to keep, adjust or try again.</Copy></p></li>
              </ol>
            </div>
          </section>
        </NativeSection>,
        <NativeSection key="format" id="coaching-format" label="In-person and virtual options">
          <section className="coach-band">
            <div className="container coach-pair">
              <h2><Copy id="format">In-Person &amp; Virtual Coaching</Copy></h2>
              <p><Copy id="options">Meet with me at the New City clinic or connect by video from a quiet, private space. When you schedule, let the office know which option you prefer.</Copy></p>
            </div>
          </section>
        </NativeSection>,
        <NativeSection key="coach" id="meet-coach" label="Meet your coach">
          <section className="coach-band coach-profile">
            <div className="container">
              <img src={`${process.env.BASE_PATH || ""}/images/home/practitioner-portrait.webp`} width={411} height={410} loading="lazy" alt="Mordechai Genut" />
              <div>
                <h2><Copy id="meet">Meet Your Coach</Copy></h2>
                <h3><Copy id="name">Mordechai Genut, MS, L.Ac., AAPC</Copy></h3>
                <p><Copy id="bio">I’m a certified wellness coach, licensed acupuncturist and Qigong instructor. You can work with me on personal growth and everyday challenges whether or not you receive acupuncture.</Copy></p>
                <Link className="text-link" href="/about-us/"><Copy id="about">More about Mordechai</Copy> →</Link>
              </div>
            </div>
          </section>
        </NativeSection>,
      ]}
      bookingCopy="Choose a time on AcuSimple or call the office to arrange a coaching session if you don’t see one listed."
    />
  )
}
