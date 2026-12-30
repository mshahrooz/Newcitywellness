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
      description="Gain clarity. Overcome challenges. Move forward with purpose."
      heroPhoto={{ path: "hero-botanical.webp", width: 1365, height: 540 }}
      photo={{ path: "wellness-coaching/conversation", height: 563, alt: "A coach taking notes during a conversation" }}
      practiceHeading="What Is Wellness Coaching?"
      intro={
        <>
          <p>Perhaps you want to get back to regular walks, find a calmer way to end the day or make time for yourself during a busy week.</p>
          <p>In a conversation with Mordechai Genut, a certified wellness coach, you choose where to begin. Together you look at what already works for you, what makes change difficult and what you would like to try next.</p>
          <h3>My Coaching Approach</h3><p>We clarify what matters to you and identify practical steps. Coaching is distinct from psychotherapy and medical treatment and does not replace either.</p>
          <h3>What to Expect From Your Sessions</h3><p>Discuss your priorities, choose manageable actions and review progress together.</p>
        </>
      }
      supplementTitle="Sessions"
      supplement={
        <div className="learning-grid">
          <div>

            <h2>How Coaching Can Help</h2><ul>{["Clarity and direction","Goal setting","Decision-making","Healthy boundaries","Work-life balance","Personal growth","Overcoming challenges","Motivation and accountability"].map(x=><li key={x}>{x}</li>)}</ul>
            <p>Coaching can be useful if you have a goal in mind and would like someone to help you think through the practical details. You can also come with a question and start there.</p>
          </div>
          <div>

            <h2>In-Person &amp; Virtual Coaching</h2><h3>In-person sessions</h3><p>Meet at the New City clinic.</p><h3>Virtual sessions</h3><p>Ask about meeting online from a comfortable private space.</p>
            <p>Pick one small step and decide when it fits into your week. At a follow-up, discuss how it went and adjust the plan together.</p>
          </div>
        </div>
      }
      bookingCopy="Check the AcuSimple calendar or call the clinic to arrange a coaching session if you don’t see it listed."
    />
  )
}
