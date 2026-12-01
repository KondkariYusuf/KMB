import type { Claim, NutrientIcon } from "@/data/products";

/* Minimal 24px line icons (1.4 stroke) for nutrient chips and claim badges. */

const PATHS: Record<NutrientIcon | Claim["icon"], string[]> = {
  drop: ["M12 3.5c3 3.6 5.5 6.6 5.5 9.6a5.5 5.5 0 0 1-11 0c0-3 2.5-6 5.5-9.6Z", "M9.4 13.6a2.7 2.7 0 0 0 2.2 2.5"],
  collagen: ["M7.5 3.5c0 4.3 9 4.2 9 8.5s-9 4.2-9 8.5", "M16.5 3.5c0 4.3-9 4.2-9 8.5s9 4.2 9 8.5", "M9 6.6h6M9 17.4h6"],
  vitamin: ["M6.3 17.7a3.9 3.9 0 0 1 0-5.5l5.9-5.9a3.9 3.9 0 0 1 5.5 5.5l-5.9 5.9a3.9 3.9 0 0 1-5.5 0Z", "M9.2 9.2l5.6 5.6"],
  leaf: ["M5 19c0-8 5-13.2 14-14-1 9-6 14-14 14Z", "M5 19l8.5-8.5"],
  sparkle: ["M12 3.5l1.7 5L18.5 10l-4.8 1.6L12 16.5l-1.7-4.9L5.5 10l4.8-1.5Z", "M18 15.5l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6Z"],
  shield: ["M12 3.5 5.5 6v5.5c0 4 2.8 7.3 6.5 8.5 3.7-1.2 6.5-4.5 6.5-8.5V6Z", "M9 12l2 2 4-4"],
  nodrop: ["M12 3.5c3 3.6 5.5 6.6 5.5 9.6a5.5 5.5 0 0 1-11 0c0-3 2.5-6 5.5-9.6Z", "M4.5 4.5l15 15"],
  feather: ["M19.5 4.5c-7 .3-11.6 4.6-12.4 11.7L5 19.5", "M7.2 15.8c5.3.2 9.6-3.2 10.5-8.4", "M10.5 12h5"],
  clock: ["M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z", "M12 8v4.2l2.7 1.8"],
  flask: ["M9.5 3.5h5", "M10.5 3.5v5.2L6 17.4a2 2 0 0 0 1.8 3.1h8.4a2 2 0 0 0 1.8-3.1L13.5 8.7V3.5", "M7.8 14.5h8.4"],
};

export default function Icon({ name, className }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      {PATHS[name].map((d, i) => (
        <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
