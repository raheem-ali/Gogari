"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck, ChevronRight, Headphones, RotateCcw, Star, Truck, Wallet } from "lucide-react";
import { categories, discount, heroBanners, looks, money, products, promoTiles, sellers, sideBanners, thumb, trending, type Product } from "@/lib/gogari/data";
import { productById } from "@/lib/gogari/shop";
import { Page } from "./Shell";
import { ProductCard, RecentlyViewed, SectionHeader } from "./ui";

/** Three tall banners and two wide ones. On phones they become one swipe row. */
function Banners() {
  return (
    <section aria-label="Featured" className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pt-4 lg:grid lg:grid-cols-[1fr_1fr_1fr_1.45fr] lg:overflow-visible">
      {heroBanners.map((b, i) => (
        <Link key={b.title} href={b.href} style={{ background: b.bg }} className="group relative flex h-[300px] w-[78%] shrink-0 snap-center flex-col overflow-hidden rounded-lg text-white sm:w-[45%] lg:h-[430px] lg:w-auto">
          <img src={b.image} alt="" fetchPriority={i === 0 ? "high" : "auto"} className="absolute inset-0 h-full w-full object-cover object-[50%_25%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
          <div className="relative mt-auto p-4 lg:p-5">
            <p className="text-[26px] font-bold leading-tight tracking-tight lg:text-[30px]">{b.title}</p>
            <p className="mt-1 text-[14px] text-white/90">{b.copy}</p>
            <span className="mt-3 inline-flex min-h-9 items-center rounded-lg bg-gg-lime px-3.5 text-[13px] font-semibold text-gg-obsidian">{b.cta}</span>
          </div>
        </Link>
      ))}
      <div className="contents lg:grid lg:grid-rows-2 lg:gap-3">
        {sideBanners.map((b) => (
          <Link key={b.title} href={b.href} style={{ background: b.bg }} className="relative flex h-[300px] w-[78%] shrink-0 snap-center overflow-hidden rounded-lg text-white sm:w-[45%] lg:h-auto lg:w-auto">
            <img src={b.image} alt="" className="absolute inset-y-0 right-0 h-full w-full object-cover lg:w-[58%]" />
            <div className="absolute inset-0 hidden lg:block" style={{ background: `linear-gradient(90deg, ${b.bg} 42%, transparent 78%)` }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent lg:hidden" />
            <div className="relative mt-auto p-4 lg:my-auto lg:w-[56%] lg:p-6">
              <p className="text-[24px] font-bold leading-tight tracking-tight">{b.title}</p>
              <p className="mt-1 text-[14px] text-white/90">{b.copy}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function CategoryRow() {
  return (
    <section aria-label="Categories" className="no-scrollbar mt-7 grid auto-cols-[78px] grid-flow-col grid-rows-2 gap-x-3 gap-y-4 overflow-x-auto px-4 pb-1 md:auto-cols-auto md:grid-flow-row md:grid-cols-12 md:grid-rows-1 md:overflow-visible">
      {categories.map((c) => (
        <Link key={c.slug} href={`/explore?category=${c.slug}`} className="group text-center">
          <span className="block aspect-square overflow-hidden rounded-full bg-gg-surface ring-gg-gold ring-offset-2 group-hover:ring-2">
            <img src={thumb(c.image)} alt="" className="h-full w-full object-cover object-top" />
          </span>
          <span className="mt-2 block text-[12px] font-medium leading-tight md:text-[13px]">{c.name}</span>
        </Link>
      ))}
    </section>
  );
}

/** Daily deals end at midnight on the customer's clock. The backend should send the real end time. */
export function Countdown() {
  const [left, setLeft] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const s = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
      setLeft([Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((x) => String(x).padStart(2, "0")).join(":"));
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="rounded-md bg-gg-obsidian px-2 py-1 text-[13px] font-semibold tabular-nums text-white">{left ? `Ends in ${left}` : "Ends tonight"}</span>;
}

export function DealCard({ p }: { p: Product }) {
  return (
    <Link href={`/product/${p.slug}`} className="w-[38vw] shrink-0 overflow-hidden rounded-lg bg-white sm:w-auto">
      <div className="relative">
        <img src={thumb(p.images[0])} alt="" loading="lazy" className="aspect-square w-full object-cover object-top" />
        <span className="absolute left-0 top-0 rounded-br-md bg-gg-green px-2 py-1 text-[12px] font-bold text-white">{discount(p)}% off</span>
      </div>
      <div className="min-w-0 p-2.5">
        <p className="truncate text-[13px]">{p.name}</p>
        <p className="mt-0.5 text-[16px] font-bold">{money(p.price)} <span className="text-[12px] font-normal text-gg-muted line-through">{p.compareAt?.toLocaleString("en-US")}</span></p>
      </div>
    </Link>
  );
}

function MoreReasons() {
  const deals = products.filter((p) => p.flash && p.stock > 0).sort((a, b) => discount(b) - discount(a)).slice(0, 6);
  return (
    <section className="mt-9 grid grid-cols-1 gap-4 px-4 lg:grid-cols-[1fr_1.35fr]">
      <div className="grid grid-cols-2 grid-rows-[auto_1fr_1fr] gap-3 rounded-lg bg-gg-surface p-4">
        <h2 className="col-span-2 text-[19px] font-bold tracking-tight md:text-[22px]">More reasons to shop</h2>
        {promoTiles.map((t) => (
          <Link key={t.title} href={t.href} className="flex flex-col overflow-hidden rounded-lg bg-white">
            <img src={thumb(t.image)} alt="" loading="lazy" className="aspect-[16/10] min-h-0 w-full flex-1 object-cover object-[50%_30%]" />
            <p className="px-3 pt-2.5 text-[14px] font-semibold leading-tight md:text-[15px]">{t.title}</p>
            <p className="px-3 pb-3 text-[12px] text-gg-muted">{t.copy}</p>
          </Link>
        ))}
      </div>
      <div className="min-w-0 rounded-lg bg-gg-gold p-4">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2 className="text-[19px] font-bold tracking-tight md:text-[22px]">Today&apos;s deals</h2>
          <Countdown />
          <Link href="/explore?service=flash" className="ml-auto flex min-h-9 items-center text-[14px] font-semibold">See all <ChevronRight className="h-4 w-4" /></Link>
        </div>
        <div className="no-scrollbar -mr-4 flex gap-3 overflow-x-auto pr-4 sm:mr-0 sm:grid sm:grid-cols-3 sm:pr-0">{deals.map((p) => <DealCard key={p.id} p={p} />)}</div>
      </div>
    </section>
  );
}

export function Rail({ title, href, list }: { title: string; href: string; list: Product[] }) {
  return (
    <section className="mt-10">
      <SectionHeader title={title} href={href} />
      <div className="no-scrollbar flex items-stretch gap-3 overflow-x-auto px-4 pb-1">{list.map((p) => <ProductCard key={p.id} p={p} rail />)}</div>
    </section>
  );
}

export function Looks() {
  return (
    <section className="mt-10">
      <SectionHeader title="Shop the look" />
      <div className="grid gap-4 px-4 md:grid-cols-2">
        {looks.map((l) => {
          const items = l.products.map((id) => productById(id)).filter((p): p is Product => !!p);
          return (
            <div key={l.title} className="grid grid-cols-[1fr_1.1fr] overflow-hidden rounded-lg bg-gg-surface">
              <img src={thumb(l.image)} alt="" loading="lazy" className="aspect-[4/5] h-full w-full object-cover" />
              <div className="flex flex-col justify-center gap-3 p-4">
                <p className="text-[18px] font-bold leading-tight">{l.title}</p>
                {items.map((p) => (
                  <Link key={p.id} href={`/product/${p.slug}`} className="flex items-center gap-3 rounded-md bg-white p-2">
                    <img src={thumb(p.images[0])} alt="" loading="lazy" className="h-14 w-11 shrink-0 rounded object-cover" />
                    <span className="min-w-0"><span className="line-clamp-1 text-[13px]">{p.name}</span><b className="text-[14px]">{money(p.price)}</b></span>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Shops() {
  return (
    <section className="mt-10">
      <SectionHeader title="Top shops" href="/brand" />
      <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 lg:grid lg:grid-cols-5">
        {sellers.map((s) => {
          const items = products.filter((p) => p.seller === s.slug).slice(0, 3);
          return (
            <Link key={s.slug} href={`/brand/${s.slug}`} className="w-[230px] shrink-0 overflow-hidden rounded-lg border border-gg-border bg-white hover:shadow-md lg:w-auto">
              <div className="flex h-28 gap-px bg-gg-border">{items.map((p) => <img key={p.id} src={thumb(p.images[0])} alt="" loading="lazy" className="min-w-0 flex-1 object-cover object-top" />)}</div>
              <div className="p-3">
                <p className="flex items-center gap-1 text-[14px] font-semibold"><span className="truncate">{s.name}</span>{s.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-gg-green" aria-label="Verified shop" />}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[12px] text-gg-muted"><Star className="h-3.5 w-3.5 text-gg-green" fill="currentColor" strokeWidth={0} /><b className="text-gg-ink">{s.rating.toFixed(1)}</b> · {s.city}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function Promises() {
  const items = [
    { Icon: Truck, a: "City delivery", b: "Charge set by each shop" },
    { Icon: RotateCcw, a: "7 day returns", b: "Unworn, with tags" },
    { Icon: Wallet, a: "Pay on delivery", b: "Cash or card" },
    { Icon: Headphones, a: "Support", b: "By email" },
  ];
  return (
    <section className="mt-10 grid grid-cols-2 gap-y-5 px-4 md:grid-cols-4">
      {items.map(({ Icon, a, b }) => (
        <div key={a} className="flex items-center gap-3"><Icon className="h-7 w-7 shrink-0" strokeWidth={1.5} /><p className="text-[14px] font-semibold leading-tight">{a}<span className="mt-0.5 block text-[12px] font-normal text-gg-muted">{b}</span></p></div>
      ))}
    </section>
  );
}

export function SellStrip() {
  return (
    <section className="mx-4 mt-10 flex flex-col gap-4 rounded-lg bg-gg-olive p-6 text-white md:flex-row md:items-center md:p-8">
      <div className="flex-1"><p className="text-[22px] font-bold leading-tight tracking-tight">Have a menswear shop? Sell on Gogari</p><p className="mt-1 text-[14px] text-white/85">List your products, set delivery charges for each city, and get every order by email.</p></div>
      <Link href="/become-a-seller" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-gg-lime px-5 text-[14px] font-semibold text-gg-obsidian">Open a shop</Link>
    </section>
  );
}

export default function Home() {
  const pick = trending.map((id) => productById(id)).filter((p): p is Product => !!p);
  const fresh = products.filter((p) => p.newArrival && !pick.includes(p) && p.category !== "eastern-wear").sort((a, b) => b.createdAt - a.createdAt).slice(0, 12);
  const trad = products.filter((p) => p.category === "eastern-wear").sort((a, b) => b.sold - a.sold);
  const shown = new Set([...pick, ...fresh, ...trad].map((p) => p.id));
  const rest = products.filter((p) => !shown.has(p.id) && p.stock > 0);
  return (
    <Page flush>
      <Banners />
      <CategoryRow />
      <MoreReasons />
      <RecentlyViewed />
      <Rail title="Best picks for you" href="/explore?sort=sold" list={pick} />
      <Rail title="New this week" href="/explore?service=new" list={fresh} />
      <Looks />
      <Rail title="Kurtas and kameez shalwar" href="/explore?category=eastern-wear" list={trad} />
      <Shops />
      <section className="mt-10">
        <SectionHeader title="Just for you" href="/explore" />
        <div className="grid grid-cols-2 gap-3 px-4 sm:grid-cols-3 lg:grid-cols-6">{rest.slice(0, 18).map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>
      <SellStrip />
      <Promises />
    </Page>
  );
}
