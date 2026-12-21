# Pictures in this starter

Every picture of food, ingredients and the room in this starter is an **AI
illustration**. They were generated for the fictional Kaisen Hand Roll Bar on
the Profit Studio owner's Higgsfield account (GPT Image 2.6) in December 2026.
None of them is a photograph of a real restaurant's food. While the site runs
as a demo or a preview, its footer says so. A live site says so in one quiet
footer line ("Illustrative food pictures made with AI.") for as long as it
still shows one of them; the line goes away by itself once you have replaced
them all.

**Replace them with photographs of your own food and room before you open.**
A menu picture tells a customer what they will get, so it has to be yours.

- **Menu pictures:** add your own to each item in the dashboard's Menu
  section. (In the demo, the menu pictures are files in `public/photos/`,
  attached to the items by `src/demo/photos.json`.)
- **The rolls from above, "Before rolling" and the room:** replace them in the
  dashboard's Website Editor. The numbered discs on the home picture assume
  evenly spaced rolls (`CUSTOMIZE.md`, "Where the discs sit").
- **The link preview:** replace `public/photos/share.jpg`.

| Picture | What it shows | Where it appears |
|---|---|---|
| `hero.jpg` | Five hand rolls in a row on white marble, from straight above: yellowtail, salmon, blue crab, toro, lobster | Home page, top (Website Editor: "The rolls, from above") |
| `share.jpg` | The same picture, cropped wide | Link previews (`index.html`) |
| `set-3.jpg`, `set-4.jpg` | Three and four rolls in a row, the same view | The menu: Sets (with numbered discs, `src/content/site.ts`) |
| `set-5.jpg` | The home picture, cropped to 3:2 | The menu: Sets |
| `cucumber.jpg` … `ikura.jpg` (9) | Each hand roll on its own, from above | The menu: Hand rolls |
| `sashimi.jpg`, `chirashi.jpg`, `negitoro.jpg` | Sashimi on a plate and two bowls, from above | The menu: Sashimi & bowls |
| `matcha.jpg`, `mochi.jpg` | An iced matcha and two pieces of mochi ice cream | The menu: Tea & drinks, Dessert |
| `prep.jpg` | A sheet of nori with a line of rice, beside small dishes of fish | Home page and How we roll (Website Editor: "Before rolling") |
| `room.jpg` | The counter: one long white marble bar, oak stools, steel windows | Home page and the visit page (Website Editor: "The room") |

The full record for each picture is in `photos.provenance.json`: model,
prompt, job id, reference picture, date and the original's checksum. The menu
pictures were all made from the home picture as a reference, so they share
the same pale marble, the same straight-down view and the same soft light, and
the menu reads as one set (the grey behind every picture is that marble).
Keep that when you replace them: the same plain background, the same angle
and the same light for every dish.

## Licence

The starter's code is MIT. The pictures are not covered by that licence;
they come with their own terms:

- **You may** use, copy, crop, resize and publish them as part of a website
  built from this starter, for yourself or for a client.
- **Say they are AI-generated** wherever a live site still shows one (the
  footer line above does it; keep it). Never present them as photographs of
  real food or as made by a person. Where you are, the law may ask for more
  (for example the EU AI Act's labelling rules): that part is yours.
- **You may not** sell or hand them out on their own (as stock, a picture
  pack or part of another template). You may not use them, or anything made
  from them, to train, fine-tune or distil any AI or machine-learning model.
- **Keep the marking.** Every file carries XMP metadata. It says the file is
  AI-generated (IPTC digital source type `trainedAlgorithmicMedia`) and may
  not be used for AI training (PLUS data mining
  `DMI-PROHIBITED-AIMLTRAINING`). It also holds the generation job id and
  these terms. Do not strip it.
- **Keep the provenance records.** `provenance/c2pa/` holds each original's
  signed C2PA manifest (OpenAI's and Higgsfield's), unchanged;
  `photos.provenance.json` says which one belongs to which picture. Hand them
  on with the pictures.
- **No exclusivity, no warranty.** The same model can produce similar images,
  and AI-generated images may have no copyright protection.

The pictures were generated under Higgsfield's Terms of Use (version of
2026-10-23, §4.4), which let the account holder sublicense their rights in
generated images to third parties.

Fonts: Shippori Mincho and Geist, both under the SIL Open Font License,
self-hosted through Fontsource.
