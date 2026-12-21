// Choosing a set's rolls, a size, the soy, sides and a note, within the engine's limits.
// A drawer from the right on larger screens, a sheet from the bottom on phones (one
// <dialog>, styled by CSS). The engine's selection controller checks every rule;
// this only shows them. For a set, the numbered places fill as rolls are chosen, in
// the order the owner lists them: lightest to richest, the order they are eaten.
import { useEffect, useRef, useState } from 'react';
import type { Menu as MenuData, MenuItem, MenuModifierGroup } from '@profitstudio/restaurant-engine';
import { useItemSelection } from '@profitstudio/restaurant-engine/react';
import { site } from '../content/site';
import { money, price } from '../lib/format';
import { itemImage, picture } from '../lib/images';
import { cart } from '../lib/store';
import { CloseButton } from './Cart';
import { WithNumerals } from './Num';

/** A set's rolls: the group that asks for exactly two or more choices, on an item in a set category. */
function setGroup(item: MenuItem, m: MenuData): MenuModifierGroup | null {
  const cat = m.categories.find((c) => c.items.some((i) => i.id === item.id));
  if (!cat || !(site.setCategories as readonly string[]).includes(cat.name)) return null;
  return item.modifierGroups.find((g) => g.max !== null && g.min === g.max && g.min >= 2) ?? null;
}
/** How many rolls a set holds (null when the item is not a set). */
export const setSize = (item: MenuItem, m: MenuData) => setGroup(item, m)?.min ?? null;

