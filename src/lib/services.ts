// Service landing pages — each targets one local search ("number cakes Northern
// Beaches", "dessert boxes Northern Beaches", …). Plain .ts so both the server
// pages and the homepage/footer links can import it.
//
// Keep copy factual: only claim what Zoe actually offers (see pricing + FAQ).

import {
  cupcakePricing,
  numberCakePricing,
  classicCakePricing,
  cookiePricing,
  dessertBoxPricing,
  type PriceItem,
} from "./pricing";

export interface ServiceImage {
  src: string;
  alt: string;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface Service {
  slug: string;
  /** Short label for links (footer, homepage tiles, related). */
  label: string;
  /** <title> — the target keyword goes first. */
  metaTitle: string;
  metaDescription: string;
  h1: string;
  tagline: string;
  intro: string[];
  images: ServiceImage[];
  prices: { heading: string; items: PriceItem[]; note?: string }[];
  highlights: { title: string; text: string }[];
  faqs: ServiceFaq[];
  related: string[];
}

const deliveryFaq: ServiceFaq = {
  question: "Do you deliver on the Northern Beaches?",
  answer:
    "Yes! I deliver across the Northern Beaches, from Manly and Dee Why up to Mona Vale, Avalon and Palm Beach. Delivery fees may apply depending on your suburb. You're also welcome to pick up your order from my home.",
};

const noticeFaq: ServiceFaq = {
  question: "How much notice do you need?",
  answer:
    "I recommend 1–5 days notice where possible, and more for custom designs that need toppers or decorations ordered in. I'll always do my best to fit in last-minute orders, so please ask!",
};

export const services: Service[] = [
  {
    slug: "cupcakes-northern-beaches",
    label: "Cupcakes",
    metaTitle: "Custom Cupcakes Northern Beaches — Homemade & Delivered",
    metaDescription:
      "Custom cupcakes baked from scratch on Sydney's Northern Beaches. Standard, premium and mini cupcakes in any colour or theme, from $60 a dozen. Delivery from Manly to Palm Beach.",
    h1: "Custom Cupcakes on the Northern Beaches",
    tagline: "Baked from scratch, piped by hand, made to match your party.",
    intro: [
      "Cupcakes are where It's Zo Delicious started, and they're still what I bake most. Every batch is made from scratch in my Northern Beaches kitchen and piped by hand in your colours, from soft pinks and florals to navy and gold or bright, bold birthday themes.",
      "Choose a dozen standard cupcakes, step up to premium speciality flavours, or go for 24 minis for parties, morning teas and grazing tables. Just tell me your colour scheme or send a reference photo and I'll design them to match.",
    ],
    images: [
      { src: "/images/gallery/cupcakes-blue-rose.jpg", alt: "Blue and white rose swirl cupcakes made on the Northern Beaches" },
      { src: "/images/gallery/IMG_1025.jpg", alt: "White rose cupcakes with gold pearls for an anniversary" },
      { src: "/images/gallery/IMG_1887.jpg", alt: "Box of red and white custom birthday cupcakes" },
    ],
    prices: [{ heading: "Cupcake prices", items: cupcakePricing }],
    highlights: [
      { title: "Any colour, any theme", text: "Custom colours on every order, matched to your invitation, theme or reference photo." },
      { title: "Standard, premium or mini", text: "A dozen classics, speciality flavours, or 24 bite-sized minis for a crowd." },
      { title: "Fresh for your day", text: "Baked fresh for each order, never sitting in a display case." },
    ],
    faqs: [
      {
        question: "How much do custom cupcakes cost?",
        answer:
          "12 standard cupcakes are $60, 12 premium (speciality flavour) cupcakes are $72, and 24 mini cupcakes are $84. Custom colours are included. Premium decorations and edible images may cost extra.",
      },
      {
        question: "Can you match cupcakes to my party colours?",
        answer:
          "Absolutely! Custom colours are available on all cupcakes. Let me know your colour scheme or theme, or send through inspiration photos, and I'll match it.",
      },
      noticeFaq,
      deliveryFaq,
    ],
    related: ["birthday-cakes-northern-beaches", "baby-shower-cupcakes-northern-beaches", "dessert-boxes-northern-beaches"],
  },
  {
    slug: "birthday-cakes-northern-beaches",
    label: "Birthday Cakes",
    metaTitle: "Birthday Cakes Northern Beaches — Custom Cakes from $80",
    metaDescription:
      "Homemade birthday cakes on Sydney's Northern Beaches: classic vanilla, chocolate and carrot cakes, Oreo drip cakes, number cakes and fully custom designs. Delivery or pickup.",
    h1: "Birthday Cakes on the Northern Beaches",
    tagline: "Classic cakes, drip cakes and custom designs, all made from scratch.",
    intro: [
      "Whether it's a first birthday, an 18th or a 50th, I'll bake a cake that looks the part and tastes even better. Start with one of my classic cakes (vanilla, chocolate or carrot with cream cheese icing), or ask for a custom design with drips, fresh berries, gold leaf, toppers or your theme colours.",
      "Everything is baked from scratch on the Northern Beaches, with delivery to suburbs across the peninsula from Manly to Palm Beach, or pickup if that's easier.",
    ],
    images: [
      { src: "/images/gallery/cake-oreo-drip.jpg", alt: "Oreo cookies and cream drip birthday cake with chocolate ganache" },
      { src: "/images/gallery/cake-choc-berry-gold.jpg", alt: "Chocolate birthday cake with fresh berries and edible gold leaf" },
      { src: "/images/gallery/cake-number-18-carrot.jpg", alt: "Number 18 carrot and chocolate birthday cake" },
    ],
    prices: [
      {
        heading: "Classic birthday cakes",
        items: classicCakePricing,
        note: "Standard designs. Specific colours, themes, decorations and custom designs are quoted on request.",
      },
      { heading: "Number cakes", items: numberCakePricing },
    ],
    highlights: [
      { title: "Classics done right", text: "Vanilla, chocolate and carrot cakes with proper buttercream or cream cheese icing." },
      { title: "Custom designs", text: "Drips, berries, gold leaf, toppers and themes. Send me your idea and I'll quote it." },
      { title: "Milestone birthdays", text: "Number cakes for 1sts, 18ths, 21sts, 30ths and every birthday in between." },
    ],
    faqs: [
      {
        question: "How much is a birthday cake?",
        answer:
          "Classic cakes start from $80 (vanilla), $85 (chocolate) and $90 (carrot). Number cakes are $85 for a single number or from $130 for two. Custom designs are quoted on request. Just tell me what you have in mind.",
      },
      {
        question: "Can I get a custom-designed birthday cake?",
        answer:
          "Of course! Send me your ideas, reference photos, colour scheme or theme through the order form and I'll put together a quote.",
      },
      noticeFaq,
      deliveryFaq,
    ],
    related: ["number-cakes-northern-beaches", "cupcakes-northern-beaches", "dessert-boxes-northern-beaches"],
  },
  {
    slug: "number-cakes-northern-beaches",
    label: "Number Cakes",
    metaTitle: "Number Cakes Northern Beaches — 18th, 21st & 1st Birthday Cakes",
    metaDescription:
      "Two-layer number cakes made on Sydney's Northern Beaches, piped by hand with simple decorations. Single numbers from $85, double numbers from $130, and two flavours available.",
    h1: "Number Cakes on the Northern Beaches",
    tagline: "The milestone-birthday showstopper, layered, piped and decorated by hand.",
    intro: [
      "Number cakes are made for milestone birthdays and anniversaries: a 1st, an 18th, a 21st, a 40th. Each one is my classic two-layer number cake design, cut into the shape of your number, filled and piped with icing and finished with simple decorations.",
      "Going for two numbers? Keep them the same flavour, or pick a different flavour for each, like carrot cake for one digit and chocolate for the other. For custom themes, colours, toppers or detailed decorations, just ask for a custom quote.",
    ],
    images: [
      { src: "/images/gallery/cake-number-18-tray.jpg", alt: "Number 18 cake with carrot and chocolate flavours" },
      { src: "/images/gallery/cake-number-18-dark.jpg", alt: "Decorated number 18 celebration cake" },
      { src: "/images/featured/number-cakes.jpg", alt: "Two-layer number cakes piped with icing" },
    ],
    prices: [
      {
        heading: "Number cake prices",
        items: numberCakePricing,
        note: "Includes my classic two-layer number cake design with piped icing and simple decorations. Custom themes, colours, toppers or detailed decorations are quoted on request.",
      },
    ],
    highlights: [
      { title: "Two layers, piped by hand", text: "A proper layered cake, not a thin slab, piped and decorated to impress." },
      { title: "Mix your flavours", text: "Ordering two numbers? Each one can be a different flavour." },
      { title: "Made for milestones", text: "1st birthdays, 18ths, 21sts, 30ths, 50ths and anniversaries." },
    ],
    faqs: [
      {
        question: "How much does a number cake cost?",
        answer:
          "A single number cake is $85. A double number cake is $130 in one flavour, or $150 if you'd like a different flavour for each number.",
      },
      {
        question: "Can each number be a different flavour?",
        answer:
          "Yes! The two-flavour double number cake lets you choose a different flavour for each number. It's perfect when the birthday person can't decide.",
      },
      {
        question: "Can you add a theme, colours or toppers?",
        answer:
          "Definitely. The standard price covers piped icing and simple decorations. For custom themes, colours, toppers or detailed decorations, send me your idea and I'll quote it.",
      },
      noticeFaq,
      deliveryFaq,
    ],
    related: ["birthday-cakes-northern-beaches", "cupcakes-northern-beaches", "cake-delivery-northern-beaches"],
  },
  {
    slug: "dessert-boxes-northern-beaches",
    label: "Dessert Boxes",
    metaTitle: "Dessert Boxes Northern Beaches — Cookies, Brownies & Caramel Slice",
    metaDescription:
      "Homemade dessert boxes on Sydney's Northern Beaches: classic and stuffed cookies, fudgy brownies and caramel slice. Mixed boxes from $60, Ultimate Dessert Box $120. Great for parties and gifts.",
    h1: "Dessert Boxes on the Northern Beaches",
    tagline: "Cookies, brownies and caramel slice by the batch, made for sharing.",
    intro: [
      "My dessert boxes are made for sharing: birthdays, office morning teas, thank-you gifts or a weekend treat for the whole house. Every box is made from full batches of homemade classic cookies, fudgy brownies and caramel slice.",
      "Pick a single batch, pair two favourites in a mixed box, or go all-out with the Ultimate Dessert Box: two dozen cookies in two flavours, a full batch of brownies and a full batch of caramel slice.",
    ],
    images: [
      { src: "/images/gallery/dessert-box-cookies-brownies.jpg", alt: "Dessert box with assorted cookies and fudgy brownies" },
      { src: "/images/featured/dessert-boxes.jpg", alt: "Homemade dessert boxes from It's Zo Delicious" },
    ],
    prices: [
      {
        heading: "Dessert box prices",
        items: dessertBoxPricing,
        note: "All dessert boxes are made using full batches. Individual treats can't be mixed in smaller quantities.",
      },
      { heading: "Cookies", items: cookiePricing },
    ],
    highlights: [
      { title: "Made for sharing", text: "Full batches, perfect for parties, offices, events and gifting." },
      { title: "Mix & match", text: "Cookies + brownies, cookies + caramel slice, or brownies + caramel slice." },
      { title: "The Ultimate box", text: "Two cookie flavours, brownies and caramel slice in one $120 box." },
    ],
    faqs: [
      {
        question: "What's in a dessert box?",
        answer:
          "Mixed boxes combine two full batches: cookies + brownies ($60), cookies + caramel slice ($65) or brownies + caramel slice ($70). The Ultimate Dessert Box ($120) has 12 classic cookies in one flavour, 12 in a second flavour, a batch of brownies and a batch of caramel slice.",
      },
      {
        question: "Can I mix smaller quantities of each treat?",
        answer:
          "Dessert boxes are made using full batches, so individual treats can't be mixed in smaller quantities. The mixed boxes are the best way to get a variety.",
      },
      {
        question: "Are dessert boxes good for gifts and office morning teas?",
        answer:
          "They're perfect for it. Dessert boxes are designed for sharing at parties, events and workplaces, and they make a lovely thank-you or birthday gift.",
      },
      noticeFaq,
      deliveryFaq,
    ],
    related: ["cupcakes-northern-beaches", "birthday-cakes-northern-beaches", "cake-delivery-northern-beaches"],
  },
  {
    slug: "baby-shower-cupcakes-northern-beaches",
    label: "Baby Shower Cupcakes",
    metaTitle: "Baby Shower Cupcakes Northern Beaches — Custom Colours",
    metaDescription:
      "Custom baby shower cupcakes made on Sydney's Northern Beaches in soft pinks, blues, neutrals or your theme. Full-size or mini cupcakes from $60, plus dessert boxes for the table.",
    h1: "Baby Shower Cupcakes on the Northern Beaches",
    tagline: "Soft colours, pretty piping and treats to fill the table.",
    intro: [
      "Baby showers deserve something sweet that matches the theme. I make custom cupcakes in soft pinks, baby blues, neutrals, florals or any colour palette you've planned, with pretty piped swirls and delicate finishing touches.",
      "Mini cupcakes are a favourite for showers since guests can grab one (or three) while mingling. Pair them with a dessert box of cookies, brownies or caramel slice and the dessert table is sorted.",
    ],
    images: [
      { src: "/images/gallery/IMG_1752.jpg", alt: "Pink assorted baby shower cupcakes" },
      { src: "/images/gallery/IMG_0176.jpg", alt: "Yellow and pink bee-themed baby shower cupcakes" },
      { src: "/images/gallery/IMG_1266.jpg", alt: "Blue teal baby shower cupcakes" },
    ],
    prices: [
      { heading: "Cupcake prices", items: cupcakePricing },
      { heading: "Add a dessert box", items: dessertBoxPricing.slice(3) },
    ],
    highlights: [
      { title: "Matched to your theme", text: "Pinks, blues, neutrals, florals or bees. Send me the invite and I'll match it." },
      { title: "Minis for mingling", text: "24 mini cupcakes are easy to share and perfect for a grazing table." },
      { title: "Complete the table", text: "Add a dessert box of cookies, brownies or caramel slice." },
    ],
    faqs: [
      {
        question: "Can you match cupcakes to my baby shower theme?",
        answer:
          "Yes! Custom colours are available on everything. Send me your invitation, colour palette or inspiration photos and I'll design the cupcakes to suit.",
      },
      {
        question: "How many cupcakes should I order for a baby shower?",
        answer:
          "It depends on what else is on the table, but around one to two cupcakes per guest is a good guide. 24 mini cupcakes ($84) go a long way if there's other food. Happy to help you work it out when you enquire.",
      },
      noticeFaq,
      deliveryFaq,
    ],
    related: ["cupcakes-northern-beaches", "dessert-boxes-northern-beaches", "cake-delivery-northern-beaches"],
  },
  {
    slug: "cake-delivery-northern-beaches",
    label: "Cake Delivery",
    metaTitle: "Cake & Cupcake Delivery Northern Beaches — Manly to Palm Beach",
    metaDescription:
      "Homemade cakes, cupcakes and dessert boxes delivered across Sydney's Northern Beaches: Manly, Dee Why, Brookvale, Frenchs Forest, Narrabeen, Mona Vale, Avalon, Palm Beach and more. Pickup also available.",
    h1: "Cake & Cupcake Delivery on the Northern Beaches",
    tagline: "Fresh from my kitchen to your door, from Manly to Palm Beach.",
    intro: [
      "I'm based right here on the Northern Beaches, so your cupcakes, cakes and dessert boxes don't spend an hour in traffic. They're baked fresh and delivered locally, ready for the party.",
      "I deliver throughout the Northern Beaches. Delivery fees may apply depending on your suburb, and you're always welcome to pick up from my home instead. Let me know your suburb when you order and I'll confirm the details.",
    ],
    images: [
      { src: "/images/hero/hero-cupcake-box.jpg", alt: "Zoe holding a box of freshly baked cupcakes ready for delivery" },
      { src: "/images/gallery/cake-choc-berry-gold.jpg", alt: "Chocolate berry cake delivered on the Northern Beaches" },
      { src: "/images/gallery/dessert-box-cookies-brownies.jpg", alt: "Dessert box of cookies and brownies for delivery" },
    ],
    prices: [],
    highlights: [
      { title: "Truly local", text: "Baked on the Northern Beaches, not driven in from across Sydney." },
      { title: "Delivery or pickup", text: "Delivery across the peninsula, or collect from my home." },
      { title: "Fresh for the day", text: "Timed so your order arrives fresh, ready to serve." },
    ],
    faqs: [
      {
        question: "Which suburbs do you deliver to?",
        answer:
          "I deliver throughout the Northern Beaches, including Manly, Balgowlah, Freshwater, Curl Curl, Dee Why, Brookvale, Collaroy, Narrabeen, Frenchs Forest, Belrose, Warriewood, Mona Vale, Newport, Avalon and Palm Beach. If your suburb isn't listed, just ask!",
      },
      {
        question: "How much is delivery?",
        answer:
          "Delivery fees may apply depending on your location. Tell me your suburb when you order and I'll confirm the cost with your quote.",
      },
      {
        question: "Can I pick up my order instead?",
        answer:
          "Yes, you're welcome to pick up your order from my home on the Northern Beaches. I'll send the details once your order is confirmed.",
      },
      noticeFaq,
    ],
    related: ["cupcakes-northern-beaches", "birthday-cakes-northern-beaches", "dessert-boxes-northern-beaches"],
  },
];

export function getService(slug: string): Service {
  const service = services.find((s) => s.slug === slug);
  if (!service) throw new Error(`Unknown service: ${slug}`);
  return service;
}

/** Parse "$60" / "From $80" / "$30 per batch" → 60 / 80 / 30 for Offer JSON-LD. */
export function priceValue(price: string): number | undefined {
  const match = price.match(/\$(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : undefined;
}
