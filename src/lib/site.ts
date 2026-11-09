// Site-wide constants shared by metadata, JSON-LD and the service pages.

export const siteUrl = "https://itszodelicious.com.au";
export const siteName = "It's Zo Delicious";
export const businessId = `${siteUrl}/#bakery`;

// Northern Beaches suburbs Zoe delivers to (delivery fees may apply by location).
// Used for the delivery page and the `areaServed` JSON-LD.
export const deliverySuburbs = {
  "Manly & Lower Beaches": [
    "Manly",
    "Fairlight",
    "Balgowlah",
    "Seaforth",
    "Clontarf",
    "Freshwater",
    "Queenscliff",
    "North Manly",
    "Curl Curl",
    "Manly Vale",
  ],
  "Dee Why & Surrounds": [
    "Dee Why",
    "Brookvale",
    "Cromer",
    "Collaroy",
    "Collaroy Plateau",
    "Wheeler Heights",
    "Narraweena",
    "Beacon Hill",
    "Allambie Heights",
  ],
  "Forest District": [
    "Frenchs Forest",
    "Forestville",
    "Killarney Heights",
    "Davidson",
    "Belrose",
    "Oxford Falls",
  ],
  "Narrabeen to Mona Vale": [
    "Narrabeen",
    "North Narrabeen",
    "Elanora Heights",
    "Ingleside",
    "Warriewood",
    "Mona Vale",
  ],
  "Pittwater & Upper Beaches": [
    "Bayview",
    "Church Point",
    "Newport",
    "Bilgola",
    "Avalon Beach",
    "Clareville",
    "Whale Beach",
    "Palm Beach",
  ],
};

export const allSuburbs = Object.values(deliverySuburbs).flat();
