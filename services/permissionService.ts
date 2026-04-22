/**
 * Permissions Service
 * Handles all permission requests including Android-specific overlay & battery opt
 */
import { Platform, Linking } from "react-native";
import * as Location from "expo-location";
import * as IntentLauncher from "expo-intent-launcher";
import * as Device from "expo-device";
import {
  requestNotificationPermissions,
  createNotificationChannel,
} from "./notificationService";

/**
 * Request location permission
 */
export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === "granted";
}

/**
 * Get current GPS location
 */
export async function getCurrentLocation() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") return null;

  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  // Reverse geocode to get city name
  let cityName = "Unknown";
  let countryName = "Unknown";
  try {
    const [geocode] = await Location.reverseGeocodeAsync({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    });
    if (geocode) {
      cityName = geocode.city ?? geocode.subregion ?? "Unknown";
      countryName = geocode.country ?? "Unknown";
    }
  } catch (e) {
    console.warn("[Zenith] Reverse geocode failed:", e);
  }

  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    cityName,
    countryName,
  };
}

/**
 * Request Android "Disable Battery Optimization"
 * Opens system settings to exempt the app from battery restrictions
 */
export async function requestBatteryOptimization(): Promise<boolean> {
  if (Platform.OS !== "android") return true;

  try {
    await IntentLauncher.startActivityAsync(
      IntentLauncher.ActivityAction.IGNORE_BATTERY_OPTIMIZATION_SETTINGS
    );
    return true;
  } catch (error) {
    console.warn("[Zenith] Battery optimization request failed:", error);
    // Fallback: open general battery settings
    try {
      await IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.BATTERY_SAVER_SETTINGS
      );
      return true;
    } catch (fallbackError) {
      console.warn("[Zenith] Fallback battery settings failed:", fallbackError);
      return false;
    }
  }
}

/**
 * Request "Draw Over Other Apps" (SYSTEM_ALERT_WINDOW) permission
 * Redirects user to Android settings
 */
export async function requestOverlayPermission(): Promise<boolean> {
  if (Platform.OS !== "android") return true;

  try {
    await IntentLauncher.startActivityAsync(
      IntentLauncher.ActivityAction.MANAGE_OVERLAY_PERMISSION,
      {
        data: `package:com.zenith.prayer`,
      }
    );
    return true;
  } catch (error) {
    console.warn("[Zenith] Overlay permission request failed:", error);
    // Fallback: open app settings
    try {
      await Linking.openSettings();
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Request notification permission and create channel
 */
export async function requestNotifications(): Promise<boolean> {
  await createNotificationChannel();
  return requestNotificationPermissions();
}

/**
 * Check if running on a physical device (required for some features)
 */
export function isPhysicalDevice(): boolean {
  return Device.isDevice;
}
