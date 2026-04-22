/**
 * Zenith Prayer - Sajdah Design System Theme
 * Dark-first, gold-accented, glassmorphic aesthetic
 */

export const Colors = {
  background: "#101415",
  surface: "#101415",
  surfaceDim: "#101415",
  surfaceBright: "#363a3b",
  surfaceContainerLowest: "#0b0f10",
  surfaceContainerLow: "#191c1e",
  surfaceContainer: "#1d2022",
  surfaceContainerHigh: "#272a2c",
  surfaceContainerHighest: "#323537",
  surfaceVariant: "#323537",
  onSurface: "#e0e3e5",
  onSurfaceVariant: "#d0c5af",
  primary: "#f2ca50",
  onPrimary: "#3c2f00",
  primaryContainer: "#d4af37",
  onPrimaryContainer: "#554300",
  primaryFixed: "#ffe088",
  primaryFixedDim: "#e9c349",
  secondary: "#4edea3",
  onSecondary: "#003824",
  secondaryContainer: "#00a572",
  onSecondaryContainer: "#00311f",
  tertiary: "#c6cee8",
  onTertiary: "#283044",
  error: "#ffb4ab",
  onError: "#690005",
  errorContainer: "#93000a",
  outline: "#99907c",
  outlineVariant: "#4d4635",
  surfaceTint: "#e9c349",
  inverseSurface: "#e0e3e5",
  inverseOnSurface: "#2d3133",
  inversePrimary: "#735c00",
} as const;

export const Fonts = {
  prayerName: "NotoSerif_600SemiBold",
  prayerNameMedium: "NotoSerif_500Medium",
  timeDisplay: "Inter_300Light",
  timeDisplayMedium: "Inter_500Medium",
  bodyMain: "Inter_400Regular",
  labelCaps: "Inter_600SemiBold",
} as const;

export const Spacing = {
  unit: 4,
  stackSm: 8,
  gutter: 16,
  stackMd: 24,
  marginPage: 24,
  stackLg: 48,
} as const;

export type PrayerName =
  | "fajr"
  | "sunrise"
  | "dhuhr"
  | "asr"
  | "maghrib"
  | "isha";

export const PRAYER_DISPLAY_NAMES: Record<PrayerName, string> = {
  fajr: "Fajr",
  sunrise: "Shuruq",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
};

export const PRAYER_SUBTITLES: Record<PrayerName, string> = {
  fajr: "Dawn",
  sunrise: "Sunrise",
  dhuhr: "Noon",
  asr: "Afternoon",
  maghrib: "Sunset",
  isha: "Night",
};

export const CALCULATION_METHODS = [
  {
    id: "MuslimWorldLeague",
    name: "Muslim World League",
    description: "Fajr: 18° / Isha: 17°",
  },
  {
    id: "NorthAmerica",
    name: "ISNA (North America)",
    description: "Fajr: 15° / Isha: 15°",
  },
  {
    id: "Egyptian",
    name: "Egyptian General Authority",
    description: "Fajr: 19.5° / Isha: 17.5°",
  },
  {
    id: "UmmAlQura",
    name: "Umm al-Qura (Makkah)",
    description: "Fajr: 18.5° / Isha: 90 min",
  },
  {
    id: "Karachi",
    name: "University of Islamic Sciences, Karachi",
    description: "Fajr: 18° / Isha: 18°",
  },
  {
    id: "MoonsightingCommittee",
    name: "Moonsighting Committee",
    description: "Fajr: 18° / Isha: 18°",
  },
] as const;

export const ADHAN_SOUNDS = [
  {
    id: "makkah",
    name: "Makkah Al-Mukarramah",
    subtitle: "Grand Mosque Residency",
  },
  { id: "madinah", name: "Al-Madinah", subtitle: "Prophetic Serenity" },
  { id: "alaqsa", name: "Al-Aqsa", subtitle: "Traditional Echo" },
  { id: "soft_tone", name: "Soft Tone", subtitle: "Zen Minimalist" },
  { id: "standard_beep", name: "Standard Beep", subtitle: "Simple Alert" },
] as const;
