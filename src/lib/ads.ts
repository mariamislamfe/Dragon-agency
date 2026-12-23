/**
 * Media buying: "Cost per Messaging Conversation Started", in Egyptian pounds,
 * from the Ads Manager screenshots Dragon sent on 2026-12-22. Each has its
 * picture in /public/ads, named by the price (1.93 is 193.webp).
 * Only real numbers here: no spend, reach, orders or sales until Dragon sends them.
 */
export const messageCosts = [1.4, 1.41, 1.48, 1.61, 1.75, 1.8, 1.87, 1.93];

export const lowest = Math.min(...messageCosts);
export const highest = Math.max(...messageCosts);
/** Messages 100 pounds bought, even at the dearest result (floored to the ten) */
export const per100 = Math.floor(100 / highest / 10) * 10;
/** The round figure every one of them stays under */
export const under = Math.ceil(highest);