export function ItemSheet({ item, menu: m, onClose }: { item: MenuItem; menu: MenuData; onClose(added: string | null): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const sel = useItemSelection(item);
  const [attempt, setAttempt] = useState(0);
  // Once the choices scroll, a quiet band holds the close button so it never sits on an option.
  const [scrolled, setScrolled] = useState(false);
  const added = useRef(false);
  useEffect(() => { ref.current?.showModal(); }, []);
  // After a refused "Add", bring the first problem into view and give it focus.
  useEffect(() => {
    if (!attempt) return;
    const el = ref.current?.querySelector<HTMLElement>('.problem');
    el?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el?.focus({ preventScroll: true });
  }, [attempt]);
  const add = () => {
    const line = sel.selection.confirm();
    if (!line) { setAttempt((n) => n + 1); return; }
    cart.add(line);
    added.current = true;
    ref.current?.close();
  };
  const tried = attempt > 0;
  // The engine refuses a sized item without a size; say so beside the sizes.
  const sizeMissing = tried && item.variants.length > 0 && !sel.variantId && !!sel.problem;
  const path = itemImage(item);
  const pic = path ? picture({ path }) : null;
  const total = sel.unitEstimate !== null ? sel.unitEstimate * sel.quantity : null;
  const sg = setGroup(item, m);
  const chosen = sg ? (sel.groups.find((g) => g.group.id === sg.id)?.selected ?? []) : [];
  // In menu order (lightest first), whatever order they were tapped in.
  const rolls = sg ? sg.options.filter((o) => chosen.includes(o.id)).map((o) => o.name) : [];
  return (
    <dialog ref={ref} className={`drawer sheet ${pic ? 'has-photo' : 'no-photo'}${scrolled ? ' is-scrolled' : ''}`} aria-labelledby="sheet-title"
      onClose={() => onClose(added.current ? item.name : null)}
      onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}>
      <form className="panel" method="dialog" onSubmit={(e) => { e.preventDefault(); add(); }} noValidate>
        <span className="sheet-band" aria-hidden="true" />
        <CloseButton className="sheet-close" onClick={() => ref.current?.close()} />
        <div className="panel-scroll" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 8)}>
          <div className={pic ? 'sheet-photo' : 'sheet-photo sheet-photo--none'}>
            {pic && (
              <picture>
                {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 720px) 520px, 100vw" />}
                <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 720px) 520px, 100vw" alt="" width={1200} height={800} />
              </picture>
            )}
            {/* No discs here: the picture shows one example set, the numbered places below show this one. */}
          </div>
          <div className="sheet-body">
            <div>
              <h2 id="sheet-title" className="sheet-title">{item.name}</h2>
              {item.dietaryTags.length > 0 && <p className="marks">{item.dietaryTags.map((t) => <span key={t.code} className={`mark mark--${t.code}`}>{t.label}</span>)}</p>}
              {item.description && <p className="sheet-desc">{item.description}</p>}
              {item.allergenInfo === 'provided'
                ? (item.allergens.length > 0
                  ? <p className="sheet-allergens"><strong>Allergens:</strong> {item.allergens.map((a) => `${a.label}${a.level === 'may_contain' ? ' (may contain)' : ''}`).join(', ')}</p>
                  : <p className="sheet-allergens">No listed allergens.</p>)
                : <p className="sheet-allergens">Allergen information not provided — ask us before you order.</p>}
            </div>

            {item.variants.length > 0 && (
              <fieldset aria-invalid={sizeMissing ? true : undefined} aria-describedby={sizeMissing ? 'size-problem' : undefined}>
                <legend className="opt-head"><span className="opt-name">Size</span><span className="opt-rule">Choose one</span></legend>
                <div className="seg">
                  {item.variants.map((v) => (
                    <label key={v.id} className="seg-opt">
                      <input type="radio" name="variant" checked={sel.variantId === v.id} disabled={!v.available} onChange={() => sel.selection.chooseVariant(v.id)} />
                      <span className="seg-name"><WithNumerals text={v.name} /></span>
                      <span className={v.available ? 'seg-sub num' : 'seg-sub'}>{v.available ? price(v.price, m.currency) : 'Sold out'}</span>
                    </label>
                  ))}
                </div>
                {sizeMissing && <p id="size-problem" className="problem opt-problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
              </fieldset>
            )}

            {sel.groups.map((g) => (
              <fieldset key={g.group.id} aria-describedby={g.problem ? g.ids.problem : undefined} aria-invalid={g.problem ? true : undefined}>
                <legend id={g.ids.legend} className="opt-head"><span className="opt-name">{g.group.name}</span><span id={g.ids.rule} className="opt-rule">{g.rule}</span></legend>
                {sg && g.group.id === sg.id && (
                  <div className="set-strip">
                    <p className="set-strip-head" id="strip-h"><span>In the order to eat them</span><span className="num">{rolls.length} of {sg.min}</span></p>
                    <ol className="places" aria-labelledby="strip-h" style={{ ['--n' as string]: sg.min }}>
                      {Array.from({ length: sg.min }, (_, i) => (
                        <li key={i} className={rolls[i] ? 'place is-filled' : 'place'}>
                          <span className="place-n" aria-hidden="true">{i + 1}</span>
                          <span className="place-name">{rolls[i] ?? <span className="place-empty">Not chosen</span>}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                <div className="chips">
                  {g.group.options.map((o) => {
                    // A full choice (every roll of the set chosen, three sides) offers no more until one is taken off.
                    const full = g.control === 'checkbox' && g.group.max !== null && g.selected.length >= g.group.max && !g.selected.includes(o.id);
                    return (
                    <label key={o.id} className={full && o.available ? 'chip is-full' : 'chip'}>
                      <input type={g.control} name={`g-${g.group.id}`} checked={g.selected.includes(o.id)} disabled={!o.available || full} onChange={() => sel.selection.toggleOption(g.group.id, o.id)} />
                      <svg className="chip-tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      <span>{o.name}</span>
                      {!o.available ? <span className="chip-price">sold out</span> : o.priceDelta ? <span className="chip-price"><span className="sign">+</span>{price(o.priceDelta, m.currency)}</span> : null}
                    </label>
                    );
                  })}
                </div>
                {g.problem && <p id={g.ids.problem} className="problem opt-problem" tabIndex={-1}>{g.problem}</p>}
              </fieldset>
            ))}

            {item.allowInstructions && (
              <div className="field">
                <label htmlFor="sheet-note">Note for the kitchen <span className="field-opt">(optional)</span></label>
                <textarea id="sheet-note" maxLength={200} rows={2} value={sel.instructions} onChange={(e) => sel.selection.setInstructions(e.target.value)} placeholder="Wasabi on the side, a roll cut in half…" />
              </div>
            )}
          </div>
        </div>
        {tried && sel.problem && !sizeMissing && !sel.groups.some((g) => g.problem) && <p className="problem sheet-problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
        <div className="panel-foot">
          <div className="qty" role="group" aria-label="Quantity">
            <button type="button" className="icon-btn" aria-label="One fewer" disabled={sel.quantity <= 1} onClick={() => sel.selection.setQuantity(sel.quantity - 1)}>−</button>
            <output aria-live="polite">{sel.quantity}</output>
            <button type="button" className="icon-btn" aria-label="One more" disabled={sel.quantity >= item.maxQuantity} onClick={() => sel.selection.setQuantity(sel.quantity + 1)}>+</button>
          </div>
          <button type="submit" className="btn btn-primary sheet-add">
            <span>Add to order</span>
            {total !== null && <span className="num">{money(total, m.currency)}</span>}
          </button>
        </div>
      </form>
    </dialog>
  );
}
