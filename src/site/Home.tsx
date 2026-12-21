// The home page is the order page: the rolls on the counter, numbered in the order they are
// eaten, then the menu with the order beside it, then how a roll is made and the room.
// Every name, price, size, option, allergen and "sold out" comes from the engine.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Menu as MenuData, MenuCategory, MenuItem } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { site } from '../content/site';
import { useContent } from '../lib/content';
import { phone, price } from '../lib/format';
import { itemImage, picture } from '../lib/images';
import { Link } from '../lib/router';
import { menu } from '../lib/store';
import { CartPanel } from './Cart';
import { ItemSheet, setSize } from './ItemSheet';
import { WithNumerals } from './Num';
import { StatusLine } from './StatusLine';
import { goTo, MenuLink, useUi } from './ui';

/** The home photograph is drawn edge to edge; index.html's preload repeats these sizes. */
const HERO_SIZES = '100vw';
const inList = (list: readonly string[], c: MenuCategory) => list.includes(c.name);

/** True from 1200 px: the order sits beside the menu instead of in a drawer. */
const WIDE = '(min-width: 1200px)';
const subscribeWide = (on: () => void) => { const q = matchMedia(WIDE); q.addEventListener('change', on); return () => q.removeEventListener('change', on); };
export const useWide = () => useSyncExternalStore(subscribeWide, () => matchMedia(WIDE).matches, () => false);

/** Where roll i of n sits across the home photograph, in percent: evenly spaced (site.heroMargin). */
export const pieceX = (i: number, n: number) => (n === 1 ? 50 : site.heroMargin + (i * (100 - 2 * site.heroMargin)) / (n - 1));
/** How wide each roll's name may be under the photograph: the space between two rolls, at most a quarter. */
const pieceWidth = (n: number) => (n === 1 ? 40 : Math.min(25, (100 - 2 * site.heroMargin) / (n - 1)));

export function Home() {
  const { menu: m, ordering, status, error } = useReadable(menu);
  const c = useContent();
  const ui = useUi();
  const wide = useWide();
  const [open, setOpen] = useState<MenuItem | null>(null);
  const ready = !!(m && ordering);

  // Arriving from another page's "Menu" link (/#menu): scroll once the menu is there.
  useEffect(() => {
    if (ready && location.hash === '#menu') requestAnimationFrame(() => goTo('menu', 'menu-h'));
  }, [ready]);

  return (
    <>
      <Hero />

      {c.on('notice.show') && c.text('notice.text') && (
        <aside className="notice" aria-label={c.text('notice.label') || 'News'}>
          <div className="wrap notice-row">
            {c.text('notice.label') && <span className="notice-tag">{c.text('notice.label')}</span>}
            <p><WithNumerals text={c.text('notice.text')} /></p>
          </div>
        </aside>
      )}

      <section id="menu" className="menu" aria-labelledby="menu-h">
        <div className="wrap menu-top">
          <h2 id="menu-h" className="h2" tabIndex={-1}>The menu</h2>
          <p className="menu-hint">Start with a set and choose its rolls, or order them one at a time. Everything is rolled when you order.</p>
        </div>
        {status === 'loading' && !m && <p role="status" className="wrap menu-state">Loading the menu…</p>}
        {!ready && status !== 'loading' && (
          <div role="alert" className="wrap menu-state">
            <p className="problem">The menu could not be loaded{error ? ` (${error.code})` : ''}.</p>
            <button type="button" className="btn" onClick={() => void menu.load()}>Try again</button>
          </div>
        )}
        {m && ordering && (
          <>
            <Tabs categories={m.categories} />
            <div className={`wrap menu-layout${wide ? ' has-col' : ''}`}>
              <div className="menu-main">
                {m.categories.map((cat) => <Category key={cat.id} cat={cat} menu={m} onChoose={setOpen} />)}
              </div>
              {wide && (
                <aside className="order-col" aria-labelledby="col-title">
                  <CartPanel variant="column" />
                </aside>
              )}
            </div>
          </>
        )}
      </section>

      <RollBand />
      <VisitStrip />
      {open && m && <ItemSheet item={open} menu={m} onClose={(name) => { setOpen(null); if (name) ui.notifyAdded(name); }} />}
    </>
  );
}

