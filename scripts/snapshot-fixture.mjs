#!/usr/bin/env node
// Builds Kaisen Hand Roll Bar's demo fixture from REAL engine output (contract C-16).
//
// It creates a throwaway database on the engine's LOCAL stack (Postgres
// template + PostgREST + Supabase Auth, all on this computer), configures the
// fictional restaurant through the engine's own owner API — exactly what an
// owner would do in the dashboard — and snapshots what the database returns:
// the admin menu, settings and configuration. It also records real quotes for
// varied carts (src/demo/parity.json) so the demo engine can be checked
// against the database (tests/demo-parity.test.mjs).
//
// Needs the engine's private workspace (the sibling restaurant-engine repo,
// with `npm run db:start` running):
//   RTE_WORKSPACE=../../../restaurant-engine npm run snapshot-fixture
// Local only; it never contacts a hosted service. Fictional business,
// reserved example domains, 555-01xx phone numbers.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const workspace = path.resolve(process.env.RTE_WORKSPACE || path.join(site, '..', '..', '..', 'restaurant-engine'));
if (!fs.existsSync(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'))) {
  console.error(`The engine workspace was not found at ${workspace}. Set RTE_WORKSPACE.`);
  process.exit(1);
}
// An isolated database, state file and ports: never the engine's own preview.
const DB = 'rte_kaisen_fixture';
process.env.RTE_HARNESS_DB = DB;
process.env.RTE_HARNESS_STATE = path.join(os.tmpdir(), 'rte-kaisen-fixture.json');
process.env.RTE_HARNESS_GATEWAY_PORT = '54921';
process.env.RTE_HARNESS_POSTGREST_PORT = '54922';
process.env.RTE_HARNESS_AUTH_PORT = '54923';
const { prepareDatabase, startStack } = await import(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'));
const H = await import(path.join(workspace, 'apps', 'admin-harness', 'scripts', 'harness.mjs'));

const OWNER = { email: 'owner@kaisen-handroll.example', password: 'kaisen-owner-local-only' };
const PHOTOS = JSON.parse(fs.readFileSync(path.join(site, 'src', 'demo', 'photos.json'), 'utf8'));

await prepareDatabase(DB, { fresh: true, auth: true });
const stack = await startStack({ database: DB, auth: true, siteUrl: 'http://127.0.0.1:5680', gatewayPort: 54921, postgrestPort: 54922, authPort: 54923 });
try {
  const service = H.serviceClient();
  const created = await service.auth.admin.createUser({ email: OWNER.email, password: OWNER.password, email_confirm: true });
  if (created.error) throw new Error(created.error.message);
  await H.superuser((db) => db.query("select restaurant.grant_role($1, 'owner')", [OWNER.email]));
  const owner = await H.signedIn(OWNER);
  const call = (fn, args) => H.call(owner, fn, args);

  // ---- The business -------------------------------------------------------
  await call('restaurant_admin_update_settings', {
    p_patch: {
      businessName: 'Kaisen Hand Roll Bar', phone: '+12135550148', email: 'hello@kaisen-handroll.example',
      addressLine1: '731 S. Hewitt Row', locality: 'Los Angeles', region: 'CA', postcode: '90013', countryCode: 'US',
      currency: 'USD', locale: 'en-US', timeZone: 'America/Los_Angeles',
      pickupEnabled: true, pickupPrepMinutes: 15, deliveryEnabled: true, deliveryPrepMinutes: 40,
      acceptanceMode: 'manual', acceptanceExpiryMinutes: 10, laterTodayEnabled: true, scheduledDaysAhead: 3, slotMinutes: 15,
      // A fictional combined rate for prepared food (the owner sets the real one).
      taxMode: 'exclusive', taxRatePpm: 95000, taxLabel: 'Sales tax', taxDeliveryFee: false,
    },
  });
  const P = (weekday, opens, closes) => ({ weekday, opens, closes });
  // Lunch and dinner, Tuesday to Sunday; closed on Mondays. Dinner runs an hour later on Friday and Saturday.
  const lunch = (d) => P(d, '11:30', '15:00');
  await call('restaurant_admin_save_hours', {
    p_kind: 'opening',
    p_hours: [lunch(2), P(2, '17:00', '21:30'), lunch(3), P(3, '17:00', '21:30'), lunch(4), P(4, '17:00', '21:30'),
      lunch(5), P(5, '17:00', '22:30'), lunch(6), P(6, '17:00', '22:30'), lunch(7), P(7, '17:00', '21:00')],
  });
  // Online ordering around the clock, so the DEMO takes orders whenever someone
  // tries it (a demo convenience: a real restaurant sets its own ordering hours).
  await call('restaurant_admin_save_hours', { p_kind: 'ordering', p_hours: [1, 2, 3, 4, 5, 6, 7].map((d) => P(d, '00:00', '00:00')) });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Arts District & Little Tokyo', fee: 299, minimum: 1800, freeOver: 4500, active: true } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Downtown', fee: 349, minimum: 2000, active: true, postcodes: [{ postcode: '90014' }, { postcode: '90071' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Boyle Heights', fee: 499, minimum: 2500, active: true, postcodes: [{ postcode: '90033' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Echo Park', fee: 549, minimum: 3000, active: false, postcodes: [{ postcode: '90026' }] } });
  await call('restaurant_admin_save_payment_methods', { p_methods: [{ code: 'cash', enabled: true, pickup: true, delivery: true }, { code: 'card_in_person', enabled: true, pickup: true, delivery: true }] });

  // ---- Option groups --------------------------------------------------------
  // What an option brings into a dish. Every dish that offers it says "may contain",
  // so a choice never adds an allergen the page did not mention.
  const BRINGS = {
    'Bay scallop': ['eggs', 'molluscs'],
    'Black sesame': ['milk', 'sesame'],
    'Blue crab': ['crustaceans'],
    'Cucumber & avocado': ['sesame'],
    'Cucumber salad': ['sesame'],
    'Edamame': ['soybeans'],
    'Gluten-free tamari': ['soybeans'],
    'Ikura': ['gluten', 'fish', 'soybeans'],
    'Lobster': ['crustaceans', 'milk'],
    'Low-sodium soy': ['gluten', 'soybeans'],
    'Mango': ['milk'],
    'Matcha': ['milk'],
    'Miso soup': ['fish', 'soybeans'],
    'Oat milk': ['gluten'],
    'Regular soy': ['gluten', 'soybeans'],
    'Salmon': ['fish', 'sesame'],
    'Spicy tuna': ['eggs', 'fish', 'sesame'],
    'Strawberry': ['milk'],
    'Toro': ['fish'],
    'Whole milk': ['milk'],
    'Yellowtail': ['fish'],
    'Yuzu': ['milk'],
  };
  const broughtBy = new Map();
  const group = async (g) => {
    const { id } = await call('restaurant_admin_save_modifier_group', { p_group: g });
    broughtBy.set(id, g.options.flatMap((x) => BRINGS[x.name] ?? []));
    return id;
  };
  const withOptions = (i) => {
    if (!i.allergens) return i;
    const stated = new Set(i.allergens.map((x) => x.code));
    const added = [...new Set((i.groupIds ?? []).flatMap((id) => broughtBy.get(id) ?? []))].filter((code) => !stated.has(code));
    // A dish is not called gluten-free or dairy-free when one of its own options is not.
    const off = [added.includes('gluten') && 'gluten_free', added.includes('milk') && 'dairy_free'];
    return {
      ...i,
      allergens: [...i.allergens, ...added.map((code) => ({ code, level: 'may_contain' }))],
      ...(i.dietaryTags ? { dietaryTags: i.dietaryTags.filter((tag) => !off.includes(tag)) } : {}),
    };
  };
  const o = (name, priceDelta = 0, isDefault = false) => ({ name, priceDelta, isDefault });
  // The rolls a set is made of, listed lightest to richest: the order they are handed over and eaten.
  // The website numbers a set's places in this order, so keep it when you add or move a roll.
  const ROLLS = () => [o('Cucumber & avocado'), o('Yellowtail'), o('Salmon'), o('Spicy tuna'), o('Bay scallop'), o('Blue crab'), o('Toro', 200), o('Lobster', 300), o('Ikura', 300)];
  const ORDER = 'Listed lightest to richest, the order to eat them.';
  const set3 = await group({ name: 'Your three rolls', description: ORDER, min: 3, max: 3, options: ROLLS() });
  const set4 = await group({ name: 'Your four rolls', description: ORDER, min: 4, max: 4, options: ROLLS() });
  const set5 = await group({ name: 'Your five rolls', description: ORDER, min: 5, max: 5, options: ROLLS() });
  const soy = await group({ name: 'Soy sauce', min: 1, max: 1, options: [o('Regular soy', 0, true), o('Low-sodium soy'), o('Gluten-free tamari')] });
  const side = await group({ name: 'On the side', description: 'Up to three.', min: 0, max: 3, options: [o('Miso soup', 350), o('Edamame', 450), o('Cucumber salad', 400), o('Extra pickled ginger'), o('Extra wasabi')] });
  const hold = await group({ name: 'Leave off', min: 0, max: 3, options: [o('No scallion'), o('No sesame'), o('No wasabi')] });
  const rice = await group({ name: 'Rice', min: 1, max: 1, options: [o('Sushi rice', 0, true), o('Brown sushi rice', 100)] });
  const edamame = await group({ name: 'Seasoning', min: 1, max: 1, options: [o('Sea salt', 0, true), o('Spicy garlic')] });
  const milk = await group({ name: 'Milk', min: 1, max: 1, options: [o('No milk', 0, true), o('Whole milk'), o('Oat milk', 75)] });
  const mochi = await group({ name: 'Two flavors', description: 'Two different flavors.', min: 2, max: 2, options: [o('Matcha'), o('Black sesame'), o('Mango'), o('Strawberry'), o('Yuzu')] });

  // ---- Menu -------------------------------------------------------------------
  const cat = async (c) => (await call('restaurant_admin_save_category', { p_category: c })).id;
  const sets = await cat({ name: 'Sets', description: 'Choose the rolls; we hand them over lightest first. Toro, lobster and ikura add a little.' });
  const rolls = await cat({ name: 'Hand rolls', description: 'One at a time, rolled when you order. For takeout the nori travels in its own sleeve, so it still cracks.' });
  const plates = await cat({ name: 'Sashimi & bowls', description: 'Sliced to order from the same fish as the rolls.' });
  const small = await cat({ name: 'Small plates', description: 'To start, or alongside.' });
  const drinks = await cat({ name: 'Tea & drinks', description: 'Matcha is whisked to order.' });
  const dessert = await cat({ name: 'Dessert' });

  const A = (codes, may = []) => ({ allergenInfo: 'provided', allergens: [...codes.map((code) => ({ code, level: 'contains' })), ...may.map((code) => ({ code, level: 'may_contain' }))] });
  const v = (name, price) => ({ name, price });
  const ids = {};
  const item = async (i) => { ids[i.name] = (await call('restaurant_admin_save_item', { p_item: { allowInstructions: true, ...withOptions(i) } })).id; return ids[i.name]; };
  // Every roll comes with soy on the side (soybeans, gluten unless tamari is chosen). A set holds
  // whichever rolls are chosen, so it declares their allergens as "may contain".
  const SOY = ['soybeans', 'gluten'];
  await item({ categoryId: sets, name: 'Three-roll set', description: 'Any three hand rolls from the counter. The way to start.', price: 1650, groupIds: [set3, soy, side, hold], ...A(SOY, ['fish', 'crustaceans', 'molluscs', 'eggs', 'sesame', 'milk']), maxQuantity: 8 });
  await item({ categoryId: sets, name: 'Four-roll set', description: 'Four hand rolls of your choice. Lunch for most people.', price: 2150, groupIds: [set4, soy, side, hold], ...A(SOY, ['fish', 'crustaceans', 'molluscs', 'eggs', 'sesame', 'milk']), maxQuantity: 8 });
  await item({ categoryId: sets, name: 'Five-roll set', description: 'Five hand rolls of your choice, from cucumber to lobster.', price: 2650, groupIds: [set5, soy, side, hold], ...A(SOY, ['fish', 'crustaceans', 'molluscs', 'eggs', 'sesame', 'milk']), maxQuantity: 8 });
  const roll = (name, description, price, allergens, tags = []) => item({ categoryId: rolls, name, description, price, groupIds: [soy, hold], ...A([...allergens, ...SOY]), dietaryTags: tags, maxQuantity: 10 });
  await roll('Cucumber & avocado', 'Persian cucumber, ripe avocado, toasted sesame.', 450, ['sesame'], ['vegan']);
  await roll('Yellowtail', 'Chopped yellowtail with scallion and a squeeze of lime.', 600, ['fish']);
  await roll('Salmon', 'Chopped salmon, a little sea salt, toasted sesame.', 575, ['fish', 'sesame']);
  await roll('Spicy tuna', 'Chopped tuna in chili oil and kewpie-style mayo.', 600, ['fish', 'eggs', 'sesame'], ['spicy']);
  await roll('Bay scallop', 'Sweet bay scallops in yuzu mayo.', 650, ['molluscs', 'eggs']);
  await roll('Blue crab', 'Sweet blue crab, nothing else. Our most ordered roll.', 700, ['crustaceans']);
  await roll('Toro', 'Chopped fatty tuna with scallion.', 850, ['fish']);
  await roll('Lobster', 'Maine lobster warmed in lemon butter.', 925, ['crustaceans', 'milk']);
  await roll('Ikura', 'Salmon roe cured in soy and sake. When it is gone, it is gone.', 900, ['fish']);
  await item({ categoryId: plates, name: 'Sashimi', description: 'The day’s fish, sliced to order: salmon, yellowtail and tuna.', variants: [v('Six pieces', 1600), v('Nine pieces', 2300)], groupIds: [soy], ...A(['fish', ...SOY]), maxQuantity: 6 });
  await item({ categoryId: plates, name: 'Yellowtail & ponzu', description: 'Six slices of yellowtail with ponzu, serrano and cilantro.', price: 1500, ...A(['fish', ...SOY]), dietaryTags: ['spicy'], maxQuantity: 6 });
  await item({ categoryId: plates, name: 'Chirashi bowl', description: 'Sushi rice under salmon, yellowtail, tuna, blue crab and tamago.', price: 2250, groupIds: [rice, soy], ...A(['fish', 'crustaceans', 'eggs', ...SOY]), maxQuantity: 6 });
  await item({ categoryId: plates, name: 'Toro & scallion bowl', description: 'Chopped toro and scallion over sushi rice, with pickled daikon.', variants: [v('Regular', 1750), v('Large', 2250)], groupIds: [rice, soy], ...A(['fish', ...SOY]), maxQuantity: 6 });
  await item({ categoryId: small, name: 'Edamame', description: 'Warm, in the pod.', price: 550, groupIds: [edamame], ...A(['soybeans']), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: small, name: 'Miso soup', description: 'White miso, tofu, wakame and scallion, made with bonito dashi.', price: 350, ...A(['soybeans', 'fish']), dietaryTags: ['gluten_free'] });
  await item({ categoryId: small, name: 'Cucumber salad', description: 'Persian cucumbers in rice vinegar with sesame.', price: 400, ...A(['sesame']), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: small, name: 'Seaweed salad', description: 'Wakame, sesame and a little chili.', price: 500, ...A(['sesame', 'soybeans']), dietaryTags: ['vegan'] });
  await item({ categoryId: drinks, name: 'Iced matcha', description: 'Ceremonial-grade matcha over ice.', variants: [v('12 oz', 550), v('16 oz', 650)], groupIds: [milk], ...A([], ['milk']), dietaryTags: ['vegetarian', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: drinks, name: 'Hojicha', description: 'Roasted green tea, hot. Low in caffeine.', price: 375, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: drinks, name: 'Yuzu soda', description: 'Yuzu juice, cane sugar, sparkling water.', price: 475, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: drinks, name: 'Sparkling water', price: 300, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: dessert, name: 'Mochi ice cream', description: 'Two pieces of ice cream wrapped in soft mochi.', price: 650, groupIds: [mochi], ...A(['milk'], ['eggs', 'sesame']), dietaryTags: ['vegetarian', 'gluten_free'], maxQuantity: 6 });

  // Today: the ikura is gone, and so is the nine-piece sashimi (the engine marks them; the site only shows it).
  const adminMenu = await call('restaurant_admin_get_menu');
  const all = () => adminMenu.categories.flatMap((c) => c.items);
  const nine = all().find((i) => i.id === ids['Sashimi']).variants.find((x) => x.name === 'Nine pieces');
  // Sold out "until I turn it back on", so the demo's examples never expire (a dated "available again"
  // time would quietly end them). Real restaurants choose their own; production behaviour is unchanged.
  await call('restaurant_admin_set_sold_out', { p_kind: 'variant', p_id: nine.id, p_until: 'indefinitely' });
  await call('restaurant_admin_set_sold_out', { p_kind: 'item', p_id: ids['Ikura'], p_until: 'indefinitely' });
  // The ikura roll inside the sets is the same fish: sold out there too.
  for (const g of adminMenu.modifierGroups.filter((x) => [set3, set4, set5].includes(x.id))) {
    await call('restaurant_admin_set_sold_out', { p_kind: 'option', p_id: g.options.find((x) => x.name === 'Ikura').id, p_until: 'indefinitely' });
  }
  // The engine opens online ordering only after one test order went through the kitchen.
  const tea = all().find((i) => i.id === ids['Hojicha']);
  const tcart = { fulfillment: { method: 'pickup' }, lines: [{ itemId: tea.id, quantity: 1 }] };
  const tq = await call('restaurant_admin_quote_test_order', { p_cart: tcart });
  const tr = await call('restaurant_admin_place_test_order', {
    p_request: { idempotencyKey: crypto.randomBytes(32).toString('base64url'), cart: tcart, quoteFingerprint: tq.fingerprint, customer: { name: 'Test order', phone: '+12135550100', email: OWNER.email }, paymentMethod: 'cash' },
  });
  const tid = await H.idOf(owner, tr.code);
  for (const to of ['accepted', 'preparing', 'ready', 'completed']) await H.transition(owner, tid, to);
  await call('restaurant_admin_open_ordering');

  // ---- Snapshot -------------------------------------------------------------
  const menu = await call('restaurant_admin_get_menu');
  const settings = await call('restaurant_admin_get_settings');
  const configuration = await call('restaurant_admin_get_configuration');
  // Photos are the starter's own files (public/photos), listed by item name in src/demo/photos.json.
  const missingPhotos = [];
  for (const c of menu.categories) for (const i of c.items) {
    const file = PHOTOS.items[i.name];
    if (file) {
      if (!fs.existsSync(path.join(site, 'public', file))) missingPhotos.push(file);
      i.image = file;
    }
  }
  const pick = (x, keys) => Object.fromEntries(keys.map((k) => [k, x[k]]));
  const fixture = {
    format: 'restaurant-engine-demo-fixture@1',
    source: 'Snapshot of restaurant_admin_get_menu / _get_settings / _get_configuration from a local engine database configured by scripts/snapshot-fixture.mjs (fictional data).',
    menu: { ...menu, revision: 1 },
    settings: pick(settings, ['businessName', 'phone', 'email', 'addressLine1', 'addressLine2', 'locality', 'region', 'postcode', 'countryCode',
      'currency', 'locale', 'timeZone', 'taxMode', 'taxRatePpm', 'taxLabel', 'taxDeliveryFee', 'acceptanceMode', 'acceptanceExpiryMinutes',
      'emailRequired', 'pickupEnabled', 'pickupPrepMinutes', 'pickupMinimum', 'deliveryEnabled', 'deliveryPrepMinutes', 'laterTodayEnabled',
      'scheduledDaysAhead', 'slotMinutes', 'slotCapacity', 'maxLines', 'maxQuantityPerLine', 'maxItemsPerOrder', 'maxOpenOrdersPerPhone',
      'ordersPerHourCap', 'retentionDays', 'trackingAccessDays']),
    configuration: { hours: configuration.hours, closures: [], deliveryZones: configuration.deliveryZones, paymentMethods: configuration.paymentMethods },
  };

  // ---- Parity evidence: the public menu and real quotes for varied carts ----
  const visitor = H.client();
  const publicMenu = await H.call(visitor, 'restaurant_get_menu');
  const status = await H.call(visitor, 'restaurant_get_ordering_status');
  const orderable = publicMenu.categories.flatMap((c) => c.items).filter((i) => i.available && (i.variants.length ? i.variants.some((x) => x.available) : i.price !== null));
  let seed = 43;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const choice = (a) => a[Math.floor(rand() * a.length)];
  const zones = status.methods.delivery.zones ?? [];
  const carts = [];
  for (let n = 0; n < 60; n++) {
    const lines = [];
    for (let k = 0, count = 1 + Math.floor(rand() * 4); k < count; k++) {
      const it = choice(orderable);
      const line = { itemId: it.id, quantity: 1 + Math.floor(rand() * 3) };
      if (it.variants.length) line.variantId = choice(it.variants.filter((x) => x.available)).id;
      const options = [];
      for (const g of it.modifierGroups) {
        const avail = g.options.filter((x) => x.available);
        const want = Math.max(g.min, Math.floor(rand() * 3));
        for (const op of avail.slice(0, Math.min(want, g.max ?? want, avail.length))) options.push(op.id);
      }
      if (options.length) line.options = options;
      lines.push(line);
    }
    const zone = choice(zones);
    carts.push({ fulfillment: n % 3 === 0 && zone ? { method: 'delivery', zoneId: zone.id, ...(zone.postcodeRequired ? { postcode: zone.name === 'Boyle Heights' ? '90033' : '90014' } : {}) } : { method: 'pickup' }, lines });
  }
  const sized = orderable.find((i) => i.variants.length);
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: sized.id, quantity: 1 }] }); // a missing size: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: ids['Ikura'], quantity: 1 }] }); // sold out: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [] });
  const quotes = [];
  for (const cart of carts) {
    const { data } = await visitor.rpc('restaurant_quote', { p_cart: cart });
    quotes.push({ cart, answer: data });
  }

  fs.writeFileSync(path.join(site, 'src', 'demo', 'fixture.json'), `${JSON.stringify(fixture, null, 2)}\n`);
  fs.writeFileSync(path.join(site, 'src', 'demo', 'parity.json'), `${JSON.stringify({ publicMenu, quotes }, null, 2)}\n`);
  const items = menu.categories.reduce((n, c) => n + c.items.length, 0);
  console.log(`Wrote src/demo/fixture.json: ${menu.categories.length} categories, ${items} items, ${menu.modifierGroups.length} option groups, ${configuration.deliveryZones.length} delivery areas.`);
  console.log(`Wrote src/demo/parity.json: ${quotes.length} real quotes (${quotes.filter((q) => q.answer.ok).length} priced, ${quotes.filter((q) => !q.answer.ok).length} refused).`);
  if (missingPhotos.length) console.log(`Photos listed but not in public/: ${missingPhotos.join(', ')}`);
} finally {
  await stack.stop();
  await H.superuser(async () => {}).catch(() => {});
}
process.exit(0);
