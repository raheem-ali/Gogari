"use client";

// Second home page (/home-2): sliding banner, white header, black category bar.
// Product sections are shared with Home.tsx.

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { discount, homeSlides, products, promoTiles, sideBanners, thumb, trending, type Product } from "@/lib/gogari/data";
import { productById } from "@/lib/gogari/shop";
import { CategoryRow, Countdown, DealCard, Looks, Promises, Rail, SellStrip, Shops } from "./Home";
import { Page } from "./Shell";
import { ProductCard, RecentlyViewed, SectionHeader } from "./ui";

const SLIDE_MS = 5000;

/**
 * Sliding banner. Swipe, arrows, dots, or it moves by itself.
 * A copy of the first slide sits at the end, so the last slide moves on to the
 * first one without running backwards.
 */
function Carousel() {
  const n = homeSlides.length;
  const track = useRef<HTMLDivElement>(null);
  const settle = useRef<ReturnType<typeof setTimeout>>();
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false);

  const place = () => (track.current ? Math.round(track.current.scrollLeft / track.current.clientWidth) : 0);
  const go = useCallback((i: number, smooth = true) => {
    const t = track.current;
    if (t) t.scrollTo({ left: i * t.clientWidth, behavior: smooth ? "smooth" : "instant" });
  }, []);
  const next = useCallback(() => go(place() + 1), [go]);
  const prev = () => {
    if (place() > 0) return go(place() - 1);
    go(n, false); // the copy looks the same as the first slide
    requestAnimationFrame(() => go(n - 1));
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    return () => clearTimeout(settle.current);
  }, []);
  useEffect(() => {
    if (!playing || hold) return;
    const t = setInterval(() => { if (!document.hidden) next(); }, SLIDE_MS);
    return () => clearInterval(t);
    // `at` restarts the wait after a swipe or a click.
  }, [playing, hold, next, at]);

  const arrow = "absolute top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-gg-obsidian shadow-md hover:bg-gg-obsidian hover:text-white md:grid";
  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative mx-4 mt-4 overflow-hidden rounded-lg"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
        onScroll={() => {
          setAt(place() % n);
          clearTimeout(settle.current);
          settle.current = setTimeout(() => { if (place() === n) go(0, false); }, 140);
        }}
      >
        {[...homeSlides, homeSlides[0]].map((s, i) => (
          <Link
            key={i}
            href={s.href}
            aria-hidden={i % n !== at || i === n}
            tabIndex={i === at ? 0 : -1}
            style={{ background: s.bg }}
            className="relative flex h-[430px] w-full shrink-0 snap-start overflow-hidden text-white md:h-[400px] lg:h-[480px]"
          >
            <img src={s.image} alt="" fetchPriority={i === 0 ? "high" : "auto"} style={{ objectPosition: s.focus }} className="absolute inset-y-0 right-0 h-full w-full object-cover md:w-[62%]" />
            <span className="absolute inset-0 hidden md:block" style={{ background: `linear-gradient(90deg, ${s.bg} 38%, ${s.bg}00 66%)` }} />
            <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent md:hidden" />
            <span className="relative mt-auto block p-5 pb-12 md:my-auto md:w-1/2 md:py-0 md:pl-20 lg:pl-24">
              <span className="block text-[34px] font-bold leading-[1.05] tracking-tight md:text-[44px] lg:text-[56px]">{s.title}</span>
              <span className="mt-2 block text-[15px] text-white/90 md:mt-3 md:text-[17px]">{s.copy}</span>
              <span className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-gg-lime px-5 text-[14px] font-semibold text-gg-obsidian md:mt-6">{s.cta}</span>
            </span>
          </Link>
        ))}
      </div>
      <button type="button" aria-label="Previous banner" onClick={prev} className={`${arrow} left-4`}><ChevronLeft className="h-6 w-6" /></button>
      <button type="button" aria-label="Next banner" onClick={next} className={`${arrow} right-4`}><ChevronRight className="h-6 w-6" /></button>
      <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center rounded-full bg-black/45 px-2 text-white">
        {homeSlides.map((s, i) => (
          <button key={s.title} type="button" aria-label={`Banner ${i + 1}: ${s.title}`} aria-current={i === at} onClick={() => go(i)} className="grid h-7 place-items-center px-1">
            <span className={`block h-2 rounded-full transition-all ${i === at ? "w-6 bg-white" : "w-2 bg-white/55"}`} />
          </button>
        ))}
        <button type="button" aria-label={playing ? "Stop moving banners" : "Move banners"} onClick={() => setPlaying(!playing)} className="ml-1 grid h-7 w-7 place-items-center">{playing ? <Pause className="h-3.5 w-3.5" fill="currentColor" /> : <Play className="h-3.5 w-3.5" fill="currentColor" />}</button>
      </div>
    </section>
  );
}

