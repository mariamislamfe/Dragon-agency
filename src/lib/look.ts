/**
 * Design trials, each one switched on or off here, one word each.
 * Turning one off puts that part back exactly as it was.
 *
 *   food     full-width frames of the food, between the sections
 *   variety  the road without its box
 *   intro    the dragon opens its wings, once per visit
 *   type     one loud headline per section, the rest quieter
 */
export const look = {
  intro: true,
  food: true,
  variety: true,
  type: true,
};

/** Classes for <html>, so each trial's CSS only applies while it is on */
export const lookClasses = Object.entries(look)
  .filter(([, on]) => on)
  .map(([k]) => `x-${k}`)
  .join(" ");
