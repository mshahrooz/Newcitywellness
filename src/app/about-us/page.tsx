import type { Metadata } from "next"
import { editorImage, editorValue } from "../../content/editor-model"
import { EditorBlocks } from "../editor-blocks"
import { BuilderMain, NativeSection, FieldText, SiteCopy, BuilderAnchor } from "../builder-page"
import Link from "next/link"
import { SiteHeader } from "../site-header"
import { SiteFooter } from "../site-footer"
import { about } from "./content"
import "../wellness.css"
import "./about.css"

export const metadata: Metadata = {
  title: "About Us | New City Acupuncture & Wellness Center",
  description: "Meet Mordechai Genut, MS, L.Ac., AAPC, and learn about New City Acupuncture & Wellness Center, serving New City and Rockland County.",
}

export default function AboutPage() {
  return (
    <div className="ncw ncw-about">
      <SiteHeader current="about" />
      <BuilderMain page={"about"} id="main-content">

      <NativeSection id="hero" label="About hero"><section className="page-hero page-hero--photo" aria-labelledby="about-title">
        <div className="page-hero-photo" aria-hidden="true">
          <img data-editor-image="hero" {...editorImage("about", "hero", { src: `${process.env.BASE_PATH || ""}/images/about/practitioner-treatment.jpg`, width: 640, height: 640, alt: "" })} fetchPriority="high" />
        </div>
        <svg className="page-hero-art" viewBox="0 0 84 74" fill="none" aria-hidden="true">
          <path d="M42 68C41 48 41 25 42 7" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
          <path d="M42 65C28 53 17 37 11 21C27 22 39 34 42 51C45 34 57 22 73 21C67 37 56 53 42 65Z" stroke="currentColor" strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M42 59C30 45 29 25 42 7C55 25 54 45 42 59Z" stroke="currentColor" strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M8 43C18 55 29 63 42 68C55 63 66 55 76 43" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
        </svg>
        <div className="container">
          <div className="page-hero-copy">
            <nav aria-label="Breadcrumb"><ol className="crumbs rise">
              <li><Link href="/"><SiteCopy scope={"about"} id={"about-us-link"}>Home</SiteCopy></Link></li>
              <li aria-current="page"><SiteCopy scope={"about"} id={"about-us-li"}>About Us</SiteCopy></li>
            </ol>
            </nav>
            <h1 id="about-title" className="rise d1" data-editor-field="hero-title">{editorValue("about", "hero-title", "About Us")}</h1>
            <div className="gold-rule rise d2"></div>
            <p className="rise d3" data-editor-field="hero-description"><FieldText page={"about"} id={"hero-description"}>{editorValue("about", "hero-description", "Meet the practitioner and the wellness center serving New City, NY and all of Rockland County.")}</FieldText></p>
          </div>
        </div>
      </section></NativeSection>


      <NativeSection id="bio" label="Practitioner biography"><section className="bio" aria-labelledby="practitioner-title">
        <div className="container bio-grid">
          <aside className="bio-aside">
            <figure className="bio-photo clinic-reveal from-left">
              <img src={about.photos[0].src} alt="Mordechai Genut, licensed acupuncturist and owner of New City Acupuncture and Wellness Center" width={411} height={410} decoding="async" />
            </figure>
            <div className="creds clinic-reveal delay-1">
              {[
                ["NYS Licensed Acupuncturist", "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z M9 12l2 2 4-4"],
                ["Master’s Degree in Oriental Medicine", "M2 9l10-5 10 5-10 5-10-5Z M6 11.5V16c0 4 12 4 12 0v-4.5"],
                ["Certified Wellness Coach", "M4 5h16v12h-8l-5 4v-4H4V5Z M8 11l3 2 5-5"],
                ["Holistic Health Practitioner", "M4 20l12-12 M6 18C-1 5 14 7 21 3c-1 9-2 19-15 15Z"],
              ].map(([label, path], index) => (
                <div className="cred" key={label}>
                  <span className="cred-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
                  </span>
                  <strong><SiteCopy scope="about" id={`credential-${index}`}>{label}</SiteCopy></strong>
                </div>
              ))}
            </div>
          </aside>

          <div className="bio-copy copy clinic-reveal from-right">

            <BuilderAnchor page={"about"} section={"bio"} id={"about-us-after-practitioner-title"}><h2>Meet the Practitioner</h2><h3 id="practitioner-title"><SiteCopy scope={"about"} id={"about-us-practitioner-title"}>Mordechai Genut, MS, L.Ac., AAPC</SiteCopy></h3></BuilderAnchor>
            <div className="gold-rule"></div>
            <h3>Clinical Experience &amp; Professional Background</h3>
            <BuilderAnchor page={"about"} section={"bio"} id={"about-us-after-lead"}><p className="lead"><SiteCopy scope={"about"} id={"about-us-lead"}>Mordechai Genut is a NYS licensed acupuncturist, certified wellness coach and holistic health practitioner. He is the owner of New City Acupuncture &amp; Wellness Center located in New City, NY. He graduated with a Master’s Degree in Oriental Medicine from Touro College in 2009. He gained valuable hands-on experience at Lutheran Medical Center in Brooklyn, NY where he interned in the Oncology Support and in the Neurological and Orthopedic Rehabilitation units. His focus was helping patients rehabilitate from post stroke and paralysis.</SiteCopy></p></BuilderAnchor>
            <h3>A Personal Journey into Healing</h3>
            <p data-editor-field="secondary-copy"><FieldText page={"about"} id={"secondary-copy"}>{editorValue("about", "secondary-copy", "Mordechai has successfully treated hundreds of patients over the years. He is very passionate about helping others heal from pain and illness. When Mordechai was younger, he suffered painful digestive issues throughout his childhood and adolescent years. It was recommended that he see an herbalist and acupuncturist to help manage his debilitating condition. Upon successful treatments, Mordechai became very interested in learning more about Traditional Chinese Medicine. Nowadays Mordechai’s goal is to help others maintain a mindful and well-balanced lifestyle to allow for optimal health, inner peace, and an overall good quality of life.")}</FieldText></p>
            <div className="bio-coaching">
              <h3><SiteCopy scope="about" id="growth-heading">Wellness Coaching &amp; Personal Growth</SiteCopy></h3>
              <p><SiteCopy scope="about" id="growth-copy">As a wellness coach, Mordechai helps people work through decisions and make room for what matters to them. A conversation might begin with a commitment that feels hard to keep or a boundary you want to set. Together, you explore your options, choose a step that feels realistic and decide how to follow up.</SiteCopy></p>
              <Link className="text-link" href="/services/wellness-coaching/"><SiteCopy scope="about" id="growth-link">Explore Wellness Coaching</SiteCopy> <span aria-hidden="true">→</span></Link>
            </div>
            <h3>An Integrated Approach to Health</h3>
            <BuilderAnchor page={"about"} section={"bio"} id={"about-us-after-p"}><p><SiteCopy scope={"about"} id={"about-us-p"}>Mordechai has a passion for health and wellness and is an avid student of life. He is constantly learning and growing which has helped him to become a more centered, calmer, focused person. Mordechai is trained in the internal Chinese systems of Martial Arts including Tai Chi, Ba Gua, and Xing Yi, which focuses on the importance of maintaining a healthy internal environment to develop strength, maintain inner peace, and preserve health. Mordechai holds a Fourth-Degree Black Belt and is a Master Level Instructor with over 25 years of martial arts experience. He has been teaching many karate classes, self-defense seminars, Qigong healing therapy programs, specialized breathing and exercises for the elderly and special needs population, and Tai Chi basic techniques to individuals and groups throughout New York, New Jersey, and surrounding areas.</SiteCopy></p></BuilderAnchor>
            <BuilderAnchor page={"about"} section={"bio"} id={"about-us-after-p-2"}><p><SiteCopy scope={"about"} id={"about-us-p-2"}>Mordechai prides himself on his professional, attentive, caring approach to medicine. With the knowledge and experience Mordechai possesses, his treatments are catered to each individual with focus on a treatment plan that is specialized for each person. No two people are looked at the same and there is no cookie cutter solution to solve a problem. A lot of time is spent with a client and researching the needs of the client.</SiteCopy></p></BuilderAnchor>
            <blockquote className="pullquote"><SiteCopy scope={"about"} id={"about-us-pullquote"}>
              “Two patients can both come into the office with headaches, however each person’s root cause will be different thereby making the treatment plan different for each.”
              </SiteCopy><cite>— Mordechai</cite>
            </blockquote>
          </div>
        </div>
      </section></NativeSection>


      <NativeSection id="approach" label="Our approach"><section className="block block--paper" aria-labelledby="approach-title">
        <div className="container split">
          <figure className="frame split-media about-full-photo clinic-reveal from-left">
            <img src={about.photos[1].src} alt="Inside New City Acupuncture &amp; Wellness Center" loading="lazy" width={640} height={640} decoding="async" />
          </figure>
          <div className="split-copy copy clinic-reveal from-right">

            <BuilderAnchor page={"about"} section={"approach"} id={"about-us-after-approach-title"}><h2 className="section-title" id="approach-title"><SiteCopy scope={"about"} id={"about-us-approach-title"}>Our Approach to Care</SiteCopy></h2></BuilderAnchor>
            <div className="gold-rule"></div>
            <BuilderAnchor page={"about"} section={"approach"} id={"about-us-after-p-4"}><p><SiteCopy scope={"about"} id={"about-us-p-4"}>Our wellness center offers holistic treatment plans specifically tailored to your needs. We focus on balancing the emotional health, physical well-being, and the lifestyle of each person in order to achieve optimal results. Our treatment rooms are equipped with comfortable massage tables and relaxing background music in a peaceful atmosphere.</SiteCopy></p></BuilderAnchor>
          </div>
        </div>
      </section></NativeSection>


      <NativeSection id="facility" label="Our facility"><section className="block block--cream" aria-labelledby="facility-title">
        <div className="container split split--reverse">
          <figure className="frame frame--right split-media clinic-reveal from-right">
            <picture>
              <source media="(min-width: 700px)" type="image/avif" srcSet={about.photos[2].largeAvif} />
              <img src={about.photos[2].src} alt="Treatment space at New City Acupuncture &amp; Wellness Center" loading="lazy" width={about.photos[2].width} height={about.photos[2].height} decoding="async" />
            </picture>
          </figure>
          <div className="split-copy copy clinic-reveal from-left">

            <BuilderAnchor page={"about"} section={"facility"} id={"about-us-after-facility-title"}><h2 className="section-title" id="facility-title"><SiteCopy scope={"about"} id={"about-us-facility-title"}>Our Facility</SiteCopy></h2></BuilderAnchor>
            <div className="gold-rule"></div>
            <BuilderAnchor page={"about"} section={"facility"} id={"about-us-after-p-5"}><p><SiteCopy scope={"about"} id={"about-us-p-5"}>New City Acupuncture &amp; Wellness Center is conveniently located in the heart of New City, NY and services all of Rockland County and the surrounding areas.</SiteCopy></p></BuilderAnchor>
          </div>
        </div>
      </section></NativeSection>


      <NativeSection id="contact" label="Get in touch"><section className="cta-band" aria-labelledby="cta-title">
        <div className="container cta-inner">

          <h2 id="cta-title" data-editor-field="closing-heading"><FieldText page={"about"} id={"closing-heading"}>{editorValue("about", "closing-heading", "Let’s Talk About Your First Visit")}</FieldText></h2>
          <p data-editor-field="closing-copy"><FieldText page={"about"} id={"closing-copy"}>{editorValue("about", "closing-copy", "Have questions about the clinic or what to expect? Call us to talk through your first visit, or book an appointment online.")}</FieldText></p>
          <div className="cta-actions">
            <a className="btn btn-gold" href="https://acusimple.com/bookings/8635" target="_blank" rel="noopener noreferrer"><SiteCopy scope={"about"} id={"about-us-btn"}>Book Appointment </SiteCopy><span className="arrow" aria-hidden="true">→</span></a>
            <a className="cta-phone" href="tel:+18455792428"><SiteCopy scope={"about"} id={"about-us-cta-phone"}>845-579-2428</SiteCopy></a>
          </div>
        </div>
      </section></NativeSection>
      <EditorBlocks page={"about"} />
    </BuilderMain>
      <SiteFooter />
    </div>
  )
}
