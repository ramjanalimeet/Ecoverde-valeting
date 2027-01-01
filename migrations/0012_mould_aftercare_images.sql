-- Illustrations for the mould aftercare post, until a real photo of the bags is supplied.
UPDATE posts SET body = REPLACE(body, '
5. Stop using it if it’s torn or leaking beads.', '
5. Stop using it if it’s torn or leaking beads.

![Diagram of a car from above: put dehumidifier bags in the middle of the dashboard, on the floor behind the front seats or in the boot, and never near the pedals or airbags](/images/where-to-put-dehumidifier-bags-in-car.webp)') WHERE slug = 'car-mould-aftercare-tips' AND instr(body, '
5. Stop using it if it’s torn or leaking beads.

![Diagram of a car from above: put dehumidifier bags in the middle of the dashboard, on the floor behind the front seats or in the boot, and never near the pedals or airbags](/images/where-to-put-dehumidifier-bags-in-car.webp)') = 0;
UPDATE posts SET body = REPLACE(body, '
- a musty smell that returns soon after a clean', '
- a musty smell that returns soon after a clean

![Diagram of a car from the side showing five signs of a leak: a wet footwell, water under the boot floor, a damp roof lining, misted windows and a musty smell](/images/signs-your-car-has-a-leak.webp)') WHERE slug = 'car-mould-aftercare-tips' AND instr(body, '
- a musty smell that returns soon after a clean

![Diagram of a car from the side showing five signs of a leak: a wet footwell, water under the boot floor, a damp roof lining, misted windows and a musty smell](/images/signs-your-car-has-a-leak.webp)') = 0;
UPDATE posts SET cover = '/images/dehumidifier-bags-car-footwell-illustration.webp' WHERE slug = 'car-mould-aftercare-tips' AND cover = '/images/interior-vacuum-seat-clean.webp';
