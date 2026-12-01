/**
 * Shared, mutable scroll state for the hero → product-detail hand-off.
 * Written every frame by <ProductFlight/>, read inside the hero and detail rAF loops
 * (no React re-renders).
 *
 * p: 0 = page at the top (product in the hero), 1 = product docked in the detail section.
 */
export const heroScroll = { p: 0 };

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** smoothstep between edge0 and edge1 */
export const smooth = (edge0: number, edge1: number, v: number) => {
  const t = clamp01((v - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
