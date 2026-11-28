import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getService, priceValue, services } from "@/lib/services";
import { businessId, deliverySuburbs, siteUrl } from "@/lib/site";

export function serviceMetadata(slug: string): Metadata {
  const service = getService(slug);
  const image = service.images[0];
  return {
    title: { absolute: `${service.metaTitle} | It's Zo Delicious` },
    description: service.metaDescription,
    alternates: { canonical: `/${service.slug}` },
    openGraph: {
      title: service.metaTitle,
      description: service.metaDescription,
      url: `${siteUrl}/${service.slug}`,
      images: [{ url: image.src, alt: image.alt }],
    },
  };
}

export default function ServicePage({ slug }: { slug: string }) {
  const service = getService(slug);
  const isDelivery = slug === "cake-delivery-northern-beaches";
  const pageUrl = `${siteUrl}/${service.slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: service.h1,
      description: service.metaDescription,
      url: pageUrl,
      image: service.images.map((img) => `${siteUrl}${img.src}`),
      provider: { "@id": businessId },
      areaServed: { "@type": "Place", name: "Northern Beaches, Sydney NSW" },
      ...(service.prices.length > 0 && {
        offers: service.prices.flatMap((group) =>
          group.items
            .filter((item) => priceValue(item.price) !== undefined)
            .map((item) => ({
              "@type": "Offer",
              name: item.name,
              description: item.description,
              price: priceValue(item.price),
              priceCurrency: "AUD",
            })),
        ),
      }),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: service.label, item: pageUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: service.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];

  const related = service.related
    .map((s) => services.find((x) => x.slug === s))
    .filter((s) => s !== undefined);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <section className="bg-light-pink py-14 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <nav aria-label="Breadcrumb" className="text-xs text-dark/50 mb-4">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span className="mx-2">/</span>
            <span>{service.label}</span>
          </nav>
          <h1 className="font-serif text-3xl sm:text-4xl tracking-wide text-dark mb-4">
            {service.h1}
          </h1>
          <div className="w-16 h-0.5 bg-gold mx-auto mb-6" />
          <p className="font-script text-3xl text-primary-deep">{service.tagline}</p>
        </div>
      </section>

      {/* Intro + photos */}
      <section className="py-16 sm:py-20 bg-cream">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto space-y-4 text-dark/70 text-lg leading-relaxed mb-12">
            {service.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className={`grid gap-4 sm:gap-6 ${service.images.length === 2 ? "grid-cols-2" : "grid-cols-2 md:grid-cols-3"}`}>
            {service.images.map((img, i) => (
              <div
                key={img.src}
                className={`relative aspect-[3/4] rounded-2xl overflow-hidden shadow-md ${
                  service.images.length === 3 && i === 2 ? "hidden md:block" : ""
                }`}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, 33vw"
                  priority={i === 0}
                />
              </div>
            ))}
          </div>
          <p className="text-center mt-8">
            <Link href="/gallery" className="text-primary-deep font-medium hover:text-primary-dark">
              See more in the gallery →
            </Link>
          </p>
        </div>
      </section>

      {/* Highlights */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {service.highlights.map((h) => (
            <div key={h.title} className="text-center p-8 bg-cream rounded-2xl">
              <h2 className="font-serif text-lg tracking-wide text-dark mb-2">{h.title}</h2>
              <p className="text-dark/70 text-sm">{h.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Prices */}
      {service.prices.map((group, gi) => (
        <section key={group.heading} className={`py-16 ${gi % 2 === 0 ? "bg-cream" : "bg-white"}`}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl tracking-wider text-dark text-center mb-10 uppercase">
              {group.heading}
            </h2>
            <div className="space-y-4">
              {group.items.map((item) => (
                <div
                  key={item.name}
                  className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-semibold text-dark text-lg">{item.name}</h3>
                    <p className="text-dark/50 text-sm mt-1">{item.description}</p>
                  </div>
                  <div className="text-primary-deep font-serif text-2xl sm:text-3xl font-bold shrink-0">
                    {item.price}
                  </div>
                </div>
              ))}
            </div>
            {group.note && (
              <p className="text-dark/50 text-sm mt-6 max-w-2xl mx-auto text-center">{group.note}</p>
            )}
          </div>
        </section>
      ))}

      {/* Delivery suburbs */}
      {isDelivery && (
        <section className="py-16 bg-cream">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl tracking-wider text-dark text-center mb-10">
              NORTHERN BEACHES SUBURBS I DELIVER TO
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(deliverySuburbs).map(([area, suburbs]) => (
                <div key={area} className="bg-white rounded-2xl p-6 shadow-sm">
                  <h3 className="font-semibold text-dark mb-3">{area}</h3>
                  <p className="text-dark/70 text-sm leading-relaxed">{suburbs.join(" · ")}</p>
                </div>
              ))}
            </div>
            <p className="text-dark/50 text-sm mt-6 text-center">
              Delivery fees may apply depending on location. Pickup is also available.
            </p>
          </div>
        </section>
      )}

      {/* How to order */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-2xl tracking-wider text-dark text-center mb-10">
            HOW TO ORDER
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              ["Tell me what you'd like", "Fill in the order form with your date, treats, colours and any inspiration photos."],
              ["Get your quote", "I'll confirm availability and send a quote. A 25% deposit locks in your date."],
              ["Delivery or pickup", "Everything is baked fresh and delivered on the Northern Beaches, or ready to collect."],
            ].map(([title, text], i) => (
              <li key={title} className="text-center p-6">
                <div className="w-10 h-10 rounded-full bg-primary-deep text-white font-semibold flex items-center justify-center mx-auto mb-3">
                  {i + 1}
                </div>
                <h3 className="font-semibold text-dark mb-2">{title}</h3>
                <p className="text-dark/70 text-sm">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-16 bg-cream">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-2xl tracking-wider text-dark text-center mb-10">
            QUESTIONS
          </h2>
          <div className="space-y-3">
            {service.faqs.map((faq) => (
              <details key={faq.question} className="group bg-white rounded-2xl shadow-sm">
                <summary className="cursor-pointer list-none px-6 sm:px-8 py-5 font-medium text-dark flex justify-between items-center gap-4">
                  {faq.question}
                  <span aria-hidden="true" className="text-primary-deep transition-transform group-open:rotate-45 text-xl leading-none">+</span>
                </summary>
                <p className="px-6 sm:px-8 pb-6 text-dark/70 leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
          <p className="text-center mt-8 text-sm">
            <Link href="/faq" className="text-primary-deep font-medium hover:text-primary-dark">
              More questions answered in the FAQ →
            </Link>
          </p>
        </div>
      </section>

      {/* Related */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-serif text-xl tracking-wider text-dark mb-6">YOU MIGHT ALSO LIKE</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/${r.slug}`}
                className="border-2 border-primary-deep text-primary-deep px-6 py-2.5 rounded-full text-sm font-medium hover:bg-primary-deep hover:text-white transition-colors"
              >
                {r.h1.replace(" on the Northern Beaches", "")}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-light-pink">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-script text-4xl sm:text-5xl text-primary-deep mb-4">
            Let&apos;s make your celebration delicious
          </h2>
          <p className="text-dark/70 mb-8 text-lg">
            Tell me your date and ideas and I&apos;ll get back to you with a quote.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/order"
              className="bg-primary-deep text-white px-10 py-4 rounded-full font-semibold text-lg hover:bg-primary-dark transition-colors shadow-lg shadow-primary/30"
            >
              Order Now
            </Link>
            <a
              href="tel:+61451997323"
              className="border-2 border-primary-deep text-primary-deep px-10 py-4 rounded-full font-semibold text-lg hover:bg-primary-deep hover:text-white transition-colors"
            >
              Call 0451 997 323
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
