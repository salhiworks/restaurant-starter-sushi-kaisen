# Kaisen Hand Roll Bar — "Piece map"

Design plan for the starter (Batch 01, row 3). Written before the build and
kept as the reference for later changes.

## Subject, audience, the page's one job

Kaisen is a fictional hand roll bar on Hewitt Row in the Arts District, Los
Angeles: a long white counter where each hand roll is rolled to order and
handed across one at a time, while the nori still cracks. Sets of three, four
or five; single rolls; a few sashimi plates and bowls; tea and mochi. Its
customers are people working downtown who order lunch from a desk, and
neighbours picking dinner up on the way home. The site's one job: get a set
of hand rolls chosen and ordered in under a minute.

## Signature: the piece map

At a hand roll bar the order of the rolls is information: they come lightest
first, richest last, and that is the order to eat them. The site draws that
order as a **piece map**: an overhead photograph of the rolls on the counter
with a small salmon disc over each roll carrying its number, and a legend that
names them in the same order.

- **Home:** the five-roll set, photographed from directly above, full width,
  numbered 1–5, with the legend under it (owner-editable: the names, a short
  note each, and a switch to hide the numbers when the owner's own photograph
  is laid out differently).
- **Menu, sets:** the three-, four- and five-roll sets are cards with their
  own overhead photographs and the same numbered discs.
- **Item sheet, sets:** choosing rolls fills a numbered strip of empty
  places, one per roll in the set. The places fill in menu order, which is
  lightest to richest (the owner lists the choices in that order), so the
  numbers on the strip are the order to eat them.
- **Tracking:** the same strip, one place per step, filled as the kitchen
  moves the order along.

Numbers only ever mean an order: of rolls, of steps. Nothing else on the site
is numbered for decoration.

## Palette

| Name | Hex | Use |
|---|---|---|
| Rice white | `#FFFFFF` | the page |
| Counter | `#EEF1F0` | photo tiles, panels, the order column: the cool white of the counter, sampled from the photographs once made |
| Indigo ink | `#141C3D` | text, rules, the dark band (ai-zome indigo, never black) |
| Indigo 2 | `#4A5170` | secondary text (≥ 7:1 on white) |
| Salmon | `#F2836B` | the piece-map discs and the current step only; never text on white |
| Nori | `#1D2621` | the footer and the drawn nori places (green-black) |
| Action | `#2A3A8C` | what a customer presses (owner's colour, white on it ≥ 9:1) |

Cool and bright, not cream; salmon is the only warm colour and it marks
order, nothing else. Distinct from Lowtide's cobalt-on-cup-white (a marker
blue) by its depth and by salmon; from Yoru's dark counter by being light.

## Type

- **Display:** Shippori Mincho (OFL), weights 500 and 700: headlines, section
  and set names, the piece numbers. A Japanese mincho with fine, knife-cut
  hairlines, set in sentence case, slightly tight, never all caps. Used with
  restraint.
- **Body and utility:** Geist (variable, OFL): everything read at length,
  forms, prices (tabular figures), small tracked labels.
- **Japanese:** one vertical word, 手巻き (temaki, "hand roll"), beside the
  home headline, in Shippori Mincho; it repeats in Japanese what the English
  says and is hidden from assistive technology. Only its three glyphs are
  loaded (a `unicode-range` face over Shippori Mincho's own subset files), not
  a whole Japanese font. Nothing else in Japanese.

Distinct from the published four (Archivo/Bodoni Moda, Azeret
Mono/Commissioner, Marcellus/Instrument Sans, Big Shoulders/Public Sans) and
from the batch neighbours (Lowtide: Bricolage Grotesque/Hanken Grotesk/DM
Mono).

## Layout

```
HOME, desktop
┌───────────────────────────────────────────────────────────────────┐
│ ◣ Kaisen  Arts District · LA     Menu  How we roll  Visit  Track [Order]│
├───────────────────────────────────────────────────────────────────┤
│ ● Taking orders · pickup ~15 min                                 手│
│ Five rolls,                        intro, two sentences           巻│
│ handed over in order.              [Start your order]  How we roll き│
├───────────────────────────────────────────────────────────────────┤
│  overhead photograph, full bleed: five hand rolls on the counter   │
│     (1)        (2)        (3)        (4)        (5)                │
├──────────┬──────────┬──────────┬──────────┬──────────┬────────────┤
│ 1 Salmon │ 2 Yellowtail │ 3 Blue crab │ 4 Toro │ 5 Lobster          │  legend
├───────────────────────────────────────────────────────────────────┤
│ notice line                                                        │
│ The menu   [Sets][Hand rolls][Sashimi & bowls][Small plates]…  (sticky)│
│ ┌─set 3──────┐┌─set 4──────┐┌─set 5──────┐   ┌ order column ┐     │
│ │ photo ①②③ ││ photo ①②③④││photo ①②③④⑤│   │ (from 1200px)│     │
│ │ name  price ││            ││            │   └──────────────┘     │
│ hand rolls: square overhead tiles, 4 across                        │
│ the rest: tiles where there is a photo, ruled rows where not       │
├───────────────────────────────────────────────────────────────────┤
│ indigo band: how a roll is made (photo + steps link)               │
│ visit strip: address, phone, the counter                           │
│ nori footer                                                        │
└───────────────────────────────────────────────────────────────────┘

PHONE: header (wordmark, order, menu) → status, headline, intro, button →
the photograph at 16:9 with the discs → the legend as a numbered list →
the menu (sets one per row, rolls two across) → a "View order" bar.
```

Pages: home (the order page), How we roll (the steps, a true sequence),
Visit (weekly hours, pickup, delivery areas), order, checkout, order placed,
tracking, and the engine's dashboard at `/admin`.

## Motion

Almost none. The item sheet and drawers slide in; a place on the set strip
fills with a short fade; nothing loops. Reduced motion removes all of it.

## Self-critique against the brief and the neighbours

- The first draft used Shippori Mincho on a warm off-white with a salmon
  accent: too close to the cream-serif-terracotta default. Changed to a
  bright white page with a cool counter grey, indigo ink, and salmon
  restricted to the piece-map discs.
- Yoru also numbers things (a numbered board of bowls). Here numbers are
  never a menu index: they appear only as the order of rolls in a set and the
  order of steps. The à la carte rolls carry no numbers.
- Assembly labels its hero photograph with a list too. Kaisen's map is
  horizontal, set over the photograph as discs, and the same device returns
  in the set cards, the set builder and tracking, so it is a system rather
  than a hero ornament.
- Lowtide is also cool white with blue: Kaisen's blue is deep indigo ink and
  the action colour, the mood is a counter seen from above, and the type is a
  mincho, not a grotesque.
