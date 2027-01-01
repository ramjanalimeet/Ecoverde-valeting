-- Chiswick and Ealing Journal posts reframed around detailing (John's December 2026 page copy).
-- REPLACE only touches posts that still hold the old wording, so other dashboard edits are kept.
UPDATE posts SET body = REPLACE(body, 'Chiswick is one of our busiest areas. Tree-lined streets, period terraces, riverside flats around Strand-on-the-Green and offices near Chiswick Business Park — plenty of beautiful cars, and very few places to wash them. That is exactly where **mobile car valeting in Chiswick** comes in.', 'For the full Chiswick detailing service, see our [Chiswick page](/chiswick).

If you are a busy professional in Chiswick, or you own a luxury car, a supercar or a classic, you want the car looked after properly without losing half a day to it. That is exactly where **mobile car valeting in Chiswick** comes in: paint-safe valeting and detailing where the car is parked, from the tree-lined streets and period terraces to the riverside flats around Strand-on-the-Green and the offices near Chiswick Business Park.'), updated_at = '2027-01-01T09:00:00.000Z' WHERE slug = 'car-valeting-chiswick-w4' AND instr(body, 'Chiswick is one of our busiest areas. Tree-lined streets, period terraces, riverside flats around Strand-on-the-Green and offices near Chiswick Business Park — plenty of beautiful cars, and very few places to wash them. That is exactly where **mobile car valeting in Chiswick** comes in.') > 0;
UPDATE posts SET body = REPLACE(body, 'Yes — from a quick exterior wash to a full refresh. See our [mobile car wash packages](/services/mobile-car-wash).', 'Yes — an [exterior hand wash](/mobile-car-wash) from £45, as maintenance between valets or details. It is a hand wash, not a detail: it will not remove scratches or swirl marks. For scratch removal, the next step is paint correction.'), updated_at = '2027-01-01T09:00:00.000Z' WHERE slug = 'car-valeting-chiswick-w4' AND instr(body, 'Yes — from a quick exterior wash to a full refresh. See our [mobile car wash packages](/services/mobile-car-wash).') > 0;
UPDATE posts SET body = REPLACE(body, 'and which package to book.', 'and when your car needs a detail instead.'), updated_at = '2027-01-01T09:00:00.000Z' WHERE slug = 'mobile-car-wash-ealing-eco-friendly' AND instr(body, 'and which package to book.') > 0;
UPDATE posts SET body = REPLACE(body, '## Our mobile car wash packages

| Package | What''s included | Best for |
|---|---|---|
| Exterior basic wash | Snow foam and hand wash, wheels and tyres, hand dry | A quick, safe exterior clean |
| Exterior + interior wash | Basic wash + interior vacuum, dash and glass wipe | Weekly or fortnightly upkeep |
| Premium wash & shine | Exterior + interior + tyre dressing and spray sealant | Extra gloss and protection |
| Full wash & refresh | Premium + door shuts, sills, mats and interior refresh | The most complete wash |

Every package is quoted to your car — [see our mobile car wash service](/services/mobile-car-wash) or [request a free quote](/#quote).', '## Our maintenance washes

| Maintenance wash | What''s included | Best for |
|---|---|---|
| Maintenance wash with protection | Hand wash with tyre dressing and a protective finish | Extra gloss and protection between details |
| Exterior + interior maintenance | Hand wash + interior vacuum and wipe-down | Regular upkeep, inside and out |
| Exterior maintenance wash | Snow foam and hand wash, wheels and glass, hand dry | A car that is already in good condition |

If the interior needs a proper clean, book a [valet](/valeting-service) instead. Every wash is quoted to your car — [see our mobile car wash service](/mobile-car-wash) or [request a free quote](/#quote).'), updated_at = '2027-01-01T09:00:00.000Z' WHERE slug = 'mobile-car-wash-ealing-eco-friendly' AND instr(body, '## Our mobile car wash packages

| Package | What''s included | Best for |
|---|---|---|
| Exterior basic wash | Snow foam and hand wash, wheels and tyres, hand dry | A quick, safe exterior clean |
| Exterior + interior wash | Basic wash + interior vacuum, dash and glass wipe | Weekly or fortnightly upkeep |
| Premium wash & shine | Exterior + interior + tyre dressing and spray sealant | Extra gloss and protection |
| Full wash & refresh | Premium + door shuts, sills, mats and interior refresh | The most complete wash |

Every package is quoted to your car — [see our mobile car wash service](/services/mobile-car-wash) or [request a free quote](/#quote).') > 0;
UPDATE posts SET body = REPLACE(body, 'If your paint is already swirled, ask about [paint correction](/services/paint-correction).', '## When a wash is not enough

A wash is maintenance. For a luxury car, a supercar or a classic, or for paint that is already swirled, the next step is [detailing](/car-detailing) or [paint correction](/paint-correction-london), not another wash.

If your car has a [ceramic coating](/car-ceramic-coating), regular maintenance washes keep it working. We use pH-neutral shampoo, two buckets and a clean mitt, never a brush, so the wash does not strip the coating.'), updated_at = '2027-01-01T09:00:00.000Z' WHERE slug = 'mobile-car-wash-ealing-eco-friendly' AND instr(body, 'If your paint is already swirled, ask about [paint correction](/services/paint-correction).') > 0;
UPDATE posts SET excerpt = REPLACE(excerpt, 'our four wash packages', 'our maintenance washes') WHERE slug = 'mobile-car-wash-ealing-eco-friendly' AND instr(excerpt, 'our four wash packages') > 0;
