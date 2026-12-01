/*
 * Hero slider data — Bright & Shine Perfume Body Lotion (226 g), brand deck p.5.
 *
 * Ingredient cut-outs live in /public/ingredients/ (from additional_image_assets/).
 * Leaving `src` undefined falls back to the glass-bubble placeholder.
 */

export type Ingredient = {
  name: string;
  src?: string;
};

export type HeroProduct = {
  id: string;
  name: string;
  /** Tagline line under the name */
  mood: string;
  line: string;
  description: string;
  image: string;
  href: string;
  ingredients: Ingredient[];
  /** Display price, e.g. "₹499". Undefined → "price coming soon" placeholder (client to confirm). */
  price?: string;
  theme: {
    /** Background gradient, top → bottom */
    bgTop: string;
    bgBottom: string;
    /** Soft glow behind the product */
    glow: string;
    /** Accent for buttons, progress, aura rim */
    accent: string;
    /** Lotion colour: aura glow, droplets, glints */
    liquid: string;
  };
};

const LINE = "Bright & Shine · Perfume Body Lotion · 226 g";

export const heroProducts: HeroProduct[] = [
  {
    id: "crazy-in-love",
    name: "Crazy in Love",
    mood: "Makes every moment unforgettable",
    line: LINE,
    description:
      "Red berries meet seductive rose petals and sweet amber — a scent that captivates everyone around you, wrapped in a fast-absorbing lotion with 8D Hyaluronic Acid and Collagen.",
    image: "/products/lotions/crazy_in_love.webp",
    href: "#",
    price: "₹799", // temporary, client to confirm
    ingredients: [{ name: "Red Berries", src: "/ingredients/red-berries.webp" }, { name: "Rose Petals", src: "/ingredients/rose-petals.webp" }, { name: "Sweet Amber", src: "/ingredients/sweet-amber.webp" }],
    theme: { bgTop: "#fde4ee", bgBottom: "#f7bcd3", glow: "#ff8fbf", accent: "#d81f6c", liquid: "#f6a9c8" },
  },
  {
    id: "adore-you",
    name: "Adore You",
    mood: "Love at first sight",
    line: LINE,
    description:
      "Peony, magnolia and orchid for a charm no one can resist. Enriched with 8D Hyaluronic Acid, Aloe Vera and Vitamins B3 & E for smooth, radiant skin.",
    image: "/products/lotions/adoreyou.webp",
    href: "#",
    price: "₹799", // temporary, client to confirm
    ingredients: [{ name: "Peony", src: "/ingredients/peony.webp" }, { name: "Magnolia", src: "/ingredients/magnolia.webp" }, { name: "Orchid", src: "/ingredients/orchid.webp" }],
    theme: { bgTop: "#e6f2fc", bgBottom: "#b9daf3", glow: "#8cc4ee", accent: "#1f74b5", liquid: "#cfe6f8" },
  },
  {
    id: "lost-in-paradise",
    name: "Lost in Paradise",
    mood: "Gets every heart racing",
    line: LINE,
    description:
      "A crisp bite of apple, a captivating rose and warm vanilla. Lightweight hydration with the 7 Brightening Complex, Glutathione and Grape Seed Extract.",
    image: "/products/lotions/lost_in_paradise.webp",
    href: "#",
    price: "₹799", // temporary, client to confirm
    ingredients: [{ name: "Apple", src: "/ingredients/apple.webp" }, { name: "Rose", src: "/ingredients/rose.webp" }, { name: "Vanilla", src: "/ingredients/vanilla.webp" }],
    theme: { bgTop: "#f1e6fb", bgBottom: "#d5b8f0", glow: "#c08ae8", accent: "#8a32c4", liquid: "#e2cdf5" },
  },
  {
    id: "call-me-maybe",
    name: "Call Me Maybe",
    mood: "The world is your runway",
    line: LINE,
    description:
      "Blackcurrant, lily of the valley and soft musk that catch every eye. A fast-absorbing perfume lotion with 8D Hyaluronic Acid and Collagen.",
    image: "/products/lotions/callmemaybe.webp",
    href: "#",
    price: "₹799", // temporary, client to confirm
    ingredients: [{ name: "Blackcurrant", src: "/ingredients/blackcurrant.webp" }, { name: "Lily of the Valley", src: "/ingredients/lily-of-the-valley.webp" }, { name: "Musk", src: "/ingredients/musk.webp" }],
    theme: { bgTop: "#fdeadf", bgBottom: "#f6c3a4", glow: "#f39a68", accent: "#c4541f", liquid: "#f9d3bb" },
  },
  {
    id: "sweet-poison",
    name: "Sweet Poison",
    mood: "The queen of sexiness",
    line: LINE,
    description:
      "Juicy peach, rose and musk for an irresistibly sensual trail. Hydrates and revitalises with 8D Hyaluronic Acid, Aloe Vera and Vitamins B3 & E.",
    image: "/products/lotions/sweet_poison.webp",
    href: "#",
    price: "₹799", // temporary, client to confirm
    ingredients: [{ name: "Peach", src: "/ingredients/peach.webp" }, { name: "Rose", src: "/ingredients/rose.webp" }, { name: "Musk", src: "/ingredients/musk.webp" }],
    theme: { bgTop: "#ebe7fc", bgBottom: "#c4baf2", glow: "#9f8cea", accent: "#5a3fc0", liquid: "#dcd5f8" },
  },
  {
    id: "sweet-vanilla-cotton",
    name: "Sweet Vanilla Cotton",
    mood: "A delicate, magical spell",
    line: LINE,
    description:
      "Coconut, caramel and vanilla that enchant everyone around you. A lightweight lotion that leaves skin soft, smooth and glowing.",
    image: "/products/lotions/sweet_vanilla_cotton.webp",
    href: "#",
    price: "₹799", // temporary, client to confirm
    ingredients: [{ name: "Coconut", src: "/ingredients/coconut.webp" }, { name: "Caramel", src: "/ingredients/caramel.webp" }, { name: "Vanilla", src: "/ingredients/vanilla.webp" }],
    theme: { bgTop: "#fbede6", bgBottom: "#ecc7b6", glow: "#e3a184", accent: "#a65538", liquid: "#f4dccf" },
  },
];

