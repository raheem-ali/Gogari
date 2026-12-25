"use client";

// Building blocks of the filter panel on /explore.

import { useEffect, useState } from "react";
import { Play } from "lucide-react";

export type Option = { v: string; l: string; hex?: string; n?: number };
type Toggle = (k: string, v: string) => void;

const isNum = (s: string) => /^\d+$/.test(s);
const SIZE_SYSTEMS = [
  { v: "letter", l: "Clothing (XS to 6XL)", test: (s: string) => ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL", "6XL"].includes(s) },
  { v: "waist", l: "Waist (inches)", test: (s: string) => isNum(s) && Number(s) < 40 },
  { v: "shoe", l: "Shoes (EU)", test: (s: string) => isNum(s) && Number(s) >= 40 },
];

export function Block({ title, children, first }: { title: string; children: React.ReactNode; first?: boolean }) {
  return (
    <div role="group" aria-label={title} className={first ? "pb-4 pt-3 md:pt-0" : "py-4"}>
      <p className="mb-2 text-[15px] font-semibold">{title}</p>
      {children}
    </div>
  );
}

/** Shows the first few, then "View more". */
export function More({ items, show = 6 }: { items: React.ReactNode[]; show?: number }) {
  const [all, setAll] = useState(false);
  return (
    <>
      {all ? items : items.slice(0, show)}
      {items.length > show && (
        <button type="button" onClick={() => setAll(!all)} aria-expanded={all} className="mt-1 block min-h-8 text-[13px] font-semibold underline">{all ? "View less" : "View more"}</button>
      )}
    </>
  );
}

function Check({ o, on, onChange }: { o: Option; on: boolean; onChange: () => void }) {
  return (
    <label className={`flex min-h-8 items-center gap-2.5 text-gg-muted ${o.n === 0 && !on ? "opacity-45" : "cursor-pointer hover:text-gg-ink"}`}>
      <input type="checkbox" checked={on} disabled={o.n === 0 && !on} onChange={onChange} className="h-[17px] w-[17px] shrink-0 accent-[#111111]" />
      {o.hex && <span className="h-4 w-4 shrink-0 rounded-full border border-black/15" style={{ background: o.hex }} />}
      <span className={on ? "font-medium text-gg-ink" : ""}>{o.l}</span>
      {o.n !== undefined && <span className="ml-auto pr-2 text-[12px] tabular-nums">{o.n}</span>}
    </label>
  );
}

export function Checks({ title, k, o, on, toggle }: { title: string; k: string; o: Option[]; on: string[]; toggle: Toggle }) {
  if (!o.length) return null;
  return (
    <Block title={title}>
      <More items={o.map((x) => <Check key={x.v} o={x} on={on.includes(x.v)} onChange={() => toggle(k, x.v)} />)} />
    </Block>
  );
}

/** Size: choose the size system first, then tick sizes. */
export function SizeBlock({ o, on, toggle }: { o: Option[]; on: string[]; toggle: Toggle }) {
  const [sys, setSys] = useState("");
  const systems = SIZE_SYSTEMS.filter((s) => o.some((x) => s.test(x.v)));
  if (!systems.length) return null;
  const cur = systems.find((s) => s.v === sys) ?? systems.find((s) => on.some(s.test)) ?? systems[0];
  return (
    <Block title="Size">
      {systems.length > 1 && (
        <select aria-label="Size type" value={cur.v} onChange={(e) => setSys(e.target.value)} className="mb-2 h-10 w-full rounded-lg border border-gg-border bg-white px-2.5 text-[14px] outline-none focus:border-gg-obsidian">
          {systems.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
        </select>
      )}
      <div className="grid grid-cols-2">
        {o.filter((x) => cur.test(x.v)).map((x) => <Check key={x.v} o={x} on={on.includes(x.v)} onChange={() => toggle("size", x.v)} />)}
      </div>
    </Block>
  );
}

export function PriceBlock({ min, max, apply }: { min: number | null; max: number | null; apply: (min: string, max: string) => void }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  useEffect(() => {
    setA(min === null ? "" : String(min));
    setB(max === null ? "" : String(max));
  }, [min, max]);
  const digits = (v: string) => v.replace(/\D/g, "").slice(0, 7);
  const box = "h-10 w-full min-w-0 rounded-lg border border-gg-border px-2.5 text-[14px] outline-none focus:border-gg-obsidian";
  return (
    <Block title="Price">
      <form
        className="flex items-center gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          // Swap if typed the wrong way round.
          if (a && b && Number(a) > Number(b)) apply(b, a);
          else apply(a, b);
        }}
      >
        <input inputMode="numeric" aria-label="Lowest price" placeholder="Min" value={a} onChange={(e) => setA(digits(e.target.value))} className={box} />
        <span className="text-gg-muted">-</span>
        <input inputMode="numeric" aria-label="Highest price" placeholder="Max" value={b} onChange={(e) => setB(digits(e.target.value))} className={box} />
        <button type="submit" aria-label="Apply price" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gg-obsidian text-white"><Play className="h-3.5 w-3.5" fill="currentColor" /></button>
      </form>
    </Block>
  );
}
