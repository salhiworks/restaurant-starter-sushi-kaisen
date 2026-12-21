// "How we roll": the steps from the rice tub to the counter, in the order they happen.
import { useReadable } from '@profitstudio/restaurant-engine/react';
import type { ImageValue } from '@profitstudio/restaurant-engine';
import { useContent } from '../lib/content';
import { picture } from '../lib/images';
import { menu } from '../lib/store';
import { WithNumerals } from './Num';
import { MenuLink } from './ui';

function Photo({ img, sizes, className, eager = false }: { img: ImageValue | null; sizes: string; className: string; eager?: boolean }) {
  const pic = picture(img);
  if (!img || !pic) return null;
  return (
    <figure className={className}>
      <picture>
        {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={sizes} />}
        <img src={pic.src} srcSet={pic.srcSet} sizes={sizes} alt={img.alt} width={img.w} height={img.h} loading={eager ? undefined : 'lazy'} decoding="async" />
      </picture>
    </figure>
  );
}

export function Story() {
  const c = useContent();
  const { ordering } = useReadable(menu);
  const steps = c.list('roll.steps');
  const prep = ordering?.methods.pickup.enabled ? ordering.methods.pickup.prepMinutes : null;
  return (
    <div className="story">
      <section className="wrap story-head" aria-labelledby="story-h">
        <p className="eyebrow">How we roll</p>
        <h1 id="story-h" className="display"><WithNumerals text={c.text('roll.title')} /></h1>
        {c.text('roll.intro') && <p className="lede"><WithNumerals text={c.text('roll.intro')} /></p>}
      </section>

      <Photo img={c.image('roll.prep')} sizes="(min-width: 1440px) 1360px, 100vw" className="wrap story-photo" eager />

      <section className="wrap" aria-label="How a hand roll is made">
        <ol className="story-steps">
          {steps.map((s, i) => (
            <li key={i} className="story-step">
              <span className="story-n" aria-hidden="true">{i + 1}</span>
              <h2>{String(s.title ?? '')}</h2>
              {s.text ? <p><WithNumerals text={String(s.text)} /></p> : null}
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap story-close" aria-labelledby="close-h">
        <div className="story-close-text">
          <h2 id="close-h" className="h2">For takeout</h2>
          {c.text('roll.travel') && <p className="lede"><WithNumerals text={c.text('roll.travel')} /></p>}
          {prep !== null && <p><WithNumerals text={`Order now and it is ready at the counter in about ${prep} minutes.`} /></p>}
          <MenuLink className="btn btn-primary btn-lg">Start your order</MenuLink>
        </div>
      </section>
    </div>
  );
}
