"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BadgeCheck, Check, ChevronRight, Heart, Plus, Star, Truck, X } from "lucide-react";
import { discount, money, sellerBySlug, thumb, type Product } from "@/lib/gogari/data";
import { quote } from "@/lib/gogari/delivery";
import { productById, useShop } from "@/lib/gogari/shop";

export function SectionHeader({ title, href, label = "View all" }: { title: string; href?: string; label?: string }) {
  return (
    <div className="mb-3.5 flex items-center justify-between gap-4 px-4">
      <h2 className="text-[19px] font-bold tracking-tight text-gg-obsidian md:text-[23px]">{title}</h2>
      {href && (
        <Link href={href} className="flex min-h-9 items-center gap-1 whitespace-nowrap rounded-lg border border-gg-obsidian px-3 text-[13px] font-semibold text-gg-obsidian hover:bg-gg-obsidian hover:text-white">
          {label} <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

/** Five stars, filled to the rating. */
export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="relative inline-flex align-middle" aria-hidden>
      {[0, 1].map((k) => (
        <span key={k} className={k ? "absolute inset-y-0 left-0 flex overflow-hidden text-gg-green" : "flex text-[#D9D6CF]"} style={k ? { width: `${(value / 5) * 100}%` } : undefined}>
          {[1, 2, 3, 4, 5].map((i) => <Star key={i} style={{ width: size, height: size }} className="shrink-0" fill="currentColor" strokeWidth={0} />)}
        </span>
      ))}
    </span>
  );
}

const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K` : String(n));

export function SaveButton({ id, className = "" }: { id: string; className?: string }) {
  const { isSaved, toggleSaved } = useShop();
  const on = isSaved(id);
  return (
    <button
      type="button"
      aria-label={on ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSaved(id);
      }}
      className={`grid h-9 w-9 place-items-center rounded-full bg-white/90 text-gg-obsidian shadow-sm ${className}`}
    >
      <Heart className="h-[18px] w-[18px]" strokeWidth={1.7} fill={on ? "currentColor" : "none"} />
    </button>
  );
}

/** "+" on a card: pick a size without leaving the page. */
function QuickAdd({ p }: { p: Product }) {
  const { addToBag } = useShop();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  if (p.stock === 0) return null;
  const add = (size: string) => {
    addToBag({ productId: p.id, size, color: p.colors[0].name, qty: 1 });
    setOpen(false);
    setDone(true);
    setTimeout(() => setDone(false), 1800);
  };
  const stop = (f: () => void) => (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); f(); };
  return (
    <>
      <button type="button" aria-label={done ? "Added to cart" : `Add ${p.name} to cart`} onClick={stop(() => (p.sizes.length === 1 ? add(p.sizes[0]) : setOpen(true)))} className={`absolute bottom-2 right-2 grid h-10 w-10 place-items-center rounded-lg shadow-md ${done ? "bg-gg-green text-white" : "bg-white text-gg-obsidian hover:bg-gg-obsidian hover:text-white"}`}>
        {done ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
      </button>
      {open && (
        <div className="absolute inset-x-0 bottom-0 cursor-default bg-white/95 p-3" onClick={stop(() => {})}>
          <div className="mb-2 flex items-center justify-between"><p className="text-[13px] font-semibold">Choose a size</p><button type="button" aria-label="Close sizes" onClick={stop(() => setOpen(false))} className="grid h-7 w-7 place-items-center"><X className="h-4 w-4" /></button></div>
          <div className="flex flex-wrap gap-1.5">{p.sizes.map((s) => <button key={s} type="button" onClick={stop(() => add(s))} className="h-9 min-w-9 rounded-md border border-gg-border px-2 text-[13px] font-medium hover:border-gg-obsidian hover:bg-gg-obsidian hover:text-white">{s}</button>)}</div>
        </div>
      )}
    </>
  );
}

/** Price, old price and discount on one line. */
export function Price({ p, big = false }: { p: Product; big?: boolean }) {
  const off = discount(p);
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className={`font-bold text-gg-obsidian ${big ? "text-[26px]" : "text-[17px]"}`}>{money(p.price)}</span>
      {p.compareAt && <span className={`text-gg-muted line-through ${big ? "text-[15px]" : "text-[12px]"}`}>{p.compareAt.toLocaleString("en-US")}</span>}
      {off > 0 && <span className={`font-bold text-gg-green ${big ? "text-[15px]" : "text-[12px]"}`}>{off}% off</span>}
    </p>
  );
}

/** Delivery for this one item to the customer's city. */
export function DeliveryTag({ p }: { p: Product }) {
  const { city, deliveryOf } = useShop();
  const d = deliveryOf(p.seller);
  const q = d ? quote(d, city, p.price) : null;
  if (!q?.available) return <p className="text-[12px] text-gg-muted">No delivery to {city}</p>;
  return (
    <p className="flex items-center gap-1.5 text-[12px] text-gg-ink">
      <Truck className={`h-4 w-4 ${q.fee === 0 ? "text-gg-green" : "text-gg-muted"}`} strokeWidth={1.8} />
      <span className={q.fee === 0 ? "font-semibold text-gg-green" : ""}>{q.fee === 0 ? "Free delivery" : `Delivery ${money(q.fee)}`}</span>
    </p>
  );
}

export function ProductCard({ p, rail = false, list = false }: { p: Product; rail?: boolean; list?: boolean }) {
  const seller = sellerBySlug(p.seller);
  const soldOut = p.stock === 0;
  const badge = soldOut ? "Sold out" : p.flash ? "Deal" : p.newArrival ? "New" : p.sold >= 900 ? "Best seller" : "";
  return (
    <Link href={`/product/${p.slug}`} className={`group flex overflow-hidden rounded-lg border border-gg-border bg-white transition-shadow hover:shadow-md ${list ? "flex-row" : "h-full flex-col"} ${rail ? "w-[44vw] max-w-[215px] shrink-0 md:w-[215px]" : ""}`}>
      <div className={`relative shrink-0 overflow-hidden bg-gg-surface ${list ? "aspect-[4/5] w-36 sm:w-48" : "aspect-[4/5] w-full"}`}>
        <img src={thumb(p.images[0])} alt={p.name} loading="lazy" className={`h-full w-full object-cover ${soldOut ? "opacity-60" : ""}`} />
        {p.images[1] && !soldOut && <img src={thumb(p.images[1])} alt="" aria-hidden loading="lazy" className="absolute inset-0 hidden h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block" />}
        {badge && <span className={`absolute left-0 top-2 rounded-r-md px-2 py-1 text-[11px] font-semibold ${badge === "Deal" ? "bg-gg-gold text-gg-obsidian" : badge === "Sold out" ? "bg-white text-gg-muted" : "bg-gg-obsidian text-white"}`}>{badge}</span>}
        <SaveButton id={p.id} className="absolute right-2 top-2" />
        <QuickAdd p={p} />
      </div>
      <div className={`flex min-w-0 flex-1 flex-col gap-1 p-2.5 ${list ? "sm:p-4" : ""}`}>
        <p className="flex items-center gap-1 text-[12px] text-gg-muted"><span className="truncate">{seller?.name}</span>{seller?.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-gg-green" aria-label="Verified shop" />}</p>
        <p className={`text-[14px] leading-snug text-gg-ink ${list ? "line-clamp-2 sm:text-[16px]" : "truncate"}`}>{p.name}</p>
        <p className="flex items-center gap-1 text-[12px]"><Star className="h-3.5 w-3.5 shrink-0 text-gg-green" fill="currentColor" strokeWidth={0} /><b>{p.rating.toFixed(1)}</b><span className="text-gg-muted">({p.reviews})</span><span className="ml-1 truncate text-gg-muted">{compact(p.sold)} sold</span></p>
        <Price p={p} />
        {list && <p className="hidden text-[13px] text-gg-muted sm:line-clamp-2">{p.description}</p>}
        {!rail && p.stock > 0 && p.stock <= 5 && <p className="text-[12px] font-medium text-[#A34A00]">Only {p.stock} left</p>}
        <div className="mt-auto pt-1"><DeliveryTag p={p} /></div>
      </div>
    </Link>
  );
}

/** Products opened before, newest first. */
export function RecentlyViewed({ except }: { except?: string }) {
  const { ready, viewed } = useShop();
  const list = viewed.filter((id) => id !== except).map((id) => productById(id)).filter((p): p is Product => !!p);
  if (!ready || !list.length) return null;
  return (
    <section className="mt-10">
      <SectionHeader title="Recently viewed" />
      <div className="no-scrollbar flex items-stretch gap-3 overflow-x-auto px-4 pb-1">{list.map((p) => <ProductCard key={p.id} p={p} rail />)}</div>
    </section>
  );
}

/** How far this shop's items are from its free delivery amount. */
export function FreeDeliveryBar({ left, total }: { left: number; total: number }) {
  return (
    <div>
      <p className="text-[12px]">{left > 0 ? <>Add <b>{money(left)}</b> more from this shop for free delivery</> : <b className="text-gg-green">You get free delivery from this shop</b>}</p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gg-border"><div className="h-full rounded-full bg-gg-green" style={{ width: `${Math.min(100, ((total - left) / total) * 100)}%` }} /></div>
    </div>
  );
}

export function Button({
  children,
  onClick,
  type = "button",
  variant = "solid",
  disabled,
  className = "",
  href,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "solid" | "outline" | "lime";
  disabled?: boolean;
  className?: string;
  href?: string;
}) {
  const cls = `inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 text-[15px] font-semibold transition disabled:opacity-50 ${
    variant === "solid" ? "bg-gg-obsidian text-white hover:bg-gg-olive active:bg-gg-olive" : variant === "lime" ? "bg-gg-lime text-gg-obsidian hover:brightness-95 active:brightness-90" : "border border-gg-obsidian text-gg-obsidian hover:bg-gg-stone"
  } ${className}`;
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {children}
    </button>
  );
}

export function EmptyState({ title, text, action, href }: { title: string; text: string; action: string; href: string }) {
  return (
    <div className="mx-4 mt-6 rounded-lg bg-gg-surface px-6 py-12 text-center">
      <p className="text-[22px] font-bold text-gg-obsidian">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-[14px] text-gg-muted">{text}</p>
      <Button href={href} className="mt-6">{action} <ArrowRight className="h-4 w-4" /></Button>
    </div>
  );
}

export function Field({
  label,
  error,
  ...rest
}: { label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-gg-ink">{label}</span>
      <input
        {...rest}
        aria-invalid={!!error}
        className={`h-12 w-full rounded-lg border bg-white px-4 text-[15px] outline-none focus:border-gg-obsidian ${error ? "border-red-500" : "border-gg-border"}`}
      />
      {error && <span className="mt-1 block text-[12px] text-red-600">{error}</span>}
    </label>
  );
}
