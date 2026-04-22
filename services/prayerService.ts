/**
 * Prayer Time Calculation Service
 * Uses the `adhan` library for astronomical prayer time calculations
 */
import {
  PrayerTimes,
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  Madhab,
  HighLatitudeRule,
  Prayer,
  SunnahTimes,
} from "adhan";
import type { PrayerName } from "@/constants/Theme";

// Map our config IDs to adhan library calculation methods
const CALCULATION_METHOD_MAP: Record<string, () => CalculationParameters> = {
  MuslimWorldLeague: () => CalculationMethod.MuslimWorldLeague(),
  NorthAmerica: () => CalculationMethod.NorthAmerica(),
  Egyptian: () => CalculationMethod.Egyptian(),
  UmmAlQura: () => CalculationMethod.UmmAlQura(),
  Karachi: () => CalculationMethod.Karachi(),
  MoonsightingCommittee: () => CalculationMethod.MoonsightingCommittee(),
  Tehran: () => CalculationMethod.Tehran(),
  Turkey: () => CalculationMethod.Turkey(),
  Dubai: () => CalculationMethod.Dubai(),
  Qatar: () => CalculationMethod.Qatar(),
  Kuwait: () => CalculationMethod.Kuwait(),
  Singapore: () => CalculationMethod.Singapore(),
};

export interface PrayerTimeEntry {
  name: PrayerName;
  displayName: string;
  subtitle: string;
  time: Date;
}

export interface CalculatedPrayerTimes {
  prayers: PrayerTimeEntry[];
  currentPrayer: PrayerName | null;
  nextPrayer: PrayerName | null;
  nextPrayerTime: Date | null;
  timeRemainingMs: number;
}

/**
 * Calculate prayer times for a given date, location, and settings
 */
export function calculatePrayerTimes(
  date: Date,
  latitude: number,
  longitude: number,
  calculationMethod: string = "MuslimWorldLeague",
  madhab: "standard" | "hanafi" = "standard",
  highLatitudeRule: string = "MiddleOfTheNight"
): PrayerTimes {
  const coordinates = new Coordinates(latitude, longitude);

  const methodFn =
    CALCULATION_METHOD_MAP[calculationMethod] ??
    (() => CalculationMethod.MuslimWorldLeague());
  const params = methodFn();

  params.madhab =
    madhab === "hanafi" ? Madhab.Hanafi : Madhab.Shafi;

  // Set high latitude rule
  switch (highLatitudeRule) {
    case "MiddleOfTheNight":
      params.highLatitudeRule = HighLatitudeRule.MiddleOfTheNight;
      break;
    case "SeventhOfTheNight":
      params.highLatitudeRule = HighLatitudeRule.SeventhOfTheNight;
      break;
    case "TwilightAngle":
      params.highLatitudeRule = HighLatitudeRule.TwilightAngle;
      break;
  }

  return new PrayerTimes(coordinates, date, params);
}

/**
 * Get a structured list of prayer times with display info
 */
