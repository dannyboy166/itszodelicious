// Shared price list — used by the pricing page and the service landing pages
// (and their Offer JSON-LD), so a price only ever needs changing here.

export interface PriceItem {
  name: string;
  price: string;
  description: string;
}

export const cupcakePricing: PriceItem[] = [
  {
    name: "12 Standard Cupcakes",
    price: "$60",
    description: "One flavour.",
  },
  {
    name: "12 Premium Cupcakes",
    price: "$72",
    description: "Specialty flavours.",
  },
  {
    name: "24 Mini Cupcakes",
    price: "$84",
    description: "One flavour.",
  },
];

export const numberCakePricing: PriceItem[] = [
  {
    name: "Single Number Cake",
    price: "$85",
    description: "One number, one flavour.",
  },
  {
    name: "Double Number Cake – Same Flavour",
    price: "$130",
    description: "Two numbers in the same flavour.",
  },
  {
    name: "Double Number Cake – Two Flavours",
    price: "$150",
    description: "Choose a different flavour for each number.",
  },
];

export const classicCakePricing: PriceItem[] = [
  {
    name: "Classic Vanilla Cake",
    price: "From $80",
    description: "Vanilla cake with vanilla buttercream and a simple finish.",
  },
  {
    name: "Classic Chocolate Cake",
    price: "From $85",
    description: "Chocolate cake with chocolate buttercream and a simple finish.",
  },
  {
    name: "Classic Carrot Cake",
    price: "From $90",
    description: "Carrot cake with cream cheese icing and a simple finish.",
  },
];

export const cookiePricing: PriceItem[] = [
  {
    name: "12 Classic Cookies",
    price: "$30",
    description: "One flavour per dozen.",
  },
  {
    name: "5 Stuffed Cookies",
    price: "$30",
    description: "One flavour per batch.",
  },
];

export const dessertBoxPricing: PriceItem[] = [
  {
    name: "Classic Cookies",
    price: "$30 per batch",
    description: "12 cookies, one flavour.",
  },
  {
    name: "Brownies",
    price: "$35 per batch",
    description: "One full batch.",
  },
  {
    name: "Caramel Slice",
    price: "$40 per batch",
    description: "One full batch.",
  },
  {
    name: "Mixed Dessert Box – Cookies + Brownies",
    price: "$60",
    description: "Includes one full batch of classic cookies and one full batch of brownies.",
  },
  {
    name: "Mixed Dessert Box – Cookies + Caramel Slice",
    price: "$65",
    description: "Includes one full batch of classic cookies and one full batch of caramel slice.",
  },
  {
    name: "Mixed Dessert Box – Brownies + Caramel Slice",
    price: "$70",
    description: "Includes one full batch of brownies and one full batch of caramel slice.",
  },
  {
    name: "Ultimate Dessert Box",
    price: "$120",
    description:
      "Includes 12 Classic Cookies (flavour 1), 12 Classic Cookies (flavour 2), one full batch of Brownies and one full batch of Caramel Slice.",
  },
];
