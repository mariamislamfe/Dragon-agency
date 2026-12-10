/**
 * Design trials, each one switched on or off here, one word each.
 * Turning one off puts that part back exactly as it was.
 *
 *   food     full-width frames of the food, between the sections
 *   variety  each section its own look (the ads on solid red, the road without a box)
 *   type     one loud headline per section, the rest quieter
 *   morph    the old logo turns into today's as you scroll
 */
export const look = {
  food: true,
  variety: true,
  type: true,
  morph: true,
};

/** Classes for <html>, so each trial's CSS only applies while it is on */
export const lookClasses = Object.entries(look)
  .filter(([, on]) => on)
  .map(([k]) => `x-${k}`)
  .join(" ");
