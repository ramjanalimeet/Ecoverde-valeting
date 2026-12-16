"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { whatsappLink } from "@/data/site";
import { NOT_SURE, QUOTE_OPTIONS, resolvePreset, validateQuote, type FieldErrors, type QuoteFields } from "@/lib/quote";
import { ArrowRight, CheckIcon, ClockIcon, WhatsAppIcon } from "./Icons";
import { useContactPhone } from "./LocalContact";

/* Car sizes. The size does not change the price shown: prices are the site's advertised "from" prices,
   and John confirms the final figure (which depends on size and condition). */
const SIZES = [
  { id: "small", label: "Hatchback / Coupe" },
  { id: "medium", label: "Saloon / Crossover" },
  { id: "large", label: "Range Rover / Large SUV / Supercar" },
] as const;

/* Packages, with the advertised "from" prices and timings used across the site. `option` and `detail`
   map each one onto the quote API's service field (see QUOTE_OPTIONS / serviceLabel in lib/quote.ts). */
type Pkg = { id: string; name: string; desc: string; from?: number; time?: string; img?: string; option: string; detail?: string };
const PACKAGES: Pkg[] = [
  {
    id: "mini",
    name: "Mini Valet",
    desc: "Snow foam & hand wash, wheels, interior vacuum, dash & glass.",
    from: 109,
    time: "60–90 min",
    img: "/assets/img/opt/menu-valeting-480.webp",
    option: "mini-full-valet",
  },
  {
    id: "deluxe",
    name: "Deluxe Full Valet",
    desc: "A full exterior refresh with a deep interior clean.",
    from: 189,
    time: "Up to 2 hrs",
    img: "/images/hand-wash-mini-full-valet.webp",
    option: "mini-full-valet",
  },
  {
    id: "extreme",
    name: "Extreme Full Plus Valet",
    desc: "Everything in a full valet, plus leather care and spray-on wax.",
    from: 239,
    time: "3–4 hrs",
    img: "/assets/img/opt/valet-brentford-480.webp",
    option: "mini-full-valet",
  },
  {
    id: "lease",
    name: "Lease Return / Pre-Sale Valet",
    desc: "A complete reset inside and out, timed to your handover or sale.",
    from: 289,
    time: "3–5 hrs",
    img: "/assets/img/opt/used-car-valet-640.webp",
    option: "mini-full-valet",
    detail: "Lease Return Valet",
  },
  {
    id: "interior",
    name: "Interior Deep Clean & Steam",
    desc: "Seats, carpets, leather and trim deep cleaned and sanitised.",
    from: 189,
    time: "2–4 hrs",
    img: "/images/interior-vacuum-seat-clean.webp",
    option: "interior-deep-clean-steam",
    detail: "Interior Deep Clean",
  },
  {
    id: "paint",
    name: "Paint Correction",
    desc: "Machine polishing for swirls and light scratches. Multi-stage from £289.",
    from: 189,
    img: "/assets/img/opt/paint-correction-480.webp",
    option: "paint-correction-ceramic",
    detail: "Paint Correction",
  },
  {
    id: "ceramic",
    name: "Ceramic Coating",
    desc: "IGL or Gtechniq ceramic protection, applied at your home or work.",
    from: 399,
    img: "/images/ceramic-coating-water-beading-red-paint.webp",
    option: "paint-correction-ceramic",
    detail: "Ceramic Coating",
  },
];
const NOT_SURE_PKG: Pkg = { id: "not-sure", name: "Not sure — John will advise", desc: "", option: NOT_SURE };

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
    { id: "next", label: "Next Available Slot", sub: "Soonest John can do", when: "", icon: SLOT_ICONS.next },
    { id: "morning", label: "Tomorrow Morning", sub: `${tmr} · AM`, when: `${tmr}, morning`, icon: SLOT_ICONS.morning },
    { id: "afternoon", label: "Tomorrow Afternoon", sub: `${tmr} · PM`, when: `${tmr}, afternoon`, icon: SLOT_ICONS.afternoon },
    { id: "weekend", label: "This Weekend", sub: weekend, when: weekend, icon: SLOT_ICONS.weekend },
  ];
}

