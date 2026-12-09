/**
 * Nirmaan Center color tokens: the Terracotta & Warm Stone theme the client
 * signed off. Single source of truth for color; components reference these
 * tokens and never hardcode hex values.
 *
 * Brand rules:
 * - Full-screen backgrounds are `canvas`.
 * - Product tiles, category cards and sheets are `surface` with a `border` edge.
 * - `primary` is only for action buttons and active icons, never decoration.
 * - Errors use `error`/`errorText` with an icon and words, so they never read
 *   as a brand button.
 */
export const Colors = {
  // Brand (terracotta)
  primary: '#B33927',
  primaryDark: '#8C2617',
  primarySoft: '#FDEEEB',

  // Surfaces
  canvas: '#FAF8F5',
  surface: '#FFFFFF',
  white: '#FFFFFF',
  border: '#E2E8F0',
  /** Image and avatar placeholders. */
  placeholder: '#F1EDE7',
  /** Neutral chips and quiet status pills. */
  neutralSoft: '#F1F5F9',

  // Text
  text: '#1E293B',
  textMuted: '#64748B',
  /** Placeholders and disabled labels only; too light for body text. */
  textSubtle: '#94A3B8',

  // Accent (amber): Verified Ustaad and other badges. Text on solid amber is
  // `text`; amber-coloured text uses `accentText` on `accentSoft`.
  accent: '#D97706',
  accentSoft: '#FEF3C7',
  accentText: '#92400E',

  // Status
  success: '#15803D',
  successSoft: '#DCFCE7',
  error: '#DC2626',
  errorText: '#B91C1C',
  errorSoft: '#FEE2E2',
} as const;

export type ColorToken = keyof typeof Colors;
