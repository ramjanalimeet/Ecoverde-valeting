-- Photos for the mould aftercare post (Pexels licence: free for commercial use), until John's own photo of the bags arrives.
UPDATE posts SET body = REPLACE(body, '
- Notice any musty smell when you first get in. That’s when it’s easiest to spot.', '
- Notice any musty smell when you first get in. That’s when it’s easiest to spot.

![Clean, dry car footwell with a fabric floor mat](/images/clean-dry-car-footwell-mat.webp)') WHERE slug = 'car-mould-aftercare-tips' AND instr(body, '
- Notice any musty smell when you first get in. That’s when it’s easiest to spot.

![Clean, dry car footwell with a fabric floor mat](/images/clean-dry-car-footwell-mat.webp)') = 0;
UPDATE posts SET body = REPLACE(body, '
- a musty smell that returns soon after a clean', '
- a musty smell that returns soon after a clean

![Rain on a car window, seen from inside the car](/images/wet-car-window-seen-from-inside.webp)') WHERE slug = 'car-mould-aftercare-tips' AND instr(body, '
- a musty smell that returns soon after a clean

![Rain on a car window, seen from inside the car](/images/wet-car-window-seen-from-inside.webp)') = 0;
UPDATE posts SET cover = '/images/cleaning-damp-car-seat-extraction.webp' WHERE slug = 'car-mould-aftercare-tips' AND cover = '/images/interior-vacuum-seat-clean.webp';
