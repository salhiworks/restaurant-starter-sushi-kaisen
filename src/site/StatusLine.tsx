import type { OrderingStatus } from '@profitstudio/restaurant-engine';
import { timeIn } from '../lib/format';
import { WithNumerals } from './Num';

/**
 * Whether orders are taken right now and how long they take.
 * The engine decides every fact; this only phrases them.
 */
export function statusWords(s: OrderingStatus): { tone: 'open' | 'wait' | 'off'; head: string; detail: string } {
  const tz = s.timeZone;
  const pickup = s.methods.pickup.enabled ? `Pickup in about ${s.methods.pickup.prepMinutes}\u00a0min` : null;
  const delivery = s.methods.delivery.enabled ? `delivery about ${s.methods.delivery.prepMinutes}\u00a0min` : null;
  const times = [pickup, delivery].filter(Boolean).join(' · ');
  if (s.mode === 'off') return { tone: 'off', head: 'Online ordering is off', detail: 'Call us, or order at the counter.' };
  if (s.mode === 'paused') {
    return { tone: 'wait', head: 'Orders paused', detail: `${s.pauseMessage || 'We paused online orders for a moment.'}${s.pauseUntil ? ` Back around ${timeIn(s.pauseUntil, tz)}.` : ''}` };
  }
  if (s.openNow) return { tone: 'open', head: 'Taking orders', detail: `${times}${s.currentWindowEnds ? ` · until ${timeIn(s.currentWindowEnds, tz)}` : ''}` };
  return {
    tone: 'wait', head: 'Closed right now',
    detail: s.nextOpenAt ? `Opens ${timeIn(s.nextOpenAt, tz, true)}${s.scheduling.daysAhead > 0 || s.scheduling.laterToday ? ' — order ahead now' : ''}` : 'Closed for now',
  };
}

export function StatusLine({ status, compact = false }: { status: OrderingStatus; compact?: boolean }) {
  const w = statusWords(status);
  return (
    <p className={`status ${w.tone}${compact ? ' compact' : ''}`} role="status">
      <span className="status-dot" aria-hidden="true" />
      <strong>{w.head}</strong>
      <span className="status-detail"><WithNumerals text={w.detail} /></span>
    </p>
  );
}
