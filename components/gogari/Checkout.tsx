"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Heart, Lock, Mail, MapPin, Minus, Plus, Trash2, Truck } from "lucide-react";
import { money, products, sellerBySlug, thumb } from "@/lib/gogari/data";
import { maxQtyOf, productById, useShop, type Address, type OrderLine } from "@/lib/gogari/shop";
import { ORDERS_LIVE, OrderError, groupBySeller, placeOrder } from "@/lib/gogari/orders";
import { CITIES, OTHER_CITY, quote, type DeliveryQuote } from "@/lib/gogari/delivery";
import { Page } from "./Shell";
import { Button, EmptyState, Field, FreeDeliveryBar, ProductCard, RecentlyViewed } from "./ui";

function useLines(): OrderLine[] {
  const { bag } = useShop();
  return useMemo(
    () =>
      bag.flatMap((l) => {
        const p = productById(l.productId);
        return p ? [{ ...l, name: p.name, price: p.price, image: p.images[0], seller: p.seller }] : [];
      }),
    [bag],
  );
}

type Group = ReturnType<typeof groupBySeller>[number];

/** Each shop's own delivery charge for the chosen city. */
function useDelivery(groups: Group[]) {
  const { city, deliveryOf } = useShop();
  const rows = groups.map((g) => {
    const d = deliveryOf(g.seller.slug);
    const q: DeliveryQuote = d ? quote(d, city, g.subtotal) : { available: false };
    return { g, q, freeFrom: d?.freeFrom ?? null };
  });
  const total = rows.reduce((s, r) => s + (r.q.available ? r.q.fee : 0), 0);
  const blocked = rows.filter((r) => !r.q.available);
  return { city, rows, total, blocked };
}

function CityPicker({ label = "Deliver to" }: { label?: string }) {
  const { city, setCity } = useShop();
  return (
    <label className="flex items-center gap-2 text-[13px]">
      <MapPin className="h-4 w-4 text-gg-obsidian" />
      <span className="text-gg-muted">{label}</span>
      <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="Delivery city" className="min-h-10 flex-1 rounded-lg border border-gg-border bg-white px-2 font-semibold outline-none focus:border-gg-obsidian">
        {[...CITIES, OTHER_CITY].map((c) => <option key={c}>{c}</option>)}
      </select>
    </label>
  );
}

/** One line per shop: its charge for the city, or that it does not deliver there. */
function DeliveryLine({ q, name, city, freeFrom, subtotal }: { q: DeliveryQuote; name: string; city: string; freeFrom: number | null; subtotal: number }) {
  if (!q.available)
    return <p className="flex gap-2 text-[12px] text-red-700"><Truck className="h-4 w-4 shrink-0" /> {name} does not deliver to {city === OTHER_CITY ? "other cities" : city}. Choose another city or remove these items.</p>;
  return (
    <p className="flex flex-wrap gap-x-2 text-[12px] text-gg-muted">
      <Truck className="h-4 w-4 shrink-0 text-gg-obsidian" />
      <span>Delivery to {city === OTHER_CITY ? "your city" : city}: <b className="text-gg-ink">{q.fee === 0 ? "Free" : money(q.fee)}</b> · {q.days}</span>
      {!q.free && freeFrom && subtotal < freeFrom && <span>(free over {money(freeFrom)} from this shop)</span>}
    </p>
  );
}

function Totals({ subtotal, delivery }: { subtotal: number; delivery: number }) {
  return (
    <dl className="space-y-2 text-[14px]">
      <div className="flex justify-between"><dt className="text-gg-muted">Subtotal</dt><dd>{money(subtotal)}</dd></div>
      <div className="flex justify-between"><dt className="text-gg-muted">Delivery (set by each shop)</dt><dd>{delivery === 0 ? "Free" : money(delivery)}</dd></div>
      <div className="flex justify-between border-t border-gg-border pt-2 text-[16px] font-bold"><dt>Total</dt><dd className="text-gg-obsidian">{money(subtotal + delivery)}</dd></div>
    </dl>
  );
}

