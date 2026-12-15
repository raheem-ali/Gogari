import type { MetadataRoute } from "next";
import { categories, products, sellers } from "@/lib/gogari/data";

// Set NEXT_PUBLIC_SITE_URL to the real domain when the site goes live.
const BASE = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/explore",
    "/category",
    "/brand",
    "/become-a-seller",
    ...categories.map((c) => `/explore?category=${c.slug}`),
    ...sellers.map((s) => `/brand/${s.slug}`),
    ...products.map((p) => `/product/${p.slug}`),
  ].map((u) => ({ url: BASE + u }));
}
