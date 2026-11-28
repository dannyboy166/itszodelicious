"use client";

import { useState } from "react";
import Link from "next/link";
import { faqs } from "./faqs";

export default function FaqClient() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      {/* Page Header */}
      <section className="bg-light-pink py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-serif text-3xl sm:text-4xl tracking-wider text-dark mb-4">
            FAQ
          </h1>
          <div className="w-16 h-0.5 bg-gold mx-auto mb-6" />
          <p className="text-dark/70 text-lg">
            Got questions? Here are some answers to the most common ones.
          </p>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-20 bg-cream">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl overflow-hidden shadow-sm"
              >
                <button
                  onClick={() =>
                    setOpenIndex(openIndex === index ? null : index)
                  }
                  aria-expanded={openIndex === index}
                  aria-controls={`faq-answer-${index}`}
                  className="w-full px-6 sm:px-8 py-5 flex items-center justify-between text-left"
                >
                  <span className="font-medium text-dark pr-4">
                    {faq.question}
                  </span>
                  <svg
                    className={`w-5 h-5 text-primary-deep shrink-0 transition-transform duration-300 ${
                      openIndex === index ? "rotate-180" : ""
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
                {openIndex === index && (
                  <div id={`faq-answer-${index}`} className="px-6 sm:px-8 pb-6">
                    <p className="text-dark/70 leading-relaxed text-sm">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Still have questions? */}
          <div className="text-center mt-12">
            <p className="text-dark/50 mb-4">Still have questions?</p>
            <Link
              href="/enquire"
              className="inline-block bg-primary-deep text-white px-8 py-3 rounded-full font-medium hover:bg-primary-dark transition-colors"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
