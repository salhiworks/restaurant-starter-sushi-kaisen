# Kaisen Hand Roll Bar — Piece map

**Live demo:** https://restaurant-demo-sushi-kaisen.vercel.app (simulated orders; the dashboard is included, and changes stay in your browser).

An ordering website for a hand roll bar, built on the Profit Studio
Restaurant & Ordering Engine. At a hand roll counter the order of the rolls
matters (lightest first, richest last), so the site shows it: the home page
opens on five rolls seen from above, each numbered on its nori and named
underneath in the order they are eaten (the owner edits the names); every set
card carries the same numbers; choosing a set fills numbered places in eating
order, whatever order you tap; tracking fills the order's steps the same way.
Menu, sets of three, four or five, pickup and delivery, scheduled orders,
checkout, live order tracking and the restaurant's dashboard are included.

Kaisen Hand Roll Bar is a fictional business; its pictures are AI
illustrations (`PHOTOS.md`).

```sh
npm install
npm run dev            # preview on http://127.0.0.1:5680 (simulated orders, no dashboard)
npm run build:demo     # the public demo in dist/ (demo dashboard, simulated orders)
npm run serve:demo     # serve that build locally
npm run build          # production (needs the restaurant's two public Supabase values)
npm test               # content, business data, fictional data and the three builds
```

Read `AGENTS.md` before changing anything, `CUSTOMIZE.md` for what to change
and where, and `RESTAURANT_ENGINE.md` for how the three modes work.

Code: MIT. Pictures: their own terms, in `PHOTOS.md`.
