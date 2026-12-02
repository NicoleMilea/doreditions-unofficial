# Dor Editions — prototype

A static HTML, CSS and JavaScript prototype of doreditions.com, used as the visual and interaction reference for the real platform. Desktop and mobile share the same responsive code.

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
| Home | `index.html` | Hero slider with three room scenes (prints, limited editions, objects), "dor" definition, new arrivals, limited editions, objects, artist of the month, newsletter |
| Shop | `shop.html` | Category chips (`?cat=print`, `limited`, `object`), artist and style filters, sort |
| Product | `product.html?id=…` | One template for the three kinds: print (size picker), limited edition (edition counter), object (stock, sold-out notify form) |
| Artists | `artist.html`, `artist.html?id=…` | List of artists; each profile is editorial: a wide photo of the artist at home, intro, a quote, an "at home with" photo essay with a short Q&A, their works and more artists. Photos are illustrated placeholders for real photography |
| About | `about.html` | Placeholder text, shipping, returns, contact |
| Bag | `cart.html` | Two sample lines, quantity, remove, shipping estimate by country and speed |
| Checkout | `checkout.html` | Contact, address, delivery, payment placeholder, validation, confirmation |

## Language

English by default; Romanian with `?lang=ro`. The EN / RO switch sits in the header and every internal link keeps the language. Static texts carry both versions in `data-en` / `data-ro` attributes; UI strings and product content live in `assets/js/data.js`.

## Motion and loading states

- Hero slider, Netflix-style and endless: it always moves forward (after the last slide comes the first, still moving right), on its own every 10 s; arrows appear in the left and right edges on hover (desktop only); phones swipe; arrow keys work; slim indicators show the current slide; any manual move restarts the count.
- Phone rails: below 600 px, the home sections, related products and an artist's works become swipeable rails showing one card and half of the next.
- Page transition: the door arch draws itself while the next page opens (`.door-veil` in `main.js`).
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
