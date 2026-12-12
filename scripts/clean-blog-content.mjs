// One-off clean-up of the blog articles in src/content/clone/pages.json (safe to re-run: every step is idempotent).
//   node scripts/clean-blog-content.mjs
// - removes the stale WordPress "recent posts" widget left inside some articles
// - removes editorial notes that leaked into the articles ("Internal link opportunity…", "Image placement idea…")
// - removes blank white filler images and empty paragraphs, strips ChatGPT data-start/data-end attributes
// - gives every article image a descriptive alt text
// - fixes "Schedule An FREE Estimate" headings and the bare YouTube URL
// - links the closing call-to-action of the guides the notes flagged to the contact page
// - gives every article <h2> an id, so the table of contents and search-result jump links work
import { readFileSync, writeFileSync } from "node:fs";

const FILE = "src/content/clone/pages.json";
const pages = JSON.parse(readFileSync(FILE, "utf8"));

/** Images that are plain white squares (1100×1100, 100% white). */
const BLANK = ["b-9d753ee60d60.jpg", "b-b6d8cbe929ba.jpg"];

/** Alt text by file, written from what each image shows. */
const ALT = {
  "b-5bf6063a20ac.jpg": "Ecoverde valeter wiping down a black car beside the Ecoverde mobile valeting van",
  "b-3ef265148d71.jpg": "Ecoverde valeter cleaning the front wing of a black car with a microfibre cloth",
  "b-d44e6cc3117f.jpg": "Valeter steam cleaning a black car's wheel arch with eco-friendly products",
  "b-beef615f15bb.jpg": "Valeter spraying and wiping a black car on a residential London street",
  "b-5a11f2db0ecd.jpg": "Mobile valeting van parked beside a grey SUV on a West London street",
  "b-10524b09aa67.jpg": "Technician in a mask steam cleaning a classic car in a restoration workshop",
  "b-89b76c451e1d.jpg": "Row of classic cars waiting for restoration in a workshop",
  "b-8f8fd443a18c.avif": "Mechanic inspecting the rusty, stripped body of a classic car on a lift",
  "b-b8b0353e283c.avif": "Restorer working on the corroded underside of a classic car",
  "b-fb5de15cfe97.jpg": "Valeter cleaning a car's wing mirror by hand during a full valet",
  "b-8730191908e2.jpg": "Masking tape applied along a black car's panel edges before machine polishing",
  "b-e65ac2bd6006.jpg": "Dirty car footwell and dashboard before an interior valet",
  "b-089bd4359fd8.jpg": "Close-up of dirt and crumbs trapped around a car's handbrake gaiter",
  "b-deb4bdce989c.jpg": "Detailer hand polishing the headlight and bonnet of a luxury car",
  "b-dccdc88939ad.jpg": "Valeter wiping a car dashboard with a microfibre cloth during a full valet",
  "b-b4d5497e0b9d.jpg": "Ecoverde valeter steam cleaning a car wheel on a driveway",
  "b-8e3e45e53c78.jpg": "Grey SUV on a sunny driveway next to the Ecoverde mobile valeting van",
  "b-c78c37f97742.jpg": "Van covered in snow foam during a mobile exterior wash",
};

/** [post, phrase in its closing paragraph] → link the phrase to /contact. */
const CONTACT_LINKS = [
  ["car-detailing-west-london-guide", "get in touch for a free quote"],
  ["machine-polishing-explained", "send us a few photos in good light"],
  ["mobile-valeting-vs-car-wash", "get in touch and we'll give you a straight answer"],
  ["car-cleaning-myths", "get in touch and we'll take an honest look"],
  ["leather-car-seat-care", "If your leather's already showing signs of wear, get in touch"],
  ["end-of-lease-car-prep", "If you've got a handback date coming up, get in touch"],
  ["convertible-roof-cleaning", "condition your roof's waterproofing is in, get in touch"],
  ["pet-hair-removal-car", "become a losing battle in your car, get in touch"],
  ["water-log-detailing", "get in touch as soon as you can"],
  ["how-often-wash-car", "holding up the way it used to between washes, get in touch"],
];

