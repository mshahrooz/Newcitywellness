import type { Metadata } from "next"
import { ServiceDetailPage } from "../service-detail-page"

export const metadata: Metadata = {
  title: "Qigong in New City, NY | New City Wellness",
  description: "Explore Qigong at New City Acupuncture & Wellness Center and learn what to expect from guided practice in gentle movement, posture, and breathing.",
}

export default function QiGongPage() {
  return (
    <ServiceDetailPage
      id="qi-gong"
      title="Qigong"
      shortTitle="Qigong"
      description="Gentle movement, mindful breathing, and quiet focus. Learn the practice at your own pace in New City, NY."
      heroPhoto={{ path: "qi-gong/lakeside.webp", width: 1200, height: 900 }}
      photo={{ path: "qi-gong/standing", height: 1757, alt: "Mordechai Genut demonstrating a standing Qigong exercise with both arms lifted" }}
      bookingCopy="Call to arrange private Qigong instruction in New City or a virtual session."
      supplementTitle="Videos & group"
      intro={
        <>
          <p>Qigong brings slow movement, breathing and body awareness together. During a visit, Mordechai may guide you through a movement and help you notice what changes when you soften your shoulders or slow your breath.</p>
          <h3>Private Qigong Instruction</h3>
          <p>Learn one-on-one at the clinic or by video. You can practice seated or standing, ask questions as you move and take a short sequence home. You can also learn Qigong on its own, without booking acupuncture.</p>
          <h3>Online Group Classes</h3><p>Coming Soon. Class schedules, pricing and registration details will be shared here when available.</p>
        </>
      }
      supplement={
        <div className="learning-grid">
          <div>
            <span className="eyebrow">Wellness education videos</span>
            <h2>Home Practice: Ba Duan Jin</h2><p><a href={(process.env.BASE_PATH || "")+"/wellness-education/"}>Explore Wellness Education videos</a></p>
            <p>Also known as the Eight Brocades, this sequence pairs eight movements with a steady breath. Ask Mordechai about learning the sequence and visit the clinic’s channel for wellness videos.</p>
            <a className="text-link" href="https://www.youtube.com/@NewCityAcuandWellness/videos" target="_blank" rel="noopener noreferrer">Visit our YouTube channel ↗</a>
          </div>
          <div>
            <span className="eyebrow">Stay connected</span>
            <h2>WhatsApp Wellness Education</h2>
            <p>Join the clinic’s free group for practical tips on Qigong, breathing exercises, acupressure and healthy living.</p>
            <a className="text-link" href="https://chat.whatsapp.com/CAVA0CZ3FOH5ynfZUuRSWB" target="_blank" rel="noopener noreferrer">Join the WhatsApp group ↗</a>
          </div>
        </div>
      }
    />
  )
}
