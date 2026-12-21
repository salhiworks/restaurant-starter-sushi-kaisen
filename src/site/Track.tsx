// After the order: the confirmation and the tracking page. The order's steps are numbered
// places, like a set's rolls, filled as the order moves; the engine decides every status.
import { useEffect, useState } from 'react';
import { readTrackingToken, trackingPath, type OrderStatus, type TrackedOrder } from '@profitstudio/restaurant-engine';
import { useReadable, useTracking } from '@profitstudio/restaurant-engine/react';
import { client, demo, isSimulated } from '../lib/engine';
import { money, phone, timeIn } from '../lib/format';
import { Link } from '../lib/router';
import { menu, myOrders } from '../lib/store';
import { WithNumerals } from './Num';

const STATUS: Record<OrderStatus, string> = {
  received: 'Waiting for the restaurant to accept', accepted: 'Accepted', preparing: 'Being prepared', ready: 'Ready',
  out_for_delivery: 'Out for delivery', completed: 'Completed', rejected: 'Not accepted', cancelled: 'Cancelled', expired: 'Not accepted in time', no_show: 'Not picked up',
};
/** The short words over the strip. */
const SHORT: Record<OrderStatus, string> = {
  received: 'Sent to the counter', accepted: 'Accepted', preparing: 'Being rolled', ready: 'Ready for pickup',
  out_for_delivery: 'On its way', completed: 'Enjoy', rejected: 'Not accepted', cancelled: 'Cancelled', expired: 'Not accepted', no_show: 'Not picked up',
};
const REASON: Record<string, string> = {
  sold_out: 'Something you ordered sold out.', closing: 'The kitchen is closing.', too_busy: 'The kitchen is too busy right now.',
  outside_area: 'The address is outside the delivery area.', customer_request: 'Cancelled at your request.', test: 'This was a test order.', other: '',
};
const FINAL_BAD: OrderStatus[] = ['rejected', 'cancelled', 'expired', 'no_show'];
const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
/** Times read as the restaurant's clock, as they did at checkout; the device's until the restaurant is known. */
function useRestaurantTz() {
  const { ordering, menu: m } = useReadable(menu);
  return ordering?.timeZone ?? m?.timeZone ?? deviceTz;
}
const STEPS: Record<'pickup' | 'delivery', OrderStatus[]> = {
  pickup: ['received', 'accepted', 'preparing', 'ready', 'completed'],
  delivery: ['received', 'accepted', 'preparing', 'out_for_delivery', 'completed'],
};

function useToken() {
  const [token, setToken] = useState(() => readTrackingToken(location.hash));
  useEffect(() => { const on = () => setToken(readTrackingToken(location.hash)); window.addEventListener('hashchange', on); return () => window.removeEventListener('hashchange', on); }, []);
  return token;
}

/** Follows the order; in a demo, refreshes as soon as the dashboard (this tab or another) changes it. */
function useOrder(token: string | null) {
  const t = useTracking(client, token, { pollMs: isSimulated ? 4000 : 15000 });
  useEffect(() => demo?.subscribe(() => void t.tracker?.refresh()), [t.tracker]);
  return t;
}

export function OrderPlaced() {
  const token = useToken();
  const t = useOrder(token);
  const tz = useRestaurantTz();
  if (!token) return <NoToken />;
  const o = t.order;
  return (
    <>
      <p className="eyebrow">Order placed</p>
      <h1 className="page-title">Your order is in.</h1>
      {isSimulated && <p className="demo-note" role="note">Demo order: no restaurant receives this. It lives in this browser only.</p>}
      {t.status === 'loading' && <p role="status" className="co-sub">Loading your order…</p>}
      {o && (
        <>
          <div className="track-grid">
            <ProgressStack o={o} />
            <div className="track-head">
              <p className="order-code">Order <span className="num">{o.code}</span></p>
              <p className="status-line">{o.status === 'received' ? <WithNumerals text={`${o.business.name} will confirm it shortly${o.acceptanceDeadline ? `, by ${timeIn(o.acceptanceDeadline, tz)}` : ''}.`} /> : STATUS[o.status]}</p>
              <p className="track-note">Keep this page’s link to follow your order. Anyone with the link can see it, so share it only with people picking up for you.</p>
              <div className="track-actions">
                <Link to={trackingPath(token, '/track')} className="btn btn-primary">Track this order</Link>
                {__RESTAURANT_MODE__ === 'demo' && <Link to="/admin#/orders" className="btn">View demo dashboard</Link>}
              </div>
            </div>
          </div>
          <OrderDetails o={o} />
        </>
      )}
      {t.status === 'not_found' && <NotFound />}
    </>
  );
}

