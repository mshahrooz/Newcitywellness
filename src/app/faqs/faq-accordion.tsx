import { SiteCopy } from "../builder-page"
import type { ReactNode } from "react"

type Question = { id: string; title: string; answer: ReactNode }

export function FaqAccordion({ questions }: { questions: readonly Question[] }) {
  return (
    <section className="faq-section" id="questions" aria-labelledby="questions-title">
      <div className="container faq-grid">
        <div className="faq-main">
          <div className="faq-head copy">
            <span className="eyebrow"><SiteCopy scope={"faqs"} id={"accordion-eyebrow"}>Acupuncture</SiteCopy></span>
            <h2 className="section-title" id="questions-title"><SiteCopy scope={"faqs"} id={"accordion-questions-title"}>Frequently Asked Questions</SiteCopy></h2>
            <div className="gold-rule" aria-hidden="true" />
          </div>
          <div className="faq-list">
            {questions.map((question) => (
              <details className="faq-item" key={question.id} id={question.id} name="acupuncture-faq">
                <summary><span className="faq-q"><SiteCopy scope={"faqs"} id={"accordion-q-" + question.id}>{question.title}</SiteCopy></span><span className="faq-icon" aria-hidden="true" /></summary>
                <div className="faq-answer copy">
                  {question.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
