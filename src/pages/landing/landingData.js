export const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=2000&q=85",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=2000&q=85",
];

export const HERO_TABS = [
  { value: "", label: "All Homes" },
  { value: "2", label: "Buy" },
  { value: "1", label: "Rent" },
];

export const ACTION_CARDS = [
  {
    artKey: "buy",
    chip: "For Sale",
    title: "Buy a home",
    text: "Find your place with an immersive photo experience and the most verified listings across Nigeria.",
    cta: "Browse homes",
    to: "/listings?type=2",
    tint: "#dcfce7",
    accent: "#16a34a",
  },
  {
    artKey: "rent",
    chip: "For Rent",
    title: "Rent a home",
    text: "Explore apartments, flats, and duplexes to rent with upfront pricing, photos, and map locations.",
    cta: "Find rentals",
    to: "/listings?type=1",
    tint: "#dbeafe",
    accent: "#1e40af",
  },
  {
    artKey: "list",
    chip: "Owners & Agents",
    title: "List a property",
    text: "Publish your property in minutes with exact map pin placement, photos, and video tours.",
    cta: "Post a listing",
    to: "/create-listing",
    tint: "#fef3c7",
    accent: "#b45309",
  },
];

export const EXPLORE_CITIES = [
  {
    city: "Lagos",
    subtitle: "Lekki, Ikoyi, Victoria Island & Ikeja",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=700&q=80",
  },
  {
    city: "Abuja",
    subtitle: "Maitama, Wuse II, Gwarinpa & Asokoro",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=700&q=80",
  },
  {
    city: "Port Harcourt",
    subtitle: "New GRA, Old GRA & Peter Odili",
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=700&q=80",
  },
  {
    city: "Ibadan",
    subtitle: "Bodija, Jericho & Akobo",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=700&q=80",
  },
  {
    city: "Enugu",
    subtitle: "Independence Layout & New Haven",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=700&q=80",
  },
  {
    city: "Kano",
    subtitle: "Nassarawa GRA & Tarauni",
    image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=700&q=80",
  },
];

export const FALLBACK_PREVIEWS = [
  {
    id: "preview-1",
    isPreview: true,
    cover_image_url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    tag: 3,
    price: 185000000,
    type: 2,
    bedrooms: 5,
    bathrooms: 5,
    title: "Contemporary 5-Bedroom Duplex",
    address: "Lekki Phase 1, Lagos",
    swimming_pool: true,
  },
  {
    id: "preview-2",
    isPreview: true,
    cover_image_url: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80",
    tag: 1,
    price: 4500000,
    type: 1,
    bedrooms: 3,
    bathrooms: 3,
    title: "Modern 3-Bedroom Apartment",
    address: "Maitama, Abuja",
    swimming_pool: false,
  },
  {
    id: "preview-3",
    isPreview: true,
    cover_image_url: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800&q=80",
    tag: 2,
    price: 95000000,
    type: 2,
    bedrooms: 4,
    bathrooms: 4,
    title: "4-Bedroom Terrace with Pool",
    address: "GRA Phase 2, Port Harcourt",
    swimming_pool: true,
  },
  {
    id: "preview-4",
    isPreview: true,
    cover_image_url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
    tag: null,
    price: 2800000,
    type: 1,
    bedrooms: 2,
    bathrooms: 2,
    title: "Cosy 2-Bedroom Flat",
    address: "Ikeja GRA, Lagos",
    swimming_pool: false,
  },
];
