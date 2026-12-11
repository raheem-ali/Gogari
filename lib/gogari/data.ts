// Sample catalogue for the frontend (no backend yet).
// All products, prices and shop names are illustrative. Replace with the real
// API (products, sellers, homepage content) when the backend is ready.

export const CURRENCY = "PKR";
export const money = (n: number) => `${CURRENCY} ${n.toLocaleString("en-US")}`;

import type { DeliverySettings } from "./delivery";

const img = (f: string) => `/gogari/${f}`;

export type Category = { slug: string; name: string; image: string };
export type Occasion = { slug: string; name: string; icon: string };
export type Collection = { slug: string; name: string; image: string };
export type Seller = {
  slug: string;
  name: string;
  city: string;
  about: string;
  /** Orders for this shop are emailed here by the backend. */
  orderEmail: string;
  logoText: string;
  /** Set by the seller: charge per city. */
  delivery: DeliverySettings;
};
export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAt?: number;
  images: string[];
  category: string;
  occasions: string[];
  collection?: string;
  seller: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  stock: number;
  fabric: string;
  description: string;
  newArrival?: boolean;
  createdAt: number;
};

export const categories: Category[] = [
  { slug: "shirts", name: "Shirts", image: img("cat-shirts.jpg") },
  { slug: "t-shirts", name: "T-Shirts", image: img("cat-tees.jpg") },
  { slug: "trousers", name: "Trousers", image: img("cat-trousers.jpg") },
  { slug: "jeans", name: "Jeans", image: img("cat-jeans.jpg") },
  { slug: "outerwear", name: "Outerwear", image: img("cat-outerwear.jpg") },
  { slug: "traditional", name: "Traditional Wear", image: img("cat-traditional.jpg") },
  { slug: "footwear", name: "Footwear", image: img("cat-footwear.jpg") },
  { slug: "accessories", name: "Accessories", image: img("cat-accessories.jpg") },
];

export const occasions: Occasion[] = [
  { slug: "everyday", name: "Everyday", icon: "calendar" },
  { slug: "office", name: "Office", icon: "briefcase" },
  { slug: "eid", name: "Eid & Festive", icon: "party" },
  { slug: "weekend", name: "Weekend", icon: "palm" },
  { slug: "wedding", name: "Wedding", icon: "rings" },
  { slug: "gifting", name: "Gifting", icon: "gift" },
];

export const collections: Collection[] = [
  { slug: "eid-edit", name: "The Eid Edit", image: img("p-navy-sit.jpg") },
  { slug: "office-essentials", name: "Office Essentials", image: img("p-oxford.jpg") },
  { slug: "winter-layers", name: "Winter Layers", image: img("p-puffer.jpg") },
];

export const sellers: Seller[] = [
  { slug: "darzi-and-co", name: "Darzi & Co.", city: "Lahore", logoText: "DARZI & CO.", orderEmail: "orders@darzi-and-co.example", about: "Tailored shirts and trousers cut in Lahore, in small runs.", delivery: { rates: { Lahore: 150, Faisalabad: 250, Sialkot: 250, Islamabad: 300, Rawalpindi: 300, Karachi: 400 }, otherCities: 400, freeFrom: 12000, days: "3–5 days" } },
  { slug: "karigar-studio", name: "Karigar Studio", city: "Karachi", logoText: "KARIGAR", orderEmail: "orders@karigar-studio.example", about: "Kurtas and kameez shalwar with quiet, hand-finished details.", delivery: { rates: { Karachi: 200, Hyderabad: 300, Lahore: 350, Islamabad: 400, Rawalpindi: 400 }, otherCities: 450, freeFrom: 10000, days: "2–4 days" } },
  { slug: "northline", name: "Northline Outfitters", city: "Islamabad", logoText: "NORTHLINE", orderEmail: "orders@northline.example", about: "Jackets and layers made for northern winters.", delivery: { rates: { Islamabad: 150, Rawalpindi: 150, Peshawar: 300, Lahore: 300, Karachi: 450 }, otherCities: null, freeFrom: 15000, days: "2–5 days" } },
  { slug: "atlas-denim", name: "Atlas Denim", city: "Faisalabad", logoText: "ATLAS DENIM", orderEmail: "orders@atlas-denim.example", about: "Jeans, tees and denim jackets from a Faisalabad mill.", delivery: { rates: { Faisalabad: 0, Lahore: 200, Multan: 250, Karachi: 400, Quetta: null }, otherCities: 350, days: "3–6 days" } },
  { slug: "stride-leather", name: "Stride Leather", city: "Sialkot", logoText: "STRIDE", orderEmail: "orders@stride-leather.example", about: "Hand-lasted leather shoes and boots from Sialkot.", delivery: { rates: { Sialkot: 0, Lahore: 200, Islamabad: 250, Karachi: 350 }, otherCities: 350, days: "4–6 days" } },
];

const S = ["S", "M", "L", "XL", "XXL"];
const W = ["30", "32", "34", "36", "38"];
const F = ["40", "41", "42", "43", "44", "45"];
const day = 86_400_000;
const T = Date.UTC(2026, 11, 10);

