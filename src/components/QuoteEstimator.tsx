"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type DragEvent, type FormEvent } from "react";
import { REVIEWS, whatsappLink } from "@/data/site";
import { ACCEPT_ATTR, MAX_FILES, NOT_SURE, QUOTE_OPTIONS, resolvePreset, validatePhotos, validateQuote, type FieldErrors, type QuoteFields } from "@/lib/quote";
import { ArrowRight, CheckIcon, ClockIcon, CloseIcon, UploadIcon, WhatsAppIcon } from "./Icons";
import { useContactPhone } from "./LocalContact";

/* Car sizes. Each package has its own fixed price per size (see PRICES); before a size is picked the
   cards show the hatchback price as "from". John confirms the final figure after seeing the car. */
const SIZES = [
  { id: "small", label: "Hatchback / Coupe" },
  { id: "medium", label: "Saloon / Crossover" },
  { id: "large", label: "Range Rover / Large SUV" },
] as const;

/* Small car outlines for the size buttons (hatchback, saloon, SUV), drawn on a 64×28 box. */
const SIZE_ICONS: Record<string, string> = {
  small: "M6 21h3a4 4 0 0 1 8 0h22a4 4 0 0 1 8 0h4v-6l-4-2-8-7H17l-7 7-4 2z",
  medium: "M3 21h4a4 4 0 0 1 8 0h28a4 4 0 0 1 8 0h7v-5l-6-3-10-6H22l-8 6-11 3z",
  large: "M3 21h5a4 4 0 0 1 8 0h28a4 4 0 0 1 8 0h7V9l-5-4H18l-7 6-8 2z",
};
function CarIcon({ size }: { size: string }) {
  return (
    <svg className="qe__size-ic" viewBox="0 0 64 28" width="52" height="23" aria-hidden="true">
      <path d={SIZE_ICONS[size]} fill="currentColor" opacity=".16" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx={size === "small" ? 13 : size === "medium" ? 11 : 12} cy="21" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx={size === "small" ? 43 : 47} cy="21" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
type SizeId = (typeof SIZES)[number]["id"];

/* Groups in the package list, each under a small heading. */
const CATS = [
  { id: "popular", label: "Most popular" },
  { id: "interior", label: "Interior care" },
  { id: "specialist", label: "Specialist" },
] as const;
type CatId = (typeof CATS)[number]["id"];

/* ---------------------------------------------------------------------------------------------
   PRICE LIST — the one place to change the prices shown in the quote pop-up (John's table,
   updated 21 December 2026). There is no percentage uplift: each size has its own set price.
   • { small, medium, large }: a fixed price for each car size (hatchback, saloon, large SUV).
   • { flat }: one "from" price for every size.
   • "inspection": no price, shows "Quote on inspection".
   --------------------------------------------------------------------------------------------- */
type Price = Record<SizeId, number> | { flat: number } | "inspection";
const PRICES: Record<string, Price> = {
  mini: { small: 109, medium: 129, large: 149 },
  deluxe: { small: 189, medium: 209, large: 239 },
  extreme: { small: 239, medium: 289, large: 329 },
  lease: { small: 289, medium: 329, large: 360 },
  paint: { small: 310, medium: 360, large: 410 },
  ceramic: { flat: 399 }, // Entry from £399, Enhanced from £499, Premium from £699 (explained on the Ceramic Coating page)
  bodywork: "inspection", // collection service: always quoted on inspection
  interior: { small: 189, medium: 239, large: 310 },
  steam: { small: 189, medium: 239, large: 310 },
  mould: { small: 189, medium: 239, large: 310 },
  leather: { small: 95, medium: 129, large: 189 },
  supercar: { flat: 289 },
  softtop: { flat: 189 },
};

/* ---------------------------------------------------------------------------------------------
   DAMP PROTECTION PACK — optional extra, shown only with Mould & Odour Removal.
   OFF until John says the bags are in stock: then change PACK_IN_STOCK to true. Nothing else to do.
   --------------------------------------------------------------------------------------------- */
const PACK_IN_STOCK: boolean = false;
const PACKS = [
  { id: "", label: "No thanks", fits: "", price: 0 },
  { id: "2", label: "2 reusable dehumidifier bags", fits: "small cars and hatchbacks", price: 30 },
  { id: "4", label: "4 reusable dehumidifier bags", fits: "bigger cars, SUVs and vans", price: 55 },
] as const;

/** The price of a package for a car size ("" = not picked yet: the hatchback price, shown as "from"). */
const priceFor = (id: string, size: SizeId | ""): number | "inspection" | undefined => {
  const p = PRICES[id];
  if (!p || p === "inspection") return p;
  if ("flat" in p) return p.flat;
  return p[size || "small"];
};

/* The pop-up packages with a price per car size. `option` / `detail` map each one onto the quote
   API's service field (QUOTE_OPTIONS / serviceLabel in lib/quote.ts); `slugs` are the ?service= page
   links that preselect it. */
type Pkg = {
  id: string;
  cat?: CatId;
  name: string;
  desc: string;
  time?: string;
  img?: string;
  option: string;
  detail?: string;
  slugs?: string[];
};
const PACKAGES: Pkg[] = [
  {
    id: "mini",
    cat: "popular",
    name: "Mini Valet",
    desc: "A quick inside-and-out refresh: hand wash, wheels, glass, interior vacuum and wipe-down.",
    time: "1–2 hrs",
    img: "/images/hand-wash-mini-full-valet.webp",
    option: "mini-full-valet",
    slugs: ["mini-full-valet", "valeting-service", "mobile-car-wash", "maintenance-packages", "gift-vouchers"],
  },
  {
    id: "deluxe",
    cat: "popular",
    name: "Deluxe Full Valet",
    desc: "A full inside-and-out valet with hand polish & HD wax, engine bay clean, trim dye and alloy deep clean.",
    time: "2–3 hrs",
    img: "/images/porsche-taycan-valet-at-home.webp",
    option: "mini-full-valet",
    slugs: ["used-car-valet"],
  },
  {
    id: "extreme",
    cat: "popular",
    name: "Extreme Full Plus Valet",
    desc: "Our most thorough valet: a bespoke clean & detail inside and out, with leather care and spray-on wax.",
    time: "2–4 hrs",
    img: "/assets/img/opt/valet-brentford-480.webp",
    option: "mini-full-valet",
  },
  {
    id: "lease",
    cat: "popular",
    name: "Lease Return / Pre-Sale Detail",
    desc: "Inspection-ready full cabin deep clean, stain/odour removal & exterior gloss revival.",
    time: "3–4 hrs",
    img: "/assets/img/opt/used-car-valet-640.webp",
    option: "mini-full-valet",
    detail: "Lease Return Valet",
    slugs: ["lease-return-valet", "pre-sale-valet"],
  },
  {
    id: "paint",
    cat: "popular",
    name: "Paint Correction",
    desc: "Machine polishing to remove swirl marks and light scratches and bring back the gloss. Ceramic coating is a separate option.",
    time: "3–4 hrs",
    img: "/assets/img/opt/paint-correction-480.webp",
    option: "paint-correction-ceramic",
    detail: "Paint Correction",
    slugs: ["paint-correction"],
  },
  {
    id: "ceramic",
    cat: "popular",
    name: "Ceramic Coating",
    desc: "Long-lasting paint protection in three packages: Entry, Enhanced and Premium. John will recommend the right one for your car.",
    time: "Time varies",
    img: "/images/ceramic-coating-water-beading-red-paint.webp",
    option: "paint-correction-ceramic",
    detail: "Ceramic Coating",
    slugs: ["ceramic-coating", "paint-correction-ceramic"],
  },
  {
    id: "bodywork",
    cat: "popular",
    name: "Paint & Bodywork Restoration (Collection Service)",
    desc: "We collect your car and take it to our trusted partner garage for paint restoration, including alloy wheel refurbishment, bumper scuffs, dents and resprays, then bring it back to you.",
    time: "Collection and return",
    img: "/images/job-blue-paint-gloss-finish.webp",
    option: "restoration-refurb",
    slugs: ["restoration-refurb", "car-restoration", "alloy-wheel-refurb", "dent-removal", "bumper-scuff-repair", "bodywork-respray"],
  },
  {
    id: "interior",
    cat: "interior",
    name: "Interior Deep Clean",
    desc: "Seats, carpets, headlining, leather and trim deep cleaned, shampooed and steam sanitised.",
    time: "2–4 hrs",
    img: "/images/interior-deep-clean-steering-wheel.webp",
    option: "interior-deep-clean-steam",
    detail: "Interior Deep Clean",
    slugs: ["interior-deep-clean", "interior-deep-clean-steam"],
  },
  {
    id: "steam",
    cat: "interior",
    name: "Steam Cleaning & Sanitisation",
    desc: "Chemical-free steam clean that lifts grime and kills most germs in seats, carpets, vents and trim.",
    time: "2–3 hrs",
    img: "/images/interior-vacuum-seat-clean.webp",
    option: "interior-deep-clean-steam",
    detail: "Steam Cleaning",
    slugs: ["steam-cleaning"],
  },
  {
    id: "mould",
    cat: "interior",
    name: "Mould & Odour Removal",
    desc: "Steam cleaning and anti-fungal treatment to clear damp, mould and stubborn smells. Ozone treatment is £50 extra if needed. Prices may vary. John will assess your car and agree a quote with you before starting any work.",
    time: "2–4 hrs",
    img: "/assets/img/opt/mould-removal-480.webp",
    option: "interior-deep-clean-steam",
    detail: "Mould & Odour Removal",
    slugs: ["mould-odour-removal"],
  },
  {
    id: "leather",
    cat: "interior",
    name: "Leather & Upholstery Cleaning",
    desc: "Deep clean, stain and dye-transfer removal, then condition and protect with pH-balanced products.",
    time: "1–2 hrs",
    img: "/images/menu-valeting-clean-car-interior.webp",
    option: "premium-supercar-detailing",
    detail: "Leather & Upholstery",
    slugs: ["leather-upholstery"],
  },
  {
    id: "supercar",
    cat: "specialist",
    name: "Supercar & Classic Car Detailing",
    desc: "Discreet, marque-safe detailing for supercars and classics, from Ferrari, McLaren and Lamborghini to Porsche and Bentley, using paint-safe products that respect original finishes.",
    time: "2–3 hrs",
    img: "/images/job-yellow-supercar-hand-finish.webp",
    option: "premium-supercar-detailing",
    slugs: ["supercar-detailing", "classic-car-detailing", "car-detailing"],
  },
  {
    id: "softtop",
    cat: "specialist",
    name: "Soft-Top Cleaning & Proofing",
    desc: "Deep clean of fabric or vinyl roofs, then a premium proofer against rain, UV and staining. Price depends on condition.",
    time: "Up to 2 hrs",
    img: "/assets/img/opt/soft-top-480.webp",
    option: "soft-top-cleaning-proofing",
    slugs: ["soft-top-cleaning", "soft-top-cleaning-proofing"],
  },
];

const NOT_SURE_PKG: Pkg = { id: "not-sure", name: "Not sure, please advise", desc: "", option: NOT_SURE };

type Slot = { id: string; label: string; sub: string; when: string; icon: React.ReactNode };

const svg = (path: React.ReactNode) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {path}
  </svg>
);
const SLOT_ICONS = {
  next: svg(<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />),
  morning: svg(
    <>
      <path d="M17 18a5 5 0 0 0-10 0" />
      <path d="M12 2v7M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M8 6l4-4 4 4" />
    </>,
  ),
  afternoon: svg(
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4" />
    </>,
  ),
  weekend: svg(
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
    </>,
  ),
};

/** Slot choices with real dates worked out from today, so John sees exactly which day is meant. */
function slotOptions(now = new Date()): Slot[] {
  const day = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const plus = (n: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  const tmr = day(plus(1));
  const dow = now.getDay();
  let weekend: string;
  if (dow === 0) weekend = `Today, ${day(now)}`;
  else {
    const sat = plus(6 - dow);
    const sun = plus(7 - dow);
    weekend = `${sat.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" })} – ${day(sun)}`;
  }
  return [
    { id: "next", label: "Next available", sub: "Soonest John can do", when: "", icon: SLOT_ICONS.next },
    { id: "morning", label: "Tomorrow Morning", sub: `${tmr} · AM`, when: `${tmr}, morning`, icon: SLOT_ICONS.morning },
    { id: "afternoon", label: "Tomorrow Afternoon", sub: `${tmr} · PM`, when: `${tmr}, afternoon`, icon: SLOT_ICONS.afternoon },
    { id: "weekend", label: "This Weekend", sub: weekend, when: weekend, icon: SLOT_ICONS.weekend },
  ];
}

type Status = "idle" | "sending" | "success" | "error";
type Details = { name: string; phone: string; email: string; address: string; note: string };
const EMPTY: Details = { name: "", phone: "", email: "", address: "", note: "" };

/** Shown in the thank-you message: John's main WhatsApp line. */
const WA_NUMBER = { display: "07495 400369", link: "https://wa.me/447495400369" };

const money = (n: number) => `£${n}`;

/**
 * The quote pop-up: pick a car size and a package to see the starting price, choose a slot, add your
 * details and send. It posts to the same /api/quote endpoint (and the same checks) as the full form
 * on /contact.
 */
export default function QuoteEstimator({ preset, nonce, onClose }: { preset?: string | null; nonce?: number; onClose?: () => void }) {
  const phone = useContactPhone();
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState("");
  // nothing is picked when the pop-up opens: no package ("" = not chosen yet) and no time
  const [pkgId, setPkgId] = useState("");
  // the package list folds to the chosen card once a package is picked (or preset); "Change" opens it again
  const [pkgOpen, setPkgOpen] = useState(true);
  // Damp Protection Pack: null = not answered (nothing is pre-ticked)
  const [packId, setPackId] = useState<string | null>(null);
  const pkgsRef = useRef<HTMLDivElement>(null);
  // a service preselected from a page link that has no package card (e.g. Soft-Top Cleaning): used as the "Not sure" choice
  const [presetPkg, setPresetPkg] = useState<Pkg | null>(null);
  const slots = useMemo(() => slotOptions(), []);
  const [slot, setSlot] = useState("");
  const [d, setD] = useState<Details>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors & { size?: string }>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const [sent, setSent] = useState({ name: "", phone: "" });
  // optional photos of the car (same limits and API field as the full contact form)
  const [photos, setPhotos] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const thumbs = useMemo(() => photos.map((f) => URL.createObjectURL(f)), [photos]);
  useEffect(() => () => thumbs.forEach((u) => URL.revokeObjectURL(u)), [thumbs]);
  const addFiles = (list: FileList | File[] | null) => {
    const next = [...photos, ...Array.from(list ?? [])];
    const err = validatePhotos(next);
    setErrors((e) => ({ ...e, photos: err }));
    if (!err) setPhotos(next);
    if (fileRef.current) fileRef.current.value = "";
  };
  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  // Preselect from "?service=<slug>#quote" links each time the pop-up opens
  useEffect(() => {
    const r = resolvePreset(preset);
    setPresetPkg(null);
    setPkgOpen(!r);
    if (r) {
      const match = preset ? PACKAGES.find((p) => p.slugs?.includes(preset)) : undefined;
      if (match) setPkgId(match.id);
      else {
        const label = r.detail || QUOTE_OPTIONS.find((o) => o.value === r.option)?.label || "Your chosen service";
        // no card of its own: pick "Not sure", still sending the service to John
        setPresetPkg({ id: NOT_SURE_PKG.id, name: `${label} — John will advise`, desc: "", option: r.option, detail: r.detail });
        setPkgId(NOT_SURE_PKG.id);
      }
    }
    setStatus((st) => (st === "success" ? "idle" : st));
  }, [preset, nonce]);

  // Desktop shows the list in a scroll box: bring a preselected card into view inside it
  useEffect(() => {
    const box = pkgsRef.current;
    const on = box?.querySelector<HTMLElement>(".qe__pkg.is-on");
    if (!box || !on || box.scrollHeight <= box.clientHeight) return;
    box.scrollTop = Math.max(0, on.offsetTop - 34);
  }, [pkgId, pkgOpen]);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const list = PACKAGES;
  const pkgChosen = pkgId !== "";
  // not chosen yet, or "Not sure": sent as "Not sure, please advise" with no price
  const pkg = list.find((p) => p.id === pkgId) ?? presetPkg ?? NOT_SURE_PKG;
  const sizeLabel = SIZES.find((s) => s.id === size)?.label ?? "";
  const sizeText = sizeLabel || "Not sure, please advise";
  const sizeId = size as SizeId | "";
  // the price for the chosen size, or the smallest-car price as a "from" figure until a size is picked
  const priceOf = (p: Pkg) => {
    const n = priceFor(p.id, sizeId);
    return typeof n === "number" ? n : undefined;
  };
  const priceText = (p: Pkg) => {
    const n = priceFor(p.id, sizeId);
    if (n === "inspection") return "Quote on inspection";
    return n === undefined ? "" : `from ${money(n)}`;
  };
  const showPack = PACK_IN_STOCK && pkgChosen && pkg.id === "mould";
  const pack = showPack ? PACKS.find((p) => p.id && p.id === packId) : undefined;
  const basePrice = pkgChosen ? priceOf(pkg) : undefined;
  const price = basePrice === undefined ? undefined : basePrice + (pack?.price ?? 0);
  // sizes only matter for packages with a price per size
  const sizeMatters = !pkgChosen || (typeof PRICES[pkg.id] === "object" && !("flat" in (PRICES[pkg.id] as object)));

  const set = <K extends keyof Details>(k: K, v: Details[K]) => {
    setD((x) => ({ ...x, [k]: v }));
    if (errors[k as keyof FieldErrors]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const slotPick = slots.find((x) => x.id === slot);
  const timeText = slotPick ? `${slotPick.label}${slotPick.when ? ` (${slotPick.when})` : ""}` : "No preference, John will suggest";

  // progress chips in the header: tick a step only once the customer has made a choice there
  const steps = [
    { id: "size", label: "Size", done: !!size },
    { id: "package", label: "Package", done: pkgChosen },
    { id: "slot", label: "Time", done: !!slotPick },
    { id: "details", label: "Details", done: d.name.trim().length > 1 && d.phone.trim().length > 6 && d.address.trim().length > 1 },
  ];
  const goTo = (id: string) => {
    const el = formRef.current?.querySelector<HTMLElement>(`[data-step="${id}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    el?.querySelector<HTMLElement>("input:not(.sr-only), input, button")?.focus({ preventScroll: true });
  };
  const pickPkg = (id: string) => {
    setPkgId(id);
    setPkgOpen(false);
  };

  const pkgCard = (p: Pkg, on: boolean) => (
    <label key={p.id} className={`qe__pkg${on ? " is-on" : ""}`}>
      <input type="radio" name="package" className="sr-only" checked={on} onChange={() => pickPkg(p.id)} onClick={() => on && setPkgOpen(false)} />
      {p.img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.img} alt="" width={52} height={52} loading="lazy" decoding="async" />
      ) : (
        <span className="qe__pkg-ph" aria-hidden="true">
          ★
        </span>
      )}
      <span className="qe__pkg-body">
        <span className="qe__pkg-name">{p.name}</span>
        <span className="qe__pkg-desc">{p.desc || "Tell John about your car and he'll recommend the right package."}</span>
      </span>
      <span className="qe__pkg-meta">
        <span className="qe__pkg-price">{priceText(p) || "John will advise"}</span>
        {p.time && (
          <span className="qe__pkg-time">
            <ClockIcon width={11} height={11} /> {p.time}
          </span>
        )}
      </span>
    </label>
  );

  const pkgText = () =>
    `${pkg.name}${pkgChosen && priceText(pkg) ? ` (${priceText(pkg)})` : ""}${pack && price !== undefined ? ` + ${pack.label} (+${money(pack.price)}), total from ${money(price)}` : ""}`;
  const summary = () =>
    [
      `Package: ${pkgText()}`,
      `Car size: ${sizeText}`,
      `Preferred time: ${timeText}`,
      d.note.trim() ? `Car model / note: ${d.note.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (status === "sending") return;
    const fields: QuoteFields = {
      name: d.name,
      phone: d.phone,
      address: d.address,
      email: d.email,
      // the API needs the car: the note (make / model) if given, with the size
      car: d.note.trim() ? `${d.note.trim().slice(0, 60)} (${sizeText})` : sizeText,
      pets: "", // not asked in the pop-up: left blank rather than stored as "No pets"
      service: pkg.option,
      message: summary(),
    };
    const errs: FieldErrors & { size?: string } = { ...validateQuote(fields), photos: validatePhotos(photos) };
    delete errs.car; // covered by the size choice below
    delete errs.message;
    // a size is needed to price a sized package; otherwise "Not sure, please advise" is sent
    if (!size && pkgChosen && sizeMatters) errs.size = "Please choose your car size so we can show the right price.";
    const order = ["size", "name", "phone", "address", "email", "photos"] as const;
    const first = order.find((k) => errs[k]);
    setErrors(errs);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("sending");
    setServerError("");
    const body = new FormData();
    for (const [k, v] of Object.entries(fields)) body.append(k, String(v));
    body.append("service_detail", pkg.detail ?? "");
    // structured copies for the email to John
    body.append("car_size", sizeText);
    body.append("package", pkgText());
    body.append("preferred_time", timeText);
    body.append("note", d.note.trim());
    photos.forEach((f) => body.append("photos", f));
    // hidden spam-trap field: never blocks the request, the server only flags it
    body.append("ecv_hp", (formRef.current?.elements.namedItem("ecv_hp") as HTMLInputElement | null)?.value ?? "");

    try {
      const res = await fetch("/api/quote", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: FieldErrors; message?: string };
      if (res.ok && data.ok) {
        setSent({ name: d.name.trim(), phone: d.phone.trim() });
        setStatus("success");
        try {
          window.gtag?.("event", "Contact_Us", { transport_type: "beacon" });
        } catch {
          /* never block the form */
        }
        setD(EMPTY);
        setPhotos([]);
        setPackId(null);
        return;
      }
      if (data.errors) setErrors(data.errors);
      setServerError(data.message || "Sorry — we couldn't send your request just now. Please call or WhatsApp us and we'll quote you straight away.");
      setStatus("error");
    } catch {
      setServerError("Sorry — we couldn't reach our server. Please call or WhatsApp us and we'll quote you straight away.");
      setStatus("error");
    }
  };

  const err = (k: keyof FieldErrors | "size") =>
    errors[k] ? (
      <p className="field__error" id={`${uid}-${k}-err`}>
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: keyof FieldErrors | "size") => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined,
  });

  const waText = () =>
    `Hi John, I'd like a quote.\n${summary()}${d.name.trim() ? `\nName: ${d.name.trim()}` : ""}${d.address.trim() ? `\nArea: ${d.address.trim()}` : ""}`;

  if (status === "success") {
    return (
      <div className="qe qf__success" ref={successRef} tabIndex={-1} role="status">
        <span className="qf__success-icon">
          <CheckIcon width={28} height={28} />
        </span>
        <h2>Thanks, {sent.name}, your quote request is in.</h2>
        <p>
          John will call or WhatsApp you on <strong>{sent.phone}</strong> as soon as he can (7am–8pm, 7 days a week) to confirm your price and time.
        </p>
        <p>Nothing is booked yet and there’s nothing to pay now.</p>
        <p>
          In a hurry? Message us on WhatsApp:{" "}
          <a href={WA_NUMBER.link} target="_blank" rel="noopener noreferrer">
            {WA_NUMBER.display}
          </a>
          .
        </p>
        <div className="qf__success-actions">
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => {
              setStatus("idle");
              onClose?.();
            }}
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="qe"
      aria-labelledby={`${uid}-title`}
      {...{ toolname: "request_valeting_quote", tooldescription: "Request a free, no-obligation car valeting or detailing quote from Ecoverde Valeting & Detailing (West London). John calls back to confirm the price." }}
    >
      <div className="qe__head">
        <h2 id={`${uid}-title`} className="qe__title">
          <span className="qe__bolt" aria-hidden="true">
            ⚡
          </span>
          Get Your Free Quote
        </h2>
        <span className="qe__live">Instant price guide</span>
      </div>
      <ol className="qe__progress" aria-label="Quote steps">
        {steps.map((st, i) => (
          <li key={st.id}>
            <button type="button" className={`qe__chip${st.done ? " is-done" : ""}`} onClick={() => goTo(st.id)}>
              <span className="qe__chip-n" aria-hidden="true">
                {st.done ? <CheckIcon width={11} height={11} /> : i + 1}
              </span>
              {st.label}
              <span className="sr-only">{st.done ? " (done)" : ""}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="qe__intro">Choose your car size and package to see your starting price, then get your free quote.</p>

      {/* Spam trap: hidden from people, screen readers and keyboards; autofill is off and the name is
          one browsers won't recognise. aria-hidden + inert + visibility:hidden so no screen reader
          (VoiceOver, TalkBack) reaches it. Filling it never blocks a request (the server only flags it). */}
      <div className="hp-wrap" aria-hidden="true" inert style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden", visibility: "hidden" }}>
        <label htmlFor={`${uid}-ecv_hp`}>Leave this empty</label>
        <input type="text" id={`${uid}-ecv_hp`} name="ecv_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      </div>

      <div className="qe__main">
        <fieldset className="qe__step" data-step="size">
          <legend>
            <span>1.</span> Select option / size
          </legend>
          <div className="qe__sizes" role="radiogroup" aria-label="Car size" {...a11y("size")}>
            {SIZES.map((s) => (
              <label key={s.id} className={`qe__size${size === s.id ? " is-on" : ""}`}>
                <input
                  type="radio"
                  name="size"
                  className="sr-only"
                  checked={size === s.id}
                  onChange={() => {
                    setSize(s.id);
                    setErrors((e) => ({ ...e, size: undefined }));
                  }}
                />
                <CarIcon size={s.id} />
                <span className="qe__size-txt">{s.label}</span>
                <span className="qe__size-from">{pkgChosen && sizeMatters && typeof priceFor(pkg.id, s.id) === "number" ? `from ${money(priceFor(pkg.id, s.id) as number)}` : ""}</span>
              </label>
            ))}
          </div>
          {err("size")}
        </fieldset>

        <fieldset className="qe__step" data-step="package">
          <legend>
            <span>2.</span> Choose your package
          </legend>
          {pkgOpen ? (
            <>
              <div className="qe__pkgs" role="radiogroup" aria-label="Package" ref={pkgsRef}>
                {CATS.map((c) => (
                  <div key={c.id} className="qe__group" role="group" aria-label={c.label}>
                    <p className="qe__group-h" aria-hidden="true">
                      {c.label}
                    </p>
                    {list.filter((p) => p.cat === c.id).map((p) => pkgCard(p, pkgId === p.id))}
                  </div>
                ))}
              </div>
              <button
                type="button"
                className={`qe__notsure${pkgId === NOT_SURE_PKG.id ? " is-on" : ""}`}
                aria-pressed={pkgId === NOT_SURE_PKG.id}
                onClick={() => {
                  setPresetPkg(null);
                  pickPkg(NOT_SURE_PKG.id);
                }}
              >
                Not sure which one? Let John advise
              </button>
            </>
          ) : (
            <div className="qe__picked">
              {pkgCard(pkg, true)}
              <button type="button" className="qe__change" onClick={() => setPkgOpen(true)}>
                Change package
              </button>
            </div>
          )}
          {showPack && (
            <div className="qe__pack" role="radiogroup" aria-labelledby={`${uid}-pack`}>
              <p className="qe__pack-h" id={`${uid}-pack`}>
                Add a Damp Protection Pack? (optional)
              </p>
              {PACKS.map((p) => (
                <label key={p.id || "none"} className={`qe__pack-opt${packId === p.id ? " is-on" : ""}`}>
                  <input type="radio" name="pack" checked={packId === p.id} onChange={() => setPackId(p.id)} />
                  <span>
                    {p.label}
                    {p.price ? (
                      <>
                        , <b>+{money(p.price)}</b> ({p.fits})
                      </>
                    ) : null}
                  </span>
                </label>
              ))}
            </div>
          )}
        </fieldset>

      </div>

      <div className="qe__side">
        <fieldset className="qe__step" data-step="slot">
          <legend>
            <span>3.</span> Preferred time (John will confirm)
          </legend>
          <div className="qe__slots" role="radiogroup" aria-label="Preferred time">
            {slots.map((s) => (
              <label key={s.id} className={`qe__slot${slot === s.id ? " is-on" : ""}`}>
                <input type="radio" name="slot" className="sr-only" checked={slot === s.id} onChange={() => setSlot(s.id)} />
                <span className="qe__slot-ic" aria-hidden="true">
                  {s.icon}
                </span>
                <span className="qe__slot-txt">
                  <span className="qe__slot-name">{s.label}</span>
                  <span className="qe__slot-sub">{s.sub}</span>
                </span>
              </label>
            ))}
          </div>
          {pkgChosen && pkg.id === "ceramic" && (
            <p className="qe__ceramic-note">
              Ceramic coatings need dry, mild weather, so we mostly do them from spring to autumn. Pick any time and John will confirm the best date for your car.
            </p>
          )}
          <input className="qe__note" aria-label="Car model or note (optional)" placeholder="Car model / note (optional)" maxLength={300} value={d.note} onChange={(e) => set("note", e.target.value)} />
        </fieldset>
        <fieldset className="qe__step" data-step="details">
          <legend>
            <span>4.</span> Your details
          </legend>
          <div className="qe__grid">
            <div className="field">
              <label htmlFor={`${uid}-name`}>
                Name <span className="req">*</span>
              </label>
              <input id={`${uid}-name`} name="name" autoComplete="name" placeholder="Your name" value={d.name} onChange={(e) => set("name", e.target.value)} {...a11y("name")} />
              {err("name")}
            </div>
            <div className="field">
              <label htmlFor={`${uid}-phone`}>
                Phone <span className="req">*</span>
              </label>
              <input id={`${uid}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="07…" value={d.phone} onChange={(e) => set("phone", e.target.value)} {...a11y("phone")} />
              {err("phone")}
            </div>
            <div className="field">
              <label htmlFor={`${uid}-email`}>
                Email <span className="opt">(optional)</span>
              </label>
              <input id={`${uid}-email`} name="email" type="email" autoComplete="email" placeholder="you@example.com" value={d.email} onChange={(e) => set("email", e.target.value)} {...a11y("email")} />
              {err("email")}
            </div>
            <div className="field">
              <label htmlFor={`${uid}-address`}>
                Postcode / area <span className="req">*</span>
              </label>
              <input id={`${uid}-address`} name="address" autoComplete="postal-code" placeholder="e.g. W4 or Chiswick" value={d.address} onChange={(e) => set("address", e.target.value)} onBlur={(e) => set("address", e.target.value.trim().replace(/^([a-z]{1,2}\d[a-z\d]?)(\s*\d[a-z]{2})?$/i, (m) => m.toUpperCase()))} {...a11y("address")} />
              {err("address")}
            </div>
          </div>
          <div className="qe__photos">
            <label
              className={`qe__drop${dragging ? " is-dragging" : ""}${errors.photos ? " is-error" : ""}`}
              htmlFor={`${uid}-photos`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              <span className="qe__drop-ic" aria-hidden="true">
                <UploadIcon width={17} height={17} />
              </span>
              <span className="qe__drop-txt">
                <span className="qe__drop-main">Add photos of your car</span>
                <span className="qe__drop-sub" id={`${uid}-photos-hint`}>
                  Optional · helps John quote accurately · up to {MAX_FILES}
                </span>
              </span>
              <span className="qe__drop-btn" aria-hidden="true">
                {photos.length ? `${photos.length}/${MAX_FILES}` : "Browse"}
              </span>
            </label>
            <input
              ref={fileRef}
              id={`${uid}-photos`}
              className="sr-only"
              name="photos"
              type="file"
              accept={ACCEPT_ATTR}
              multiple
              onChange={(e) => addFiles(e.target.files)}
              aria-label="Add photos of your car (optional)"
              aria-describedby={errors.photos ? `${uid}-photos-err` : `${uid}-photos-hint`}
              aria-invalid={errors.photos ? true : undefined}
            />
            {photos.length > 0 && (
              <ul className="qe__thumbs" aria-label={`${photos.length} of ${MAX_FILES} photos added`}>
                {photos.map((p, i) => (
                  <li key={`${p.name}-${i}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={thumbs[i]} alt="" width={52} height={52} />
                    <button type="button" aria-label={`Remove ${p.name}`} onClick={() => setPhotos((ps) => ps.filter((_, j) => j !== i))}>
                      <CloseIcon width={11} height={11} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {err("photos")}
          </div>
        </fieldset>


        {status === "error" && (
          <div className="form-alert" role="alert">
            <p>{serverError}</p>
            <div>
              <a href={`tel:${phone.tel}`}>Call {phone.display}</a> ·{" "}
              <a href={whatsappLink(undefined, phone)} target="_blank" rel="noopener noreferrer">
                WhatsApp us
              </a>
            </div>
          </div>
        )}

        <p className="qe__nobook">
          This is a free, no-obligation quote request. John will call or WhatsApp you to confirm the price and time. Nothing is booked yet and there’s nothing to pay now.
        </p>

        <button type="submit" className="btn btn--primary btn--block qe__submit" disabled={status === "sending"} aria-busy={status === "sending"}>
          {status === "sending" ? (
            <>
              <span className="spinner" aria-hidden="true" /> Sending…
            </>
          ) : (
            <>
              Send My Free Quote Request{price !== undefined ? <span className="qe__submit-price">· {pack ? `from ${money(price)}` : priceText(pkg)}</span> : null} <ArrowRight width={16} height={16} />
            </>
          )}
        </button>
        <p className="qe__trust">
          <span>
            <b aria-hidden="true">★★★★★</b> {REVIEWS.rating} · {REVIEWS.total} reviews
          </span>
          <span>No prepayment</span>
          <span>Fully insured</span>
        </p>
        <a className="qe__wa" href={whatsappLink(waText(), phone)} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon width={15} height={15} /> Or send this on WhatsApp ({phone.display})
        </a>
        <p className="qf__privacy">
          We use your details only to quote and arrange your valet. See our <Link href="/privacy-policy">Privacy Policy</Link> and{" "}
          <Link href="/refund-policy">Refund Policy</Link>.
        </p>
      </div>
    </form>
  );
}
