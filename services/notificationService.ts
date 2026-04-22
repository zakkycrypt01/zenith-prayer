/**
 * Notification & Background Task Service
 * Handles scheduling prayer reminders and midnight rescheduling
 *
 * expo-notifications is NOT available in Expo Go since SDK 53.
 * We detect Expo Go via Constants.appOwnership and skip all notification
 * logic entirely, so the app never crashes.
 */
import { Platform } from "react-native";
import Constants from "expo-constants";
import { calculatePrayerTimes } from "./prayerService";
import type { PrayerName } from "@/constants/Theme";
import { PRAYER_DISPLAY_NAMES } from "@/constants/Theme";

import { ADHAN_CATALOG } from "./audioService";

const BACKGROUND_TASK_NAME = "ZENITH_PRAYER_RESCHEDULE";

/**
 * Returns true when running inside Expo Go (where notifications are blocked).
 */
function isExpoGo(): boolean {
  return Constants.appOwnership === "expo";
}

/**
 * Configure notification handler behavior.
 * No-ops silently in Expo Go.
 */
export async function configureNotifications() {
  if (isExpoGo()) {
    console.log("[Zenith] Skipping notification config (Expo Go)");
    return;
  }

  try {
    const Notifications = require("expo-notifications");
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        priority: Notifications.AndroidNotificationPriority.MAX,
      }),
    });
  } catch (e) {
    console.warn("[Zenith] Could not configure notifications:", e);
  }
}

/**
 * Create Android notification channels for every adhan sound.
 * (Android requires a unique channel per sound since sounds cannot be changed after creation)
 */
export async function createNotificationChannel() {
  if (Platform.OS !== "android" || isExpoGo()) return;

  try {
    const Notifications = require("expo-notifications");
    
    for (const adhan of ADHAN_CATALOG) {
      await Notifications.setNotificationChannelAsync(`adhan_${adhan.id}`, {
        name: `Adhan: ${adhan.name}`,
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#D4AF37",
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: true,
        sound: `${adhan.id}.mp3`,
        enableLights: true,
        enableVibrate: true,
      });
    }
  } catch (e) {
    console.warn("[Zenith] Could not create notification channels:", e);
  }
}

/**
 * Request notification permissions.
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  if (isExpoGo()) return false;

  try {
    const Notifications = require("expo-notifications");
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === "granted";
  } catch (e) {
    console.warn("[Zenith] Could not request notification permissions:", e);
    return false;
  }
}

/**
 * Schedule prayer notifications for the next 10 days to ensure they fire even when the app is closed.
 * (iOS has a limit of 64 scheduled notifications. 6 prayers * 10 days = 60 notifications).
 */
export async function scheduleAllPrayerNotifications(
  latitude: number,
  longitude: number,
  calculationMethod: string,
  madhab: "standard" | "hanafi",
  reminders: Record<
    PrayerName,
    { enabled: boolean; offsetMinutes: number; soundId: string }
  >
) {
  if (isExpoGo()) return;

  try {
    const Notifications = require("expo-notifications");
    await Notifications.cancelAllScheduledNotificationsAsync();

    const now = new Date();

    // Schedule for the next 10 days to stay under iOS 64 notification limit
    for (let dayOffset = 0; dayOffset < 10; dayOffset++) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + dayOffset);

      const dailyPrayers = calculatePrayerTimes(targetDate, latitude, longitude, calculationMethod, madhab);

      for (const [prayer, config] of Object.entries(reminders)) {
        if (!config.enabled) continue;
        const prayerName = prayer as PrayerName;
        const prayerTime = dailyPrayers[prayerName];

        const triggerTime = new Date(prayerTime.getTime() - config.offsetMinutes * 60 * 1000);

        if (triggerTime.getTime() > now.getTime()) {
          const displayName = PRAYER_DISPLAY_NAMES[prayerName];
          const offsetText =
            config.offsetMinutes > 0
              ? `${config.offsetMinutes} minutes until ${displayName}`
              : `Time for ${displayName}`;

          await Notifications.scheduleNotificationAsync({
            content: {
              title: `🕌 ${displayName}`,
              body: offsetText,
              data: { prayer: prayerName, type: "adhan_reminder" },
              sound: `${config.soundId}.mp3`,
              priority: Notifications.AndroidNotificationPriority.MAX,
              ...(Platform.OS === "android" && { channelId: `adhan_${config.soundId}` }),
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: triggerTime,
            },
          });
        }
      }
    }
    console.log("[Zenith] Scheduled 10 days of local notifications.");
  } catch (e) {
    console.warn("[Zenith] Could not schedule notifications:", e);
  }
}

/**
 * Define background task for periodic rescheduling.
 * This runs headlessly in the background via BackgroundFetch.
 */
export async function defineBackgroundTask() {
  if (isExpoGo()) return;

  try {
    const TaskManager = require("expo-task-manager");
    const BackgroundFetch = require("expo-background-fetch");
    
    TaskManager.defineTask(BACKGROUND_TASK_NAME, async () => {
      try {
        console.log("[Zenith] Background task: rescheduling prayer notifications");
        
        // Dynamically import stores to avoid initialization issues in headless mode
        const { useLocationStore, usePrayerSettingsStore } = require("@/stores");
        
        const locState = useLocationStore.getState();
        const settingsState = usePrayerSettingsStore.getState();
        
        if (locState.latitude && locState.longitude) {
          await scheduleAllPrayerNotifications(
            locState.latitude,
            locState.longitude,
            settingsState.calculationMethod,
            settingsState.madhab,
            settingsState.reminders
          );
        }
        
        return BackgroundFetch.BackgroundFetchResult.NewData;
      } catch (error) {
        console.error("[Zenith] Background task error:", error);
        return BackgroundFetch.BackgroundFetchResult.Failed;
      }
    });
  } catch (e) {
    console.warn("[Zenith] Could not define background task:", e);
  }
}

/**
 * Register the background fetch task to run periodically (approx every 12-24 hours).
 */
export async function registerBackgroundTask() {
  if (isExpoGo()) return;

  try {
    const BackgroundFetch = require("expo-background-fetch");
    
    // Register the task to run approximately once a day
    await BackgroundFetch.registerTaskAsync(BACKGROUND_TASK_NAME, {
      minimumInterval: 60 * 60 * 12, // 12 hours
      stopOnTerminate: false, // Continue running after app is closed
      startOnBoot: true,     // Run after device restarts
    });
    
    console.log("[Zenith] Background fetch task registered");
  } catch (e) {
    console.warn("[Zenith] Could not register background task:", e);
  }
}