export function getPrayerTimesForDay(
  date: Date,
  latitude: number,
  longitude: number,
  calculationMethod: string = "MuslimWorldLeague",
  madhab: "standard" | "hanafi" = "standard"
): CalculatedPrayerTimes {
  const prayerTimes = calculatePrayerTimes(
    date,
    latitude,
    longitude,
    calculationMethod,
    madhab
  );

  const now = new Date();

  const prayers: PrayerTimeEntry[] = [
    {
      name: "fajr",
      displayName: "Fajr",
      subtitle: "Dawn",
      time: prayerTimes.fajr,
    },
    {
      name: "sunrise",
      displayName: "Shuruq",
      subtitle: "Sunrise",
      time: prayerTimes.sunrise,
    },
    {
      name: "dhuhr",
      displayName: "Dhuhr",
      subtitle: "Noon",
      time: prayerTimes.dhuhr,
    },
    {
      name: "asr",
      displayName: "Asr",
      subtitle: "Afternoon",
      time: prayerTimes.asr,
    },
    {
      name: "maghrib",
      displayName: "Maghrib",
      subtitle: "Sunset",
      time: prayerTimes.maghrib,
    },
    {
      name: "isha",
      displayName: "Isha",
      subtitle: "Night",
      time: prayerTimes.isha,
    },
  ];

  // Determine current and next prayer
  const currentAdhanPrayer = prayerTimes.currentPrayer();
  const nextAdhanPrayer = prayerTimes.nextPrayer();

  const adhanToName: Record<string, PrayerName> = {
    fajr: "fajr",
    sunrise: "sunrise",
    dhuhr: "dhuhr",
    asr: "asr",
    maghrib: "maghrib",
    isha: "isha",
  };

  const currentPrayer = currentAdhanPrayer
    ? (adhanToName[currentAdhanPrayer] ?? null)
    : null;
  const nextPrayer = nextAdhanPrayer
    ? (adhanToName[nextAdhanPrayer] ?? null)
    : null;

  // Find next prayer time
  let nextPrayerTime: Date | null = null;
  let timeRemainingMs = 0;

  if (nextPrayer) {
    const nextEntry = prayers.find((p) => p.name === nextPrayer);
    if (nextEntry) {
      nextPrayerTime = nextEntry.time;
      timeRemainingMs = Math.max(0, nextEntry.time.getTime() - now.getTime());
    }
  } else {
    // After Isha, next prayer is tomorrow's Fajr
    const tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowPrayers = calculatePrayerTimes(
      tomorrow,
      latitude,
      longitude,
      calculationMethod,
      madhab
    );
    nextPrayerTime = tomorrowPrayers.fajr;
    timeRemainingMs = Math.max(
      0,
      tomorrowPrayers.fajr.getTime() - now.getTime()
    );
  }

  return {
    prayers,
    currentPrayer,
    nextPrayer: nextPrayer ?? "fajr",
    nextPrayerTime,
    timeRemainingMs,
  };
}

/**
 * Format time remaining as HH:MM
 */
export function formatTimeRemaining(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}`;
}

/**
 * Format a Date object to 12-hour time string (e.g., "04:02 AM")
 */
export function formatPrayerTime(date: Date): string {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")} ${ampm}`;
}

/**
 * Calculate progress for the countdown ring (0 to 1)
 */
export function calculateProgress(
  currentPrayerTime: Date | undefined,
  nextPrayerTime: Date | null,
  now: Date
): number {
  if (!currentPrayerTime || !nextPrayerTime) return 0;
  const totalDuration =
    nextPrayerTime.getTime() - currentPrayerTime.getTime();
  const elapsed = now.getTime() - currentPrayerTime.getTime();
  if (totalDuration <= 0) return 0;
  return Math.min(1, Math.max(0, elapsed / totalDuration));
}

/**
 * Get the Qibla direction from given coordinates
 */
export function getQiblaDirection(
  latitude: number,
  longitude: number
): number {
  // Kaaba coordinates
  const kaabaLat = (21.4225 * Math.PI) / 180;
  const kaabaLng = (39.8262 * Math.PI) / 180;
  const lat = (latitude * Math.PI) / 180;
  const lng = (longitude * Math.PI) / 180;

  const y = Math.sin(kaabaLng - lng);
  const x =
    Math.cos(lat) * Math.tan(kaabaLat) -
    Math.sin(lat) * Math.cos(kaabaLng - lng);

  let qibla = (Math.atan2(y, x) * 180) / Math.PI;
  if (qibla < 0) qibla += 360;

  return Math.round(qibla);
}

/**
 * Calculate distance to Makkah in kilometers
 */
export function getDistanceToMakkah(
  latitude: number,
  longitude: number
): number {
  const R = 6371; // Earth's radius in km
  const kaabaLat = 21.4225;
  const kaabaLng = 39.8262;

  const dLat = ((kaabaLat - latitude) * Math.PI) / 180;
  const dLon = ((kaabaLng - longitude) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((latitude * Math.PI) / 180) *
      Math.cos((kaabaLat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}
