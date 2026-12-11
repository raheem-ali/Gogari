"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Headphones, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { categories, collections, heroSlides, looks, money, products, sellers, trending } from "@/lib/gogari/data";
import { productById } from "@/lib/gogari/shop";
import { Page } from "./Shell";
import { ProductCard, SectionHeader } from "./ui";

function Hero() {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const onScroll = () => {
    const el = ref.current;
    if (el) setI(Math.round(el.scrollLeft / el.clientWidth));
  };
  useEffect(() => {
    const t = setInterval(() => {
      const el = ref.current;
      if (!el || document.hidden) return;
      const next = (Math.round(el.scrollLeft / el.clientWidth) + 1) % heroSlides.length;
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    }, 6500);
    return () => clearInterval(t);
  }, []);
  return (
    <section aria-label="Featured" className="px-4">
      <div ref={ref} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-xl">
        {heroSlides.map((s, k) => (
          <Link key={s.title} href={s.href} className="relative flex aspect-[4/4.2] w-full shrink-0 snap-center overflow-hidden bg-gg-obsidian sm:aspect-[16/9] md:aspect-[21/8]">
            <img src={s.image} alt="" fetchPriority={k === 0 ? "high" : "auto"} className="absolute inset-0 h-full w-full object-cover object-[50%_25%] md:left-auto md:right-0 md:w-[48%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent md:bg-gradient-to-r md:from-gg-obsidian md:from-[52%] md:via-gg-obsidian/60 md:via-[60%] md:to-transparent" />
            <div className="relative z-10 mt-auto flex flex-col p-5 text-white md:my-auto md:w-[52%] md:p-12">
              <p className="text-[11px] font-medium tracking-[.32em] text-gg-gold md:text-[12px]">{s.kicker}</p>
              <h1 className="mt-2 whitespace-pre-line font-serif text-[34px] font-medium leading-[1.02] sm:text-[44px] md:text-[60px]">{s.title}</h1>
              <p className="mt-2 max-w-sm text-[14px] text-white/80 md:text-[16px]">{s.copy}</p>
              <span className="mt-4 inline-flex h-12 w-fit items-center gap-2 rounded-lg bg-white px-5 text-[15px] font-medium text-gg-obsidian">
                Shop Now <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-3 flex justify-center gap-2" aria-hidden>
        {heroSlides.map((_, k) => (
          <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-gg-obsidian" : "w-1.5 bg-gg-border"}`} />
        ))}
      </div>
    </section>
  );
}

function Categories() {
  return (
    <section className="mt-8">
      <SectionHeader title="Shop by Category" href="/explore" />
      <div className="grid grid-cols-4 gap-x-3 gap-y-4 px-4 md:grid-cols-8">
        {categories.map((c) => (
          <Link key={c.slug} href={`/explore?category=${c.slug}`} className="group text-center">
            <div className="aspect-square overflow-hidden rounded-lg bg-gg-stone">
              <img src={c.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            </div>
            <p className="mt-1.5 text-[12px] leading-tight text-gg-ink md:text-[13px]">{c.name}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function NewArrivals() {
  const list = products.filter((p) => p.newArrival).sort((a, b) => b.createdAt - a.createdAt);
  return (
    <section className="mt-9">
      <SectionHeader title="New Arrivals" href="/explore?sort=new" />
      <div className="no-scrollbar flex gap-3 overflow-x-auto px-4">
        {list.map((p) => (
          <ProductCard key={p.id} p={p} rail />
        ))}
      </div>
    </section>
  );
}

function Editorial() {
  return (
    <section className="mt-9 grid gap-3 px-4 md:grid-cols-3">
      {collections.map((c) => (
        <Link key={c.slug} href={`/explore?collection=${c.slug}`} className="group relative flex aspect-[16/10] overflow-hidden rounded-xl bg-gg-olive md:aspect-[4/5]">
          <img src={c.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[50%_30%] opacity-90 transition duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-gg-olive/90 via-gg-olive/10 to-transparent" />
          <div className="relative mt-auto p-5 text-white">
            <p className="font-serif text-[28px] font-medium leading-none">{c.name}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-white/85">Explore the collection <ArrowRight className="h-4 w-4" /></p>
          </div>
        </Link>
      ))}
    </section>
  );
}

function Trending() {
  const list = trending.map((id) => productById(id)).filter((p): p is NonNullable<typeof p> => !!p);
  return (
    <section className="mt-9">
      <SectionHeader title="Trending Now" href="/explore" />
      <div className="grid grid-cols-2 gap-3 px-4 md:grid-cols-3 lg:grid-cols-6">
        {list.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
    </section>
  );
}

function ShopTheLook() {
  return (
    <section className="mt-9">
      <SectionHeader title="Shop the Look" />
      <div className="grid gap-4 px-4 md:grid-cols-2">
        {looks.map((l) => {
          const items = l.products.map((id) => productById(id)).filter((p): p is NonNullable<typeof p> => !!p);
          return (
            <div key={l.title} className="grid grid-cols-[1.1fr_1fr] overflow-hidden rounded-xl border border-gg-border bg-white">
              <img src={l.image} alt="" loading="lazy" className="aspect-[4/5] h-full w-full object-cover" />
              <div className="flex flex-col p-4">
                <p className="font-serif text-[22px] font-medium leading-tight">{l.title}</p>
                <ul className="mt-3 flex-1 space-y-3">
                  {items.map((p) => (
                    <li key={p.id}>
                      <Link href={`/product/${p.slug}`} className="flex items-center gap-2.5">
                        <img src={p.images[0]} alt="" loading="lazy" className="h-14 w-11 shrink-0 rounded-md object-cover" />
                        <span className="min-w-0">
                          <span className="line-clamp-2 text-[13px] leading-tight">{p.name}</span>
                          <span className="text-[13px] font-semibold">{money(p.price)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[12px] text-gg-muted">{items.length} pieces · tap to view</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function CuratedStores() {
  return (
    <section className="mt-9">
      <SectionHeader title="Curated Stores" href="/brand" />
      <div className="no-scrollbar flex gap-3 overflow-x-auto px-4">
        {sellers.map((s) => (
          <Link key={s.slug} href={`/brand/${s.slug}`} className="flex w-[150px] shrink-0 flex-col items-center rounded-xl border border-gg-border bg-white px-3 py-4 text-center hover:border-gg-gold md:w-[190px]">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-gg-obsidian font-serif text-[24px] text-white">{s.name[0]}</span>
            <span className="mt-2 text-[12px] font-semibold tracking-[.14em]">{s.logoText}</span>
            <span className="mt-0.5 text-[12px] text-gg-muted">{s.city}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function TrustStrip() {
  const items = [
    { Icon: Truck, a: "Delivery", b: "set by each store" },
    { Icon: RotateCcw, a: "Easy", b: "returns" },
    { Icon: ShieldCheck, a: "Pay on", b: "delivery" },
    { Icon: Headphones, a: "Real", b: "support" },
  ];
  return (
    <section className="mt-9 px-4">
      <div className="grid grid-cols-4 divide-x divide-gg-border rounded-xl border border-gg-border bg-white py-3">
        {items.map(({ Icon, a, b }) => (
          <div key={a} className="flex flex-col items-center gap-1 px-1 text-center sm:flex-row sm:justify-center sm:gap-2 sm:text-left">
            <Icon className="h-6 w-6 shrink-0 text-gg-obsidian" strokeWidth={1.4} />
            <p className="text-[11px] leading-tight text-gg-ink">{a}<br />{b}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <Page>
      <Hero />
      <Categories />
      <NewArrivals />
      <Editorial />
      <Trending />
      <ShopTheLook />
      <CuratedStores />
      <TrustStrip />
    </Page>
  );
}
