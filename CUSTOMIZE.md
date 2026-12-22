# Making Kaisen Hand Roll Bar yours

Most of the site is changed in the restaurant's dashboard, without touching
code. A few things are set once in the files, before the first deploy.

## In the dashboard (no code)

- **Menu, prices, sizes and choices (the rolls in each set, soy sauce, sides,
  rice, milk, mochi flavors), what is sold out, opening and ordering hours,
  closures, delivery areas, payment methods, tax, pausing orders.** The
  website shows them as the dashboard sets them.
- **Allergens** are set per item. An item should list everything its choices can
  bring too (a milk, a dip, an extra, a bread), as "may contain" when it depends
  on the choice. The demo's menu is fictional: enter what your own recipes hold.
- **Sets:** a set is an item whose one choice asks for exactly as many rolls
  as the set holds ("Your three rolls": choose 3, at least 3 and at most 3).
  List the rolls in that choice lightest first: the set's window numbers its
  places in that order, whatever order the customer taps them. A roll that
  costs more in a set carries its extra price on the choice.
- **Menu pictures:** add a photograph of your own to each item in the Menu
  section. An item without one is listed as a plain row, which looks
  intended: no empty frames.
- **The Website page** (fields declared in `src/content/schema.ts`):
  - *Name and colour:* the restaurant's name, its neighbourhood line, and the
    action colour (four choices, each checked against white text).
  - *Top of the home page:* the headline, the welcome text, "The rolls, from
    above" (a wide 16:9 picture of your rolls in one row, evenly spaced, seen
    from straight above) and "The rolls in the picture", left to right, up to
    six, each with a short note. "Number the rolls" puts a numbered disc on
    each roll; switch it off to show the picture with a plain list.
  - *Note over the menu:* one line for news; switch it off when there is
    nothing to say.
  - *The "How we roll" page:* heading, introduction, the steps, the "Before
    rolling" picture (also on the home page) and the takeout sentence.
  - *The visit page:* heading, text, getting here, and the room.
  - *Footer:* links (email, social) and the small print (allergens).

  Save a draft, look at it in the preview beside the fields, then publish.
  Earlier versions stay in History.

## In the files, once, before the first deploy

- **`index.html`:** the title, the description, the link-preview (Open Graph)
  tags and the `Restaurant` structured data. Search engines and link previews
  read this file as it is, before any published words arrive, so write your
  own name, street, city, phone and email here (the words should match what
  you publish on the Website page).
- **Where the discs sit on the home picture:** the rolls are placed evenly
  across the picture, the first and the last `heroMargin` percent from its
  edges (`src/content/site.ts`, 18.5 for the bundled picture), and the discs
  sit on the nori just under the filling (`--y` on `.counter .disc` in
  `src/styles.css`). If your own picture places its rolls differently, set
  those two numbers from it.
- **The set pictures' discs:** `pieceMaps` in `src/content/site.ts` gives,
  for each bundled set picture, where each roll sits (percent of the width,
  and one height). A picture you upload in the dashboard has no map, so its
  card shows the photograph without discs; add an entry for it here if you
  want them.
- **The menu's layout:** `src/content/site.ts` names the categories shown as
  set cards (`Sets`) and as the counter of upright roll tiles
  (`Hand rolls`); every other category is shown as picture tiles, with plain
  rows for items without a picture. If you rename those categories in the
  dashboard, rename them here too.
- **The link preview:** `public/photos/share.jpg` (1200 × 630) is a file,
  not a field.
- **The AI illustrations:** every food and room picture in this starter is an
  AI illustration made for the demo. Replace them with photographs of your own
  food and room before you open (`PHOTOS.md` lists each one, where it appears
  and its terms). Until the last one is replaced, the footer of your live site
  carries one small line saying the food pictures were made with AI.
- **The favicon:** `public/favicon.svg` is the Kaisen mark (a nori cone and a
  salmon disc) on indigo.
- **手巻き:** the one vertical word beside the home headline ("hand roll") is
  in `src/site/Home.tsx`. It is decoration, hidden from screen readers; only
  its three glyphs are loaded (`@font-face 'Kaisen Kana'` at the top of
  `src/styles.css`). Remove it, or change it only with someone who reads
  Japanese, and load the glyphs you use.

## The look

- **Colours and type** are CSS variables at the top of `src/styles.css`: rice
  white, the counter's cool grey (sampled from the photographs, behind every
  picture), indigo ink, salmon for the order of things, nori for the footer.
  The action colour comes from the dashboard. Headlines, names and the
  numbers in the discs are Shippori Mincho; everything read at length, and
  the prices, is Geist. Both are self-hosted from Fontsource.
- **Keep it usable:** text contrast of at least 4.5:1 (salmon is never text),
  touch targets of at least 44 × 44 px, a visible focus ring, no sideways
  scrolling from 320 px up, and no motion when the visitor asks for reduced
  motion.
- **The dashboard's colour** is the `accent` and `accentText` props in
  `src/site/Admin.tsx`. The dashboard itself stays as the engine makes it.

## The demo restaurant

`src/demo/fixture.json` is the demo's menu, settings, hours and delivery
areas: a snapshot of what the engine returns, made by
`npm run snapshot-fixture` from a local engine database. Keep it fictional:
no real people, phone numbers or addresses (555-0100 to 555-0199 numbers and
`.example` domains are reserved for fiction; `npm test` checks this).

## Do not change

- The demo and preview notices in the footer and above "Place order", the
  "Demo order" labels and the "Demo dashboard" line (translate them if you
  need to; do not remove them).
- The mode logic in `src/lib/engine.ts`.
- The hidden spam-trap field in checkout.
- The tracking link format (`/track#t=…`).
- A field id in `src/content/schema.ts` that has been published: add new
  fields instead (and raise the schema's `version`).