export type NavGroup = {
  label: string;
  href: string;
  items: { label: string; href: string }[];
};

/* Brand deck p.4 — "Our Skincare Range". Links to be supplied later. */
export const navGroups: NavGroup[] = [
  {
    label: "Body Care",
    href: "#",
    items: [
      { label: "Perfume Body Lotion", href: "#" },
      { label: "Perfume Body Serum", href: "#" },
      { label: "Perfume Body Wash", href: "#" },
    ],
  },
  {
    label: "Body Fragrance",
    href: "#",
    items: [
      { label: "Perfume Body Mist", href: "#" },
      { label: "Eau de Parfum", href: "#" },
      { label: "Eau de Toilette", href: "#" },
    ],
  },
  {
    label: "Home Fragrance",
    href: "#",
    items: [
      { label: "Reed Diffuser", href: "#" },
      { label: "Scented Candle", href: "#" },
      { label: "Car Perfume", href: "#" },
    ],
  },
];

/* ---------------------------------------------------------------------------
 * Product-detail section (Bright & Shine Perfume Body Lotion, brand deck p.5).
 * Every lotion in this line shares the same actives and claims.
 * ------------------------------------------------------------------------- */

export const LOTION_SIZE = "226 g · 8 fl oz";
export const LOTION_LINE = "Bright & Shine · Perfume Body Lotion";

export type NutrientIcon = "drop" | "collagen" | "vitamin" | "leaf" | "sparkle" | "shield";

export type Nutrient = {
  name: string;
  benefit: string;
  icon: NutrientIcon;
};

export const lotionNutrients: Nutrient[] = [
  { name: "8D Hyaluronic Acid", benefit: "Deep, lasting hydration", icon: "drop" },
  { name: "Collagen", benefit: "Smooth, supple skin", icon: "collagen" },
  { name: "Vitamin B3 & E", benefit: "Nourish & revitalise", icon: "vitamin" },
  { name: "Aloe Vera", benefit: "Soothes & softens", icon: "leaf" },
  { name: "7 Brightening Complex", benefit: "Visibly radiant glow", icon: "sparkle" },
  { name: "Glutathione + Grape Seed", benefit: "Antioxidant brightening", icon: "shield" },
];

export type Claim = { label: string; icon: "nodrop" | "feather" | "clock" | "flask" };

/* Claims stated in the deck for this line (p.3 perfumers, p.5 lotion copy + "alcohol free" badge) */
export const lotionClaims: Claim[] = [
  { label: "Alcohol free", icon: "nodrop" },
  { label: "Lightweight, fast-absorbing", icon: "feather" },
  { label: "Long-lasting scent", icon: "clock" },
  { label: "By French perfumers", icon: "flask" },
];
