import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { PrayerName } from "@/constants/Theme";

// ──────────────────────────────────────────────
// Location Store
// ──────────────────────────────────────────────
export interface LocationState {
  latitude: number;
  longitude: number;
  cityName: string;
  countryName: string;
  isManual: boolean;
  setLocation: (data: {
    latitude: number;
    longitude: number;
    cityName: string;
    countryName: string;
    isManual: boolean;
  }) => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      latitude: 51.5074, // Default: London
      longitude: -0.1278,
      cityName: "London",
      countryName: "United Kingdom",
      isManual: false,
      setLocation: (data) => set(data),
    }),
    {
      name: "zenith-location",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// ──────────────────────────────────────────────
// Prayer Settings Store
// ──────────────────────────────────────────────
export interface ReminderConfig {
  enabled: boolean;
  offsetMinutes: number;
  soundId: string;
}

export interface PrayerSettingsState {
  calculationMethod: string;
  madhab: "standard" | "hanafi";
  highLatitudeRule: string;
  reminders: Record<PrayerName, ReminderConfig>;
  adhanVolume: number;
  selectedAdhan: string;
  onboardingComplete: boolean;

  setCalculationMethod: (method: string) => void;
  setMadhab: (madhab: "standard" | "hanafi") => void;
  setHighLatitudeRule: (rule: string) => void;
  setReminder: (prayer: PrayerName, config: Partial<ReminderConfig>) => void;
  setAdhanVolume: (volume: number) => void;
  setSelectedAdhan: (id: string) => void;
  setOnboardingComplete: (complete: boolean) => void;
}

const defaultReminder: ReminderConfig = {
  enabled: true,
  offsetMinutes: 0,
  soundId: "makkah_haram",
};

export const usePrayerSettingsStore = create<PrayerSettingsState>()(
  persist(
    (set) => ({
      calculationMethod: "MuslimWorldLeague",
      madhab: "standard",
      highLatitudeRule: "MiddleOfTheNight",
      reminders: {
        fajr: { ...defaultReminder, offsetMinutes: 10 },
        sunrise: { ...defaultReminder, enabled: false },
        dhuhr: { ...defaultReminder },
        asr: { ...defaultReminder, offsetMinutes: 15 },
        maghrib: { ...defaultReminder },
        isha: { ...defaultReminder },
      },
      adhanVolume: 85,
      selectedAdhan: "makkah_haram",
      onboardingComplete: false,

      setCalculationMethod: (method) =>
        set({ calculationMethod: method }),
      setMadhab: (madhab) => set({ madhab }),
      setHighLatitudeRule: (rule) =>
        set({ highLatitudeRule: rule }),
      setReminder: (prayer, config) =>
        set((state) => ({
          reminders: {
            ...state.reminders,
            [prayer]: { ...state.reminders[prayer], ...config },
          },
        })),
      setAdhanVolume: (volume) => set({ adhanVolume: volume }),
      setSelectedAdhan: (id) => set({ selectedAdhan: id }),
      setOnboardingComplete: (complete) =>
        set({ onboardingComplete: complete }),
    }),
    {
      name: "zenith-prayer-settings",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// ──────────────────────────────────────────────
// Permissions Store
// ──────────────────────────────────────────────
export interface PermissionsState {
  locationGranted: boolean;
  notificationGranted: boolean;
  batteryOptimized: boolean;
  overlayGranted: boolean;

  setLocationGranted: (granted: boolean) => void;
  setNotificationGranted: (granted: boolean) => void;
  setBatteryOptimized: (optimized: boolean) => void;
  setOverlayGranted: (granted: boolean) => void;
}

export const usePermissionsStore = create<PermissionsState>()(
  persist(
    (set) => ({
      locationGranted: false,
      notificationGranted: false,
      batteryOptimized: false,
      overlayGranted: false,

      setLocationGranted: (granted) =>
        set({ locationGranted: granted }),
      setNotificationGranted: (granted) =>
        set({ notificationGranted: granted }),
      setBatteryOptimized: (optimized) =>
        set({ batteryOptimized: optimized }),
      setOverlayGranted: (granted) =>
        set({ overlayGranted: granted }),
    }),
    {
      name: "zenith-permissions",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
