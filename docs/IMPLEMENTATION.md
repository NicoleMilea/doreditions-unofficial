# Dor Editions · implementation notes

Every technical and business decision made while designing the prototype, written for whoever builds the real platform (a person or a coding agent).
The prototype in this repo shows **how the platform behaves**. This file says **what has to exist behind it** and **why**. The README is a tour of the prototype pages.

Read this file whole before starting. Text in [brackets] is a placeholder still to be decided by the owners; build it configurable.

Last updated: 11 Dec 2026.

---

## 1. Principles

- **As simple as possible.** Two people build and run this. Prefer one well-known library over a custom system, and a managed service over a self-hosted one.
- **Bilingual from day one:** English and Romanian, every page, every email.
- **The prototype is the reference** for layout, copy, flows and states (empty, error, done). Copy the behaviour, not the code: the prototype is static HTML/JS with fake data and no storage.
- **Artist payment terms are confidential.** Percentages never appear on public pages, only in the private offer sheet, the contract and the artist's own Studio.

## 2. Stack (decided so far)

| Part | Choice | Notes |
|---|---|---|
| App | **Next.js** (App Router) | Not .NET. |
| Database | Postgres | With Prisma or Drizzle. |
| Auth | **Auth.js (next-auth v5)** | Magic links need a database adapter. |
| Email | **Resend** | Magic links and every system email. |
| Images | **sharp** | Web copies generated on upload (see §6). |
| File storage | Private bucket (e.g. S3 or Cloudflare R2) | Masters private; web copies public. [to choose] |
| Payments | [to choose] | The customer pays in the currency shown (EUR or RON). |
| Hosting | [to choose] | Domain doreditions.com is on Cloudflare. |

## 3. Languages and currency

- Two languages: `en` and `ro`. The prototype uses `?lang=ro`; the real site should use routes (`/ro/...`) and `hreflang`.
- **Prices are stored in euro, VAT included** (Romanian VAT 21% in examples).
- **The Romanian site shows lei.** Rule used in the prototype (`leiOf` in `assets/js/main.js`): euro × rate, rounded to the nearest amount ending in 9 (79 € → 419 lei). Rate in one place (`currency.rate`, 5.35 in the prototype).
- Recommended for production: **a fixed lei price list per size/product**, reviewed occasionally, not a daily conversion (so a print does not change price from day to day).
- **Totals are sums of the displayed unit prices** (a 419 lei print + a 419 lei frame = 838 lei), never a converted total.
- **Artist earnings** shown in lei convert at the exact rate, without the "ends in 9" rounding.
- The customer is charged in the currency they saw.
- On the Romanian site, cart and checkout default the delivery country to Romania.

## 4. Catalogue

### Product types
- **Print** (open edition), **Numbered edition** (limited run, never reprinted), **Object** (handmade by a maker; no sizes, no frames; each piece sold as is; stock = pieces made).

### Sizes and prices (EUR, VAT included)
| Shape | Sizes | Prices |
|---|---|---|
| Portrait | A4 (21 × 29.7), 30 × 40, 50 × 70, 70 × 100 (XL) | 40 / 45 / 79 / 119 |
| Landscape | A4 (29.7 × 21), 40 × 30, 70 × 50, 100 × 70 (XL) | same as portrait |
| Square | 50 × 50, 70 × 70, 100 × 100 (XL) | 69 / 99 / [149] |

