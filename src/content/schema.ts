// What the restaurant owner may change on this website from the dashboard
// (Website page). The starter owns the design; the engine owns the menu,
// prices, hours, delivery areas and ordering. Fictional business, en-US.
//
// Field ids are a contract with stored values: add new ids, never reuse or
// rename one (a removed id's value is simply ignored). Bump `version` when
// the schema changes.
import { defineSiteContent } from '@profitstudio/restaurant-engine';

const photo = (path: string, alt: string, w: number, h: number) => ({ $t: 'image' as const, path, alt, w, h });

export const KAISEN_CONTENT = defineSiteContent({
  starterId: 'sushi-kaisen',
  version: 1,
  sections: [
    {
      id: 'brand',
      label: 'Name and colour',
      description: 'How the restaurant appears in the header, the footer and the browser tab.',
      fields: [
        { id: 'brand.name', kind: 'text', label: 'Restaurant name', help: 'Shown in the header, the footer and the browser tab.', default: 'Kaisen Hand Roll Bar', maxLength: 40, required: true },
        { id: 'brand.place', kind: 'text', label: 'Neighbourhood', help: 'A few words under the name, like a street or a district.', default: 'Arts District · Los Angeles', maxLength: 50 },
        {
          id: 'brand.accent', kind: 'color', label: 'Action colour', help: 'Used for what a customer can press: order buttons, chosen options, the order bar. White text must stay readable on it.',
          default: '#2a3a8c', contrastWith: '#ffffff', minContrast: 4.5,
          options: ['#2a3a8c', '#1d2621', '#a4372a', '#0f5c55'],
        },
      ],
    },
    {
      id: 'top',
      label: 'Top of the home page',
      description: 'The home page opens with this, then the menu.',
      fields: [
        { id: 'top.headline', kind: 'text', label: 'Headline', default: 'Five rolls, handed over in order.', maxLength: 48, required: true, help: 'One short sentence. It is set large, so fewer words read better.' },
        {
          id: 'top.intro', kind: 'longText', label: 'Welcome text', help: 'Two sentences under the headline: what you make and how people get it.', maxLength: 240,
          default: 'Hand rolls made the minute you order, lightest first, the nori still crisp. Pick them up at the counter on Hewitt Row, or we bring them to you.',
        },
        {
          id: 'top.counter', kind: 'image', label: 'The rolls, from above',
          help: 'Wide (16:9): your rolls in one row on the counter, photographed from straight above. The numbered markers sit on each roll; switch them off if your picture is laid out differently.',
          minWidth: 1600, aspectRatio: 16 / 9, altRequired: true, required: true,
          default: photo('photos/hero.jpg', 'Five hand rolls in a row on a white marble counter, seen from above: yellowtail, salmon, blue crab, toro and lobster', 2400, 1350),
        },
        { id: 'top.numbers', kind: 'toggle', label: 'Number the rolls', help: 'A small numbered marker on each roll in the picture, left to right, matching the list below it.', default: true },
        {
          id: 'top.pieces', kind: 'list', label: 'The rolls in the picture', help: 'Left to right, in the order they are eaten. Up to six.', itemLabel: 'Roll', min: 1, max: 6,
          fields: [
            { id: 'name', kind: 'text', label: 'Name', default: '', maxLength: 24, required: true },
            { id: 'note', kind: 'text', label: 'Note', help: 'A few words: what is in it.', default: '', maxLength: 48 },
          ],
          default: [
            { name: 'Yellowtail', note: 'Chopped, with scallion and lime' },
            { name: 'Salmon', note: 'Sea salt, toasted sesame' },
            { name: 'Blue crab', note: 'Sweet crab, nothing else' },
            { name: 'Toro', note: 'Fatty tuna, scallion' },
            { name: 'Lobster', note: 'Warmed in lemon butter' },
          ],
        },
      ],
    },
    {
      id: 'notice',
      label: 'Note over the menu',
      description: 'One line for a special, a holiday or news. Switch it off when there is nothing to say.',
      visibility: 'notice.show',
      fields: [
        { id: 'notice.show', kind: 'toggle', label: 'Show the note', help: 'Turn off to hide the note above the menu without losing its words.', default: true },
        { id: 'notice.label', kind: 'text', label: 'Tag', help: 'One or two words in the note’s badge, like “This week” or “New”.', default: 'This week', maxLength: 16 },
        { id: 'notice.text', kind: 'text', label: 'Message', help: 'One sentence: what is new and when.', default: 'Bay scallops are back, in the yuzu mayo roll and in every set.', maxLength: 110, required: true },
      ],
    },
    {
      id: 'roll',
      label: 'The “How we roll” page',
      description: 'The story page, also previewed on the home page. Four or five steps read best.',
      fields: [
        { id: 'roll.title', kind: 'text', label: 'Heading', default: 'Rolled when you order. Eaten in order.', maxLength: 48, required: true },
        {
          id: 'roll.intro', kind: 'longText', label: 'Introduction', help: 'Two or three sentences above the steps: what makes your rolls yours.', maxLength: 360,
          default: 'A hand roll is at its best in the first minute, while the nori still cracks. So nothing is rolled ahead, and a set comes lightest first, the way it is meant to be eaten.',
        },
        {
          id: 'roll.steps', kind: 'list', label: 'Steps', help: 'In the order they happen. Up to six.', itemLabel: 'Step', min: 1, max: 6,
          fields: [
            { id: 'title', kind: 'text', label: 'Title', default: '', maxLength: 36, required: true },
            { id: 'text', kind: 'longText', label: 'Text', default: '', maxLength: 220 },
          ],
          default: [
            { title: 'Rice kept warm', text: 'Seasoned with red vinegar and kept in a wooden tub at body temperature, so it is soft against the cool fish.' },
            { title: 'Fish cut through the day', text: 'Chopped in small batches as the counter needs it, never a tray made in the morning.' },
            { title: 'Nori toasted to order', text: 'Each sheet passes over the flame just before it is filled. That is what makes it crack.' },
            { title: 'Rolled when you order', text: 'A line of rice, the filling, one turn of the hand. About fifteen seconds a roll.' },
            { title: 'Lightest first', text: 'A set leaves the counter in the order it is eaten: the delicate fish first, the richest last.' },
          ],
        },
        {
          id: 'roll.prep', kind: 'image', label: 'Before rolling', help: 'Wide (3:2): the counter just before a roll is made. Also shown on the home page.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/prep.jpg', 'A sheet of nori with a line of rice, beside small dishes of salmon, crab and scallion', 1600, 1067),
        },
        {
          id: 'roll.travel', kind: 'longText', label: 'For takeout', help: 'A sentence or two at the end of the page: how the rolls travel.', maxLength: 240,
          default: 'For pickup and delivery each roll is packed with its nori in a separate sleeve. Slide the rice in when you are ready to eat, and it cracks like it does at the counter.',
        },
      ],
    },
    {
      id: 'visit',
      label: 'The visit page',
      description: 'Hours, the address and delivery areas come from your restaurant settings. These are the words and the picture around them.',
      fields: [
        { id: 'visit.title', kind: 'text', label: 'Heading', default: 'One long counter on Hewitt Row.', maxLength: 48, required: true },
        {
          id: 'visit.body', kind: 'longText', label: 'Text', help: 'A few sentences about the room. Leave an empty line between paragraphs.', maxLength: 500,
          default: 'Eighteen stools along one marble counter, and the rice tub at the far end. Pickup orders wait at the near end, bagged with your name on them.\n\nNo reservations. If the counter is full the wait is short: hand rolls are quick.',
        },
        { id: 'visit.parking', kind: 'text', label: 'Getting here', help: 'Parking, transit or the nearest landmark.', default: 'Street parking on Hewitt Row; bike racks by the door.', maxLength: 120 },
        {
          id: 'visit.image', kind: 'image', label: 'The room', help: 'Wide (3:2): the room, the counter or the front door.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/room.jpg', 'The counter: one long white marble bar with oak stools under tall steel windows', 1600, 1067),
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      advanced: true,
      fields: [
        {
          id: 'footer.links', kind: 'list', label: 'Links', help: 'Up to five: email, phone, social pages. Each needs the words people see.', itemLabel: 'Link', max: 5,
          fields: [{ id: 'link', kind: 'link', label: 'Link', default: null, allow: ['https', 'mailto', 'tel'], required: true }],
          default: [{ link: { $t: 'link', href: 'mailto:hello@kaisen-handroll.example', label: 'Email us' } }],
        },
        { id: 'footer.note', kind: 'text', label: 'Small print', help: 'A short line at the bottom of every page, like an allergy note.', default: 'Allergens are listed on every item. Every roll comes with soy sauce; gluten-free tamari is one of the choices.', maxLength: 140 },
      ],
    },
  ],
});
