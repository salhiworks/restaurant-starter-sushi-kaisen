/// <reference types="@profitstudio/restaurant-engine/vite-env" />
/// <reference types="vite/client" />
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Two self-hosted OFL families. Shippori Mincho (a Japanese mincho with fine, knife-cut hairlines)
// sets the headlines, set names and the piece numbers, in its Latin subset; the three glyphs of
// 手巻き (two kanji, one kana) come from its own subset files, declared in styles.css. Geist (a
// clean, even sans) sets everything people read at length, and the prices in tabular figures.
import '@fontsource/shippori-mincho/latin-500.css';
import '@fontsource/shippori-mincho/latin-700.css';
import '@fontsource-variable/geist/wght.css';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><App /></StrictMode>);