// ───────────────────────── Bag ─────────────────────────
export function Bag() {
  const { ready, bag, bagCount, setQty, removeLine, isSaved, toggleSaved } = useShop();
  const lines = useLines();
  const groups = groupBySeller(lines);
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const del = useDelivery(groups);

  if (!ready) return <Page search={false}><div className="h-64" /></Page>;
  if (lines.length === 0)
    return (
      <Page search={false}>
        <EmptyState title="Your cart is empty" text="Find something you love and add it to your cart." action="Start shopping" href="/explore" />
        <RecentlyViewed />
      </Page>
    );

  const inCart = new Set(lines.map((l) => l.productId));
  const shops = new Set(lines.map((l) => l.seller));
  // Same shops first: their items share one delivery charge.
  const more = products.filter((p) => !inCart.has(p.id) && p.stock > 0).sort((a, b) => Number(shops.has(b.seller)) - Number(shops.has(a.seller)) || b.sold - a.sold).slice(0, 12);
  const saving = lines.reduce((s, l) => s + ((productById(l.productId)?.compareAt ?? l.price) - l.price) * l.qty, 0);
  const canPay = del.blocked.length === 0;

  return (
    <Page search={false}>
      <div className="px-4 md:grid md:grid-cols-[1fr_340px] md:gap-8">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-gg-obsidian">Cart <span className="text-[15px] font-normal text-gg-muted">({bagCount} {bagCount === 1 ? "item" : "items"})</span></h1>
          {groups.map((g) => (
            <section key={g.seller.slug} className="mt-4 rounded-lg border border-gg-border">
              <p className="border-b border-gg-border px-4 py-2.5 text-[13px] font-semibold">Sold by <Link className="text-gg-obsidian" href={`/brand/${g.seller.slug}`}>{g.seller.name}</Link></p>
              <ul>
                {g.items.map((l) => {
                  const i = bag.findIndex((b) => b.productId === l.productId && b.size === l.size && b.color === l.color);
                  const slug = productById(l.productId)?.slug;
                  return (
                    <li key={`${l.productId}-${l.size}-${l.color}`} className="flex gap-3 border-b border-gg-border p-4 last:border-0">
                      <Link href={`/product/${slug}`} className="h-28 w-[84px] shrink-0 overflow-hidden rounded-lg bg-gg-surface">
                        <img src={thumb(l.image)} alt="" className="h-full w-full object-cover object-top" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <Link href={`/product/${slug}`} className="line-clamp-2 text-[14px]">{l.name}</Link>
                        <p className="text-[12px] text-gg-muted">{l.color}{l.size === "One size" ? "" : ` · Size ${l.size}`}</p>
                        <p className="mt-1 text-[15px] font-bold text-gg-obsidian">{money(l.price * l.qty)}</p>
                        <div className="mt-auto flex items-center gap-2">
                          <div className="flex items-center rounded-lg border border-gg-border">
                            <button type="button" aria-label="Less" onClick={() => setQty(i, l.qty - 1)} disabled={l.qty <= 1} className="grid h-10 w-10 place-items-center disabled:opacity-30"><Minus className="h-4 w-4" /></button>
                            <span className="w-6 text-center text-[14px]" aria-label="Quantity">{l.qty}</span>
                            <button type="button" aria-label="More" onClick={() => setQty(i, l.qty + 1)} disabled={l.qty >= maxQtyOf(l.productId)} className="grid h-10 w-10 place-items-center disabled:opacity-30"><Plus className="h-4 w-4" /></button>
                          </div>
                          <button type="button" onClick={() => { if (!isSaved(l.productId)) toggleSaved(l.productId); removeLine(i); }} className="ml-auto flex h-10 items-center gap-1.5 px-1 text-[13px] text-gg-muted hover:text-gg-ink"><Heart className="h-4 w-4" /> <span className="hidden sm:inline">Move to wishlist</span><span className="sm:hidden">Save</span></button>
                          <button type="button" onClick={() => removeLine(i)} aria-label={`Remove ${l.name}`} className="grid h-10 w-10 place-items-center text-gg-muted hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              {(() => {
                const r = del.rows.find((x) => x.g.seller.slug === g.seller.slug)!;
                return <div className="border-t border-gg-border bg-gg-surface/60 px-4 py-2.5"><DeliveryLine q={r.q} name={g.seller.name} city={del.city} freeFrom={null} subtotal={g.subtotal} />{r.q.available && r.freeFrom && (r.q.free || r.q.fee > 0) ? <div className="mt-2.5"><FreeDeliveryBar left={Math.max(0, r.freeFrom - g.subtotal)} total={r.freeFrom} /></div> : null}</div>;
              })()}
            </section>
          ))}
        </div>
        <aside className="mt-6 md:mt-12">
          <div className="sticky top-[136px] rounded-lg bg-gg-surface p-4">
            <div className="mb-4"><CityPicker /></div>
            <Totals subtotal={subtotal} delivery={del.total} />
            {saving > 0 && <p className="mt-3 rounded-md bg-[#E6F1E9] px-3 py-2 text-[13px] font-medium text-gg-green">You save {money(saving)} on this order</p>}
            {del.blocked.length > 0 ? (
              <p className="mt-3 text-[12px] text-red-700">Some shops do not deliver to {del.city}. Change the city or remove their items to continue.</p>
            ) : null}
            {del.blocked.length > 0 ? <Button disabled className="mt-4 w-full">Checkout</Button> : <Button href="/checkout" className="mt-4 w-full">Checkout</Button>}
          </div>
        </aside>
      </div>
      <section className="mt-10">
        <h2 className="mb-3.5 px-4 text-[19px] font-bold tracking-tight md:text-[23px]">Add to your order</h2>
        <div className="no-scrollbar flex items-stretch gap-3 overflow-x-auto px-4 pb-1">{more.map((p) => <ProductCard key={p.id} p={p} rail />)}</div>
      </section>
      <div className="h-16 md:hidden" />
      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 flex items-center gap-4 border-t border-gg-border bg-white p-3 md:hidden">
        <p className="text-[12px] text-gg-muted">Total<b className="block whitespace-nowrap text-[17px] text-gg-ink">{money(subtotal + del.total)}</b></p>
        {canPay ? <Button href="/checkout" className="flex-1">Checkout</Button> : <Button disabled className="flex-1">Checkout</Button>}
      </div>
    </Page>
  );
}

// ───────────────────────── Checkout ─────────────────────────
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRe = /^\+?[0-9\s-]{9,16}$/;

export function Checkout() {
  const router = useRouter();
  const { ready, user, address, saveAddress, addOrder, clearBag, city, setCity } = useShop();
  const lines = useLines();
  const groups = groupBySeller(lines);
  const [a, setA] = useState<Address>(() => ({ name: "", phone: "", email: "", line1: "", area: "", city: "Karachi" }));
  const [loaded, setLoaded] = useState(false);
  const del = useDelivery(groups);
  const [payment, setPayment] = useState<"cod" | "card_on_delivery">("cod");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");

  // Fill from the saved address or the signed-in user once.
  if (ready && !loaded) {
    setLoaded(true);
    setA((x) => ({ ...x, ...(address ?? {}), name: address?.name || user?.name || "", email: address?.email || user?.email || "", phone: address?.phone || user?.phone || "" }));
    // Saved address city wins only if it is one of our cities; otherwise keep the bag's choice.
    if (address?.city && CITIES.includes(address.city) && address.city !== city) setCity(address.city);
  }

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const deliveryFee = del.total;
  const otherCity = city === OTHER_CITY;

  if (ready && lines.length === 0)
    return (
      <Page search={false}>
        <EmptyState title="Your cart is empty" text="Add items to your cart before checking out." action="Start shopping" href="/explore" />
      </Page>
    );

  const up = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setA({ ...a, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: "" });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (a.name.trim().length < 2) er.name = "Enter your full name.";
    if (!phoneRe.test(a.phone.trim())) er.phone = "Enter a valid phone number.";
    if (!emailRe.test(a.email.trim())) er.email = "Enter a valid email. Your order confirmation is sent here.";
    if (a.line1.trim().length < 4) er.line1 = "Enter your building / street.";
    if (otherCity && a.city.trim().length < 2) er.city = "Enter your city.";
    if (del.blocked.length) er.city = `${del.blocked.map((b) => b.g.seller.name).join(", ")} ${del.blocked.length > 1 ? "do" : "does"} not deliver to ${otherCity ? "other cities" : city}.`;
    setErrors(er);
    if (Object.keys(er).length) {
      setFormError("Please check the highlighted fields.");
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      const clean = { ...(Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v.trim()])) as Address), city: otherCity ? a.city.trim() : city };
      const deliveryBySeller = del.rows.map((r) => ({ seller: r.g.seller.slug, fee: r.q.available ? r.q.fee : 0 }));
      const order = await placeOrder({ lines, address: clean, deliveryBySeller, payment, notes: notes.trim(), subtotal, deliveryFee, total: subtotal + deliveryFee });
      saveAddress(clean);
      addOrder(order);
      clearBag();
      router.replace(`/order/${order.id}`);
    } catch (err) {
      const oe = err instanceof OrderError ? err : new OrderError("Your order could not be placed. Please try again.");
      setErrors(oe.fieldErrors);
      setFormError(oe.message);
      setBusy(false);
    }
  };

  const Option = ({ on, onClick, title, sub }: { on: boolean; onClick: () => void; title: string; sub: string }) => (
    <button type="button" onClick={onClick} aria-pressed={on} className={`flex w-full items-center gap-3 rounded-lg border p-4 text-left ${on ? "border-gg-obsidian bg-gg-stone" : "border-gg-border"}`}>
      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-gg-obsidian" : "border-gg-muted"}`}>{on && <span className="h-2.5 w-2.5 rounded-full bg-gg-obsidian" />}</span>
      <span><span className="block text-[14px] font-semibold">{title}</span><span className="block text-[12px] text-gg-muted">{sub}</span></span>
    </button>
  );

  return (
    <Page search={false}>
      <form onSubmit={submit} noValidate className="px-4 md:grid md:grid-cols-[1fr_360px] md:gap-8">
        <div className="space-y-7">
          <h1 className="text-[24px] font-bold tracking-tight text-gg-obsidian">Checkout</h1>
          {!user && (
            <p className="rounded-lg bg-gg-surface px-4 py-3 text-[13px] text-gg-muted">
              Checking out as a guest. <Link href="/account?next=/checkout" className="font-semibold text-gg-obsidian underline">Log in</Link> to keep your orders in one place.
            </p>
          )}
          <section className="space-y-4">
            <h2 className="text-[16px] font-semibold">Contact &amp; delivery address</h2>
            <Field label="Full name" autoComplete="name" value={a.name} onChange={up("name")} error={errors.name} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone" type="tel" autoComplete="tel" value={a.phone} onChange={up("phone")} error={errors.phone} placeholder="03xx xxxxxxx" />
              <Field label="Email" type="email" autoComplete="email" value={a.email} onChange={up("email")} error={errors.email} />
            </div>
            <Field label="Building / street" autoComplete="address-line1" value={a.line1} onChange={up("line1")} error={errors.line1} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Area (optional)" autoComplete="address-line2" value={a.area} onChange={up("area")} />
              <div>
                <span className="mb-1.5 block text-[13px] font-medium text-gg-ink">City</span>
                <select value={city} onChange={(e) => { setCity(e.target.value); if (e.target.value === OTHER_CITY) setA({ ...a, city: "" }); if (errors.city) setErrors({ ...errors, city: "" }); }} aria-label="City" className={`h-12 w-full rounded-lg border bg-white px-3 text-[15px] outline-none focus:border-gg-obsidian ${errors.city ? "border-red-500" : "border-gg-border"}`}>
                  {[...CITIES, OTHER_CITY].map((c) => <option key={c}>{c}</option>)}
                </select>
                {errors.city && !otherCity && <span className="mt-1 block text-[12px] text-red-600">{errors.city}</span>}
              </div>
            </div>
            {otherCity && <Field label="Your city" autoComplete="address-level2" value={a.city} onChange={up("city")} error={errors.city} />}
          </section>
          <section className="space-y-3">
            <h2 className="text-[16px] font-semibold">Delivery</h2>
            <p className="text-[13px] text-gg-muted">Each shop sets its own delivery charge for your city.</p>
            {del.rows.map((r) => (
              <div key={r.g.seller.slug} className={`rounded-lg border p-4 ${r.q.available ? "border-gg-border" : "border-red-300 bg-red-50"}`}>
                <p className="text-[14px] font-semibold">{r.g.seller.name}</p>
                <div className="mt-1"><DeliveryLine q={r.q} name={r.g.seller.name} city={city} freeFrom={r.freeFrom} subtotal={r.g.subtotal} /></div>
              </div>
            ))}
          </section>
          <section className="space-y-3">
            <h2 className="text-[16px] font-semibold">Payment</h2>
            <Option on={payment === "cod"} onClick={() => setPayment("cod")} title="Cash on delivery" sub="Pay when your order arrives." />
            <Option on={payment === "card_on_delivery"} onClick={() => setPayment("card_on_delivery")} title="Card on delivery" sub="Pay by card to the courier." />
          </section>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium">Note for the seller (optional)</span>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={500} className="w-full rounded-lg border border-gg-border p-3 text-[14px] outline-none focus:border-gg-obsidian" />
          </label>
        </div>

        <aside className="mt-8 md:mt-12">
          <div className="sticky top-[136px] rounded-lg bg-gg-surface p-4">
            <h2 className="text-[16px] font-semibold">Order summary</h2>
            {groups.map((g) => (
              <div key={g.seller.slug} className="mt-3 border-b border-gg-border pb-3">
                <p className="text-[12px] font-semibold text-gg-muted">{g.seller.name}</p>
                {g.items.map((l) => (
                  <div key={`${l.productId}-${l.size}-${l.color}`} className="mt-2 flex gap-3">
                    <img src={thumb(l.image)} alt="" className="h-14 w-11 rounded-md object-cover object-top" />
                    <div className="flex-1 text-[13px]">
                      <p className="line-clamp-1">{l.name}</p>
                      <p className="text-gg-muted">{l.size} · {l.color} · ×{l.qty}</p>
                    </div>
                    <p className="text-[13px] font-semibold">{money(l.price * l.qty)}</p>
                  </div>
                ))}
                {(() => {
                  const r = del.rows.find((x) => x.g.seller.slug === g.seller.slug)!;
                  return (
                    <p className="mt-2 flex justify-between text-[12px] text-gg-muted">
                      <span>Delivery by {g.seller.name}</span>
                      <span>{r.q.available ? (r.q.fee === 0 ? "Free" : money(r.q.fee)) : "Not available"}</span>
                    </p>
                  );
                })()}
              </div>
            ))}
            <div className="mt-3"><Totals subtotal={subtotal} delivery={deliveryFee} /></div>
            <p className="mt-3 flex gap-2 text-[12px] text-gg-muted">
              <Mail className="mt-0.5 h-4 w-4 shrink-0" />
              {groups.length > 1 ? `Your order goes by email to ${groups.length} shops.` : `Your order goes by email to ${groups[0]?.seller.name ?? "the shop"}.`} You get a copy by email.
            </p>
            {formError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[13px] text-red-700" role="alert">{formError}</p>}
            <Button type="submit" disabled={busy || !ready || del.blocked.length > 0} className="mt-4 w-full">
              <Lock className="h-4 w-4" /> {busy ? "Placing order…" : `Place order · ${money(subtotal + deliveryFee)}`}
            </Button>
            {!ORDERS_LIVE && <p className="mt-2 text-center text-[11px] text-gg-muted">Preview: no email is sent yet. The order is saved in this browser.</p>}
          </div>
        </aside>
      </form>
    </Page>
  );
}

