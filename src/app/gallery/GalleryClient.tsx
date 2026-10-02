"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

type Category =
  | "All"
  | "Cupcakes"
  | "Cakes"
  | "Number Cakes"
  | "Dessert Boxes"
  | "Birthdays"
  | "Baby Showers"
  | "Anniversaries"
  | "Custom Orders";

interface GalleryImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  categories: Category[];
}

const galleryImages: GalleryImage[] = [
  // Ordered so matching designs (and colours) don't touch in the grid at
  // any screen width. The grid fills row by row, so list order = visual order.
  { src: "/images/gallery/IMG_1897.jpg", width: 600, height: 800, alt: "Peach and yellow cupcakes close-up", categories: ["All", "Cupcakes"] },
  { src: "/images/gallery/cake-oreo-tall.jpg", width: 1152, height: 2047, alt: "Tall Oreo drip cake decorated with cookies and cream buttercream", categories: ["All", "Cakes", "Birthdays", "Custom Orders"] },
  { src: "/images/gallery/IMG_1748.jpg", width: 800, height: 600, alt: "Pink frosted cupcakes close-up", categories: ["All", "Cupcakes", "Baby Showers"] },
  { src: "/images/gallery/IMG_1896.jpg", width: 600, height: 800, alt: "Orange and yellow cupcakes", categories: ["All", "Cupcakes", "Birthdays"] },
  { src: "/images/gallery/IMG_1894.jpg", width: 600, height: 800, alt: "Navy and white cupcakes with gold", categories: ["All", "Cupcakes", "Anniversaries"] },
  { src: "/images/gallery/IMG_1025.jpg", width: 800, height: 600, alt: "White rose cupcakes with gold pearls", categories: ["All", "Cupcakes", "Anniversaries"] },
  { src: "/images/gallery/dessert-box-cookies-brownies.jpg", width: 1086, height: 1448, alt: "Dessert box with assorted cookies and fudgy brownies", categories: ["All", "Dessert Boxes", "Custom Orders"] },
  { src: "/images/gallery/att.56sD3SLkbCm2L7TEOPvXOZUuxnf_yY0tHtyJ4PXmJhQ.jpg", width: 600, height: 800, alt: "Red and blue cupcakes", categories: ["All", "Cupcakes", "Custom Orders"] },
  { src: "/images/gallery/IMG_0176.jpg", width: 600, height: 800, alt: "Yellow and pink cupcakes with bees", categories: ["All", "Cupcakes", "Birthdays", "Baby Showers"] },
  { src: "/images/gallery/IMG_1029.jpg", width: 800, height: 600, alt: "Gold pearl cupcakes close-up", categories: ["All", "Cupcakes", "Anniversaries"] },
  { src: "/images/gallery/cupcakes-blue-rose.jpg", width: 1536, height: 2048, alt: "Blue and white rose swirl cupcakes", categories: ["All", "Cupcakes", "Birthdays", "Custom Orders"] },
  { src: "/images/gallery/IMG_1879.jpg", width: 600, height: 800, alt: "Red and white cupcakes with gold", categories: ["All", "Cupcakes", "Custom Orders"] },
  { src: "/images/gallery/IMG_1898.jpg", width: 600, height: 800, alt: "Peach and yellow cupcakes in box", categories: ["All", "Cupcakes"] },
  { src: "/images/gallery/cake-choc-berry-gold.jpg", width: 1536, height: 2048, alt: "Chocolate cake topped with fresh berries and edible gold leaf", categories: ["All", "Cakes", "Birthdays", "Anniversaries", "Custom Orders"] },
  { src: "/images/gallery/IMG_1021.jpg", width: 800, height: 600, alt: "Elegant white and gold cupcakes", categories: ["All", "Cupcakes", "Custom Orders"] },
  { src: "/images/hero/hero-cupcakes.jpg", width: 1050, height: 1400, alt: "Pink buttercream cupcakes by It's Zo Delicious", categories: ["All", "Cupcakes", "Birthdays"] },
  { src: "/images/gallery/IMG_1266.jpg", width: 800, height: 600, alt: "Blue teal cupcakes", categories: ["All", "Cupcakes", "Custom Orders", "Baby Showers"] },
  { src: "/images/gallery/IMG_1437.jpg", width: 566, height: 800, alt: "Lemon and chocolate cupcakes", categories: ["All", "Cupcakes"] },
  { src: "/images/gallery/cake-number-18-tray.jpg", width: 1536, height: 2048, alt: "Number 18 cake with carrot and chocolate flavours", categories: ["All", "Cakes", "Number Cakes", "Birthdays"] },
  { src: "/images/gallery/cake-number-18-dark.jpg", width: 1536, height: 2048, alt: "Decorated number 18 celebration cake", categories: ["All", "Cakes", "Number Cakes", "Birthdays"] },
  { src: "/images/gallery/IMG_0975.jpg", width: 800, height: 600, alt: "White textured cupcakes", categories: ["All", "Cupcakes"] },
  { src: "/images/gallery/cake-easter-bunny.jpg", width: 1556, height: 2046, alt: "Easter bunny buttercream cake with pull-apart design", categories: ["All", "Cakes", "Custom Orders", "Birthdays"] },
  { src: "/images/gallery/IMG_1895.jpg", width: 800, height: 600, alt: "Navy cupcakes box", categories: ["All", "Cupcakes", "Custom Orders"] },
  { src: "/images/gallery/IMG_1882.jpg", width: 600, height: 800, alt: "Red and white cupcakes close-up", categories: ["All", "Cupcakes", "Custom Orders"] },
  { src: "/images/gallery/IMG_1901.jpg", width: 600, height: 800, alt: "Yellow and peach cupcakes", categories: ["All", "Cupcakes"] },
  { src: "/images/gallery/cake-number-18-carrot.jpg", width: 1536, height: 2048, alt: "Number 18 carrot and chocolate cake with cream cheese frosting", categories: ["All", "Cakes", "Number Cakes", "Birthdays"] },
  { src: "/images/gallery/IMG_1890.jpg", width: 600, height: 800, alt: "Navy and white cupcakes", categories: ["All", "Cupcakes", "Custom Orders"] },
  { src: "/images/gallery/IMG_1741.jpg", width: 800, height: 600, alt: "Pink cupcakes variety", categories: ["All", "Cupcakes", "Birthdays"] },
  { src: "/images/gallery/IMG_1887.jpg", width: 591, height: 800, alt: "Red and white cupcakes in box", categories: ["All", "Cupcakes", "Birthdays"] },
  { src: "/images/gallery/IMG_1899.jpg", width: 600, height: 800, alt: "Orange and cream cupcakes", categories: ["All", "Cupcakes"] },
  { src: "/images/gallery/cake-oreo-drip.jpg", width: 1536, height: 2048, alt: "Oreo cookies and cream drip cake with chocolate ganache", categories: ["All", "Cakes", "Birthdays", "Custom Orders"] },
  { src: "/images/gallery/IMG_1752.jpg", width: 800, height: 600, alt: "Pink assorted cupcakes", categories: ["All", "Cupcakes", "Baby Showers"] },
  { src: "/images/gallery/IMG_1893.jpg", width: 600, height: 800, alt: "Navy blue cupcakes close-up", categories: ["All", "Cupcakes", "Custom Orders"] },
  { src: "/images/gallery/IMG_1903.jpg", width: 600, height: 800, alt: "Gold detailed cupcakes", categories: ["All", "Cupcakes"] },
];

