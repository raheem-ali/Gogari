"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Heart, Home, LayoutGrid, MapPin, Package, Percent, Search, ShoppingCart, Store, Truck, User, X } from "lucide-react";
import { categories, inCategory, mainNav, money, products, sellers, thumb } from "@/lib/gogari/data";
import { CITIES, OTHER_CITY } from "@/lib/gogari/delivery";
import { useShop } from "@/lib/gogari/shop";

/** Content width shared by the header and every page. */
export const WRAP = "mx-auto w-full max-w-[1400px] px-4 lg:px-6";

const TABS = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/category", label: "Categories", Icon: LayoutGrid },
  { href: "/explore?service=sale", label: "Deals", Icon: Percent },
  { href: "/cart", label: "Cart", Icon: ShoppingCart },
  { href: "/account", label: "Account", Icon: User },
];

/** "gogari" wordmark. `light` = black text for a white header, otherwise white text for the black header. */
export function Wordmark({ className = "h-8", light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={`flex items-center ${className}`}>
      <img src={light ? "/gogari/logo-wordmark.png" : "/gogari/logo-wordmark-white.png"} alt="Gogari" className="h-full w-auto" />
    </span>
  );
}

function CountBadge({ n }: { n: number }) {
  if (!n) return null;
  return <span className="absolute -right-2 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gg-gold px-1 text-[11px] font-bold text-gg-obsidian">{n}</span>;
}

/** "Deliver to <city>" in the header. Delivery charges everywhere follow this. */
function CityButton({ className = "", light }: { className?: string; light: boolean }) {
  const { city, setCity } = useShop();
  return (
    <label className={`relative flex min-h-10 cursor-pointer items-center gap-1.5 ${light ? "text-gg-ink" : "text-white"} ${className}`}>
      <MapPin className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} />
      <span className="whitespace-nowrap text-[13px]"><span className={light ? "text-gg-muted" : "text-white/70"}>Deliver to </span><b className="font-semibold">{city}</b></span>
      <ChevronDown className="h-4 w-4 shrink-0" />
      <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="Delivery city" className="absolute inset-0 cursor-pointer text-gg-ink opacity-0">
        {[...CITIES, OTHER_CITY].map((c) => <option key={c}>{c}</option>)}
      </select>
    </label>
  );
}

