"use client";

// Search results and category pages.
// Filters follow the familiar Daraz pattern: category links, then checkbox
// groups you can combine, price min/max and star rating. Everything lives in
// the URL, so a filtered page can be shared. Several values: ?brand=a,b

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, LayoutGrid, List, Play, SlidersHorizontal, Star, X } from "lucide-react";
import { categories, collections, discount, groupBySlug, inCategory, occasions, products, provinceOf, SEASONS, sellerBySlug, sellers, subName, thumb, type Product } from "@/lib/gogari/data";
import { quote } from "@/lib/gogari/delivery";
import { useShop } from "@/lib/gogari/shop";
import { Page } from "./Shell";
import { Button, EmptyState, ProductCard } from "./ui";
import { Block, Checks, PriceBlock, SizeBlock, More, type Option } from "./Filters";

const PER_PAGE = 20; // fills whole rows at 2, 4 and 5 columns
const SORTS = [
  { v: "", l: "Best match" },
  { v: "sold", l: "Top sales" },
  { v: "new", l: "Newest" },
  { v: "price-asc", l: "Price low to high" },
  { v: "price-desc", l: "Price high to low" },
  { v: "rating", l: "Top rated" },
];
const SERVICES = [
  { v: "new", l: "New arrival" },
  { v: "sale", l: "On sale" },
  { v: "flash", l: "Today's deals" },
  { v: "free", l: "Free delivery" },
  { v: "verified", l: "Verified shop" },
  { v: "stock", l: "In stock" },
];
/** Filters that accept several values. */
const MULTI = ["brand", "size", "service", "from", "color", "material", "fit", "occasion", "season", "collection"] as const;
type Multi = (typeof MULTI)[number];
const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL", "6XL"];
const sizeRank = (s: string) => (SIZE_ORDER.includes(s) ? SIZE_ORDER.indexOf(s) : 100 + (Number(s) || 999));
const uniq = (a: string[]) => [...new Set(a)];
const PROVINCES = ["Sindh", "Punjab", "Khyber Pakhtunkhwa", "Islamabad", "Balochistan"];