const slugify = (s) =>
  s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "and").replace(/&[a-z#0-9]+;/gi, " ").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");

function cleanProse(slug, prose) {
  let h = prose;
  // Leftover WordPress "recent posts" widget (stale titles and dates; the related-guides block replaces it)
  h = h.replace(/<ul>\s*(?:<li>\s*<a href="[^"]+">\s*<picture>[\s\S]*?<\/picture>\s*\d{2} \w{3} \d{4}\s*[\s\S]*?<\/a>\s*<\/li>\s*)+<\/ul>\s*/g, "");
  // Leaked editorial notes
  h = h.replace(/<p><em>(?:Internal link opportunity|Image placement idea)[\s\S]*?<\/em><\/p>\s*/g, "");
  // Blank filler images
  for (const f of BLANK) h = h.replace(new RegExp(`<picture>(?:(?!</picture>)[\\s\\S])*?${f.replace(".", "\\.")}[\\s\\S]*?</picture>`, "g"), "");
  // ChatGPT export attributes and stray tab runs between tags
  h = h.replace(/ data-(?:start|end)="\d+"/g, "").replace(/>[\t ]*\t[\t ]*</g, "><");
  // Empty paragraphs
  h = h.replace(/<p[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>\s*/g, "");
  // Alt text
  h = h.replace(/<img\b[^>]*>/g, (img) => {
    const file = /src="\/assets\/img\/blog\/([^"]+)"/.exec(img)?.[1];
    if (!file || !ALT[file]) return img;
    return /\salt="/.test(img) ? img.replace(/\salt="[^"]*"/, ` alt="${ALT[file]}"`) : img.replace(/^<img\b/, `<img alt="${ALT[file]}"`);
  });
  // Headings
  h = h.replace(/Schedule An FREE Estimate(?:&nbsp;|\s)*/g, "Get a Free Estimate");
  // Bare YouTube URL left behind by a WordPress embed
  h = h.replace(
    /(<\/p>|>)(https:\/\/www\.youtube\.com\/watch\?v=[\w-]+)(<h2)/g,
    '$1<p><a href="$2" target="_blank" rel="noopener">Watch our mobile valeting video on YouTube</a></p>$3',
  );
  // Closing call-to-action → contact page
  for (const [post, phrase] of CONTACT_LINKS) {
    if (post !== slug || h.includes(`<a href="/contact">`)) continue;
    const target = phrase.match(/get in touch(?: for a free quote| as soon as you can)?|send us a few photos/)[0];
    const at = h.indexOf(phrase);
    if (at < 0) throw new Error(`${slug}: closing phrase not found`);
    const i = at + phrase.indexOf(target);
    h = `${h.slice(0, i)}<a href="/contact">${target}</a>${h.slice(i + target.length)}`;
  }
  // Heading ids
  const ids = new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  h = h.replace(/<h2((?:(?!\sid=)[^>])*)>([\s\S]*?)<\/h2>/g, (whole, attrs, inner) => {
    let id = slugify(inner) || "section";
    for (let n = 2; ids.has(id); n++) id = `${slugify(inner)}-${n}`;
    ids.add(id);
    return `<h2${attrs} id="${id}">${inner}</h2>`;
  });
  return h;
}

let changed = 0;
for (const [slug, page] of Object.entries(pages)) {
  const start = page.html.indexOf('<div class="article-prose">');
  if (start < 0) continue;
  const end = page.html.lastIndexOf("</article>");
  const before = page.html.slice(start, end);
  const after = cleanProse(slug, before);
  if (after !== before) {
    page.html = page.html.slice(0, start) + after + page.html.slice(end);
    changed++;
  }
}

const out = "{\n" + Object.entries(pages).map(([k, v]) => `  ${JSON.stringify(k)}:${JSON.stringify(v)}`).join(",\n") + "\n}\n";
writeFileSync(FILE, out);
console.log(`Cleaned ${changed} articles`);
