"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BadgeCheck, ChevronRight, MapPin, Minus, Plus, RotateCcw, Ruler, Star, Truck, Wallet, X } from "lucide-react";
import { categoryBySlug, money, products, sellerBySlug, subName, thumb, type Product } from "@/lib/gogari/data";
import { CITIES, OTHER_CITY, quote } from "@/lib/gogari/delivery";
import { useShop } from "@/lib/gogari/shop";
import { Page } from "./Shell";
import { Button, Field, FreeDeliveryBar, Price, ProductCard, RecentlyViewed, SaveButton, Stars } from "./ui";

const SIZE_GUIDE = [
  ["S", "38", "30–31", "28"],
  ["M", "40", "32–33", "29"],
  ["L", "42", "34–35", "30"],
  ["XL", "44", "36–37", "31"],
  ["XXL", "46", "38–39", "32"],
];

/** Phones: swipe the photos. Larger screens: small photos on the left, and the main one enlarges under the mouse. */
function Gallery({ p, img, setImg }: { p: Product; img: number; setImg: (i: number) => void }) {
  const [zoom, setZoom] = useState<string | null>(null);
  return (
    <>
      <div className="relative md:hidden">
        <div className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-lg bg-gg-surface" onScroll={(e) => setImg(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {p.images.map((src, i) => <img key={src} src={src} alt={i ? "" : p.name} className="aspect-square w-full shrink-0 snap-center object-cover object-top" />)}
        </div>
        {p.images.length > 1 && <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-2.5 py-1 text-[12px] font-medium text-white">{img + 1} / {p.images.length}</span>}
        <SaveButton id={p.id} className="absolute right-3 top-3 scale-110" />
      </div>
      <div className="hidden gap-3 md:flex">
        {p.images.length > 1 && (
          <div className="flex flex-col gap-2">
            {p.images.map((src, i) => (
              <button key={src} type="button" onClick={() => setImg(i)} onMouseEnter={() => setImg(i)} aria-label={`Photo ${i + 1}`} aria-pressed={i === img} className={`h-[75px] w-[60px] overflow-hidden rounded-md border-2 ${i === img ? "border-gg-obsidian" : "border-gg-border"}`}>
                <img src={thumb(src)} alt="" className="h-full w-full object-cover object-top" />
              </button>
            ))}
          </div>
        )}
        <div
          className="relative flex-1 cursor-zoom-in self-start overflow-hidden rounded-lg bg-gg-surface"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setZoom(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
          }}
          onMouseLeave={() => setZoom(null)}
        >
          <img src={p.images[img]} alt={p.name} className="aspect-[4/5] w-full object-cover object-top transition-transform duration-200" style={zoom ? { transform: "scale(2)", transformOrigin: zoom } : undefined} />
          <SaveButton id={p.id} className="absolute right-3 top-3 scale-110" />
        </div>
      </div>
    </>
  );
}

