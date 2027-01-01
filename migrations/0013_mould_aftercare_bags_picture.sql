-- Example picture of the bags for the mould aftercare post, until John's own photo arrives.
UPDATE posts SET body = REPLACE(body, '
5. Stop using it if it’s torn or leaking beads.', '
5. Stop using it if it’s torn or leaking beads.

![Computer-made picture of two reusable dehumidifier bags on the floor behind the front seats of a car](/images/reusable-dehumidifier-bags-car-floor.webp "Example picture made on a computer. Your bags may look different.")') WHERE slug = 'car-mould-aftercare-tips' AND instr(body, '/images/reusable-dehumidifier-bags-car-floor.webp') = 0;