// ───────────────────────── Order placed ─────────────────────────
export function OrderPlaced({ id }: { id: string }) {
  const { ready, orders } = useShop();
  const o = orders.find((x) => x.id === id);
  if (!ready) return <Page search={false}><div className="h-64" /></Page>;
  if (!o) return <Page search={false}><EmptyState title="Order not found" text="This order is not saved in this browser." action="Go home" href="/" /></Page>;
  const groups = groupBySeller(o.lines);
  return (
    <Page search={false}>
      <div className="mx-auto max-w-xl px-4 text-center">
        <div className="mx-auto mt-6 grid h-20 w-20 place-items-center rounded-full bg-gg-stone text-gg-obsidian"><Mail className="h-9 w-9" strokeWidth={1.5} /></div>
        <h1 className="mt-4 text-[28px] font-bold tracking-tight text-gg-obsidian">Order placed</h1>
        <p className="mt-1 text-[14px] text-gg-muted">Order <span className="font-semibold text-gg-ink">{o.id}</span> · {money(o.total)} · {o.payment === "cod" ? "Cash on delivery" : "Card on delivery"}</p>
        <div className="mt-6 space-y-3 text-left">
          {groups.map((g) => (
            <div key={g.seller.slug} className="rounded-lg border border-gg-border p-4">
              <p className="flex items-center gap-2 text-[14px] font-semibold"><Mail className="h-4 w-4 text-gg-obsidian" /> Sent to {g.seller.name} by email</p>
              <p className="mt-1 text-[13px] text-gg-muted">{g.items.map((l) => `${l.name} (${l.size}) ×${l.qty}`).join(", ")}</p>
              <p className="mt-1 text-[12px] text-gg-muted">
                Delivery to {o.address.city}: {(() => { const f = o.deliveryBySeller?.find((d) => d.seller === g.seller.slug)?.fee ?? 0; return f === 0 ? "Free" : money(f); })()}. The shop will confirm your order and arrange delivery.
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-gg-muted">{ORDERS_LIVE ? "A copy has been sent to" : "A copy will be sent to"} <span className="text-gg-ink">{o.address.email}</span>.</p>
        {!ORDERS_LIVE && <p className="mt-1 text-[11px] text-gg-muted">Preview: the server is not connected yet, so no email was actually sent.</p>}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button href="/account#orders" variant="outline">View my orders</Button>
          <Button href="/explore">Continue shopping</Button>
        </div>
      </div>
    </Page>
  );
}

export const sellerName = (slug: string) => sellerBySlug(slug)?.name ?? slug;