type Status = "idle" | "sending" | "success" | "error";
type Details = { name: string; phone: string; email: string; address: string; note: string; consent: boolean };
const EMPTY: Details = { name: "", phone: "", email: "", address: "", note: "", consent: false };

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
  const [pkgId, setPkgId] = useState("deluxe");
  // a service preselected from a page link that has no package card of its own (e.g. Soft-Top Cleaning)
  const [presetPkg, setPresetPkg] = useState<Pkg | null>(null);
  const slots = useMemo(() => slotOptions(), []);
  const [slot, setSlot] = useState(slots[0].id);
  const [d, setD] = useState<Details>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors & { size?: string }>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const [sentName, setSentName] = useState("");

  // Preselect from "?service=<slug>#quote" links each time the pop-up opens
  useEffect(() => {
    const r = resolvePreset(preset);
    setPresetPkg(null);
    if (r) {
      const match = PACKAGES.find((p) => p.option === r.option && (p.detail ?? "") === r.detail) ?? PACKAGES.find((p) => p.option === r.option);
      if (match && !(r.detail && match.detail && match.detail !== r.detail)) setPkgId(match.id);
      else {
        const label = r.detail || QUOTE_OPTIONS.find((o) => o.value === r.option)?.label || "Your chosen service";
        setPresetPkg({ id: "preset", name: label, desc: "Tailored quote for your car.", option: r.option, detail: r.detail });
        setPkgId("preset");
      }
    }
    setStatus((st) => (st === "success" ? "idle" : st));
  }, [preset, nonce]);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const list = useMemo(() => (presetPkg ? [presetPkg, ...PACKAGES] : PACKAGES), [presetPkg]);
  const pkg = list.find((p) => p.id === pkgId) ?? NOT_SURE_PKG;
  const sizeLabel = SIZES.find((s) => s.id === size)?.label ?? "";

  const set = <K extends keyof Details>(k: K, v: Details[K]) => {
    setD((x) => ({ ...x, [k]: v }));
    if (errors[k as keyof FieldErrors]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const slotPick = slots.find((x) => x.id === slot) ?? slots[0];

  const summary = () =>
    [
      `Package: ${pkg.name}${pkg.from ? ` (from ${money(pkg.from)})` : ""}`,
      `Car size: ${sizeLabel}`,
      `Preferred slot: ${slotPick.label}${slotPick.when ? ` (${slotPick.when})` : ""}`,
      d.note.trim() ? `Note: ${d.note.trim()}` : "",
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
      car: d.note.trim() ? `${d.note.trim().slice(0, 60)} (${sizeLabel})` : sizeLabel,
      pets: "", // not asked in the pop-up: left blank rather than stored as "No pets"
      service: pkg.option,
      message: summary(),
      consent: d.consent,
    };
    const errs: FieldErrors & { size?: string } = { ...validateQuote(fields) };
    delete errs.car; // covered by the size choice below
    delete errs.message;
    if (!size) errs.size = "Please choose your car size.";
    const order = ["size", "name", "phone", "address", "email", "consent"] as const;
    const first = order.find((k) => errs[k]);
    setErrors(errs);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("sending");
    setServerError("");
    const body = new FormData();
    for (const [k, v] of Object.entries(fields)) if (k !== "consent") body.append(k, String(v));
    if (fields.consent) body.append("consent", "on");
    body.append("service_detail", pkg.detail ?? "");
    body.append("company", (formRef.current?.elements.namedItem("company") as HTMLInputElement | null)?.value ?? "");

    try {
      const res = await fetch("/api/quote", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: FieldErrors; message?: string };
      if (res.ok && data.ok) {
        setSentName(d.name.trim().split(/\s+/)[0] || "there");
        setStatus("success");
        try {
          window.gtag?.("event", "Contact_Us", { transport_type: "beacon" });
        } catch {
          /* never block the form */
        }
        setD(EMPTY);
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
        <h2>Thanks, {sentName}! Your request is in.</h2>
        <p>John will call you shortly to confirm your price and a time that suits you.</p>
        <p>Want to speak now, or send photos of your car? Message us on WhatsApp.</p>
        <div className="qf__success-actions">
          <a
            className="btn btn--wa"
            href={whatsappLink(`Hi John, I've just sent a quote request on your website — my name is ${sentName}.`, phone)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon width={18} height={18} /> Continue on WhatsApp
          </a>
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
          Instant Price &amp; Slot Estimator
        </h2>
        <span className="qe__live">Live interactive quote</span>
      </div>
      <p className="qe__intro">Choose your car size and package to see your starting price, then get your free quote.</p>

      {/* Honeypot — hidden from people, tempting to bots */}
      <div className="hp" aria-hidden="true">
        <label>
          Company <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="qe__main">
        <fieldset className="qe__step">
          <legend>
            <span>1.</span> Select your car size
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
                {s.label}
              </label>
            ))}
          </div>
          {err("size")}
        </fieldset>

        <fieldset className="qe__step">
          <legend>
            <span>2.</span> Choose your package
          </legend>
          <div className="qe__pkgs" role="radiogroup" aria-label="Package">
            {list.map((p) => (
              <label key={p.id} className={`qe__pkg${pkgId === p.id ? " is-on" : ""}`}>
                <input type="radio" name="package" className="sr-only" checked={pkgId === p.id} onChange={() => setPkgId(p.id)} />
                {p.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.img} alt="" width={64} height={64} loading="lazy" decoding="async" />
                ) : (
                  <span className="qe__pkg-ph" aria-hidden="true">
                    ★
                  </span>
                )}
                <span className="qe__pkg-body">
                  <span className="qe__pkg-name">{p.name}</span>
                  <span className="qe__pkg-desc">
                    {p.desc}
                    {p.time && (
                      <>
                        {" "}
                        <span className="qe__pkg-time">{p.time}</span>
                      </>
                    )}
                  </span>
                </span>
                <span className="qe__pkg-price">{p.from ? <>from {money(p.from)}</> : "Quote"}</span>
              </label>
            ))}
          </div>
          <button
            type="button"
            className={`qe__notsure${pkgId === NOT_SURE_PKG.id ? " is-on" : ""}`}
            aria-pressed={pkgId === NOT_SURE_PKG.id}
            onClick={() => setPkgId(NOT_SURE_PKG.id)}
          >
            Not sure which one? Let John advise
          </button>
        </fieldset>
      </div>

      <div className="qe__side">
        <fieldset className="qe__step">
          <legend>
            <span>3.</span> Preferred slot &amp; note
          </legend>
          <div className="qe__slots" role="radiogroup" aria-label="Preferred slot">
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
          <input className="qe__note" aria-label="Car model or note (optional)" placeholder="Car model / note (optional)" maxLength={300} value={d.note} onChange={(e) => set("note", e.target.value)} />
        </fieldset>

        <fieldset className="qe__step">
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
              <input id={`${uid}-address`} name="address" autoComplete="postal-code" placeholder="e.g. W4 or Chiswick" value={d.address} onChange={(e) => set("address", e.target.value)} {...a11y("address")} />
              {err("address")}
            </div>
          </div>
        </fieldset>

        <div className="qe__total" aria-live="polite">
          <div>
            <span className="qe__total-label">Estimated starting price</span>
            <strong className="qe__total-price">{pkg.from ? <>from {money(pkg.from)}</> : "Free tailored quote"}</strong>
            <span className="qe__total-pkg">
              {pkg.name}
              {sizeLabel ? ` · ${sizeLabel}` : ""}
            </span>
          </div>
          <div className="qe__total-side">
            {pkg.time && (
              <span>
                <ClockIcon width={13} height={13} /> {pkg.time}
              </span>
            )}
            <span>Final price confirmed by John</span>
            <span>No prepayment</span>
          </div>
        </div>

        <div className="field">
          <label className="consent" htmlFor={`${uid}-consent`}>
            <input id={`${uid}-consent`} name="consent" type="checkbox" checked={d.consent} onChange={(e) => set("consent", e.target.checked)} {...a11y("consent")} />
            <span>
              I agree to the <Link href="/refund-policy">Cancellation &amp; Refund Policy</Link> and ask for my service to be carried out within 14 days.
            </span>
          </label>
          {err("consent")}
        </div>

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

        <button type="submit" className="btn btn--primary btn--block qe__submit" disabled={status === "sending"} aria-busy={status === "sending"}>
          {status === "sending" ? (
            <>
              <span className="spinner" aria-hidden="true" /> Sending…
            </>
          ) : (
            <>
              Get a Free Quote <ArrowRight width={16} height={16} />
            </>
          )}
        </button>
        <a className="qe__wa" href={whatsappLink(waText(), phone)} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon width={15} height={15} /> Or send this on WhatsApp ({phone.display})
        </a>
        <p className="qf__privacy">
          We use your details only to quote and arrange your valet. See our <Link href="/privacy-policy">Privacy Policy</Link>.
        </p>
      </div>

      {/* Phones only: price + CTA always in reach at the bottom of the sheet. CSS shows either this button or .qe__submit, never both */}
      <div className="qe__bar">
        <div className="qe__bar-price">
          <span>{pkg.from ? "From" : "Your quote"}</span>
          <strong>{pkg.from ? money(pkg.from) : "Free"}</strong>
        </div>
        <button type="submit" className="btn btn--primary qe__bar-btn" disabled={status === "sending"} aria-busy={status === "sending"}>
          {status === "sending" ? "Sending…" : "Get a Free Quote"} <ArrowRight width={15} height={15} />
        </button>
      </div>
    </form>
  );
}