export function Track() {
  const token = useToken();
  const t = useOrder(token);
  if (!token) return <NoToken />;
  const o = t.order;
  return (
    <>
      <h1 className="page-title">Your order</h1>
      {isSimulated && <p className="demo-note" role="note">Demo order: no restaurant receives this.</p>}
      {t.status === 'loading' && <p role="status" className="co-sub">Loading your order…</p>}
      {t.status === 'not_found' && <NotFound />}
      {t.error && t.order && <p className="muted" role="status">Could not refresh just now; showing the last update.</p>}
      {o && (
        <>
          <div className="track-grid">
            <ProgressStack o={o} />
            <div className="track-head">
              <p className="order-code">Order <span className="num">{o.code}</span></p>
              <Progress o={o} />
              {__RESTAURANT_MODE__ === 'demo' && o.status !== 'completed' && <p className="track-note"><Link to="/admin#/orders">Open the demo dashboard to move this order along</Link></p>}
            </div>
          </div>
          <OrderDetails o={o} />
        </>
      )}
    </>
  );
}

/** The words in each numbered place, short enough for a phone. */
const PLACE: Partial<Record<OrderStatus, string>> = {
  received: 'Sent', accepted: 'Accepted', preparing: 'Rolling', ready: 'Ready', out_for_delivery: 'On its way', completed: 'Done',
};

/** One numbered place per step, filled from the left as the order moves (the visible summary; Progress says it in words). */
function ProgressStack({ o }: { o: TrackedOrder }) {
  const final = FINAL_BAD.includes(o.status);
  const steps = STEPS[o.method];
  const idx = o.status === 'completed' ? steps.length - 1 : steps.indexOf(o.status);
  const open = !final && o.status !== 'completed';
  const tz = useRestaurantTz();
  return (
    <div className={`progress${final ? ' is-final' : ''}`} aria-hidden="true">
      <div className="progress-center">
        <p className="progress-status">{SHORT[o.status]}</p>
        {open && <p className="progress-time"><span className="progress-label">{o.asap ? 'Estimated' : 'Scheduled'}</span> <span className="num">{timeIn(o.estimatedReadyAt, tz)}</span></p>}
      </div>
      <ol className="places places--track" style={{ ['--n' as string]: steps.length }}>
        {steps.map((s, i) => (
          <li key={s} className={`place${!final && i <= idx ? ' is-filled' : ''}${!final && i === idx && open ? ' is-now' : ''}`}>
            <span className="place-n">{i + 1}</span>
            <span className="place-name">{PLACE[s]}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Progress({ o }: { o: TrackedOrder }) {
  const final = FINAL_BAD.includes(o.status);
  const tz = useRestaurantTz();
  const at = new Map(o.timeline.map((e) => [e.status, e.at]));
  return (
    <>
      <p className={`status-line${final ? ' bad' : ''}`} role="status" aria-live="polite">
        <strong>{STATUS[o.status]}</strong>{final && o.reason && REASON[o.reason] ? ` — ${REASON[o.reason]}` : ''}
        {!final && o.status !== 'completed' && <> · {o.asap ? 'estimated' : 'scheduled for'} <span className="num">{timeIn(o.estimatedReadyAt, tz, !o.asap)}</span></>}
      </p>
      {!final && (
        <ol className="steps">
          {STEPS[o.method].map((s) => (
            <li key={s} className={s === o.status ? 'current' : at.has(s) ? 'done' : undefined} aria-current={s === o.status ? 'step' : undefined}>
              <span>{s === 'received' ? 'Received' : STATUS[s]}</span>
              {at.get(s) ? <span className="num">{timeIn(at.get(s)!, tz)}</span> : <span />}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

function OrderDetails({ o }: { o: TrackedOrder }) {
  return (
    <section aria-labelledby="od" className="details">
      <h2 id="od" className="details-title">Details</h2>
      <p className="muted">{o.method === 'pickup' ? 'Pickup' : `Delivery${o.deliveryArea ? ` · ${o.deliveryArea}` : ''}`} · pay {o.payment.method === 'cash' ? 'cash' : 'by card'} in person</p>
      <ul className="lines">
        {o.lines.map((l, i) => (
          <li key={i}>
            <span><span className="num">{l.quantity}</span> × {l.name}{l.variantName ? <> <WithNumerals text={l.variantName} /></> : null}{l.options.length ? <span className="muted"> · {l.options.map((x) => x.name).join(', ')}</span> : null}</span>
            <span className="num">{money(l.lineTotal, o.currency)}</span>
          </li>
        ))}
      </ul>
      <p className="details-total">Total <span className="num">{money(o.total, o.currency)}</span></p>
      {o.business.phone && <p className="muted">Questions? Call <a href={`tel:${o.business.phone}`} className="num">{phone(o.business.phone)}</a>.</p>}
    </section>
  );
}

function NoToken() {
  const mine = myOrders();
  return (
    <div className="page-narrow">
      <h1 className="page-title">Track an order</h1>
      <p className="co-sub">Open the link from your order confirmation to follow it.</p>
      {mine.length > 0 && (
        <div className="my-orders">
          <h2 className="details-title">Orders from this browser</h2>
          <ul>{mine.map((o) => <li key={o.code}><Link to={trackingPath(o.token, '/track')} className="text-link">Order <span className="num">{o.code}</span></Link></li>)}</ul>
        </div>
      )}
    </div>
  );
}
function NotFound() { return <p role="alert" className="problem">We could not find this order. Check that you opened the whole link from your confirmation.</p>; }
