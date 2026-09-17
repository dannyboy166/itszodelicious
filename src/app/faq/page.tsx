import type { Metadata } from "next";
import FaqClient from "./FaqClient";
import { faqs } from "./faqs";

export const metadata: Metadata = {
  title: "FAQ — Ordering, Pickup & Delivery",
  description:
    "Frequently asked questions about ordering cupcakes and cakes from It's Zo Delicious — lead times, pickup and delivery on Sydney's Northern Beaches, flavours and custom requests.",
  alternates: { canonical: "/faq" },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

export default function FaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <FaqClient />
    </>
  );
}
