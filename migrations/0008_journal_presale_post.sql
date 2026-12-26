-- New Journal post (December 2026 brief, section 12), and the old mould post retired: its URL now 301s to
-- /how-to-remove-mould-and-damp-smell-from-your-car (src/data/live-urls.ts, public/_redirects).
INSERT INTO posts (slug, title, excerpt, body, cover, status, created_at, updated_at, published_at) VALUES ('should-i-valet-my-car-before-selling', 'Should I valet my car before selling it?', 'Selling your car? When a valet is worth paying for, when a simple clean will do, and what to fix first. Honest advice from a West London valeter.', 'If you’re selling privately, yes, a valet is usually worth it. Your photos look better, and buyers get a good first impression when they open the door. If you’re part exchanging or using an online car buyer, a good clean is normally enough.

Here’s how I’d decide, and what I’d do before taking a single photo.

## Does a clean car really sell better?

Nobody can promise you a higher price, and I’d be wary of anyone who does. But first impressions matter. [Auto Trader’s advice for sellers](https://www.autotrader.co.uk/content/advice/how-should-you-prepare-your-car-before-selling-it), last updated in 2022, says its research found a clean, well-presented car could save you over £1,000 when you sell.

A dirty car also makes people wonder what else has been left. A clean one gives them less to haggle over.

## How are you selling it?

| How you’re selling | What I’d suggest |
|---|---|
| Privately | A full pre-sale valet, before you take photos |
| Luxury, classic or supercar | A pre-sale valet, plus paint correction if the whole car has swirls |
| Part exchange | A good clean, or a full valet if the inside is tired |
| Online car buyer | A good clean, so any marks can be seen and described fairly |

Dealers and online buyers tend to price against trade values, so a full detail may not pay for itself there.

## What do buyers notice first?

1. **The smell.** Dog, smoke and damp are hard to forget. An air freshener makes people suspicious.
2. **The wheels.** Brake dust and kerb marks stand out in photos.
3. **The glass.** Smeary windows make the whole car look tired.
4. **What they touch.** The steering wheel, gear stick, door handles and driver’s seat.
5. **The boot.** They will open it, especially on a family car or SUV.

## Should you fix scratches before selling?

It depends on the mark.

- **Light scratches, swirls and scuffs** can often be buffed out. We do that on the panels where they show, as part of our pre-sale valet.
- **Swirls all over the car** need a full [machine polish](/paint-correction-london), which is a separate job. It makes most sense on a dark, newer or higher-value car.
- **Deep scratches** may need filling and respraying at a bodyshop. Get a price first. Sometimes it’s better to leave the mark and be upfront about it.
- **Kerbed alloys** can often be improved with light sanding and a part respray, depending on the wheel.

## When should you have it done?

Have any repairs done first, then the valet, then the photos. Try to take photos within a day or two, in soft daylight against a plain background. If the car sits for a few weeks, give it a quick clean before each viewing.

## What a valet won’t do

It won’t fix a mechanical fault or hide damage, and it shouldn’t. Tell buyers about anything you know is wrong. Being honest saves arguments later.

## How much does a pre-sale valet cost?

Our [Pre-Sale Valet & Detailing](/ultimate-pre-sale-valet-in-london) starts from £289 for a small car, £329 for a medium car and £360 for a large SUV. It includes a full clean inside and out, light marks buffed out where they show, and spray-on ceramic protection.

If you’re part exchanging, a Deluxe Full Valet from £189 may be all you need. See our [price guide](/car-valet-cost-guide).

## Selling your car in West London?

[Send me a few photos on WhatsApp](https://wa.me/447495400369) with your postcode and how you plan to sell. I’ll tell you honestly what’s worth doing and what isn’t. We come to your home or workplace, seven days a week.

## Frequently asked questions

### Should I valet my car before part exchange?

A good clean is worth doing. A full pre-sale valet often isn’t, because dealers usually price against trade values.

### Should I clean my car before selling to an online car buyer?

Yes, but a simple, thorough clean is normally enough. It lets you describe the condition fairly.

### How long does a pre-sale valet take?

Usually three to five hours, depending on the size and condition of the car.

### Should I repair scratches before selling my car?

Light marks are often worth buffing out. For deeper damage, get a repair price first, then decide if it’s worth it for your car.', '/images/hero-green-bmw-valeted-west-london-1440.webp', 'published', '2026-12-26T09:00:00.000Z', '2026-12-26T09:00:00.000Z', '2026-12-26T09:00:00.000Z') ON CONFLICT(slug) DO NOTHING;
UPDATE posts SET status = 'draft' WHERE slug = 'how-to-remove-mould-from-car-interior';
