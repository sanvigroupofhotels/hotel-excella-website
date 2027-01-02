"use client"

import { useState } from "react"
import { Minus, Plus } from "lucide-react"

export interface HomepageFaqItem {
  question: string
  answer: string
}

export function HomepageFaqAccordion({ faqs }: { faqs: readonly HomepageFaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="mx-auto max-w-3xl space-y-2.5 sm:space-y-3">
      {faqs.map((faq, idx) => {
        const isOpen = openIndex === idx
        const panelId = `homepage-faq-panel-${idx}`
        return (
          <div
            key={faq.question}
            className="rounded-xl border border-border/80 bg-card/85 transition-colors hover:border-border"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left sm:px-6 sm:py-4"
            >
              <span className="text-sm font-semibold leading-snug text-foreground sm:text-base">
                {faq.question}
              </span>
              <span className="shrink-0 text-primary" aria-hidden="true">
                {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </span>
            </button>
            {isOpen && (
              <div
                id={panelId}
                className="px-4 pb-4 pt-0 text-xs leading-relaxed text-muted-foreground sm:px-6 sm:pb-5 sm:text-sm"
              >
                {faq.answer}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
