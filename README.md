# Dor Editions — prototype

A static HTML, CSS and JavaScript prototype of doreditions.com, used as the visual and interaction reference for the real platform. Desktop and mobile share the same responsive code. On desktop the content runs the full width of the window up to 1680 px; on wider screens it is centred. Bands that pair text with a picture (the "dor" definition, the scroll panel, artist of the month, newsletter) keep their content in a centred 1240 px column, so text and picture stay close on any screen, while their backgrounds run edge to edge.

Everything in it is sample content: artists, artworks (drawn as SVG placeholders), prices, stock and shipping rates. There is no backend, no database and no browser storage.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Pages

| Page | File | Notes |
| --- | --- | --- |
| Home | `index.html` | Static hero in three columns (looping film, message, room scene; stacked on phones), "dor" definition, scroll-driven panel with limited editions and objects (text sits on the image), new arrivals, limited editions, objects, artist of the month (the newsletter sign-up is only in the footer, on every page) |
| Shop | `shop.html` | On the Prints page a quiet "Dor de: casă · cineva…" line (`?dor=home`, `someone`, `childhood`, `summer`, `quiet`, `far`; "?" opens the definition); a Filters button opening a sheet with Artist, Size (`?size=30x40`; cards then show that size's price and open on it) and Style; active filters as removable tags; a sort dropdown. Category chips only on the full shop (the menu's Prints, Limited editions and Objects pages, `?cat=print`, `limited`, `object`, show only their own kind) |
| Product | `product.html?id=…` | One template for the three kinds: print (only the sizes allowed for that print, XL marked; print only or DOR frame in six finishes, with the artist's recommended frame), limited edition (edition counter), object (stock, sold-out notify form) |
| Artists | `artist.html`, `artist.html?id=…` | List of artists; each profile is editorial: a wide photo of the artist at home, intro, a quote, an "at home with" photo essay with a short Q&A, their works and more artists. Photos are illustrated placeholders for real photography |
| About | `about.html` | Placeholder text, shipping, returns, contact |
| For artists | `for-artists.html` | Why Dor, founding artists, how it works, rights in plain words, FAQ, application form with image upload. No payment percentages: terms are shared privately with each artist |
| Trade | `trade.html` | Interiors, hotels, cafés, offices; what trade clients get; enquiry form |
| Artist Studio | `studio.html` | Behind the login (sign in as an artist; the account menu then shows "Artist Studio"), seen only by the artist, in six tabs (`?tab=` keeps the open one): **Sales** (pieces sold, earnings, next payment, founding-bonus progress, sales per month, per work and size, countries); **New work** (propose a work to the curator with its file and its story, which is required because it goes on the work's page; follow each proposal from sent to on the site, say whether they have the digital file or only the original (then a photo, the original's size and where it is; Dor scans it if it is flat and up to A3, otherwise photographs it with a colour card, usually where it is), choose whether to approve previews before launch (every time, only numbered editions, never), approve the preview or ask for a change; the tick that adds a work to the contract is given when the work is sent, together with the tick that the work is not made with AI image generators; an optional "How you made it" upload, shown only for a digital illustration, takes a Procreate time-lapse, the layered file or sketches); **Profile** (portrait, place, one-line description, biography in Romanian and optionally English, links, with a live preview; changes wait for the curator); **Payments** (monthly payments with their invoice or payment slip, invoice check for self-billing, yearly documents); **Payment details** (paid as a private person under author's rights, PFA / II or company; tax code or CNP, address, IBAN, self-billing consent); **Contract** (signed agreement, annexes, works with their exclusivity dates, withdraw with 60 days' notice, annexes, one per work added from the Studio) |
| Curator desk | `curator.html` | Behind the login (sign in as curator; the account menu then shows "Curator desk"). First choose what you are adding: print, numbered edition or object. Objects get photos (up to 6, choose the cover), maker or workshop, category, price, pieces made (1 = "One of a kind"), material, dimensions and care, with no shape, sizes or frames; a stock table adjusts how many are left. For prints and editions: upload a work, shape detected from the file (portrait 3:4, square 1:1, landscape 4:3), allowed sizes with a resolution check per size, default size, recommended frame, live shop preview; plus a table to switch sizes on or off for every print  **Artists and access**: the only way artist and curator accounts are made; adding someone sends a welcome email with their first sign-in link, and access can be stopped or given back. **Photos on the site** (prints and editions): the work's page always opens on the clean artwork, then “On a wall”; real photos (on a wall, in a home, a paper close-up) are added in the product page step 6, in the “Photos on the site” step of In progress (a print or edition needs at least 2, `MIN_SHOTS` in curator.js, before Publish now or Schedule appear), or later from the “Photos” column of the shop table (e.g. after the home photo shoot); they show as extra thumbnails on the product page (sample: Kitchen). **In progress** is the only way anything reaches the shop: “+ Add a work or an object” covers what does not come from artist proposals (works agreed at launch, makers' objects, which skip the test print and go straight from their page to launch); the product page form opens only from a row and only saves, never publishes. Every accepted work, with up to six steps (original to a file, for works sent as originals only: a scan for flat works on paper up to A3, otherwise a reproduction photo where the work is, the size and technique decide, `digitizeWay` in main.js, and the curator can switch a scannable work to a photo when there is no scanner nearby; product page, test print — required for an artist's first work and for numbered editions, otherwise skippable —, artist approves the preview — only if the artist asked for it —, photos on the site, launch) and the one action that comes next: fill in the page (pre-filled, sizes pre-selected from file quality and, for works from an original, not above 2× the original's size, kept off the shop until launch), upload the test-print photos, remind the artist, publish now or schedule. New works and profile changes from artists sit at the top; “Open the file” shows the work large (whole or at actual pixels, drag to move), its story, technique and year, the file's pixels, size and colour profile (each with a green tick when fine or an exclamation saying what is wrong), the print quality at each size, and the artist's works already on Dor; a profile change opens as the current page beside the proposed one: accept a work (its title and artist fill the form) or decline it with a note the artist sees in their Studio; publish a profile change or ask for another. |
| Favourites | `favorites.html` | Every work saved with a heart (on cards and on the product page); removing a heart here takes the card away |
| Sign in | `login.html` | Two ways in. **Customer**: Google or Apple, email and password (show/hide), a one-time sign-in link, forgotten password. **Artist or Dor team**: only a one-time link by email, no password, no Google or Apple; an artist or team email typed in the customer form is turned away with a pointer. Artists land in their Studio, the curator at the Curator desk, customers back where they were. A prototype box lets you try it as customer, artist or curator |
| Create an account | `register.html` | Two short steps: email (or Google / Apple), then first name and password with live rules and strength. Newsletter opt-in, never pre-ticked. Checkout never requires an account |
| My account | `account.html` | Orders with status, favourites, details, preferences; artists and the curator get a shortcut to their desk |
| Help | `help.html` | What the footer's Help and legal links point to, with a side index: contact, shipping (prices from the same table as the bag), returns (EU 14-day right of withdrawal, with the withdrawal form), FAQ, and placeholders for terms, privacy and cookies |
| Bag | `cart.html` | Two sample lines, quantity, remove, shipping estimate by country and speed |
| Checkout | `checkout.html` | Contact, "Send someone a dor" (gift: their address, card message, signed by, no price in the parcel; `?gift=1`), address, delivery, payment placeholder, validation, confirmation |

