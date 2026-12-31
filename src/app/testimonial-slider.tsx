import { Children, type ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

// Native pages and Studio exports share the same controller in page-runtime.js.
export function TestimonialSlider({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="testimonial-slider-controls" role="group" aria-label="Patient experience navigation">
        <button type="button" aria-label="Previous patient experience" aria-controls="home-testimonial-cards">
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <span className="testimonial-slider-count">1 / {Children.count(children)}</span>
        <button type="button" aria-label="Next patient experience" aria-controls="home-testimonial-cards">
          <ChevronRight size={20} aria-hidden="true" />
        </button>
        <button className="stories-rotate" type="button" aria-controls="home-testimonial-cards">Pause</button>
      </div>
      <div id="home-testimonial-cards" className="testimonial-grid" role="region" aria-label="Featured patient experiences" aria-roledescription="carousel" tabIndex={0}>{children}</div>
    </>
  )
}
