"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, Home, LayoutGrid, Search, ShoppingBag, User } from "lucide-react";
import { useShop } from "@/lib/gogari/shop";

export const NAV = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/explore", label: "Explore", Icon: LayoutGrid },
  { href: "/wishlist", label: "Saved", Icon: Heart },
  { href: "/cart", label: "Bag", Icon: ShoppingBag },
  { href: "/account", label: "Account", Icon: User },
];

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

export function Wordmark({ className = "h-10" }: { className?: string }) {
  // G monogram + GOGARI wordmark, cut from the brand concept board. Swap for SVG files when the final logo is ready.
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <img src="/gogari/logo-mark.png" alt="" aria-hidden className="h-full w-auto" />
      <img src="/gogari/logo-wordmark.png" alt="Gogari" className="h-[42%] w-auto" />
    </span>
  );
}

export function LogoFull({ className = "h-24" }: { className?: string }) {
  return <img src="/gogari/logo-full.png" alt="Gogari, men's clothing marketplace" className={`${className} w-auto`} />;
}

export function BagButton() {
  const { bagCount } = useShop();
  return (
    <Link href="/cart" aria-label={`Shopping bag, ${bagCount} items`} className="relative grid h-11 w-11 place-items-center text-gg-obsidian">
      <ShoppingBag className="h-6 w-6" strokeWidth={1.7} />
      {bagCount > 0 && (
        <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gg-obsidian px-1 text-[11px] font-semibold text-white">{bagCount}</span>
      )}
    </Link>
  );
}

export function SearchBox({ initial = "", autoFocus = false }: { initial?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : "/explore");
      }}
      className="flex h-12 items-center gap-3 rounded-lg border border-gg-border bg-white px-4 focus-within:border-gg-obsidian"
    >
      <Search className="h-5 w-5 shrink-0 text-gg-muted" strokeWidth={1.8} />
      <input
        value={q}
        autoFocus={autoFocus}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search shirts, kurtas, jackets, shoes"
        aria-label="Search products"
        className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-gg-muted"
      />
    </form>
  );
}

export function Header({ search = true }: { search?: boolean }) {
  const path = usePathname();
  return (
    <header className="relative z-30 border-b border-gg-border/70 bg-gg-ivory">
      <div className="relative mx-auto max-w-6xl px-4 pb-3 pt-3 md:pb-4">
        <div className="flex items-center">
          {/* desktop nav */}
          <nav className="hidden flex-1 items-center gap-6 md:flex">
            {[NAV[1], { href: "/brand", label: "Stores" }].map((n) => (
              <Link key={n.href} href={n.href} className={`text-[13px] font-medium ${isActive(path, n.href) ? "text-gg-obsidian" : "text-gg-muted hover:text-gg-ink"}`}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="w-[88px] md:hidden" />
          <Link href="/" className="mx-auto" aria-label="Gogari home">
            <Wordmark className="h-10 md:h-12" />
          </Link>
          <div className="flex flex-1 items-center justify-end">
            <Link href="/account" className="mr-1 hidden text-[13px] font-medium text-gg-muted hover:text-gg-ink md:block">Account</Link>
            <Link href="/wishlist" aria-label="Saved items" className="grid h-11 w-11 place-items-center text-gg-obsidian">
              <Heart className="h-6 w-6" strokeWidth={1.7} />
            </Link>
            <BagButton />
          </div>
        </div>
        {search && (
          <div className="mt-3 md:mx-auto md:max-w-2xl">
            <SearchBox />
          </div>
        )}
      </div>
    </header>
  );
}

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-gg-border bg-white md:hidden">
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5">
        {NAV.map(({ href, label, Icon }) => {
          const on = isActive(path, href);
          return (
            <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${on ? "text-gg-obsidian" : "text-gg-muted"}`}>
              <Icon className="h-6 w-6" strokeWidth={on ? 2.1 : 1.6} fill={on && label === "Home" ? "currentColor" : "none"} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-12 hidden border-t border-gg-border bg-gg-ivory md:block">
      <div className="mx-auto grid max-w-6xl grid-cols-4 gap-8 px-4 py-10 text-[13px] text-gg-muted">
        <div>
          <LogoFull className="h-24" />
          <p className="mt-3 leading-relaxed">The Modern Man&apos;s Wardrobe. Menswear from independent stores across Pakistan.</p>
        </div>
        <div>
          <p className="mb-3 font-semibold text-gg-ink">Shop</p>
          <ul className="space-y-2">
            <li><Link href="/explore?category=shirts">Shirts</Link></li>
            <li><Link href="/explore?category=traditional">Traditional Wear</Link></li>
            <li><Link href="/explore?category=footwear">Footwear</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 font-semibold text-gg-ink">Help</p>
          <ul className="space-y-2">
            <li><Link href="/account#orders">Your orders</Link></li>
            <li><Link href="/account#support">Contact support</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 font-semibold text-gg-ink">Sell on Gogari</p>
          <p className="leading-relaxed">Open a shop and receive orders by email.</p>
          <Link href="/account#seller" className="mt-2 inline-block font-semibold text-gg-obsidian">Start selling →</Link>
        </div>
      </div>
    </footer>
  );
}

/** Page frame used by every Gogari page. */
export function Page({ children, search = true, header = true }: { children: React.ReactNode; search?: boolean; header?: boolean }) {
  return (
    <div className="min-h-screen bg-gg-ivory pb-24 md:pb-0">
      {header && <Header search={search} />}
      <main className="mx-auto max-w-6xl">{children}</main>
      <Footer />
      <BottomNav />
    </div>
  );
}