## Sizes, shapes and frames

Each print has a shape (`ratio`) and the list of sizes it may be sold in (`sizes`), chosen per work; `defSize` is the size the product page opens on and `frameRec` the artist's recommended frame. The size catalogue lives in `assets/js/data.js`:

| Shape | Sizes | Print | DOR frame |
| --- | --- | --- | --- |
| Portrait | A4 (21 × 29.7), 30 × 40, 50 × 70, 70 × 100 (XL) | €40 / €45 / €79 / €119 | + same amount |
| Square 1:1 | 50 × 50, 70 × 70, 100 × 100 (XL) | €69 / €99 / €149 [to be confirmed] | + same amount |
| Landscape | A4 (29.7 × 21), 40 × 30, 70 × 50, 100 × 70 (XL) | €40 / €45 / €79 / €119 | + same amount |

Frames: Natural Oak, Dark Walnut, Charcoal, Fir Green, Pomegranate, Warm Ivory. **Frames are hidden for launch**: set `features: { frames: true }` in data.js to show them everywhere (product page, curator form, help, account; the trade page always offers framing through a partner workshop). The curator desk flags a size as sharp at 240 dpi or more, "check proof" from 150 dpi, and too small below that.

## Footer

Brand row (large logo, tagline, newsletter sign-up), then link groups in columns, only for pages Dor already has: Shop, Help, About, Work with us, Follow us (Instagram, Pinterest, TikTok). New groups get added as their pages appear. On phones the groups fold into an accordion. The legal line carries the company details (placeholders: SRL name, CUI, Trade Register number), terms, privacy, cookies, accepted payments, and a placeholder for the ANPC SAL pictogram (250 × 50 px, linking to reclamatiisal.anpc.ro), which Romanian online shops must show; the former SOL badge is no longer required since the EU platform closed in July 2025. Check the final wording and placement with a lawyer.

