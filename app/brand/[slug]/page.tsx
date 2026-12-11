import { BrandProfile } from "@/components/gogari/Pages";
import { sellerBySlug, sellers } from "@/lib/gogari/data";

export function generateStaticParams() {
  return sellers.map((s) => ({ slug: s.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  return { title: sellerBySlug(params.slug)?.name ?? "Shop" };
}

export default function Page({ params }: { params: { slug: string } }) {
  return <BrandProfile slug={params.slug} />;
}