export default function Explore() {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const { city, deliveryOf } = useShop();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");

  const query = sp.get("q") ?? "";
  const key = sp.toString();

  /** Change some parameters. Any change goes back to page 1. */
  const push = (changes: Record<string, string>, scroll = false) => {
    const n = new URLSearchParams(key);
    if (!("page" in changes)) n.delete("page");
    for (const [k, v] of Object.entries(changes)) {
      if (v) n.set(k, v);
      else n.delete(k);
    }
    const s = n.toString();
    router.replace(`${path}${s ? `?${s}` : ""}`, { scroll });
  };

  const f = useMemo(() => {
    const u = new URLSearchParams(key);
    const g = (k: string) => u.get(k) ?? "";
    const num = (k: string) => (/^\d+$/.test(g(k)) ? Number(g(k)) : null);
    return {
      q: g("q").trim().toLowerCase(),
      category: g("category"),
      group: g("group"),
      sub: g("sub"),
      multi: Object.fromEntries(MULTI.map((k) => [k, g(k).split(",").filter(Boolean)])) as Record<Multi, string[]>,
      min: num("min"),
      max: num("max"),
      rating: num("rating"),
      sort: g("sort"),
      page: Math.max(1, num("page") ?? 1),
    };
  }, [key]);

  const toggle = (k: string, v: string) => {
    const cur = f.multi[k as Multi];
    push({ [k]: (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join(",") });
  };

  const service: Record<string, (p: Product) => boolean> = {
    new: (p) => !!p.newArrival,
    sale: (p) => discount(p) > 0,
    flash: (p) => !!p.flash,
    free: (p) => {
      const d = deliveryOf(p.seller);
      const q = d ? quote(d, city, p.price) : null;
      return !!q?.available && q.fee === 0;
    },
    verified: (p) => !!sellerBySlug(p.seller)?.verified,
    stock: (p) => p.stock > 0,
  };
  const values: Record<Multi, (p: Product) => string[]> = {
    brand: (p) => [p.seller],
    size: (p) => p.sizes,
    service: (p) => SERVICES.filter((s) => service[s.v](p)).map((s) => s.v),
    from: (p) => [provinceOf(p)],
    color: (p) => p.colors.map((c) => c.name),
    material: (p) => [p.material],
    fit: (p) => (p.fit ? [p.fit] : []),
    occasion: (p) => p.occasions,
    season: (p) => [p.season],
    collection: (p) => (p.collection ? [p.collection] : []),
  };

  const group = groupBySlug(f.group);
  /** Products for the search and category only: filter options come from these. */
  const base = useMemo(() => {
    const words = f.q.split(/\s+/).filter(Boolean);
    return products.filter((p) => {
      if (group && !group.cats.some((c) => inCategory(p, c))) return false;
      if (f.category && !inCategory(p, f.category, f.sub || undefined)) return false;
      if (!words.length) return true;
      const c = categories.find((x) => x.slug === p.category)?.name ?? "";
      const text = `${p.name} ${c} ${subName(p.sub) ?? ""} ${p.fabric} ${p.material} ${p.colors.map((x) => x.name).join(" ")} ${sellerBySlug(p.seller)?.name ?? ""} ${p.description}`.toLowerCase();
      return words.every((w) => text.includes(w));
    });
  }, [f.q, f.category, f.sub, f.group]);

  /** Does a product pass the filters? `skip` leaves one group out, for the counts beside that group. */
  const passes = (p: Product, skip?: Multi) => {
    for (const k of MULTI) {
      if (k === skip) continue;
      const want = f.multi[k];
      if (!want.length) continue;
      const has = values[k](p);
      // Service options narrow together (free delivery AND on sale); the rest are any-of.
      if (k === "service" ? !want.every((w) => has.includes(w)) : !want.some((w) => has.includes(w))) return false;
    }
    if (f.min !== null && p.price < f.min) return false;
    if (f.max !== null && p.price > f.max) return false;
    if (f.rating && p.rating < f.rating) return false;
    return true;
  };
  const list = base.filter((p) => passes(p));
  const by: Record<string, (a: Product, b: Product) => number> = {
    sold: (a, b) => b.sold - a.sold,
    new: (a, b) => b.createdAt - a.createdAt,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
  };
  // Best match: in stock first, then what sells and rates well.
  list.sort(by[f.sort] ?? ((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || b.sold * b.rating - a.sold * a.rating));

  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = Math.min(f.page, pages);
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const has = (k: Multi) => uniq([...base.flatMap(values[k]), ...f.multi[k]]).filter(Boolean);
  const hexes = new Map(products.flatMap((p) => p.colors).map((c) => [c.name, c.hex]));
  const plain = (a: string[]): Option[] => a.map((v) => ({ v, l: v }));
  const options: Record<Multi, Option[]> = {
    brand: sellers.filter((s) => has("brand").includes(s.slug)).map((s) => ({ v: s.slug, l: s.name })),
    size: plain(has("size").sort((a, b) => sizeRank(a) - sizeRank(b))),
    service: SERVICES.filter((s) => has("service").includes(s.v)),
    from: plain(PROVINCES.filter((v) => has("from").includes(v))),
    color: has("color").sort().map((v) => ({ v, l: v, hex: hexes.get(v) })),
    material: plain(has("material").sort()),
    fit: plain(has("fit").sort()),
    occasion: occasions.filter((o) => has("occasion").includes(o.slug)).map((o) => ({ v: o.slug, l: o.name })),
    season: plain(SEASONS.filter((v) => has("season").includes(v))),
    collection: collections.filter((o) => has("collection").includes(o.slug)).map((o) => ({ v: o.slug, l: o.name })),
  };
  for (const k of MULTI) {
    // Service options narrow together, so count inside the current results.
    const pool = k === "service" ? list : base.filter((p) => passes(p, k));
    options[k] = options[k].map((o) => ({ ...o, n: pool.filter((p) => values[k](p).includes(o.v)).length }));
  }
  const labelOf = (k: Multi, v: string) => options[k].find((o) => o.v === v)?.l ?? v;

  const n = (x: number) => x.toLocaleString("en-US");
  const chips = [
    ...MULTI.flatMap((k) => f.multi[k].map((v) => ({ id: k + v, l: k === "size" ? `Size ${v}` : k === "from" ? `From ${v}` : labelOf(k, v), off: () => toggle(k, v) }))),
    ...(f.min !== null || f.max !== null
      ? [{ id: "price", l: f.min !== null && f.max !== null ? `PKR ${n(f.min)} to ${n(f.max)}` : f.min !== null ? `PKR ${n(f.min)} and up` : `Up to PKR ${n(f.max!)}`, off: () => push({ min: "", max: "" }) }]
      : []),
    ...(f.rating ? [{ id: "rating", l: `${f.rating} stars and up`, off: () => push({ rating: "" }) }] : []),
  ];
  const clear = () => push({ ...Object.fromEntries(MULTI.map((k) => [k, ""])), min: "", max: "", rating: "" });

  const cat = categories.find((c) => c.slug === f.category);
  const single = (["collection", "occasion", "service", "brand"] as Multi[]).find((k) => f.multi[k].length === 1);
  const sale = f.multi.service.length === 1 && f.multi.service[0] === "sale" && !cat && !group;
  const title = query || (f.sub ? subName(f.sub) : cat?.name) || group?.label || (sale ? "Sale" : single ? labelOf(single, f.multi[single][0]) : "All products");

  const filters = (
    <div className="divide-y divide-gg-border text-[14px]">
      <Block title="Category" first>
        {cat ? (
          <>
            <button type="button" onClick={() => push({ category: "", sub: "", group: "" })} className="flex min-h-8 items-center gap-1 text-gg-muted hover:text-gg-ink"><ChevronLeft className="h-4 w-4" /> All categories</button>
            <button type="button" onClick={() => push({ sub: "" })} className={`block min-h-8 text-left ${f.sub ? "text-gg-muted hover:text-gg-ink" : "font-semibold"}`}>{cat.name}</button>
            {cat.subs.map((s) => (
              <button key={s.slug} type="button" aria-pressed={f.sub === s.slug} onClick={() => push({ sub: s.slug })} className={`block min-h-8 pl-4 text-left ${f.sub === s.slug ? "font-semibold" : "text-gg-muted hover:text-gg-ink"}`}>{s.name}</button>
            ))}
          </>
        ) : (
          <More
            show={8}
            items={categories.filter((c) => base.some((p) => inCategory(p, c.slug))).map((c) => (
              <button key={c.slug} type="button" onClick={() => push({ category: c.slug, sub: "", group: "" })} className="block min-h-8 text-left text-gg-muted hover:text-gg-ink">{c.name}</button>
            ))}
          />
        )}
      </Block>
      <Checks title="Brand" k="brand" o={options.brand} on={f.multi.brand} toggle={toggle} />
      <SizeBlock o={options.size} on={f.multi.size} toggle={toggle} />
      <PriceBlock min={f.min} max={f.max} apply={(min, max) => push({ min, max })} />
      <Checks title="Colour" k="color" o={options.color} on={f.multi.color} toggle={toggle} />
      <Checks title="Fabric" k="material" o={options.material} on={f.multi.material} toggle={toggle} />
      <Checks title="Fit" k="fit" o={options.fit} on={f.multi.fit} toggle={toggle} />
      <Checks title="Occasion" k="occasion" o={options.occasion} on={f.multi.occasion} toggle={toggle} />
      <Checks title="Season" k="season" o={options.season} on={f.multi.season} toggle={toggle} />
      <Checks title="Service and promotion" k="service" o={options.service} on={f.multi.service} toggle={toggle} />
      <Checks title="Shipped from" k="from" o={options.from} on={f.multi.from} toggle={toggle} />
      <Block title="Rating">
        {[4, 3, 2, 1].map((r) => (
          <button key={r} type="button" aria-pressed={f.rating === r} aria-label={`${r} stars and up`} onClick={() => push({ rating: f.rating === r ? "" : String(r) })} className={`flex min-h-8 items-center gap-1 ${f.rating === r ? "font-semibold" : "text-gg-muted hover:text-gg-ink"}`}>
            {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`h-[18px] w-[18px] ${i <= r ? "text-gg-obsidian" : "text-[#DEDBD4]"}`} fill="currentColor" strokeWidth={0} />)}
            <span className="ml-1.5">and up</span>
          </button>
        ))}
      </Block>
    </div>
  );

  const sortTab = (v: string, l: string) => (
    <button type="button" aria-pressed={f.sort === v} onClick={() => push({ sort: v })} className={`min-h-11 flex-1 whitespace-nowrap text-[13px] ${f.sort === v ? "font-bold text-gg-obsidian" : "text-gg-muted"}`}>{l}</button>
  );
  const viewBtn = (v: "grid" | "list", Icon: React.ElementType) => (
    <button type="button" aria-label={`${v} view`} aria-pressed={view === v} onClick={() => setView(v)} className={`ml-1 grid h-10 w-10 place-items-center rounded-lg ${view === v ? "bg-gg-obsidian text-white" : "text-gg-muted hover:bg-gg-surface"}`}><Icon className="h-5 w-5" /></button>
  );
  const crumb = <ChevronRight className="h-3.5 w-3.5" aria-hidden />;

  return (
    <Page query={query} flush>
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 px-4 pt-4 text-[13px] text-gg-muted">
        <Link href="/" className="hover:text-gg-ink">Home</Link>{crumb}
        {(cat || group) && <><Link href="/explore" className="hover:text-gg-ink">All products</Link>{crumb}</>}
        {cat && f.sub && <><Link href={`/explore?category=${cat.slug}`} className="hover:text-gg-ink">{cat.name}</Link>{crumb}</>}
        <span className="text-gg-ink">{title}</span>
      </nav>

      {/* phone: sort tabs and filter button */}
      <div className="sticky top-[112px] z-20 mt-2 flex border-y border-gg-border bg-white px-2 md:hidden">
        {sortTab("", "Best match")}
        {sortTab("sold", "Top sales")}
        <button type="button" onClick={() => push({ sort: f.sort === "price-asc" ? "price-desc" : "price-asc" })} className={`min-h-11 flex-1 text-[13px] ${f.sort.startsWith("price") ? "font-bold text-gg-obsidian" : "text-gg-muted"}`}>Price {f.sort === "price-desc" ? "↓" : f.sort === "price-asc" ? "↑" : "↕"}</button>
        <button type="button" onClick={() => setOpen(true)} className="flex min-h-11 flex-1 items-center justify-center gap-1.5 border-l border-gg-border text-[13px] font-semibold"><SlidersHorizontal className="h-4 w-4" /> Filter{chips.length ? ` (${chips.length})` : ""}</button>
      </div>

      <div className="flex gap-7 px-4 pt-4">
        <aside aria-label="Filters" className="hidden w-[216px] shrink-0 md:block">{filters}</aside>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-end gap-x-4 gap-y-3 border-b border-gg-border pb-4">
            <div className="flex-1">
              <h1 className="text-[20px] font-bold tracking-tight md:text-[24px]">{title}</h1>
              <p className="mt-0.5 text-[14px] text-gg-muted" aria-live="polite">{list.length} {list.length === 1 ? "item" : "items"} found{query ? ` for "${query}"` : ""}</p>
            </div>
            <label className="hidden items-center gap-2 text-[14px] md:flex">
              Sort by
              <select value={f.sort} onChange={(e) => push({ sort: e.target.value })} className="h-10 min-w-[180px] rounded-lg border border-gg-border bg-white px-3 outline-none focus:border-gg-obsidian">
                {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
              </select>
            </label>
            <div className="hidden items-center text-[14px] md:flex">View {viewBtn("grid", LayoutGrid)}{viewBtn("list", List)}</div>
          </div>

          {cat && !f.sub && !query && (
            <div className="no-scrollbar flex gap-3 overflow-x-auto pt-4">
              {cat.subs.map((s) => (
                <button key={s.slug} type="button" onClick={() => push({ sub: s.slug })} className="flex shrink-0 items-center gap-2.5 rounded-lg border border-gg-border bg-white py-1.5 pl-1.5 pr-4 text-[13px] font-medium hover:border-gg-obsidian">
                  <img src={thumb(products.find((p) => inCategory(p, cat.slug, s.slug))?.images[0] ?? cat.image)} alt="" className="h-11 w-11 rounded-md object-cover object-top" />{s.name}
                </button>
              ))}
            </div>
          )}

          {group && !cat && !query && (
            <div className="no-scrollbar flex gap-3 overflow-x-auto pt-4">
              {categories.filter((c) => group.cats.includes(c.slug)).map((c) => (
                <button key={c.slug} type="button" onClick={() => push({ group: "", category: c.slug, sub: "" })} className="flex shrink-0 items-center gap-2.5 rounded-lg border border-gg-border bg-white py-1.5 pl-1.5 pr-4 text-[13px] font-medium hover:border-gg-obsidian">
                  <img src={thumb(c.image)} alt="" className="h-11 w-11 rounded-md object-cover object-top" />{c.name}
                </button>
              ))}
            </div>
          )}

          {chips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-3">
              <span className="text-[13px] text-gg-muted">Filtered by</span>
              {chips.map((c) => (
                <button key={c.id} type="button" onClick={c.off} aria-label={`Remove filter ${c.l}`} className="flex min-h-8 items-center gap-1.5 rounded-md border border-gg-border bg-gg-surface px-2.5 text-[13px] hover:border-gg-obsidian">{c.l} <X className="h-3.5 w-3.5" /></button>
              ))}
              <button type="button" onClick={clear} className="min-h-8 px-1 text-[13px] font-semibold underline">Clear all</button>
            </div>
          )}

          {list.length === 0 ? (
            <EmptyState title="No products match" text={chips.length ? "Remove a filter or widen the price range." : "Check the spelling or try a shorter word."} action="See all products" href="/explore" />
          ) : (
            <div className={view === "list" ? "grid gap-3 pt-4 xl:grid-cols-2" : "grid grid-cols-2 gap-3 pt-4 lg:grid-cols-4 xl:grid-cols-5"}>
              {shown.map((p) => <ProductCard key={p.id} p={p} list={view === "list"} />)}
            </div>
          )}

          {pages > 1 && (
            <nav aria-label="Pages" className="mt-8 flex justify-center gap-1.5 md:justify-end">
              <PageBtn off={page === 1} label="Previous page" onClick={() => push({ page: page - 1 > 1 ? String(page - 1) : "" }, true)}><ChevronLeft className="h-4 w-4" /></PageBtn>
              {Array.from({ length: pages }, (_, i) => i + 1).map((x) => <PageBtn key={x} on={x === page} label={`Page ${x}`} onClick={() => push({ page: x > 1 ? String(x) : "" }, true)}>{x}</PageBtn>)}
              <PageBtn off={page === pages} label="Next page" onClick={() => push({ page: String(page + 1) }, true)}><ChevronRight className="h-4 w-4" /></PageBtn>
            </nav>
          )}
        </div>
      </div>

      {open && <Drawer onClose={() => setOpen(false)} onClear={clear} count={list.length}>{filters}</Drawer>}
    </Page>
  );
}