## Accounts and favourites in the prototype

There is no storage, so, like the language, this state travels in the link: `?fav=kitchen,firs` holds the favourites and `?as=customer|artist|curator` says who is signed in (`nm` and `em` carry a new customer's name and email). Every internal link is rebuilt when a heart changes, so favourites follow you from page to page. On the real platform both live in the account (and favourites in a cookie for guests).

Accounts: the register page only ever creates customers. Artist and curator accounts are added by the curator and sign in with a link by email. For the real build (Next.js), Auth.js with a magic-link email provider and a `signIn` callback that refuses Google or Apple for artist and team emails covers this.

Who sees what: the header shows a person icon (sign in) or, once signed in, an initial that opens a menu. Customers get My account and Favourites; artists also get Artist Studio; the curator also gets Curator desk. Opening `studio.html` or `curator.html` without the right sign-in shows a sign-in prompt instead.

## Language

English by default; Romanian with `?lang=ro`. The EN / RO switch sits in the header and every internal link keeps the language. Static texts carry both versions in `data-en` / `data-ro` attributes; UI strings and product content live in `assets/js/data.js`.

## Currency

Prices are stored in euro. The English site shows euro; the Romanian site shows lei, everywhere: cards, product page, bag, checkout, shipping, account orders, artist Studio and the help pages.

- **Catalogue prices** (sizes, frames, editions, objects, shipping) become lei list prices: euro × rate, rounded to the nearest amount ending in 9. At 5.35: 40 € → 219 lei, 45 € → 239, 69 € → 369, 79 € → 419, 99 € → 529, 119 € → 639.
- **Totals** are the sum of those lei prices, so a 419 lei print with a 419 lei frame is 838 lei, never a separately converted 845.
- **Artist earnings** in the Studio convert at the exact rate, without the rounding.
- The rate is one value, `currency.rate` in `data.js`. Helpers in `main.js`: `leiOf()`, `local()`, `fmt()`, `money()`, `moneyExact()`.
- On the Romanian site the bag and checkout open with delivery to Romania.
- In the curator desk prices are typed in euro; under each price field the page shows what the Romanian site will display.

For the real platform: keep a lei price list per size and product, reviewed now and then, rather than converting every day, so a print doesn't cost 419 lei on Monday and 424 on Friday. Charge the customer in the currency they saw.

## Motion and loading states

- Home hero: static; the three columns fade up on load. The left column is a short muted film (`assets/video/hero-snow.mp4`, 4.4 s, 540 × 960, ~0.8 MB, H.264): two horses standing by a fence in the snow in a village, cut from the end of Nicole's own clip (a calm shot was chosen over the galloping start: slower movement suits the hero and loops better) and looped with a 0.8 s cross-fade so the jump does not show. It covers its panel (under the misty menu), plays inline without sound, shows its first frame (`hero-snow.jpg`) while loading and stays still for people who ask for less motion. The former door GIF (`assets/art/hero-door.gif`) is kept, not used.
- Home panel (limited editions, objects): stacked sheets that turn like a wall calendar. While most of the panel is on screen, a scroll toward the next (or previous) sheet is caught instead of moving the page: the page glides so the whole panel sits in view under the header, the top sheet lifts from its top edge toward the viewer, and further scrolling is held until the turn is over (trackpad coasting included, at most ~1.8 s). On the last sheet a scroll down, or on the first a scroll up, lets the page move on. Works with wheel/trackpad, touch and the keyboard; no timer, no buttons; a slim vertical indicator shows the sheet. Code: `pageFlip()` in `home.js`, `.vcar` in `pages.css`.
- Rails: a row of cards that fits whole stays a plain row; a row that does not fit (home sections, related products, an artist's works) becomes a sideways carousel instead of wrapping. On desktop half a card always peeks at the right edge (3½ cards wide, 2½ on smaller screens), plain arrows sit in the side margins, appear only when part of the row is hidden and move by the cards fully in view per press. Each carousel has an end: its last card is "See all …" (all prints, editions, objects, an artist's work or all artists), so the end of the row leads to the full list; the arrows grey out at the ends; trackpads scroll sideways too. Below 600 px the rails show one card and half of the next and are swiped.
- Page loader: the door arch draws left to right and rests whole for about half a second; while the page is still loading, the same animation plays in reverse (un-drawing right to left, as if leaving), then forward again, and so on until the page is ready. The loader is written into every page's HTML (first element in `<body>`), so it covers the page from the very first paint; a tiny script in `<head>` notices a page change (the tab's name is set just before leaving) and the arch then continues from drawn, so you never see two drawings in a row (`.door-veil` in `main.css`, `pageDoor()` in `main.js`). There is no minimum time: the loader leaves as soon as the page is ready.
- Image skeletons: artwork frames show a shimmer until the image appears. The delay is simulated (250–900 ms) so the loader can be judged.
- Reveal on scroll for sections below the first screen, with a small stagger in grids.
- Add to bag: button spinner, then a check, the bag counter bumps and a drawer slides in.
- Shop filters fade the grid out and back in; edition meters fill when they come into view.
- Bag lines collapse when removed; checkout shows a spinner, then a confirmation with the door and a check drawn in.
- Everything respects `prefers-reduced-motion`.

## Structure

```
assets/
  css/main.css        tokens, layout, header, footer, cards, motion
  css/pages.css       shop, product, artist, about, bag, checkout
  js/data.js          sample artists, products, UI strings (EN/RO), shipping
  js/main.js          header, footer, drawers, language, transitions, add to bag
  js/pages/*.js       one script per page
  art/*.svg           placeholder artworks and studio scenes
```

## Brand tokens

| Token | Value | Use |
| --- | --- | --- |
| Paper | `#FAF9F6` | Page background |
| Passepartout | `#FFFFFF` | Frames, cards |
| Stone | `#E4DED4` | Rules, borders |
| Charcoal | `#2B2622` | Text |
| Fir green | `#2E4636` | Brand colour: logo, buttons, footer |
| Mountain | `#5F7480` | Quiet bands, links |
| Field | `#C8B98A` | Band backgrounds |
| Earth | `#8A6A4F` | Object details |
| Pomegranate | `#8E2A2A` | Edition stamp only |

Type: Newsreader (headings, product titles, edition numbers), Inter (text) and Fraunces only inside the Dor logo, from Google Fonts.

Values in [square brackets] still need confirming before launch (printing location, paper, delivery times, return terms, payment provider).
