import { GoogleReviews } from "./google-reviews"
import { editorImage, editorValue } from "./../content/editor-model"
import { EditorBlocks } from "./editor-blocks"
import { BuilderMain, NativeSection, FieldText, SiteCopy, BuilderAnchor } from "./builder-page"
import Link from "next/link"
import { SiteHeader } from "./site-header"
import { SiteFooter } from "./site-footer"
import { BranchWatermark, Ornament } from "./wellness-art"
import { testimonials } from "./testimonials/testimonials-data"
import { TestimonialSlider } from "./testimonial-slider"
import "./wellness.css"

const imageBase = `${process.env.BASE_PATH || ""}/images`
const homeTherapies = [
  { id: "acupuncture", key: "acupuncture", title: "Acupuncture", photo: "acupuncture/treatment", height: 667, alt: "A man receiving acupuncture", summary: "Personalized care using fine, sterile needles." },
  { id: "cupping", key: "cupping", title: "Cupping", photo: "cupping/treatment", height: 665, alt: "Glass cups used during cupping therapy", summary: "Traditional suction therapy for areas of tension." },
  { id: "chinese-medical-massage-tui-na", key: "tui-na", title: "Chinese Medical Massage (Tui Na)", photo: "chinese-medical-massage-tui-na/treatment", height: 665, alt: "A Tui Na massage session", summary: "Therapeutic hands-on Chinese medical massage." },
  { id: "wellness-coaching", key: "wellness-coaching", title: "Wellness Coaching", photo: "wellness-coaching/conversation", height: 563, alt: "Taking notes during a coaching conversation", summary: "Support for meaningful goals and positive change." },
  { id: "chinese-herbal-medicine", key: "herbal", title: "Chinese Herbal Medicine", photo: "chinese-herbal-medicine/treatment", height: 1000, alt: "Dried herbs on a table", summary: "Individualized traditional Chinese herbal formulas." },
  { id: "gua-sha", key: "gua-sha", title: "Gua Sha", photo: "gua-sha/treatment", height: 650, alt: "A Gua Sha treatment with a smooth instrument", summary: "Gentle tool-assisted strokes across the skin." },
  { id: "moxibustion", key: "moxibustion", title: "Moxibustion", photo: "moxibustion/treatment", height: 667, alt: "A moxa stick held above a wrist", summary: "Traditional warming therapy using moxa." },
  { id: "qi-gong", key: "qi-gong", title: "Qigong", photo: "qi-gong/garden", height: 667, alt: "Mordechai Genut practicing a gentle Qigong stretch outdoors", summary: "Mindful movement, breathing and body awareness." },
] as const

function LeafArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 70" fill="none" aria-hidden="true">
      <path d="M7 64C20 49 27 32 40 6M13 53C4 49 2 41 4 33c9 2 14 8 14 17M22 39c-2-11 3-19 13-24 2 11-2 20-13 24M28 25c-1-9 3-16 11-20 2 9-2 16-11 20M9 59C3 55-1 48 0 41" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export default function Home() {
  const heroTitle = editorValue("home", "hero-title", "Personalized Acupuncture & Holistic Care for Pain, Stress, & Better Health")
  return (
    <div className="ncw ncw-home">
      <SiteHeader current="home" />

      <BuilderMain page={"home"}>
        {/* ===================== Hero ===================== */}
        <NativeSection id="hero" label="Home hero"><section className="hero" aria-labelledby="hero-title">
          <div className="hero-media">
            <img data-editor-image="hero"
              {...editorImage("home", "hero", {
                src: `${imageBase}/home/acupuncture-hero.webp`,
                srcSet: `${imageBase}/home/acupuncture-hero-960.webp 960w, ${imageBase}/home/acupuncture-hero.webp 1694w`,
                width: 1694, height: 928, alt: "Patient receiving acupuncture in a sunlit treatment room",
              })}
              sizes="100vw" fetchPriority="high"
            />
          </div>
          <div className="hero-content">
            <div className="hero-copy motion-reveal from-left">
              <h1 id="hero-title" data-editor-field="hero-title">
                {heroTitle === "Personalized Acupuncture & Holistic Care for Pain, Stress, & Better Health" ? <>
                  <span>Personalized Acupuncture</span>{" "}
                  <span>&amp; Holistic Care for Pain,</span>{" "}
                  <span>Stress, &amp; Better Health.</span>
                </> : heroTitle}
              </h1>
              <p data-editor-field="hero-description"><FieldText page={"home"} id={"hero-description"}>{editorValue("home", "hero-description", "We take the time to listen, understand your concerns, and provide thoughtful, individualized care focused on helping you feel better.")}</FieldText></p>
              <div className="hero-actions">
                <a className="btn btn-gold" href="https://acusimple.com/bookings/8635" target="_blank" rel="noopener"><span data-editor-field="appointment-button">{editorValue("home", "appointment-button", "Book Appointment")}</span> <span className="arrow"><SiteCopy scope={"home"} id={"home-arrow"}>→</SiteCopy></span></a>
                <a className="btn btn-outline" href={(process.env.BASE_PATH || "")+"/insurance/#verify-benefits"}><span data-editor-field="services-button">{editorValue("home", "services-button", "Check Insurance Benefits")}</span> <span className="arrow"><SiteCopy scope={"home"} id={"home-arrow-2"}>→</SiteCopy></span></a>
              </div>
              <GoogleReviews />
            </div>
          </div>
        </section></NativeSection>

        <NativeSection id="welcome" label="Welcome and introduction">
          <section className="welcome" aria-labelledby="welcome-heading">
            <div className="container">
              <div>
                <h2 id="welcome-heading">Welcome to New City Acupuncture &amp; Wellness Center</h2>
                <p>Bringing together traditional healing practices and modern approaches to wellness, we invite you to get to know our practice, our therapies, and our approach to care.</p>
              </div>
              {/* Replace the existing clinic interview with the welcome video when supplied. */}
              <a className="welcome-video" href="https://www.youtube.com/watch?v=S9VzSPUnXMs" target="_blank" rel="noopener noreferrer">
                <span className="play-icon" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 20 20" fill="currentColor"><path d="M5 2l13 8-13 8z" /></svg></span>
                <span>Watch Mordechai’s interview <span aria-hidden="true">↗</span></span>
              </a>
            </div>
          </section>
        </NativeSection>

        {/* ===================== Therapies ===================== */}
        <NativeSection id="therapies" label="Explore Our Therapies"><section className="therapies" id="therapies" aria-labelledby="therapy-title">
          <div className="container">
            <div className="section-heading motion-reveal">
              <h2 id="therapy-title" data-editor-field="therapies-heading"><FieldText page={"home"} id={"therapies-heading"}>{editorValue("home", "therapies-heading", "Explore Our Therapies")}</FieldText></h2>
              <Ornament />

            </div>
            <div className="therapy-grid">
              {homeTherapies.map(({ id, key, title, photo, alt, height, summary }, index) => {
                const path = `${imageBase}/services/${photo}`
                const imageKey = `${key}-card` as const
                const heading = `${key}-card-heading` as const
                return (
                  <article key={key} className={`therapy-card motion-reveal delay-${index % 4 + 1}`}>
                    <Link href={`/services/${id}/`} aria-label={`Learn more about ${title}`}>
                      <div className="therapy-image">
                        <img data-editor-image={imageKey} {...editorImage("home", imageKey, {
                          src: `${path}-640.webp`, srcSet: `${path}-640.webp 640w, ${path}-1000.webp 1000w`, width: 1000, height, alt,
                        })} sizes="(max-width: 760px) 48vw, (max-width: 1370px) 24vw, 312px" loading="lazy" decoding="async" />
                      </div>
                      <div className="therapy-body">
                        <h3 data-editor-field={heading}>{editorValue("home", heading, title)}</h3>
                        <p className="therapy-description"><SiteCopy scope="home" id={key+"-description"}>{summary}</SiteCopy></p><span className="text-link">Learn More <span aria-hidden="true">→</span></span>
                      </div>
                    </Link>
                  </article>
                )
              })}
            </div>

          </div>
        </section></NativeSection>

        {/* ===================== First Visit ===================== */}
        <NativeSection id="first-visit" label="Your First Visit"><section className="first-visit-wrap" aria-labelledby="first-visit-title">
          <div className="container">
            <div className="first-visit motion-reveal">
              <div className="first-visit-media">
                <img data-editor-image="first-visit" {...editorImage("home", "first-visit", { src: `${imageBase}/about/treatment-room-640.webp`, width: 640, height: 663, alt: "A treatment room at the New City clinic" })} loading="lazy" />
              </div>
              <div className="first-visit-copy">

                <h2 id="first-visit-title" data-editor-field="first-visit-heading"><FieldText page={"home"} id={"first-visit-heading"}>{editorValue("home", "first-visit-heading", "Your First Visit")}</FieldText></h2>
                <p data-editor-field="first-visit-copy"><FieldText page={"home"} id={"first-visit-copy"}>{editorValue("home", "first-visit-copy", "What can you expect at your first session?")}</FieldText></p>
                <Link className="text-link" href="/faqs/#first-session"><SiteCopy scope={"home"} id={"home-text-link-8"}>Learn More </SiteCopy><span><SiteCopy scope={"home"} id={"home-span-2"}>→</SiteCopy></span></Link>
              </div>
            </div>
          </div>
        </section></NativeSection>

        {/* ===================== Practitioner ===================== */}
        <NativeSection id="insurance" label="Insurance verification">
          <section className="home-insurance" aria-labelledby="insurance-heading">
            <div className="container">
              <div>
                <h2 id="insurance-heading">Does Your Insurance Cover Acupuncture?</h2>
                <p>We can check your out-of-network benefits before your first visit.</p>
              </div>
              <Link href="/insurance/#verify-benefits" className="btn btn-gold">Verify My Benefits <span aria-hidden="true">→</span></Link>
            </div>
          </section>
        </NativeSection>

        <NativeSection id="practitioner" label="Meet the Practitioner"><section className="practitioner" aria-labelledby="practitioner-title">
          <BranchWatermark className="practitioner-art" />
          <div className="container practitioner-grid">
            <div className="practitioner-photo motion-reveal from-left">
              <img data-editor-image="practitioner" {...editorImage("home", "practitioner", { src: `${imageBase}/home/practitioner-portrait.webp`, width: 411, height: 410, alt: "Mordechai Genut, New City Acupuncture and Wellness Center practitioner" })} loading="lazy" decoding="async" />
            </div>
            <div className="practitioner-copy motion-reveal from-right">
              <h2 id="practitioner-title" data-editor-field="secondary-heading"><FieldText page={"home"} id={"secondary-heading"}>{editorValue("home", "secondary-heading", "Meet the Practitioner")}</FieldText></h2>
              <BuilderAnchor page={"home"} section={"practitioner"} id={"home-after-h3"}><h3><SiteCopy scope={"home"} id={"home-h3"}>Mordechai Genut, MS, L.Ac., AAPC</SiteCopy></h3></BuilderAnchor>
              <div className="gold-rule" />
              <p data-editor-field="bio-copy">{editorValue("home", "bio-copy", "Mordechai is a New York State licensed acupuncturist, certified wellness coach and holistic health practitioner. He takes time to learn what matters to you and builds your care around those priorities.")}</p>
              <Link className="btn" href="/about-us/"><SiteCopy scope={"home"} id={"home-btn-2"}>About Us </SiteCopy><span className="arrow"><SiteCopy scope={"home"} id={"home-arrow-3"}>→</SiteCopy></span></Link>
            </div>
          </div>
        </section></NativeSection>



        {/* ===================== Conditions ===================== */}
        <NativeSection id="conditions" label="Areas We Support"><section className="conditions" aria-labelledby="conditions-title">
          <div className="container">
            <div className="section-heading motion-reveal">

              <BuilderAnchor page={"home"} section={"conditions"} id={"home-after-conditions-title"}><h2 id="conditions-title"><SiteCopy scope={"home"} id={"home-conditions-title"}>Areas We Support</SiteCopy></h2></BuilderAnchor>
              <Ornament />
            </div>
            <div className="condition-grid">
<Link className="condition-card" href="/conditions-treated/#musculoskeletal"><span><SiteCopy scope="home" id="category-musculoskeletal">Pain &amp; Injuries</SiteCopy></span></Link>
<Link className="condition-card" href="/conditions-treated/#emotional"><span><SiteCopy scope="home" id="category-emotional">Stress &amp; Anxiety</SiteCopy></span></Link>
<Link className="condition-card" href="/conditions-treated/#sleep-energy"><span><SiteCopy scope="home" id="category-sleep-energy">Sleep &amp; Energy</SiteCopy></span></Link>
<Link className="condition-card" href="/conditions-treated/#digestive"><span><SiteCopy scope="home" id="category-digestive">Digestive Health</SiteCopy></span></Link>
<Link className="condition-card" href="/conditions-treated/#womens-health"><span><SiteCopy scope="home" id="category-womens-health">Women’s Health</SiteCopy></span></Link>
<Link className="condition-card" href="/conditions-treated/#prenatal"><span><SiteCopy scope="home" id="category-prenatal">Pregnancy &amp; Postpartum</SiteCopy></span></Link>
<Link className="condition-card" href="/conditions-treated/#children"><span><SiteCopy scope="home" id="category-children">Children’s Health</SiteCopy></span></Link>
<Link className="condition-card" href="/conditions-treated/#neurological"><span><SiteCopy scope="home" id="category-neurological">Neurological Health</SiteCopy></span></Link>
<Link className="condition-card" href="/conditions-treated/#respiratory"><span><SiteCopy scope="home" id="category-respiratory">Respiratory Health</SiteCopy></span></Link>
<Link className="condition-card" href="/conditions-treated/#urogenital"><span><SiteCopy scope="home" id="category-urogenital">Urinary &amp; Reproductive Health</SiteCopy></span></Link>
<Link className="condition-card" href="/conditions-treated/#skin"><span><SiteCopy scope="home" id="category-skin">Skin Health</SiteCopy></span></Link>
<Link className="condition-card" href="/conditions-treated/#general-wellness"><span><SiteCopy scope="home" id="category-general-wellness">General Wellness</SiteCopy></span></Link>
</div>
          </div>
        </section></NativeSection>

        {/* ===================== Testimonials ===================== */}
        <NativeSection id="experiences" label="Patient Experiences"><section className="testimonials" aria-labelledby="testimonials-title">
          <div className="container">
            <div className="section-heading motion-reveal">
              <BuilderAnchor page={"home"} section={"experiences"} id={"home-after-testimonials-title"}><h2 id="testimonials-title"><SiteCopy scope={"home"} id={"home-testimonials-title"}>Patient Experiences</SiteCopy></h2></BuilderAnchor>
              <Ornament />
            </div>
            <GoogleReviews />
            <TestimonialSlider>
              <article className="testimonial-card motion-reveal from-left">
                <div className="leaf-art"><LeafArt /></div>
                <div className="testimonial-copy">
                  <BuilderAnchor page={"home"} section={"experiences"} id={"home-after-h3-2"}><h3><SiteCopy scope={"home"} id={"home-h3-2"}>Hip &amp; Knee Pain</SiteCopy></h3></BuilderAnchor>
                  <BuilderAnchor page={"home"} section={"experiences"} id={"home-after-p"}><p><SiteCopy scope={"home"} id={"home-p"}>“Highly recommend!! Tried everything for my hip &amp; knee &amp; nothing worked. 4 years later I decided to try acupuncture. Only gone once &amp; it&apos;s relieved a lot of the stiffness in my hips &amp; pain in my knee... Wish I tried this sooner! ❤️”</SiteCopy></p></BuilderAnchor>
                  <div className="reviewer"><SiteCopy scope={"home"} id={"home-reviewer"}>A. B.</SiteCopy></div>
                </div>
              </article>
              <article className="testimonial-card motion-reveal">
                <div className="leaf-art"><LeafArt /></div>
                <div className="testimonial-copy">
                  <BuilderAnchor page={"home"} section={"experiences"} id={"home-after-h3-3"}><h3><SiteCopy scope={"home"} id={"home-h3-3"}>IBS &amp; Headache</SiteCopy></h3></BuilderAnchor>
                  <BuilderAnchor page={"home"} section={"experiences"} id={"home-after-p-2"}><p><SiteCopy scope={"home"} id={"home-p-2"}>“I went to New City Acupuncture for various health issues, including IBS and headaches. I was very impressed with the depth of the questions that Mordechai asked and the amount of time that he spent. …”</SiteCopy></p></BuilderAnchor>
                  <div className="reviewer"><SiteCopy scope={"home"} id={"home-reviewer-2"}>S. B.</SiteCopy></div>
                </div>
              </article>
              <article className="testimonial-card motion-reveal from-right">
                <div className="leaf-art"><LeafArt /></div>
                <div className="testimonial-copy">
                  <BuilderAnchor page={"home"} section={"experiences"} id={"home-after-h3-4"}><h3><SiteCopy scope={"home"} id={"home-h3-4"}>Anxiety &amp; Depression</SiteCopy></h3></BuilderAnchor>
                  <BuilderAnchor page={"home"} section={"experiences"} id={"home-after-p-3"}><p><SiteCopy scope={"home"} id={"home-p-3"}>“I started with Mordechai 4 weeks ago. I was severely depressed, anxious &amp; was unable to keep up with my daily routine. After just one appointment I felt a huge difference. It&apos;s now a month later &amp; I Thank God I have my life back. …”</SiteCopy></p></BuilderAnchor>
                  <div className="reviewer"><SiteCopy scope={"home"} id={"home-reviewer-3"}>D. G.</SiteCopy></div>
                </div>
              </article>
              {["P. P.", "C. H."].map(initials => {
                const story = testimonials.find(item => item.initials === initials)!
                return <article className="testimonial-card" key={initials}>
                  <div className="testimonial-copy">
                    <h3>{story.topic}</h3>
                    <p>“{story.quote}”</p>
                    <div className="reviewer">{initials}</div>
                  </div>
                </article>
              })}
            </TestimonialSlider>
            <div className="testimonial-more"><Link href="/testimonials/"><SiteCopy scope={"home"} id={"home-link"}>Read More Patient Testimonials </SiteCopy><span className="arrow" aria-hidden="true">→</span></Link></div>
          </div>
        </section></NativeSection>



        <NativeSection id="wellness-education" label="Wellness Education">
          <section className="education-invite" aria-labelledby="education-heading">
            <div className="container">
              <div>

                <h2 id="education-heading">Wellness Education</h2>
                <p>Learn practical tools for better health, including Qigong, breathing exercises, acupressure, nutrition, and self-care.</p>
              </div>
              <Link href="/wellness-education/" className="btn btn-gold">
                <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M4 2l13 8-13 8z" /></svg>
                Watch & Learn
              </Link>
            </div>
          </section>
        </NativeSection>

        <NativeSection id="contact" label="Contact and hours"><section className="contact-section" id="contact" aria-labelledby="contact-title">
          <BranchWatermark className="contact-art" />
          <div className="container contact-grid">
            <div className="contact-intro motion-reveal from-left">

              <h2 id="contact-title" data-editor-field="contact-heading"><FieldText page={"home"} id={"contact-heading"}>{editorValue("home", "contact-heading", "Let’s Connect")}</FieldText></h2>
              <div className="contact-details">
                <a href="tel:8455792428"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 2.8 9.3 2c.7-.2 1.5.2 1.7.9l1.1 3.7c.2.6 0 1.2-.5 1.6l-1.8 1.4a15.4 15.4 0 0 0 4.6 4.6l1.4-1.8c.4-.5 1-.7 1.6-.5l3.7 1.1c.7.2 1.1 1 1 1.7l-.8 2.7c-.2.7-.9 1.2-1.6 1.2C10.1 18.6 5.4 13.9 5.4 4.4c0-.7.5-1.4 1.2-1.6Z" /></svg><SiteCopy scope={"home"} id={"home-a"}>845-579-2428</SiteCopy></a>
                <a href="mailto:newcitywellness@gmail.com"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 8L4 7v10h16V7l-8 6Zm0-2 7-4H5l7 4Z" /></svg><SiteCopy scope={"home"} id={"home-a-2"}>newcitywellness@gmail.com</SiteCopy></a>
                <a href="https://www.google.com/maps/search/?api=1&amp;query=New+City+Acupuncture+%26+Wellness+Center+New+City+NY&amp;query_place_id=ChIJFVn1tvvCwokR2vQx18-_UPE" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="10" r="2.5" fill="currentColor" /></svg><SiteCopy scope={"home"} id={"home-a-3"}>125 South Main Street, New City, NY 10956</SiteCopy></a>
              </div>
            </div>
            <div className="clinic-hours motion-reveal">
              <BuilderAnchor page={"home"} section={"contact"} id={"home-after-h3-5"}><h3>
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" /><path d="M12 7v5l3.5 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg><SiteCopy scope={"home"} id={"home-h3-5"}>
                Clinic Hours
              </SiteCopy></h3></BuilderAnchor>
              <div className="hours-row"><strong><SiteCopy scope={"home"} id={"home-strong"}>Sunday – Thursday</SiteCopy></strong><span><SiteCopy scope={"home"} id={"home-span-13"}>9:00 am – 9:00 pm</SiteCopy></span></div>
              <div className="hours-row"><strong><SiteCopy scope={"home"} id={"home-strong-2"}>Friday</SiteCopy></strong><span><SiteCopy scope={"home"} id={"home-span-14"}>9:00 am – 2:00 pm</SiteCopy></span></div>
              <div className="hours-row"><strong><SiteCopy scope={"home"} id={"home-strong-3"}>Saturday</SiteCopy></strong><span><SiteCopy scope={"home"} id={"home-span-15"}>Closed</SiteCopy></span></div>
            </div>
            <Link href="/contact-us/#contact-details" className="btn">Send a Message <span aria-hidden="true">→</span></Link>
          </div>
        </section></NativeSection>
        <EditorBlocks page={"home"} />
      </BuilderMain>

      <SiteFooter />
    </div>
  )
}