/** Search with suggestions: categories, sellers and products. */
export function SearchBox({ initial = "", light = false }: { initial?: string; light?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  useEffect(() => setQ(initial), [initial]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const s = q.trim().toLowerCase();
  const hits = useMemo(() => {
    if (s.length < 2) return null;
    return {
      cats: categories.flatMap((c) => [{ name: c.name, href: `/explore?category=${c.slug}` }, ...c.subs.map((x) => ({ name: x.name, href: `/explore?category=${c.slug}&sub=${x.slug}` }))]).filter((x) => x.name.toLowerCase().includes(s)).slice(0, 4),
      shops: sellers.filter((x) => x.name.toLowerCase().includes(s)).slice(0, 2),
      items: products.filter((p) => p.name.toLowerCase().includes(s)).slice(0, 5),
    };
  }, [s]);
  const any = hits && (hits.cats.length || hits.shops.length || hits.items.length);
  const go = (href: string) => { setOpen(false); router.push(href); };

  return (
    <form
      ref={box}
      role="search"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      onSubmit={(e) => {
        e.preventDefault();
        (document.activeElement as HTMLElement | null)?.blur();
        go(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : "/explore");
      }}
      className="relative"
    >
      <div className={`flex h-11 items-center gap-2.5 rounded-lg ${light ? "bg-gg-surface ring-1 ring-gg-border" : "bg-white"} pl-3.5 pr-1 text-gg-ink focus-within:ring-2 focus-within:ring-gg-gold`}>
        <Search className="h-5 w-5 shrink-0 text-gg-muted" strokeWidth={1.9} />
        <input
          value={q}
          onFocus={() => setOpen(true)}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          placeholder="Search shirts, kurtas, watches and shops"
          aria-label="Search products"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-gg-muted"
        />
        {q && <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="grid h-9 w-9 place-items-center text-gg-muted"><X className="h-4 w-4" /></button>}
      </div>
      {open && any ? (
        <div className="absolute inset-x-0 top-[calc(100%+6px)] z-50 max-h-[70vh] overflow-y-auto rounded-lg border border-gg-border bg-white py-2 text-gg-ink shadow-xl">
          {hits!.cats.map((c) => (
            <button key={c.href} type="button" onClick={() => go(c.href)} className="flex min-h-10 w-full items-center gap-3 px-4 text-left text-[14px] hover:bg-gg-surface"><Search className="h-4 w-4 text-gg-muted" />{c.name}<span className="ml-auto text-[12px] text-gg-muted">Category</span></button>
          ))}
          {hits!.shops.map((c) => (
            <button key={c.slug} type="button" onClick={() => go(`/brand/${c.slug}`)} className="flex min-h-10 w-full items-center gap-3 px-4 text-left text-[14px] hover:bg-gg-surface"><Store className="h-4 w-4 text-gg-muted" />{c.name}<span className="ml-auto text-[12px] text-gg-muted">Shop</span></button>
          ))}
          {hits!.items.map((p) => (
            <button key={p.id} type="button" onClick={() => go(`/product/${p.slug}`)} className="flex min-h-14 w-full items-center gap-3 px-4 py-1.5 text-left text-[14px] hover:bg-gg-surface">
              <img src={thumb(p.images[0])} alt="" className="h-11 w-9 rounded object-cover" />
              <span className="min-w-0 flex-1 truncate">{p.name}</span>
              <span className="text-[13px] font-semibold">{money(p.price)}</span>
            </button>
          ))}
        </div>
      ) : null}
    </form>
  );
}

/** Strip under the header: the sheet's main menu. Category items open their sub-categories on hover. Black when the header is white. */
function CategoryStrip({ light, phone }: { light: boolean; phone: boolean }) {
  const [on, setOn] = useState<string | null>(null);
  const path = usePathname();
  useEffect(() => setOn(null), [path]);
  const item = mainNav.find((n) => n.label === on);
  const cats = item ? categories.filter((c) => item.cats.includes(c.slug)) : [];
  const top = cats.length ? products.filter((p) => cats.some((c) => inCategory(p, c.slug))).sort((a, b) => b.sold - a.sold).slice(0, cats.length > 1 ? 2 : 4) : [];
  // Hide menu items whose categories are all still too small to show (sheet rule).
  const nav = mainNav.filter((n) => !n.cats.length || n.cats.some((c) => categories.some((x) => x.slug === c)));
  return (
    <div className={`relative md:block ${phone ? "" : "hidden"} ${light ? "bg-gg-obsidian text-white" : "border-b border-gg-border bg-white"}`} onMouseLeave={() => setOn(null)}>
      <div className={`${WRAP} flex items-center gap-5`}>
        <nav aria-label="Categories" className="no-scrollbar flex flex-1 gap-6 overflow-x-auto">
          {nav.map((n) => (
            <Link
              key={n.label}
              href={n.href}
              onMouseEnter={() => setOn(n.cats.length ? n.label : null)}
              onFocus={() => setOn(n.cats.length ? n.label : null)}
              onClick={() => setOn(null)}
              className={`whitespace-nowrap border-b-2 py-3 text-[14px] font-medium ${n.label === "Sale" ? "text-red-500" : ""} ${on === n.label ? (light ? "border-gg-obsidian" : "border-gg-gold") : "border-transparent"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <Link href="/explore?service=flash" className="my-1.5 hidden whitespace-nowrap rounded-full bg-gg-gold md:block px-4 py-1.5 text-[13px] font-semibold text-gg-obsidian">Today&apos;s deals</Link>
      </div>
      {item && cats.length > 0 && (
        <div className="absolute inset-x-0 top-full z-40 hidden border-b border-gg-border bg-white text-gg-ink shadow-lg md:block">
          <div className={`${WRAP} grid ${cats.length > 1 ? "grid-cols-[1fr_380px]" : "grid-cols-[220px_1fr]"} gap-8 py-6`}>
            <div className={cats.length > 1 ? "grid grid-cols-3 gap-6 lg:grid-cols-5" : ""}>
              {cats.map((cat) => (
                <div key={cat.slug}>
                  <Link onClick={() => setOn(null)} href={`/explore?category=${cat.slug}`} className="mb-2 block text-[15px] font-semibold hover:underline">{cat.name}</Link>
                  <ul>
                    {cat.subs.map((x) => (
                      <li key={x.slug}><Link onClick={() => setOn(null)} href={`/explore?category=${cat.slug}&sub=${x.slug}`} className="block py-1.5 text-[14px] text-gg-muted hover:text-gg-ink">{x.name}</Link></li>
                    ))}
                    {cats.length === 1 && <li><Link onClick={() => setOn(null)} href={`/explore?category=${cat.slug}`} className="block py-1.5 text-[14px] font-semibold">View all</Link></li>}
                  </ul>
                </div>
              ))}
            </div>
            <div className={`grid ${cats.length > 1 ? "grid-cols-2" : "grid-cols-4"} gap-4`}>
              {top.map((p) => (
                <Link key={p.id} onClick={() => setOn(null)} href={`/product/${p.slug}`} className="flex items-center gap-3">
                  <img src={thumb(p.images[0])} alt="" className="h-28 w-[90px] shrink-0 rounded-md object-cover" />
                  <span><span className="line-clamp-2 text-[13px]">{p.name}</span><b className="text-[14px]">{money(p.price)}</b></span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Home 2 turns the white header on, Home 1 turns it off. Other pages keep the last choice. */
function useLight() {
  const path = usePathname();
  const { look, setLook } = useShop();
  useEffect(() => {
    if (path === "/home-2") setLook("light");
    else if (path === "/") setLook("dark");
  }, [path, setLook]);
  return path === "/home-2" || (path !== "/" && look === "light");
}

const ANNOUNCEMENTS = ["Cash on delivery available across Pakistan", "Menswear from shops across Pakistan in one cart", "Easy 7-day returns on unworn items", "Free delivery on selected shops"];

/** Lime announcement bar above the header. It scrolls away, so the sticky header offsets stay the same. */
function AnnouncementBar() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((n) => (n + 1) % ANNOUNCEMENTS.length), 4000); return () => clearInterval(t); }, []);
  return (
    <div className="bg-gg-lime text-[12px] text-gg-obsidian">
      <div className={`${WRAP} flex items-center justify-center py-1.5 lg:justify-between`}>
        <span className="hidden w-[220px] lg:block" aria-hidden />
        <span aria-live="polite" className="flex items-center gap-2 font-semibold"><Truck className="h-3.5 w-3.5" />{ANNOUNCEMENTS[i]}</span>
        <span className="hidden w-[220px] items-center justify-end gap-5 font-medium lg:flex">
          <Link href="/account#orders" className="hover:underline">Track order</Link>
          <Link href="/contact-us" className="hover:underline">Help</Link>
          <Link href="/become-a-seller" className="hover:underline">Sell on Gogari</Link>
        </span>
      </div>
    </div>
  );
}

export function Header({ query = "" }: { query?: string }) {
  const { bagCount, saved, user } = useShop();
  const light = useLight();
  const path = usePathname();
  const link = `flex min-h-10 items-center gap-2 whitespace-nowrap text-[14px] font-medium ${light ? "text-gg-ink hover:text-gg-muted" : "text-white hover:text-gg-stone"}`;
  return (
    <>
    <AnnouncementBar />
    <header className="sticky top-0 z-40">
      <div className={light ? "bg-white" : "bg-gg-obsidian"}>
        <div className={`${WRAP} py-2.5`}>
          <div className="flex items-center gap-4 lg:gap-6">
            <Link href={light ? "/home-2" : "/"} aria-label="Gogari home" className="shrink-0"><Wordmark light={light} className="h-8 md:h-9" /></Link>
            <CityButton light={light} className="ml-auto md:ml-0" />
            <div className="hidden min-w-0 flex-1 md:block"><SearchBox initial={query} light={light} /></div>
            <nav aria-label="Your account" className="hidden items-center gap-5 md:flex lg:gap-6">
              <Link href="/account" className={link}><User className="h-5 w-5" strokeWidth={1.7} /><span className="hidden xl:inline">{user ? user.name.split(" ")[0] : "Log in"}</span></Link>
              <Link href="/account#orders" className={link} aria-label="Orders"><Package className="h-5 w-5" strokeWidth={1.7} /><span className="hidden xl:inline">Orders</span></Link>
              <Link href="/wishlist" className={link} aria-label={`Wishlist, ${saved.length} items`}><span className="relative"><Heart className="h-5 w-5" strokeWidth={1.7} /><CountBadge n={saved.length} /></span><span className="ml-1 hidden xl:inline">Wishlist</span></Link>
              <Link href="/cart" className={link} aria-label={`Cart, ${bagCount} items`}><span className="relative"><ShoppingCart className="h-5 w-5" strokeWidth={1.7} /><CountBadge n={bagCount} /></span><span className="ml-1 hidden xl:inline">Cart</span></Link>
            </nav>
            <Link href="/wishlist" aria-label={`Wishlist, ${saved.length} items`} className={`grid h-10 w-8 place-items-center md:hidden ${light ? "text-gg-ink" : "text-white"}`}><span className="relative"><Heart className="h-[22px] w-[22px]" strokeWidth={1.7} /><CountBadge n={saved.length} /></span></Link>
          </div>
          <div className="mt-2 md:hidden"><SearchBox initial={query} light={light} /></div>
        </div>
      </div>
      <CategoryStrip light={light} phone={path === "/home-2"} />
    </header>
    </>
  );
}

export function BottomNav() {
  const path = usePathname();
  const { bagCount, look } = useShop();
  const home = path === "/home-2" || (path !== "/" && look === "light") ? "/home-2" : "/";
  return (
    <nav aria-label="Main" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-gg-border bg-white md:hidden">
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5">
        {TABS.map(({ href: to, label, Icon }) => {
          const href = to === "/" ? home : to;
          const on = path === href;
          return (
            <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex flex-col items-center justify-center gap-1 text-[11px] ${on ? "font-semibold text-gg-obsidian" : "font-medium text-gg-muted"}`}>
              <span className="relative"><Icon className="h-[22px] w-[22px]" strokeWidth={on ? 2.2 : 1.7} />{label === "Cart" && <CountBadge n={bagCount} />}</span>
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function Footer() {
  const col = "space-y-2.5 text-[13px] text-white/70 [&_a:hover]:text-white";
  return (
    <footer className="mt-14 bg-gg-obsidian text-white">
      <div className={`${WRAP} grid grid-cols-2 gap-8 py-10 md:grid-cols-5`}>
        <div className="col-span-2 md:col-span-1">
          <Wordmark className="h-9" />
          <p className="mt-3 max-w-[260px] text-[13px] leading-relaxed text-white/70">Menswear from shops across Pakistan. Each shop sets its own delivery charge for your city.</p>
        </div>
        <div><p className="mb-3 text-[14px] font-semibold">Shop</p><ul className={col}>{mainNav.map((n) => <li key={n.label}><Link href={n.href}>{n.label}</Link></li>)}</ul></div>
        <div><p className="mb-3 text-[14px] font-semibold">Categories</p><ul className={col}>{categories.map((c) => <li key={c.slug}><Link href={`/explore?category=${c.slug}`}>{c.name}</Link></li>)}</ul></div>
        <div><p className="mb-3 text-[14px] font-semibold">Shopping</p><ul className={col}><li><Link href="/account#orders">Your orders</Link></li><li><Link href="/wishlist">Wishlist</Link></li><li><Link href="/brand">All shops</Link></li><li><Link href="/account#support">Help and support</Link></li></ul></div>
        <div><p className="mb-3 text-[14px] font-semibold">Sell on Gogari</p><ul className={col}><li><Link href="/become-a-seller">Open a shop</Link></li><li><Link href="/seller/delivery">Delivery charges</Link></li></ul></div>
      </div>
      <div className={WRAP}><p className="border-t border-white/15 py-4 text-[12px] text-white/60">Preview catalogue: products, prices, ratings and shops are samples until the server is connected.</p></div>
    </footer>
  );
}

/** Shows for a few seconds after an item goes in the cart. */
function AddedMessage() {
  const { added, hideAdded, bagCount } = useShop();
  const path = usePathname();
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(hideAdded, 4500);
    return () => clearTimeout(t);
  }, [added, hideAdded]);
  const p = added && products.find((x) => x.id === added.line.productId);
  if (!added || !p || path === "/cart") return null;
  return (
    <div key={added.at} role="status" className="fixed inset-x-3 top-[120px] z-50 rounded-lg border border-gg-border bg-white p-3 shadow-xl md:inset-x-auto md:right-6 md:top-[76px] md:w-[350px]">
      <div className="flex items-center gap-3">
        <img src={thumb(p.images[0])} alt="" className="h-16 w-[52px] shrink-0 rounded-md object-cover object-top" />
        <p className="min-w-0 flex-1 text-[14px]"><span className="flex items-center gap-1 font-semibold text-gg-green"><Check className="h-4 w-4" /> Added to cart</span><span className="block truncate">{p.name}</span><span className="text-[12px] text-gg-muted">{added.line.color}{added.line.size === "One size" ? "" : `, size ${added.line.size}`}</span></p>
        <button type="button" onClick={hideAdded} aria-label="Close message" className="grid h-9 w-9 shrink-0 place-items-center self-start"><X className="h-4 w-4" /></button>
      </div>
      <Link href="/cart" onClick={hideAdded} className="mt-3 flex min-h-10 items-center justify-center rounded-lg bg-gg-obsidian text-[14px] font-semibold text-white">View cart ({bagCount})</Link>
    </div>
  );
}

/** Page frame used by every Gogari page. */
export function Page({ children, query = "", flush = false }: { children: React.ReactNode; query?: string; flush?: boolean; search?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col bg-white pb-16 md:pb-0">
      <Header query={query} />
      <main className={`mx-auto w-full max-w-[1400px] flex-1 lg:px-2 ${flush ? "" : "pt-5"}`}>{children}</main>
      <Footer />
      <BottomNav />
      <AddedMessage />
    </div>
  );
}