/** Rating summary and a form. Only reviews written in this browser show until the server is connected. */
function Reviews({ p }: { p: Product }) {
  const { reviews, addReview, user } = useShop();
  const mine = reviews[p.id] ?? [];
  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(0);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  return (
    <section id="reviews" className="mx-4 mt-10 scroll-mt-32 border-t border-gg-border pt-7">
      <h2 className="text-[19px] font-bold tracking-tight md:text-[23px]">Ratings and reviews</h2>
      <div className="mt-4 grid gap-6 md:grid-cols-[240px_1fr] md:gap-10">
        <div>
          <p className="flex items-center gap-3"><b className="text-[44px] leading-none tracking-tight">{p.rating.toFixed(1)}</b><span><Stars value={p.rating} size={19} /><span className="mt-0.5 block text-[13px] text-gg-muted">{p.reviews} ratings</span></span></p>
          {!open && <Button variant="outline" onClick={() => { setOpen(true); setName(user?.name ?? ""); }} className="mt-5 w-full">Write a review</Button>}
        </div>
        <div className="min-w-0">
          {open && (
            <form noValidate className="mb-6 space-y-4 rounded-lg bg-gg-surface p-4 md:p-5" onSubmit={(e) => {
              e.preventDefault();
              if (!stars) return setErr("Choose a star rating.");
              if (name.trim().length < 2) return setErr("Enter your name.");
              if (text.trim().length < 5) return setErr("Write a few words about the product.");
              addReview(p.id, { rating: stars, name: name.trim(), text: text.trim(), date: new Date().toISOString() });
              setOpen(false); setStars(0); setText(""); setErr("");
            }}>
              <div role="group" aria-label="Your rating" className="flex">{[1, 2, 3, 4, 5].map((i) => <button key={i} type="button" aria-label={`${i} ${i === 1 ? "star" : "stars"}`} aria-pressed={stars === i} onClick={() => { setStars(i); setErr(""); }} className="grid h-11 w-10 place-items-center"><Star className={`h-7 w-7 ${i <= stars ? "text-gg-green" : "text-[#CFCBC2]"}`} fill="currentColor" strokeWidth={0} /></button>)}</div>
              <Field label="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              <label className="block"><span className="mb-1.5 block text-[13px] font-medium">Your review</span><textarea rows={3} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} placeholder="Fit, fabric and quality" className="w-full rounded-lg border border-gg-border bg-white px-4 py-3 text-[15px] outline-none focus:border-gg-obsidian" /></label>
              {err && <p role="alert" className="text-[13px] text-red-700">{err}</p>}
              <div className="flex gap-3"><Button type="submit">Post review</Button><Button variant="outline" onClick={() => { setOpen(false); setErr(""); }}>Cancel</Button></div>
            </form>
          )}
          {mine.length ? (
            <ul className="divide-y divide-gg-border">{mine.map((r) => <li key={r.date} className="py-4 first:pt-0"><Stars value={r.rating} size={15} /><p className="mt-1.5 break-words text-[15px]">{r.text}</p><p className="mt-1 text-[12px] text-gg-muted">{r.name}, {new Date(r.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p></li>)}</ul>
          ) : !open && <p className="text-[15px] text-gg-muted">No written reviews yet. Bought this? Tell other buyers about the fit and fabric.</p>}
        </div>
      </div>
    </section>
  );
}

export default function ProductDetail({ p }: { p: Product }) {
  const router = useRouter();
  const { addToBag, city, setCity, deliveryOf, markViewed } = useShop();
  useEffect(() => markViewed(p.id), [p.id, markViewed]);
  const seller = sellerBySlug(p.seller)!;
  const cat = categoryBySlug(p.category);
  const oneSize = p.sizes.length === 1;
  const [img, setImg] = useState(0);
  const [size, setSize] = useState(oneSize ? p.sizes[0] : "");
  const [color, setColor] = useState(p.colors.length === 1 ? p.colors[0].name : "");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [guide, setGuide] = useState(false);
  const soldOut = p.stock === 0;
  const maxQty = Math.min(10, p.stock);

  const d = deliveryOf(p.seller);
  const dq = d ? quote(d, city, p.price * qty) : { available: false as const };
  const similar = products.filter((x) => x.id !== p.id && x.category === p.category).sort((a, b) => Number(b.sub === p.sub) - Number(a.sub === p.sub) || b.sold - a.sold).slice(0, 12);
  const fromShop = products.filter((x) => x.id !== p.id && x.seller === p.seller && !similar.includes(x)).slice(0, 12);
  const extras = products.filter((x) => x.id !== p.id && x.seller === p.seller && x.stock > 0).sort((a, b) => Number(a.sub === p.sub) - Number(b.sub === p.sub) || b.sold - a.sold).slice(0, 3);
  const rank = products.filter((x) => x.category === p.category).sort((a, b) => b.sold - a.sold).findIndex((x) => x.id === p.id) + 1;

  const add = (buyNow = false) => {
    if (!size || !color) {
      setError(!size && !color ? "Choose a size and colour." : !size ? "Choose a size." : "Choose a colour.");
      document.getElementById("options")?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    addToBag({ productId: p.id, size, color, qty });
    setError("");
    if (buyNow) router.push("/cart");
  };

  const crumb = <ChevronRight className="h-3.5 w-3.5" aria-hidden />;
  const specs: [string, string][] = [
    ["Fabric", p.fabric],
    ["Category", `${cat?.name ?? ""} · ${subName(p.sub) ?? ""}`],
    ["Season", p.season],
    ...(p.fit ? ([["Fit", p.fit]] as [string, string][]) : []),
    ["Colour", p.colors.map((c) => c.name).join(", ")],
    ["Sizes", p.sizes.join(", ")],
    ["Shipped from", seller.city],
  ];

  return (
    <Page flush>
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 px-4 py-4 text-[13px] text-gg-muted">
        <Link href="/" className="hover:text-gg-ink">Home</Link>{crumb}
        <Link href={`/explore?category=${p.category}`} className="hover:text-gg-ink">{cat?.name}</Link>{crumb}
        <Link href={`/explore?category=${p.category}&sub=${p.sub}`} className="hover:text-gg-ink">{subName(p.sub)}</Link>
      </nav>

      <div className="grid gap-x-8 gap-y-6 px-4 md:grid-cols-2 lg:grid-cols-[1.05fr_1.1fr_290px]">
        {/* photos */}
        <div className="min-w-0">
          <Gallery p={p} img={img} setImg={setImg} />
          {extras.length > 0 && (
            <div className="mt-5 hidden rounded-lg bg-gg-surface p-4 md:block">
              <p className="text-[15px] font-semibold">Add more from {seller.name}, pay delivery once</p>
              {d?.freeFrom && dq.available && (dq.fee > 0 || dq.free) ? <div className="mt-2"><FreeDeliveryBar left={Math.max(0, d.freeFrom - p.price * qty)} total={d.freeFrom} /></div> : null}
              <div className="mt-3 grid grid-cols-3 gap-3">
                {extras.map((x) => (
                  <Link key={x.id} href={`/product/${x.slug}`} className="overflow-hidden rounded-md bg-white hover:shadow-md">
                    <img src={thumb(x.images[0])} alt="" loading="lazy" className="aspect-square w-full object-cover object-top" />
                    <span className="block truncate px-2 pt-2 text-[13px]">{x.name}</span><b className="block px-2 pb-2 text-[14px]">{money(x.price)}</b>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* details */}
        <div>
          <Link href={`/brand/${seller.slug}`} className="inline-flex items-center gap-1 text-[14px] font-semibold hover:underline">
            {seller.verified && <BadgeCheck className="h-4 w-4 text-gg-green" aria-label="Verified shop" />} {seller.name} <ChevronRight className="h-4 w-4" />
          </Link>
          <h1 className="mt-1.5 text-[22px] font-bold leading-tight tracking-tight md:text-[27px]">{p.name}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-[14px]"><b>{p.rating.toFixed(1)}</b><Stars value={p.rating} /><a href="#reviews" className="text-gg-muted hover:underline">{p.reviews} ratings</a><span className="text-gg-muted">{p.sold.toLocaleString("en-US")} sold</span></p>
          <div className="mt-4"><Price p={p} big /></div>
          <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
            <span className="rounded-md bg-gg-surface px-2.5 py-1.5">{p.material}{p.fit ? ` · ${p.fit} fit` : ""}</span>
            {soldOut ? <span className="rounded-md bg-gg-surface px-2.5 py-1.5 font-medium">Sold out</span> : p.stock <= 5 ? <span className="rounded-md bg-[#FBEBDD] px-2.5 py-1.5 font-medium text-[#A34A00]">Only {p.stock} left</span> : <span className="rounded-md bg-[#E6F1E9] px-2.5 py-1.5 font-medium text-gg-green">In stock</span>}
            {rank > 0 && rank <= 3 && <Link href={`/explore?category=${p.category}&sort=sold`} className="rounded-md bg-gg-surface px-2.5 py-1.5 font-medium hover:underline">No. {rank} in {cat?.name}</Link>}
          </div>

          <div id="options" className="mt-6 space-y-5 border-t border-gg-border pt-5">
            <div>
              <p className="mb-2 text-[14px] font-semibold">Colour{color && <span className="font-normal text-gg-muted"> {color}</span>}</p>
              <div className="flex flex-wrap gap-2">
                {p.colors.map((c) => (
                  <button key={c.name} type="button" onClick={() => { setColor(c.name); setError(""); }} aria-label={c.name} aria-pressed={color === c.name} className={`grid h-11 w-11 place-items-center rounded-full border-2 ${color === c.name ? "border-gg-obsidian" : "border-transparent"}`}>
                    <span className="h-8 w-8 rounded-full border border-black/15" style={{ background: c.hex }} />
                  </button>
                ))}
              </div>
            </div>
            {!oneSize && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[14px] font-semibold">Size{size && <span className="font-normal text-gg-muted"> {size}</span>}</p>
                  {p.sizes.includes("S") && <button type="button" onClick={() => setGuide(true)} className="flex min-h-9 items-center gap-1 text-[13px] font-medium underline"><Ruler className="h-4 w-4" /> Size guide</button>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {p.sizes.map((s) => (
                    <button key={s} type="button" disabled={soldOut} onClick={() => { setSize(s); setError(""); }} aria-pressed={size === s} className={`h-11 min-w-[52px] rounded-lg border px-3 text-[14px] font-medium disabled:opacity-40 ${size === s ? "border-gg-obsidian bg-gg-obsidian text-white" : "border-gg-border hover:border-gg-obsidian"}`}>{s}</button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-[14px] text-red-700" role="alert">{error}</p>}

          {/* buy row: fixed above the tab bar on phones */}
          <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 flex items-center gap-2 border-t border-gg-border bg-white p-3 md:static md:mt-6 md:border-0 md:p-0">
            <b className="mr-1 whitespace-nowrap text-[16px] md:hidden">{money(p.price)}</b>
            <div className="hidden items-center rounded-lg border border-gg-border md:flex">
              <button type="button" aria-label="Less" onClick={() => setQty(qty - 1)} disabled={qty <= 1} className="grid h-12 w-10 place-items-center disabled:opacity-30"><Minus className="h-4 w-4" /></button>
              <span className="w-6 text-center text-[15px] font-semibold" aria-label="Quantity">{qty}</span>
              <button type="button" aria-label="More" onClick={() => setQty(qty + 1)} disabled={qty >= maxQty} className="grid h-12 w-10 place-items-center disabled:opacity-30"><Plus className="h-4 w-4" /></button>
            </div>
            <Button onClick={() => add()} disabled={soldOut} className="flex-1 whitespace-nowrap !px-2">{soldOut ? "Sold out" : "Add to cart"}</Button>
            {!soldOut && <Button onClick={() => add(true)} variant="lime" className="flex-1 whitespace-nowrap !px-2">Buy now</Button>}
          </div>

          <section className="mt-8 border-t border-gg-border pt-5">
            <h2 className="text-[18px] font-bold">Overview</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-gg-ink">{p.description}</p>
            <dl className="mt-4 overflow-hidden rounded-lg border border-gg-border text-[14px]">
              {specs.map(([k, v], i) => <div key={k} className={`grid grid-cols-[130px_1fr] gap-3 px-4 py-2.5 ${i % 2 ? "" : "bg-gg-surface"}`}><dt className="text-gg-muted">{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </section>
        </div>

        {/* shop and delivery */}
        <aside className="space-y-3 md:col-span-2 lg:col-span-1">
          <Link href={`/brand/${seller.slug}`} className="flex items-center gap-3 rounded-lg border border-gg-border p-4 hover:border-gg-obsidian">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-gg-obsidian text-[20px] font-bold text-white">{seller.name[0]}</span>
            <span className="min-w-0 flex-1 text-[14px]">Sold by <b>{seller.name}</b><span className="mt-0.5 flex items-center gap-1 text-[12px] text-gg-muted"><Star className="h-3.5 w-3.5 text-gg-green" fill="currentColor" strokeWidth={0} /><b className="text-gg-ink">{seller.rating.toFixed(1)}</b> ({seller.reviews}) · since {seller.joined}</span></span>
            <ChevronRight className="h-5 w-5 shrink-0" />
          </Link>
          <div className="rounded-lg border border-gg-border p-4 text-[14px]">
            <label className="flex items-center gap-2"><MapPin className="h-5 w-5 shrink-0" strokeWidth={1.7} /> Deliver to
              <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="Delivery city" className="h-9 min-w-0 flex-1 rounded-md border border-gg-border bg-white px-2 font-semibold outline-none focus:border-gg-obsidian">{[...CITIES, OTHER_CITY].map((c) => <option key={c}>{c}</option>)}</select>
            </label>
            <div className="mt-3 flex gap-2 border-t border-gg-border pt-3">
              <Truck className={`h-5 w-5 shrink-0 ${dq.available && dq.fee === 0 ? "text-gg-green" : ""}`} strokeWidth={1.7} />
              {dq.available ? (
                <p><b className={dq.fee === 0 ? "text-gg-green" : ""}>{dq.fee === 0 ? "Free delivery" : `${money(dq.fee)} delivery`}</b><span className="block text-[13px] text-gg-muted">Arrives in {dq.days}</span>{dq.fee > 0 && d?.freeFrom ? <span className="block text-[13px] text-gg-muted">Free over {money(d.freeFrom)} from this shop</span> : null}</p>
              ) : <p className="text-red-700">This shop does not deliver to {city === OTHER_CITY ? "other cities" : city}.</p>}
            </div>
          </div>
          <ul className="space-y-3 rounded-lg bg-gg-surface p-4 text-[14px]">
            <li className="flex gap-3"><RotateCcw className="h-5 w-5 shrink-0" strokeWidth={1.7} /><span>Return within 7 days<span className="block text-[12px] text-gg-muted">Unworn, with tags</span></span></li>
            <li className="flex gap-3"><Wallet className="h-5 w-5 shrink-0" strokeWidth={1.7} /><span>Pay on delivery<span className="block text-[12px] text-gg-muted">Cash, or card to the courier</span></span></li>
          </ul>
        </aside>
      </div>

      <Reviews p={p} />

      {[["Similar products", similar] as const, [`More from ${seller.name}`, fromShop] as const].map(([t, l]) => l.length > 0 && (
        <section key={t} className={`mt-10 ${l === fromShop && l.length < 4 ? "md:hidden" : ""}`}>
          <h2 className="mb-3.5 px-4 text-[19px] font-bold tracking-tight md:text-[23px]">{t}</h2>
          <div className="no-scrollbar flex items-stretch gap-3 overflow-x-auto px-4 pb-1">{l.map((x) => <ProductCard key={x.id} p={x} rail />)}</div>
        </section>
      ))}
      <RecentlyViewed except={p.id} />
      <div className="h-20 md:hidden" />

      {guide && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-black/50 md:place-items-center" role="dialog" aria-modal="true" aria-label="Size guide" onClick={() => setGuide(false)}>
          <div className="pb-safe w-full rounded-t-xl bg-white p-5 md:max-w-md md:rounded-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><p className="text-[17px] font-semibold">Size guide (inches)</p><button type="button" autoFocus onClick={() => setGuide(false)} aria-label="Close" className="grid h-11 w-11 place-items-center"><X className="h-5 w-5" /></button></div>
            <table className="mt-3 w-full text-center text-[14px]">
              <thead className="text-gg-muted"><tr><th className="py-2">Size</th><th>Chest</th><th>Waist</th><th>Length</th></tr></thead>
              <tbody>{SIZE_GUIDE.map((r) => <tr key={r[0]} className="border-t border-gg-border">{r.map((c, i) => <td key={i} className="py-2">{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
      )}
    </Page>
  );
}
