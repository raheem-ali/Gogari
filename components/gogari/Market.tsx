"use client";

// Categories page and the "Sell on Gogari" page.

import Link from "next/link";
import { useState } from "react";
import { Check, ChevronRight, Mail, MapPin, PackagePlus } from "lucide-react";
import { categories, products, thumb } from "@/lib/gogari/data";
import { CITIES, OTHER_CITY } from "@/lib/gogari/delivery";
import { Page } from "./Shell";
import { Button, Field, ProductCard } from "./ui";

/** Category list on the left, its types on the right. */
export function Categories() {
  const [slug, setSlug] = useState(categories[0].slug);
  const cat = categories.find((c) => c.slug === slug)!;
  const photo = (sub: string) => products.find((p) => p.category === cat.slug && p.sub === sub)?.images[0] ?? cat.image;
  const popular = products.filter((p) => p.category === cat.slug && p.stock > 0).sort((a, b) => b.sold - a.sold).slice(0, 5);
  return (
    <Page flush>
      <div className="flex md:px-4 md:pt-6">
        <ul className="w-[104px] shrink-0 bg-gg-surface md:w-[230px] md:self-start md:rounded-lg md:p-2">
          {categories.map((c) => (
            <li key={c.slug}>
              <button type="button" aria-pressed={c.slug === slug} onClick={() => setSlug(c.slug)} className={`flex min-h-14 w-full items-center border-l-4 px-2.5 py-2 text-left text-[12px] leading-tight md:min-h-11 md:rounded-md md:px-3 md:text-[14px] ${c.slug === slug ? "border-gg-obsidian bg-white font-bold" : "border-transparent text-gg-muted hover:text-gg-ink"}`}>{c.name}</button>
            </li>
          ))}
        </ul>
        <div className="min-w-0 flex-1 p-4 md:pl-8 md:pt-0">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-[19px] font-bold tracking-tight md:text-[24px]">{cat.name}</h1>
            <Link href={`/explore?category=${cat.slug}`} className="flex min-h-9 items-center whitespace-nowrap text-[13px] font-semibold">View all <ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {cat.subs.map((s) => (
              <Link key={s.slug} href={`/explore?category=${cat.slug}&sub=${s.slug}`} className="group">
                <span className="block overflow-hidden rounded-lg bg-gg-surface"><img src={thumb(photo(s.slug))} alt="" className="aspect-square w-full object-cover object-top" /></span>
                <span className="mt-1.5 block text-[13px] font-medium group-hover:underline md:text-[14px]">{s.name}</span>
              </Link>
            ))}
          </div>
          <h2 className="mb-3 mt-8 text-[17px] font-bold tracking-tight md:text-[20px]">Popular in {cat.name}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{popular.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </div>
      </div>
    </Page>
  );
}

// Seller sign up. Backend to build: POST /sellers/apply with these fields; the
// Gogari team approves the shop, then the seller adds products.
export function Sell() {
  const [f, setF] = useState({ shop: "", name: "", phone: "", email: "", city: "Karachi", category: categories[0].slug });
  const [err, setErr] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setF({ ...f, [k]: e.target.value }); if (err[k]) setErr({ ...err, [k]: "" }); };
  const steps = [
    { Icon: PackagePlus, t: "List your products", d: "Photos, price, sizes and stock." },
    { Icon: MapPin, t: "Set delivery for each city", d: "Your own charges, with free delivery if you want it." },
    { Icon: Mail, t: "Get orders by email", d: "Each order has the items, address and total." },
  ];
  const select = "h-12 w-full rounded-lg border border-gg-border bg-white px-3 text-[15px] outline-none focus:border-gg-obsidian";
  return (
    <Page flush>
      <div className="grid gap-8 px-4 pt-6 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pt-10">
        <div>
          <h1 className="text-[30px] font-bold leading-[1.1] tracking-tight md:text-[42px]">Sell your menswear on Gogari</h1>
          <p className="mt-3 max-w-[52ch] text-[16px] text-gg-muted">Open a shop next to other Pakistani menswear stores. You keep control of prices, stock and delivery.</p>
          <ul className="mt-8 space-y-5">
            {steps.map(({ Icon, t, d }) => <li key={t} className="flex gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-gg-surface"><Icon className="h-6 w-6" strokeWidth={1.6} /></span><span className="text-[16px] font-semibold">{t}<span className="mt-0.5 block text-[14px] font-normal text-gg-muted">{d}</span></span></li>)}
          </ul>
          <p className="mt-8 text-[14px] text-gg-muted">Already selling? <Link href="/seller/delivery" className="font-semibold text-gg-ink underline">Set your delivery charges</Link></p>
        </div>
        <div className="rounded-lg border border-gg-border p-5 md:p-7">
          {done ? (
            <div role="status" className="py-8 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gg-green text-white"><Check className="h-7 w-7" /></span>
              <p className="mt-4 text-[20px] font-bold">{f.shop} is ready to apply</p>
              <p className="mx-auto mt-2 max-w-sm text-[14px] text-gg-muted">Preview: the server is not connected yet, so this application was not sent.</p>
              <Button href="/" className="mt-6">Back to shopping</Button>
            </div>
          ) : (
            <form noValidate className="space-y-4" onSubmit={(e) => {
              e.preventDefault();
              const er: Record<string, string> = {};
              if (f.shop.trim().length < 2) er.shop = "Enter your shop name.";
              if (f.name.trim().length < 2) er.name = "Enter your name.";
              if (!/^\+?[0-9\s-]{9,16}$/.test(f.phone.trim())) er.phone = "Enter a valid phone number.";
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) er.email = "Enter a valid email. Orders are sent here.";
              setErr(er);
              if (!Object.keys(er).length) setDone(true);
            }}>
              <h2 className="text-[20px] font-bold">Open a shop</h2>
              <Field label="Shop name" value={f.shop} onChange={up("shop")} error={err.shop} />
              <Field label="Your name" autoComplete="name" value={f.name} onChange={up("name")} error={err.name} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone" type="tel" autoComplete="tel" placeholder="03xx xxxxxxx" value={f.phone} onChange={up("phone")} error={err.phone} />
                <Field label="Email for orders" type="email" autoComplete="email" value={f.email} onChange={up("email")} error={err.email} />
                <label><span className="mb-1.5 block text-[13px] font-medium">City</span><select value={f.city} onChange={up("city")} className={select}>{[...CITIES, OTHER_CITY].map((c) => <option key={c}>{c}</option>)}</select></label>
                <label><span className="mb-1.5 block text-[13px] font-medium">What you sell most</span><select value={f.category} onChange={up("category")} className={select}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
              </div>
              <Button type="submit" className="w-full">Apply to sell</Button>
            </form>
          )}
        </div>
      </div>
    </Page>
  );
}
