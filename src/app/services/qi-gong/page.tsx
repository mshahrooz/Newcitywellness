import type { Metadata } from "next"
import { ServiceDetailPage } from "../service-detail-page"

export const metadata: Metadata = {
  title: "Qi-Gong in New City, NY | New City Wellness",
  description: "Explore Qi-Gong at New City Acupuncture & Wellness Center and learn what to expect from guided practice in gentle movement, posture, and breathing.",
}

export default function QiGongPage() {
  return (
    <ServiceDetailPage
      id="qi-gong"
      title="Qi-Gong"
      shortTitle="Qi-Gong"
      description="Gentle movement, mindful breathing, and quiet focus. Learn the practice at your own pace in New City, NY."
      heroPhoto={{ path: "qi-gong/hero-outdoor-practice.webp", width: 1000, height: 668 }}
      photo={{ path: "qi-gong/practice", height: 667, alt: "A group practicing slow, coordinated movements in a bright studio" }}
      bookingCopy="Call to arrange private Qi-Gong instruction in New City or a virtual session."
      supplementTitle="Videos & group"
      intro={
        <>
          <p>Qi-Gong brings slow movement, breathing and body awareness together. During a visit, Mordechai may guide you through a movement and help you notice what changes when you soften your shoulders or slow your breath.</p>
          <h3>Private and virtual instruction</h3>
          <p>Learn one-on-one at the clinic or by video. You can practice seated or standing, ask questions as you move and take a short sequence home. You can also learn Qi-Gong on its own, without booking acupuncture.</p>
        </>
      }
      supplement={
        <div className="learning-grid">
          <div>
            <span className="eyebrow">Wellness education videos</span>
            <h2>Ba Duan Jin</h2>
            <p>Also known as the Eight Brocades, this sequence pairs eight movements with a steady breath. Ask Mordechai about learning the sequence and visit the clinic’s channel for wellness videos.</p>
            <a className="text-link" href="https://www.youtube.com/@NewCityAcuandWellness/videos" target="_blank" rel="noopener noreferrer">Visit our YouTube channel ↗</a>
          </div>
          <div>
            <span className="eyebrow">Stay connected</span>
            <h2>WhatsApp Wellness Education</h2>
            <p>Join the clinic’s free group for practical tips on Qi-Gong, breathing exercises, acupressure and healthy living.</p>
            <a className="text-link" href="https://chat.whatsapp.com/CAVA0CZ3FOH5ynfZUuRSWB" target="_blank" rel="noopener noreferrer">Join the WhatsApp group ↗</a>
          </div>
        </div>
      }
    />
  )
}