const categories: Category[] = [
  "All",
  "Cupcakes",
  "Cakes",
  "Number Cakes",
  "Dessert Boxes",
  "Birthdays",
  "Baby Showers",
  "Anniversaries",
  "Custom Orders",
];

// Masonry placement: each image goes into the currently shortest column, so
// images read left-to-right in list order (CSS columns would fill top-to-bottom
// instead, putting far-apart list items side by side).
function toColumns(images: GalleryImage[], count: number): GalleryImage[][] {
  const columns: GalleryImage[][] = Array.from({ length: count }, () => []);
  const heights = new Array(count).fill(0);
  for (const image of images) {
    const shortest = heights.indexOf(Math.min(...heights));
    columns[shortest].push(image);
    heights[shortest] += image.height / image.width;
  }
  return columns;
}

export default function GalleryClient() {
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [lightboxImage, setLightboxImage] = useState<GalleryImage | null>(null);

  // Close the lightbox on Escape, and lock body scroll while it's open.
  useEffect(() => {
    if (!lightboxImage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxImage(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [lightboxImage]);

  const filteredImages = galleryImages.filter((img) =>
    img.categories.includes(activeCategory)
  );

  return (
    <>
      {/* Page Header */}
      <section className="bg-light-pink py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-serif text-3xl sm:text-4xl tracking-wider text-dark mb-4">
            GALLERY
          </h1>
          <div className="w-16 h-0.5 bg-gold mx-auto mb-6" />
          <p className="text-dark/60 text-lg">
            Browse our latest creations and find inspiration for your next order.
          </p>
        </div>
      </section>

      {/* Gallery */}
      <section className="py-12 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Filters */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === category
                    ? "bg-primary text-white"
                    : "bg-white text-dark/60 hover:text-primary hover:bg-light-pink"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Image Grid */}
          {filteredImages.length > 0 ? (
            <>
              {/* One layout per breakpoint so the masonry fills row by row
                  (keeps the spread-out ordering above). Hidden layouts don't
                  load their images, since next/image lazy-loads. */}
              {([
                [2, "grid md:hidden"],
                [3, "hidden md:grid lg:hidden"],
                [4, "hidden lg:grid"],
              ] as const).map(([count, visibility]) => (
                <div
                  key={count}
                  className={`${visibility} gap-4 items-start`}
                  style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
                >
                  {toColumns(filteredImages, count).map((column, i) => (
                    <div key={i} className="flex flex-col gap-4">
                      {column.map((image) => (
                        <button
                          key={image.src}
                          onClick={() => setLightboxImage(image)}
                          className="gallery-item block w-full rounded-xl overflow-hidden cursor-pointer"
                        >
                          <Image
                            src={image.src}
                            alt={image.alt}
                            width={image.width}
                            height={image.height}
                            className="w-full h-auto"
                            style={{ aspectRatio: `${image.width} / ${image.height}` }}
                            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          />
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </>
          ) : (
            <div className="text-center py-20">
              <p className="text-dark/40 text-lg">
                No images in this category yet. Check back soon!
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      {lightboxImage && (
        <div
          className="lightbox-overlay fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.alt}
        >
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 text-white/80 hover:text-white z-10"
            aria-label="Close lightbox"
          >
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="max-w-4xl max-h-[90vh] relative" onClick={(e) => e.stopPropagation()}>
            <Image
              src={lightboxImage.src}
              alt={lightboxImage.alt}
              width={lightboxImage.width}
              height={lightboxImage.height}
              className="max-h-[90vh] w-auto object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </>
  );
}