- Frame price = print price for that size. **Frames launch after the shop, not at launch.** Everything about frames is hidden behind one flag, `D.features.frames` (data.js, off): the product page frame choice and the artist's recommended frame, the "Frame" row in the product details, the curator's "Recommended frame" step and preview line, the frames FAQ answer (says prints come unframed and fit standard frames), (the trade page is the exception: for professionals Dor arranges framing for the whole project through a partner framing workshop, not DOR frames, so it is always offered there). Switch it on when frames launch; the data (frame prices, `frameRec`) stays in place.
- Each print has: shape (detected from the file's pixel ratio), the sizes it is sold in (curator ticks them), a default size (the one the product page opens on), a recommended frame, a story (EN + RO).
- **File quality per size** = the file's pixels ÷ the size in inches: ≥ 240 dpi "Sharp", 150–239 "Check the test print", < 150 "Too small". Target: 300 dpi at the largest size sold (70 × 100 cm ≈ 8,300 × 11,800 px). Sizes under 150 dpi are not pre-ticked.
- **Small originals are not blown up**: for a work made from an original, sizes whose long side is more than 2× the original's long side are not pre-ticked (note: "over 2× the original: tick it only after a test print"). Rule of thumb, not a standard; the curator can still tick them. Example: an A4 original sells at A4 and 30 × 40.

### Shop by dor (what makes Dor different)
- "Dor" is the Romanian word for missing something you love; everyone has one, so the shop speaks to everyone, not only to Romanians.
- **For now only prints have dors**: the band shows only on the Prints page, product pages show dors only for prints, and the curator form asks for them only for prints. Editions and objects may get them later.
- Every print has **one or two dors**, chosen by the curator in the product page form (max 2): `home` (Dor de casă / Home), `someone` (Dor de cineva / Someone), `childhood` (Dor de copilărie / Childhood), `summer` (Dor de vară / Summer and the sea), `quiet` (Dor de liniște / Quiet), `far` (Dor de drum / Far away places). List in `D.dors` (data.js).
- Prints, Limited editions and Objects are separate pages (menu): each lists only its own kind and has no category chips; the chips exist only on the full shop page.
- **How filters look**: no boxes of selects. On the Prints page one quiet line, "Dor de: casă · cineva · copilărie · vară · liniște · drum" (EN "Longing for: home · someone…"), words you tap, the chosen one in cherry and underlined; a small "?" opens the one-line definition of dor. Under it a toolbar: a **Filters** button (with the number of active filters) that opens a sheet (from the right on desktop, from the bottom on phones) with Artist and Style as plain lists and Size as pills, results update live, "Show N works" closes it, "Clear all"; active filters show as small tags with × next to the button; **sort** is one small dropdown on the right, our own (not the phone's system menu): a small arched card that drops from the button, options as soft rows, the chosen one with a cherry dot; closes on choice, outside click or Esc; arrow keys move through it. The Style list only offers styles that exist in that category.
- **Size filter** (for people building a gallery wall): All, A4, 30 × 40, 50 × 70, 70 × 100 XL, 50 × 50, 70 × 70, 100 × 100 XL; a landscape size counts as its portrait twin (same frame, turned). With a size chosen, cards show that size's price (not "from") and open the product page on it (`product.html?id=…&size=…`); objects are left out, and the filter is hidden on the Objects page. `?size=30x40` in the shop URL.
- Shop page: a band above the filters with the definition ("dor (n.) the Romanian word for missing something you love. Everyone has one."), "What do you long for?" and one chip per dor; `?dor=home` filters, combines with the other filters, one dor at a time (click again to clear).
- Product page: the work's dors under the title, each a link to the shop filtered by it.
- Later, after the first version is live and there are more works: an optional **address of the work** (the place it shows or was made in), shown only when it exists, and a map. Not built now.

### Product page: choosing a size
- **Sheets** (sizes and shop filters) share one look: a wide, shallow arch along the top edge, soft warm-grey text (`#5A524B`, the chosen option in near-black), options as plain rows on hairlines (no boxes), the chosen size marked by a small cherry dot, size filters as words underlined in cherry. They glide in (0.65 s, ease-out) from the bottom on phones and from the right on desktop, and glide out the same way back (0.42 s, a closing animation, not just a disappearance) on close, Esc or a click outside; the backdrop fades with them. Spacing inside is tight: rows about 40 px, small gaps between groups.
- A print's page stays quiet: artist, title, dor, "from" price, one **Choose a size** button (plus favourite), then the story and details. The sizes with their prices, the add-to-bag button (with the price of the chosen size) and the "Send someone a dor" line open in a **sheet**: from the bottom on phones, from the right on desktop (same sheet as the shop filters). The default size is pre-selected; adding closes the sheet and opens the bag. The phone's sticky bar shows "from" price and opens the same sheet. Numbered editions and objects have no sizes and keep add to bag on the page.

### Images on a product page (prints and editions)
Order is fixed: **1. the artwork** (web copy of the scan or digital file, clean and flat) → **2. "On a wall"** (a generated room scene) → **3. real photos** (on a wall, in a home, a paper close-up).
- A print or edition **needs at least 2 real photos before it can be published** (`MIN_SHOTS = 2`). Objects need at least 1 photo (up to 6, one marked as cover).
- Photos can be added in the product page form, in the "Photos on the site" step of In progress, or later from the shop table (e.g. after the artist's home photo shoot).

## 5. Roles and accounts

| Role | How the account is made | How they sign in |
|---|---|---|
| Customer | Registers on the site | Google, Apple, email + password, or a magic link |
| Artist | **Only by invitation** from the curator | **Magic link only** |
| Curator (Dor team) | **Only by invitation** | **Magic link only** |

- The public register page **only ever creates customers**. Roles are set on the server, never from a form.
- Auth.js `signIn` callback: if the email belongs to an artist or curator, **refuse Google/Apple** and tell them to use the email link.
- Magic link: single use, short-lived (15 minutes in the copy). The "check your email" message never reveals whether an email has an account.
- Curator desk → "Artists and access": add person (name, email, role) → welcome email with the first link; statuses Invited / Active (last sign-in) / Access stopped; actions Resend welcome email, Stop access (works and payments stay), Give access again. A curator cannot remove their own access.
- If an invited email already has a customer account, add the role to the same account (one account per email).
- Curator accounts protect publishing and artists' payment data: require 2-step verification on the curator's email account; passkeys later.

## 6. Files and images

- **Every file arrives through the platform, never by email.** Artists upload in the Studio; scans and reproduction photos from Dor's partners are uploaded by the curator in the "Scan the original" step.
- **Masters are private.** Artwork files and scans (up to hundreds of MB, 600 dpi scans) go to private storage and are only ever sent to the print studio.
- **On upload, generate web copies with sharp**: around 2000 px on the long side, converted to sRGB, WebP (JPEG fallback), plus thumbnails. Only these are public.
- Keep the master's colour profile; record pixels, file size and profile (the curator sees them).
- Artist proposal photos, test-print photos and site photos are normal images (web copies only needed for what goes public).
- When a work is withdrawn or Dor closes, the artist's files are deleted (promised in the offer).

## 7. Artist Studio (artist only)

Tabs (the prototype keeps the open tab in `?tab=`):

1. **Sales**: pieces sold, earnings, next payment, founding-bonus progress (first 150 sales), sales per month, per work and size, countries. Banner when something needs the artist (e.g. a preview to approve).
2. **New work**: propose a work.
   - "What do you have?": **digital file** (upload it) or **only the original** (upload a phone photo + original's size, required, + where it is). If accepted, Dor arranges the digitizing: a flatbed scan for flat works on paper up to A3, reproduction photography (colour card, polarised light) for anything larger, on canvas, with relief or glossy, preferably at the artist's studio or by a partner in their city. An original that travels goes insured, with a handover record, and comes back; the artist gets a copy of the file.
   - Title, technique, year, **story (required, 40–1,500 characters**, shown on the work's page, translated by Dor), "sees it as" print / numbered edition.
   - **No AI-generated work.** Optional "How you made it" upload, **shown only when the artist sends the digital file and picks the technique "Digital illustration"** (Procreate time-lapse, layered .procreate/.psd file, sketch photos; video, images, PSD, PDF), recommended; with the artist's OK a time-lapse can go on the work's page.
   - Three required ticks: "the work is mine and its prints are not sold elsewhere", **"I made it myself, without AI image generators"**, and **"if accepted, I add it to my contract on the same terms"** (this tick is the contract consent; no separate signature later).
   - List of proposals with status: Sent → In review → Accepted → (preview, if wanted) → On the site; declined ones show the curator's note.
   - **Preview preference**: "Before a work goes live I want to see its preview": every time / only numbered editions / never.
   - When a preview is waiting: photos of the test print (whole + paper close-up, opens full screen), sizes and paper; buttons "The print looks right" / "Something looks wrong" (with a note).
3. **Profile**: portrait, place, one line (≤ 90 chars), biography RO (+ EN optional, else Dor translates), website, Instagram, live preview. **Changes go to the curator**; the site keeps the old version until approved.
4. **Payments**: monthly table (sales month, paid on, amount, document, status). Document = invoice (PFA/company, self-billing) or payment slip (private person, with gross / withheld / net). Monthly sales report, yearly statement or income certificate (PDF).
   - Self-billing invoice check: "Invoice … is ready, check it by [3 days]": "It is correct" / "Something is wrong"; after the window it counts as accepted.
5. **Payment details**: paid as **private person (author's rights)**, **PFA / II** or **company (SRL)**.
   - Company/PFA: name, tax code (CUI), trade register no., registered address, VAT payer, IBAN, bank, account holder, invoice email, **self-billing consent** (required for Dor to issue their invoices).
   - Private person: full name, CNP (13 digits; needed to pay the withheld tax), home address, IBAN, bank, email.
   - **An IBAN change is confirmed by email before any money goes to the new account.**
6. **Contract**: signed agreement (PDF), annexes (one per work added), works with launch date and "minimum until" date (launch + 12 months), **Withdraw** button after that date (confirm; leaves the shop 60 days later; orders already placed are still sent). Numbered editions cannot be withdrawn to be reprinted elsewhere: an edition is never reprinted.

## 8. Curator desk (curator only)

Order on the page: From artists → In progress → (product page form, only when open) → Already in the shop → Artists and access.

### From artists (inbox)
- New works and profile changes waiting for an answer; answered items leave the inbox.
- Card: type, title, artist, technique, date, story (3 lines), "Only the original · size, place" tag when relevant.
- **Open the file** (review window): the work large (fit / actual pixels, drag to move), full story, technique, year, "sees it as", **how it was made** (process files, or an exclamation for a digital work sent without any: ask before accepting; plus the artist's no-AI confirmation), file name, pixels (with a check: green tick if sharp (≥ 240 dpi) at every size, exclamation with the largest sharp size or "check the test print" otherwise), size, colour profile (tick if Adobe RGB or sRGB is embedded, exclamation if missing), **print quality per size** (or, for originals, a note that quality is known after the scan), the artist's works already on Dor. Accept / Decline from there too.
- **Accept** → the work moves to In progress (and joins the artist's contract by the tick they gave). **Decline** requires a note, which the artist sees.
- Profile change: current page beside the proposed one; Publish / Ask for a change (with a note).

### In progress (the only way anything reaches the shop)
Each row: thumbnail, title, artist (or maker), the artist's preview preference, a step tracker and **the one action that comes next**. Steps are computed per work:

1. **Scan the original**: only for works sent as originals. The way (scan or reproduction photo) is pre-chosen from size and technique; for a work that could be scanned the curator can switch to a photo (no scanning partner in that city) and back. Arrange the scan or reproduction photo (and the courier, insured and back to the artist, if the original travels); upload the master: TIFF 16-bit, Adobe RGB (1998) embedded, colour card version too, enough pixels for 300 dpi at the largest size (600 dpi for scans); a copy goes to the artist.
2. **Product page**: opens the form pre-filled (title, artist, file; sizes pre-ticked from file quality). The form only **saves**; it never publishes.
3. **Test print**: upload photos of the test print (whole + close-up). **Required for an artist's first work and for numbered editions**; otherwise the curator may skip it.
4. **Artist approves**: only if the artist's preference asks for it (always, or editions-only for an edition). Reminder button. A change request shows the artist's note; a new test print follows.
5. **Photos on the site**: at least `MIN_SHOTS` (2) real photos; skipped automatically if already there.
6. **Launch**: **Publish now** or **Schedule** (date). The artist is told; the work appears in their contract with its launch date (start of the 12-month minimum).

- **Objects** have two steps: Object page (photos, maker, category, price, pieces, material, size, care) → Launch.
- **"+ Add a work or an object"** creates a row for things that do not come from proposals (works agreed at launch, makers' objects). Closing an unsaved new row removes it.
- Guard: Publish / Schedule are refused on the server too if required steps are missing.

### Already in the shop
- Prints: sizes on sale and default size per print (toggle), number of site photos + add.
- Objects: stock.

## 9. Business rules

- **Artist share** (confidential, so the percentages are **not written in this repository**, which is public; they are in the private offer sheet): a standard percentage of the print price **excluding VAT**, and a higher founding percentage on each founding artist's **first 150 sales**, counted per artist across all works. Store as configuration: standard rate, founding rate, founding threshold (150). Numbered editions: [same rule proposed].
- Returns are not counted. Trade orders count at the price actually paid and count toward the 150.
- **Trade (interior designers):** 15% off from 5 pieces per order.
- **Payouts:** monthly, by the 15th, for the previous month's sales, by bank transfer [EUR or RON].
- **Exclusivity:** wall prints of the chosen works only; **no end date**, each work at least 12 months from launch; after that the artist may withdraw any work with 60 days' notice; Dor may stop selling a work and the rights go back at once; if Dor closes, the agreement ends, sales stop, files are deleted, sales so far are paid.
- **Taxes when paying artists (Romania; confirm with the accountant):**
  - Private person (author's rights): Dor withholds 10% income tax on 60% of the gross (a 40% flat expense is deducted first), i.e. **6% of the gross**, declares it in **D112** and pays it by the 25th of the next month; payment slip each month; yearly income certificate. Health/pension contributions (CASS/CAS) are the artist's own business (not owed by employees and pensioners).
  - PFA / company: **self-billing** (Dor issues the invoice in the artist's name, prior written agreement + acceptance procedure, sent to e-Factura); the full amount is paid; no withholding.
  - Non-resident artists: [rules to be confirmed].
- **Prices** are set by Dor, the same for all artists; artists are told [30 days] before a change.

## 10. Emails the system sends

Welcome / sign-in link (artist, curator) · magic link (customer) · order confirmation, shipping, delivery · proposal received · proposal accepted / declined (with note) · preview ready to approve · reminder to approve · work launched (with photos) · profile change published / sent back · invoice ready to check (self-billing) · payment sent · IBAN change confirmation · withdrawal notice confirmation · access stopped.

## 11. Shop, checkout and legal (from the prototype)
- **Visual direction "the country house with open windows"** (from Nicole's own references): background alb de var `#FAFAF7` (no dark cream), text near-black `#1A1715`, fir green `#23392E` for actions, wood `#9A7552`, cherry `#9B1C2E` for the small marks, faded blue `#E6ECEC` for calm bands. Type: **Literata** (titles, stories) + **Jost** (menu, buttons, prices; buttons and menu in spaced capitals). Signs: the **cahla** (stove tile: product cards sit on a light tile with a white mat and a thin wood line), the **door** arch (logo, current page), the **brâu** (painted band of village houses: two black lines 40 px apart, a cherry zigzag in the upper half, small green chevrons every 30 px that deliberately do not line up with the 20 px zigzag, as if painted by hand; one 60 × 42 px tile repeated. The full brâu is for page-scale boundaries only: above the footer and under the home hero. In small places (sheets, above the main button) only a short stitch of it, 96 px, centred: the cherry zigzag with two green chevrons, no black lines). Square corners. Seasonal home page is an idea for later, when there are works for it.
- **Design rules (keep them; they are what makes the site look calm):**
  - Text sizes: only 12 / 13 / 15 / 17 / 22 px, plus the large display sizes for titles (28 and up); 16 px only inside form fields (stops phones zooming). Never a new size "just here".
  - Spacing: only 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 px.
  - Colours: fir green only for buttons and the footer; cherry only for small marks (current page, edition numbers, dor words); at most one faded-blue calm band per page; all borders use the two line colours (`--line`, `--line-strong`), never ad-hoc greys.
  - No boxes around things that don't need them: product cards have no badges (a "New" label is gone; an edition shows "No. 17 / 40" in cherry italic and "Sold out" as quiet text in the card's name row); the favourite heart is a bare outline, no circle or shadow; numbered-edition cards, the artist line on the product page and the product thumbnails have no frame boxes (the shown thumbnail is fully opaque with a thin cherry line under it, the others faded; no captions).
  - Line spacing 1.45 for body text (titles 1.1); section padding 40–80 px; product cards 10 px between picture and text; the work's story is 15 px.
  - Numbered editions say only what helps choosing: on cards "No. 17 / 40", title, artist, then "€149 · 23 left" (no size, no progress bar); on their page one line under the price, "No. 17 / 40  23 left · numbered and signed by the artist", no box. Objects show one line with what is left ("Only 3 left" / "One of a kind"); the maker is already named above the title.
  - Before adding anything new, take something away.
- **Cluj is Dor's centre** (decided): prints are printed in Cluj and orders leave from Cluj; the texts say so plainly (no longer a [placeholder]).
- **Never two buttons side by side** on the shop's pages: one button for the main action and a quiet underlined link under it for the second (home hero, the editions slide, the bag drawer's "Continue shopping", sign in / create account on Account and Favourites, the end of sign-up and of checkout). The work tools (Studio, Curator desk) keep paired buttons where a decision has two sides (Accept / Decline).
- **Home hero stays the door animation.** A looping film (horses in the snow, from Nicole's own clip) was tried in its place and taken out again. If a film is used later: `<video autoplay muted loop playsinline poster>`, `object-fit: cover`, MP4/H.264 under 1 MB, 4–6 s of slow movement (fast galloping was too busy), the loop's seam hidden with a short cross-fade, paused on its first frame with reduced motion.
- **Accordions** (footer link groups on phones, "Paper and print" / "Delivery" on the work's page, the FAQs on Help and For artists): they slide open and shut with the same timing as the sheets (opening .65 s, `cubic-bezier(.22,1,.36,1)`; closing .42 s), the + / arrow turns with them, and only one stays open in a group: opening another closes the open one. Every accordion starts closed; it opens only when someone taps it (the footer groups show as open columns on desktop, where they are not an accordion). Instant with reduced motion.
- **Menu motion** (quiet, CSS only, off with reduced motion): when the page opens, the menu words come out of the mist one after another (fade, 5 px rise, blur 3 px → 0, 70 ms apart); on hover a small cherry arch rises from the ground above the word (clip from the bottom, 0.5 s) and stays above the current page; in the phone drawer the words slide in from the left one after another.
- **Header in the mist**: the logo row is solid alb de var; only the menu row below it is translucent (~60%) with a strong backdrop blur, so what is behind shows through softly; on the home page the hero starts under the header. **Filters** are quiet: small spaced-capital label, the value on a hairline with a small chevron, no boxes. The **brâu** also sits under the home hero.
- **Header**: two rows with no dividing lines (logo row with language as "EN · RO" text and the icons; menu row in small spaced letters). The current page is marked by a small pomegranate-red arch above its name, the shape of the Dor door (a faint one on hover); only a soft shadow appears once the page scrolls.
- **Breadcrumbs** on pages that open with a hero (Trade, For artists, About) sit inside the hero, above the title, in place of the kicker; the current page is the highlighted last item. Other pages keep them above the content.
- **Send someone a dor** (gift): a switch at checkout. On: the address becomes the recipient's ("Their address"), plus a message for the card (optional, ≤ 300 characters) and "Signed by" (required). The parcel goes straight to them with a printed card; **no price and no invoice in the parcel**, the invoice goes to the buyer's email. The order and the print studio's packing list carry the gift flag, the message and the signature. The product page says nothing about gifts; the choice lives only at checkout. The size sheet has no extra notes either (no frame line, no gift line, no line under the last size). `?gift=1` opens checkout with it on.

- Shipping table per country with standard and express prices [sample values]; prices shown in lei on the Romanian site.
- Footer: company details [placeholders], ANPC **SAL** pictogram (250 × 50) linking to reclamatiisal.anpc.ro (the EU ODR/SOL link is no longer required).
- Help pages: contact, shipping, returns with the 14-day withdrawal form, FAQ (incl. "Which currency do I pay in?"), terms, privacy, cookies [texts from the lawyer].

## 12. Prototype-only behaviour (do not copy)

- State kept in the URL (`as=customer|artist|curator`, `fav`, `nm`, `em`, `lang`, `tab`) because the prototype has no storage.
- "Prototype:" links that simulate the other side (artist approves, opens the email link, etc.).
- Toasts that say "Prototype: …" in place of real downloads, emails or uploads.
- Sample data in `assets/js/data.js` (artists, works, prices, shipping).
