// What the starter keeps fixed. The owner edits the rest from the dashboard's
// Website page (./schema.ts); the menu, prices, hours and ordering rules come
// from the engine. Fictional business.
export const site = {
  starterId: 'sushi-kaisen',
  locale: 'en-US',
  /** The engine's menu categories drawn as set cards: a photograph with its rolls numbered. */
  setCategories: ['Sets'],
  /** The engine's menu categories drawn as a counter of upright roll tiles. */
  rollCategories: ['Hand rolls'],
  /**
   * The piece maps of the starter's own set photographs: where each roll sits, left to right,
   * in percent of the picture's width and height. A picture the owner uploads has no map, so its
   * card simply shows the photograph. Measured on the bundled photographs (PHOTOS.md).
   */
  pieceMaps: {
    'photos/set-3.jpg': { y: 70, x: [29.4, 49.3, 69.8] },
    'photos/set-4.jpg': { y: 70, x: [22.8, 40.9, 58.8, 76.6] },
    'photos/set-5.jpg': { y: 72, x: [12.7, 31.3, 50, 68.7, 87.3] },
  } as Record<string, { y: number; x: number[] }>,
  /**
   * The home page photograph's rolls are evenly spaced: the first and last sit this far (percent
   * of the width) from the edges. The markers and the names under them follow the same rule
   * for any number of rolls.
   */
  heroMargin: 18.5,
} as const;