/** Today's deals across the full width. */
function Deals() {
  const deals = products.filter((p) => p.flash && p.stock > 0).sort((a, b) => discount(b) - discount(a)).slice(0, 6);
  return (
    <section className="mx-4 mt-9 rounded-lg bg-gg-gold p-4">
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="text-[19px] font-bold tracking-tight md:text-[23px]">Today&apos;s deals</h2>
        <Countdown />
        <Link href="/explore?service=flash" className="ml-auto flex min-h-9 items-center text-[14px] font-semibold">See all <ChevronRight className="h-4 w-4" /></Link>
      </div>
      <div className="no-scrollbar -mr-4 flex gap-3 overflow-x-auto pr-4 sm:mr-0 sm:grid sm:grid-cols-3 sm:pr-0 lg:grid-cols-6">{deals.map((p) => <DealCard key={p.id} p={p} />)}</div>
    </section>
  );
}

function PromoTiles() {
  return (
    <section aria-label="Shop by" className="mt-9 grid grid-cols-2 gap-3 px-4 lg:grid-cols-4">
      {promoTiles.map((t) => (
        <Link key={t.title} href={t.href} className="overflow-hidden rounded-lg bg-gg-surface">
          <img src={thumb(t.image)} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover object-[50%_30%]" />
          <span className="block px-3 pt-2.5 text-[15px] font-semibold leading-tight">{t.title}</span>
          <span className="block px-3 pb-3 text-[12px] text-gg-muted">{t.copy}</span>
        </Link>
      ))}
    </section>
  );
}

function WideBanners() {
  return (
    <section aria-label="Featured shops" className="mt-10 grid gap-3 px-4 md:grid-cols-2">
      {sideBanners.map((b) => (
        <Link key={b.title} href={b.href} style={{ background: b.bg }} className="relative flex h-[190px] overflow-hidden rounded-lg text-white md:h-[230px]">
          <img src={b.image} alt="" loading="lazy" className="absolute inset-y-0 right-0 h-full w-[58%] object-cover" />
          <span className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${b.bg} 43%, ${b.bg}00 78%)` }} />
          <span className="relative my-auto block w-[56%] p-5 md:p-8"><span className="block text-[23px] font-bold leading-tight tracking-tight md:text-[28px]">{b.title}</span><span className="mt-1 block text-[14px] text-white/90">{b.copy}</span></span>
        </Link>
      ))}
    </section>
  );
}

export default function Home2() {
  const pick = trending.map((id) => productById(id)).filter((p): p is Product => !!p);
  const fresh = products.filter((p) => p.newArrival && !pick.includes(p)).sort((a, b) => b.createdAt - a.createdAt).slice(0, 12);
  const shoes = products.filter((p) => p.category === "footwear").sort((a, b) => b.sold - a.sold);
  const shown = new Set([...pick, ...fresh, ...shoes].map((p) => p.id));
  const rest = products.filter((p) => !shown.has(p.id) && p.stock > 0);
  return (
    <Page flush>
      <h1 className="sr-only">Gogari, men&apos;s fashion marketplace</h1>
      <Carousel />
      <CategoryRow />
      <Deals />
      <Rail title="Best picks for you" href="/explore?sort=sold" list={pick} />
      <PromoTiles />
      <RecentlyViewed />
      <Rail title="New this week" href="/explore?service=new" list={fresh} />
      <WideBanners />
      <Rail title="Shoes" href="/explore?category=footwear" list={shoes} />
      <Looks />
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