/** Phone filters: a panel from the right. */
function Drawer({ children, onClose, onClear, count }: { children: React.ReactNode; onClose: () => void; onClear: () => void; count: number }) {
  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = before;
      document.removeEventListener("keydown", esc);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="fixed inset-0 z-50 bg-black/50 md:hidden" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Filters" onClick={(e) => e.stopPropagation()} className="ml-auto flex h-full w-[86%] max-w-[360px] flex-col bg-white">
        <div className="flex items-center justify-between border-b border-gg-border py-2 pl-4 pr-2">
          <p className="text-[17px] font-bold">Filter</p>
          <button type="button" autoFocus aria-label="Close filters" onClick={onClose} className="grid h-11 w-11 place-items-center"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-4">{children}</div>
        <div className="pb-safe border-t border-gg-border">
          <div className="grid grid-cols-2 gap-3 p-3"><Button variant="outline" onClick={onClear}>Reset</Button><Button onClick={onClose}>Show {count}</Button></div>
        </div>
      </div>
    </div>
  );
}

function PageBtn({ children, label, onClick, on, off }: { children: React.ReactNode; label: string; onClick: () => void; on?: boolean; off?: boolean }) {
  return (
    <button type="button" aria-label={label} aria-current={on ? "page" : undefined} disabled={off} onClick={onClick} className={`grid h-10 min-w-10 place-items-center rounded-lg border px-2 text-[14px] disabled:opacity-35 ${on ? "border-gg-obsidian bg-gg-obsidian font-semibold text-white" : "border-gg-border hover:border-gg-obsidian"}`}>{children}</button>
  );
}
