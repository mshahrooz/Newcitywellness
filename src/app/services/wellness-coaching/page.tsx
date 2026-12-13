import type { Metadata } from "next"
import { ServiceDetailPage } from "../service-detail-page"

export const metadata: Metadata = {
  title: "Wellness Coaching in New City, NY | New City Acupuncture & Wellness Center",
  description: "Explore one-on-one wellness coaching with Mordechai Genut in New City, NY. Choose a goal and find a way to work on it in your daily routine.",
}

export default function WellnessCoachingPage() {
  return (
    <ServiceDetailPage
      id="wellness-coaching"
      title="Wellness Coaching"
      shortTitle="Wellness Coaching"
      description="One-on-one support for the changes you want to make in daily life."
      heroPhoto={{ path: "hero-botanical.webp", width: 1365, height: 540 }}
      photo={{ path: "wellness-coaching/conversation", height: 563, alt: "A coach taking notes during a conversation" }}
      practiceHeading="What would you like to change?"
      intro={
        <>
          <p>Perhaps you want to get back to regular walks, find a calmer way to end the day or make time for yourself during a busy week.</p>
          <p>In a conversation with Mordechai Genut, a certified wellness coach, you choose where to begin. Together you look at what already works for you, what makes change difficult and what you would like to try next.</p>
        </>
      }
      supplementTitle="Sessions"
      supplement={
        <div className="learning-grid">
          <div>
            <span className="eyebrow">Who it’s for</span>
            <h2>Support for your routine</h2>
            <p>Coaching can be useful if you have a goal in mind and would like someone to help you think through the practical details. You can also come with a question and start there.</p>
          </div>
          <div>
            <span className="eyebrow">How sessions work</span>
            <h2>A plan you can try</h2>
            <p>Pick one small step and decide when it fits into your week. At a follow-up, discuss how it went and adjust the plan together.</p>
          </div>
        </div>
      }
      bookingCopy="Check the AcuSimple calendar or call the clinic to arrange a coaching session if you don’t see it listed."
    />
  )
}