function Hero() {
  const c = useContent();
  const { ordering } = useReadable(menu);
  const counter = c.image('top.counter');
  const pic = picture(counter);
  const pieces = c.list('top.pieces').map((p) => ({ name: String(p.name ?? ''), note: String(p.note ?? '') })).filter((p) => p.name);
  const numbered = c.on('top.numbers') && pieces.length > 0;
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="wrap hero-top">
        <div className="hero-head">
          {ordering && <StatusLine status={ordering} />}
          <h1 id="hero-h" className="display"><WithNumerals text={c.text('top.headline')} /></h1>
        </div>
        <div className="hero-side">
          {c.text('top.intro') && <p className="hero-intro">{c.text('top.intro')}</p>}
          <div className="hero-actions">
            <MenuLink className="btn btn-primary btn-lg">Start your order</MenuLink>
            <Link to="/how-we-roll" className="text-link">How we roll</Link>
          </div>
        </div>
        {/* Temaki, "hand roll", set vertically as on a shop curtain. It repeats the page's
            subject for the eye only. */}
        <p className="hero-jp" lang="ja" aria-hidden="true">手巻き</p>
      </div>
      {counter && pic && (
        <figure className={`counter${numbered ? ' is-numbered' : ''}`}>
          <picture>
            {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={HERO_SIZES} />}
            <img src={pic.src} srcSet={pic.srcSet} sizes={HERO_SIZES} alt={counter.alt} width={counter.w} height={counter.h} fetchPriority="high" />
          </picture>
          {/* The markers are drawing only: the numbered list below says the same for every reader. */}
          {numbered && (
            <div className="discs" aria-hidden="true">
              {pieces.map((_, i) => <span key={i} className="disc" style={{ left: `${pieceX(i, pieces.length)}%` }}>{i + 1}</span>)}
            </div>
          )}
        </figure>
      )}
      {pieces.length > 0 && (
        <ol
          className={`pieces${numbered ? ' is-aligned' : ''}`}
          aria-label="The rolls in the picture, in the order they are eaten"
          style={numbered ? { ['--w' as string]: `${pieceWidth(pieces.length)}%` } : undefined}
        >
          {pieces.map((p, i) => (
            <li key={i} style={numbered ? { ['--x' as string]: `${pieceX(i, pieces.length)}%` } : undefined}>
              {numbered && <span className="piece-n" aria-hidden="true">{i + 1}</span>}
              <span className="piece-name">{p.name}</span>
              {p.note && <span className="piece-note">{p.note}</span>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** The sticky row of menu sections. It follows the reader down the page. */
function Tabs({ categories }: { categories: MenuCategory[] }) {
  const [active, setActive] = useState(categories[0]?.id ?? '');
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = (document.querySelector('.tabs')?.getBoundingClientRect().bottom ?? 0) + 48;
      let current = categories[0]?.id ?? '';
      for (const cat of categories) {
        const el = document.getElementById(`cat-${cat.id}`);
        if (el && el.getBoundingClientRect().top <= line) current = cat.id;
      }
      setActive(current);
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(frame); };
  }, [categories]);
  // Keep the current section's name in view on a phone, where the row scrolls sideways.
  useEffect(() => {
    const r = row.current;
    const link = r?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (!r || !link) return;
    const left = link.offsetLeft - r.offsetLeft;
    if (left < r.scrollLeft || left + link.offsetWidth > r.scrollLeft + r.clientWidth) r.scrollTo({ left: Math.max(0, left - 24), behavior: 'smooth' });
  }, [active]);
  return (
    <nav className="tabs" aria-label="Menu sections">
      <div className="wrap tabs-row" ref={row}>
        {categories.map((cat) => (
          <a key={cat.id} href={`#cat-${cat.id}`} data-cat={cat.id} aria-current={active === cat.id ? 'true' : undefined}
            onClick={(e) => { e.preventDefault(); goTo(`cat-${cat.id}`, `h-${cat.id}`); }}>
            {cat.name}
          </a>
        ))}
      </div>
    </nav>
  );
}

const DAYS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function servedWhen(c: MenuCategory): string | null {
  if (!c.windows.length) return null;
  const days = [...new Set(c.windows.map((w) => w.weekday))];
  return `Served ${days.length === 7 ? 'daily' : days.map((d) => DAYS[d]).join(', ')}`;
}

function Category({ cat, menu: m, onChoose }: { cat: MenuCategory; menu: MenuData; onChoose(i: MenuItem): void }) {
  const kind = inList(site.setCategories, cat) ? 'sets' : inList(site.rollCategories, cat) ? 'rolls' : 'plain';
  const withPhoto = cat.items.filter((i) => itemImage(i));
  const without = cat.items.filter((i) => !itemImage(i));
  return (
    <section id={`cat-${cat.id}`} className={`cat cat--${kind}`} aria-labelledby={`h-${cat.id}`}>
      <header className="cat-head">
        <h3 id={`h-${cat.id}`} className="cat-name" tabIndex={-1}>{cat.name}</h3>
        {cat.description && <p className="cat-desc"><WithNumerals text={cat.description} /></p>}
        {servedWhen(cat) && <p className="cat-when">{servedWhen(cat)}</p>}
      </header>
      {kind === 'sets'
        ? <ul className="sets">{cat.items.map((i) => <SetCard key={i.id} item={i} menu={m} onChoose={() => onChoose(i)} />)}</ul>
        : (
          <>
            {withPhoto.length > 0 && (
              <ul className={kind === 'rolls' ? 'tiles tiles--rolls' : 'tiles'}>
                {withPhoto.map((i) => <Tile key={i.id} item={i} menu={m} tall={kind === 'rolls'} onChoose={() => onChoose(i)} />)}
              </ul>
            )}
            {without.length > 0 && <ul className="item-rows">{without.map((i) => <Row key={i.id} item={i} menu={m} onChoose={() => onChoose(i)} />)}</ul>}
          </>
        )}
    </section>
  );
}

function Prices({ item, menu: m }: { item: MenuItem; menu: MenuData }) {
  if (item.price !== null) return <p className="prices"><span className="pr"><span className="pr-price">{price(item.price, m.currency)}</span></span></p>;
  return (
    <p className="prices">
      {item.variants.map((v) => (
        <span key={v.id} className={v.available ? 'pr' : 'pr is-gone'}>
          <span className="pr-size">{v.name}</span>
          <span className="pr-price">{price(v.price, m.currency)}</span>
          {!v.available && <span className="pr-note">sold out</span>}
        </span>
      ))}
    </p>
  );
}

function Marks({ item }: { item: MenuItem }) {
  const tags = item.dietaryTags.slice(0, 3);
  if (!tags.length) return null;
  return <p className="marks">{tags.map((t) => <span key={t.code} className={`mark mark--${t.code}`}>{t.label}</span>)}</p>;
}

function Pick({ item, onChoose, hint }: { item: MenuItem; onChoose(): void; hint: string }) {
  return (
    <button type="button" className="pick" disabled={!item.available} onClick={onChoose}>
      {item.name}<span className="sr-only">{item.available ? `, ${hint}` : ', sold out'}</span>
    </button>
  );
}

function Photo({ item, sizes, className, w, h }: { item: MenuItem; sizes: string; className: string; w: number; h: number }) {
  const path = itemImage(item);
  const pic = path ? picture({ path }) : null;
  const map = path ? site.pieceMaps[path.replace(/^\/+/, '')] : undefined;
  return (
    <div className={className}>
      {pic && (
        <picture>
          {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={sizes} />}
          <img src={pic.src} srcSet={pic.srcSet} sizes={sizes} alt="" loading="lazy" decoding="async" width={w} height={h} />
        </picture>
      )}
      {map && (
        <div className="discs" aria-hidden="true" style={{ ['--y' as string]: `${map.y}%` }}>
          {map.x.map((x, i) => <span key={i} className="disc disc--sm" style={{ left: `${x}%` }}>{i + 1}</span>)}
        </div>
      )}
    </div>
  );
}

function Add({ item, label = 'Add' }: { item: MenuItem; label?: string }) {
  return item.available ? <span className="add" aria-hidden="true"><span className="add-plus" />{label}</span> : <span className="sold">Sold out</span>;
}

function SetCard({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  const n = setSize(item, m);
  return (
    <li className={item.available ? 'set' : 'set is-out'}>
      <Photo item={item} className="set-photo" w={1200} h={800} sizes="(min-width: 1200px) 300px, (min-width: 760px) 30vw, 100vw" />
      <div className="set-body">
        <h4 className="set-name"><Pick item={item} onChoose={onChoose} hint={n ? `choose ${n} rolls and add to your order` : 'add to your order'} /></h4>
        {item.description && <p className="set-desc">{item.description}</p>}
        <div className="set-foot">
          <Prices item={item} menu={m} />
          <Add item={item} label={n ? `Choose ${n}` : 'Add'} />
        </div>
      </div>
    </li>
  );
}

function Tile({ item, menu: m, tall, onChoose }: { item: MenuItem; menu: MenuData; tall: boolean; onChoose(): void }) {
  return (
    <li className={item.available ? 'tile' : 'tile is-out'}>
      <Photo item={item} className="tile-photo" w={tall ? 800 : 1200} h={tall ? 1000 : 900} sizes={tall ? '(min-width: 1200px) 190px, (min-width: 720px) 24vw, 46vw' : '(min-width: 1200px) 260px, (min-width: 720px) 30vw, 46vw'} />
      <h4 className="tile-name"><Pick item={item} onChoose={onChoose} hint="add to your order" /></h4>
      {item.description && tall && <p className="tile-desc">{item.description}</p>}
      <Marks item={item} />
      <div className="tile-foot">
        <Prices item={item} menu={m} />
        <Add item={item} />
      </div>
    </li>
  );
}

function Row({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  return (
    <li className={item.available ? 'item-row' : 'item-row is-out'}>
      <div>
        <h4 className="item-row-name"><Pick item={item} onChoose={onChoose} hint="add to your order" /></h4>
        <Marks item={item} />
        {item.description && <p className="item-row-desc">{item.description}</p>}
      </div>
      <div className="item-row-side">
        <Prices item={item} menu={m} />
        <Add item={item} />
      </div>
    </li>
  );
}

function RollBand() {
  const c = useContent();
  const prep = c.image('roll.prep');
  const pic = picture(prep);
  const steps = c.list('roll.steps').map((s) => String(s.title ?? '')).filter(Boolean);
  return (
    <section className="band" aria-labelledby="band-h">
      <div className="wrap band-grid">
        <div className="band-text">
          <p className="eyebrow">How we roll</p>
          <h2 id="band-h" className="h2"><WithNumerals text={c.text('roll.title')} /></h2>
          {c.text('roll.intro') && <p className="band-intro"><WithNumerals text={c.text('roll.intro')} /></p>}
          {steps.length > 0 && (
            <ol className="band-steps">{steps.map((s, i) => <li key={i}><span className="band-n" aria-hidden="true">{i + 1}</span>{s}</li>)}</ol>
          )}
          <Link to="/how-we-roll" className="text-link">Every step, in order</Link>
        </div>
        {prep && pic && (
          <figure className="band-photo">
            <picture>
              {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 900px) 56vw, 100vw" />}
              <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 900px) 56vw, 100vw" alt={prep.alt} width={prep.w} height={prep.h} loading="lazy" decoding="async" />
            </picture>
          </figure>
        )}
      </div>
    </section>
  );
}

function VisitStrip() {
  const c = useContent();
  const { ordering: s } = useReadable(menu);
  const room = c.image('visit.image');
  const pic = picture(room);
  const a = s?.business.address;
  return (
    <section className="wrap visit-strip" aria-labelledby="vs-h">
      <div className="visit-strip-grid">
        {room && pic && (
          <figure className="vs-photo">
            <picture>
              {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 900px) 56vw, 100vw" />}
              <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 900px) 56vw, 100vw" alt={room.alt} width={room.w} height={room.h} loading="lazy" decoding="async" />
            </picture>
          </figure>
        )}
        <div className="vs-text">
          <p className="eyebrow">Visit</p>
          <h2 id="vs-h" className="h2">{c.text('visit.title')}</h2>
          {a && <address className="big-address"><WithNumerals text={a.line1 ?? ''} />{a.line2 ? <>, {a.line2}</> : null}<br />{[a.locality, a.region].filter(Boolean).join(', ')} <span className="num">{a.postcode}</span></address>}
          {s?.business.phone && <a className="num big-phone" href={`tel:${s.business.phone}`}>{phone(s.business.phone)}</a>}
          <Link to="/visit" className="text-link">Hours, pickup and delivery areas</Link>
        </div>
      </div>
    </section>
  );
}