export const products: Product[] = [
  { id: "m1", slug: "white-oxford-shirt", name: "White Oxford Shirt", price: 4200, images: [img("p-oxford.jpg"), img("cat-shirts.jpg")], category: "shirts", occasions: ["office", "everyday"], collection: "office-essentials", seller: "darzi-and-co", sizes: S, colors: [{ name: "White", hex: "#F4F2EC" }, { name: "Sky", hex: "#BCD0E3" }], stock: 14, fabric: "100% cotton oxford", description: "A crisp oxford shirt with a button-down collar and a regular fit. Wears well tucked or untucked.", newArrival: true, createdAt: T },
  { id: "m2", slug: "essential-crew-tee", name: "Essential Crew Tee", price: 1800, compareAt: 2400, images: [img("p-tee.jpg"), img("cat-tees.jpg")], category: "t-shirts", occasions: ["everyday", "weekend"], seller: "atlas-denim", sizes: S, colors: [{ name: "White", hex: "#F5F5F2" }, { name: "Black", hex: "#1B1B1B" }], stock: 40, fabric: "Combed cotton jersey", description: "A heavyweight crew neck tee that keeps its shape after washing.", newArrival: true, createdAt: T - day },
  { id: "m3", slug: "pleated-chino-trousers", name: "Pleated Chino Trousers", price: 4800, images: [img("p-chino.jpg"), img("cat-trousers.jpg")], category: "trousers", occasions: ["office", "weekend"], collection: "office-essentials", seller: "darzi-and-co", sizes: W, colors: [{ name: "Stone", hex: "#C7B49A" }], stock: 9, fabric: "Cotton twill", description: "Single-pleat chinos with a relaxed leg and a clean hem.", newArrival: true, createdAt: T - 2 * day },
  { id: "m4", slug: "slim-indigo-jeans", name: "Slim Indigo Jeans", price: 5200, images: [img("p-jeans.jpg"), img("cat-jeans.jpg")], category: "jeans", occasions: ["everyday", "weekend"], seller: "atlas-denim", sizes: W, colors: [{ name: "Mid Blue", hex: "#5A7FA6" }], stock: 18, fabric: "Stretch denim", description: "Slim through the thigh with a tapered leg. Light stretch for all-day wear.", createdAt: T - 6 * day },
  { id: "m5", slug: "leather-biker-jacket", name: "Leather Biker Jacket", price: 24000, compareAt: 28000, images: [img("p-biker.jpg"), img("cat-outerwear.jpg")], category: "outerwear", occasions: ["weekend"], collection: "winter-layers", seller: "northline", sizes: S, colors: [{ name: "Black", hex: "#1A1716" }], stock: 3, fabric: "Lambskin leather", description: "A classic biker jacket in soft lambskin with an asymmetric zip.", newArrival: true, createdAt: T - 3 * day },
  { id: "m6", slug: "olive-kurta-shalwar", name: "Olive Kurta Shalwar", price: 7800, images: [img("p-olive-kurta.jpg"), img("cat-traditional.jpg")], category: "traditional", occasions: ["eid", "everyday"], collection: "eid-edit", seller: "karigar-studio", sizes: S, colors: [{ name: "Olive", hex: "#6E6A3E" }], stock: 11, fabric: "Wash and wear", description: "Olive kurta with a band collar and matching shalwar.", newArrival: true, createdAt: T - day },
  { id: "m7", slug: "navy-kameez-shalwar", name: "Navy Kameez Shalwar", price: 8400, images: [img("p-navy-kameez.jpg"), img("p-navy-sit.jpg")], category: "traditional", occasions: ["eid", "wedding", "gifting"], collection: "eid-edit", seller: "karigar-studio", sizes: S, colors: [{ name: "Navy", hex: "#1F2C55" }], stock: 7, fabric: "Cotton blend", description: "Deep navy kameez shalwar with a collar and cuffs. Smart for Eid and family events.", newArrival: true, createdAt: T - 2 * day },
  { id: "m8", slug: "beige-cotton-kurta", name: "Beige Cotton Kurta", price: 6200, images: [img("p-beige-kurta.jpg")], category: "traditional", occasions: ["eid", "everyday"], collection: "eid-edit", seller: "karigar-studio", sizes: S, colors: [{ name: "Beige", hex: "#D7C3A0" }], stock: 0, fabric: "Cotton", description: "Light cotton kurta in beige with a mandarin collar.", createdAt: T - 10 * day },
  { id: "m9", slug: "denim-trucker-jacket", name: "Denim Trucker Jacket", price: 7600, images: [img("p-trucker.jpg"), img("p-denim.jpg")], category: "outerwear", occasions: ["weekend", "everyday"], seller: "atlas-denim", sizes: S, colors: [{ name: "Light Wash", hex: "#8FB0CF" }], stock: 12, fabric: "Rigid denim", description: "A light-wash trucker jacket with chest pockets. Layers over tees and knits.", createdAt: T - 8 * day },
  { id: "m10", slug: "camp-collar-shirt", name: "Camp Collar Shirt", price: 3600, images: [img("p-camp.jpg")], category: "shirts", occasions: ["weekend"], seller: "darzi-and-co", sizes: S, colors: [{ name: "White Print", hex: "#EFECE6" }], stock: 10, fabric: "Viscose", description: "Short-sleeve camp collar shirt with a small chest print. Boxy fit.", createdAt: T - 12 * day },
  { id: "m11", slug: "quilted-puffer-jacket", name: "Quilted Puffer Jacket", price: 12500, images: [img("p-puffer.jpg")], category: "outerwear", occasions: ["everyday"], collection: "winter-layers", seller: "northline", sizes: S, colors: [{ name: "Slate Blue", hex: "#7D8FB8" }], stock: 6, fabric: "Nylon shell, synthetic fill", description: "Warm, light puffer with a high collar and zip pockets.", newArrival: true, createdAt: T - 4 * day },
  { id: "m12", slug: "linen-half-sleeve-shirt", name: "Linen Half-Sleeve Shirt", price: 3900, images: [img("p-linen.jpg")], category: "shirts", occasions: ["weekend", "everyday"], seller: "darzi-and-co", sizes: S, colors: [{ name: "Grey", hex: "#B7B4AE" }], stock: 13, fabric: "Linen blend", description: "Breathable linen-blend shirt for warm days.", createdAt: T - 9 * day },
  { id: "m13", slug: "brown-leather-boots", name: "Brown Leather Boots", price: 11800, images: [img("p-chelsea.jpg")], category: "footwear", occasions: ["weekend", "everyday"], collection: "winter-layers", seller: "stride-leather", sizes: F, colors: [{ name: "Brown", hex: "#5B3A26" }], stock: 8, fabric: "Full-grain leather, rubber sole", description: "Lace-up leather boots with a grippy rubber sole.", createdAt: T - 5 * day },
  { id: "m14", slug: "suede-penny-loafers", name: "Suede Penny Loafers", price: 8900, images: [img("p-loafer.jpg"), img("cat-footwear.jpg")], category: "footwear", occasions: ["office", "wedding", "gifting"], seller: "stride-leather", sizes: F, colors: [{ name: "Tan", hex: "#8A5A3A" }, { name: "Black", hex: "#151515" }], stock: 10, fabric: "Suede and leather", description: "Hand-stitched penny loafers. Leather lining and sole.", newArrival: true, createdAt: T - 2 * day },
  { id: "m15", slug: "white-band-collar-shirt", name: "White Band-Collar Shirt", price: 4400, images: [img("p-mandarin.jpg")], category: "shirts", occasions: ["office", "eid"], seller: "darzi-and-co", sizes: S, colors: [{ name: "White", hex: "#F4F2EC" }], stock: 9, fabric: "Cotton poplin", description: "Band collar shirt in white poplin. Pairs with trousers or shalwar.", createdAt: T - 7 * day },
  { id: "m16", slug: "black-leather-derbies", name: "Black Leather Derbies", price: 9800, images: [img("p-derby.jpg")], category: "footwear", occasions: ["office", "wedding"], collection: "office-essentials", seller: "stride-leather", sizes: F, colors: [{ name: "Black", hex: "#141414" }], stock: 5, fabric: "Polished calf leather", description: "Plain-toe derbies in polished leather for office and formal wear.", createdAt: T - 11 * day },
  { id: "m17", slug: "leather-belt-set", name: "Leather Belt Set", price: 2900, images: [img("cat-accessories.jpg")], category: "accessories", occasions: ["gifting", "office"], seller: "stride-leather", sizes: ["32", "34", "36", "38"], colors: [{ name: "Dark Brown", hex: "#3E2A1E" }], stock: 20, fabric: "Leather", description: "Reversible leather belt with a brushed buckle. Gift boxed.", createdAt: T - 13 * day },
];

/** Trending: picked by the team for now; later from sales data. */
export const trending = ["m5", "m7", "m14", "m1", "m11", "m4"];

/** Shop the Look: a photo plus the pieces in it. */
export const looks = [
  { title: "Eid, Done Simply", image: img("look-2.jpg"), products: ["m7", "m14"] },
  { title: "Office Ready", image: img("look-1.jpg"), products: ["m1", "m3", "m16"] },
];

export const heroSlides = [
  { kicker: "NEW SEASON", title: "The Modern Man's\nWardrobe", copy: "Shirts, layers and shoes from independent stores.", image: img("hero-1.jpg"), href: "/explore?sort=new" },
  { kicker: "THE EID EDIT", title: "Dressed for\nEid", copy: "Kurtas and kameez shalwar with quiet details.", image: img("hero-2.jpg"), href: "/explore?collection=eid-edit" },
  { kicker: "OFFICE ESSENTIALS", title: "Sharp, Not\nStiff", copy: "Oxford shirts, chinos and derbies.", image: img("hero-3.jpg"), href: "/explore?collection=office-essentials" },
];

export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);
export const sellerBySlug = (slug: string) => sellers.find((s) => s.slug === slug);
export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);
