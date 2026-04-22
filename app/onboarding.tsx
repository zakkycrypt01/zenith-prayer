/**
 * Onboarding / Permissions Screen
 * Requests location, battery optimization, and overlay permissions
 */
import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/Theme";

import { usePermissionsStore, usePrayerSettingsStore, useLocationStore } from "@/stores";
import {
  requestLocationPermission,
  getCurrentLocation,
  requestBatteryOptimization,
  requestOverlayPermission,
  requestNotifications,
} from "@/services/permissionService";

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const perms = usePermissionsStore();
  const setLocation = useLocationStore((s) => s.setLocation);
  const setOnboardingComplete = usePrayerSettingsStore((s) => s.setOnboardingComplete);
  const [loading, setLoading] = useState<string | null>(null);

  const handleLocation = async () => {
    setLoading("location");
    try {
      const granted = await requestLocationPermission();
      perms.setLocationGranted(granted);
      if (granted) {
        const loc = await getCurrentLocation();
        if (loc) setLocation({ ...loc, isManual: false });
      }
    } catch (e) {
      Alert.alert("Error", "Could not access location.");
    }
    setLoading(null);
  };

  const handleBattery = async () => {
    setLoading("battery");
    const ok = await requestBatteryOptimization();
    perms.setBatteryOptimized(ok);
    setLoading(null);
  };

  const handleOverlay = async () => {
    setLoading("overlay");
    const ok = await requestOverlayPermission();
    perms.setOverlayGranted(ok);
    setLoading(null);
  };

  const handleContinue = async () => {
    await requestNotifications();
    perms.setNotificationGranted(true);
    setOnboardingComplete(true);
    router.replace("/(tabs)");
  };

  const cards = [
    { key: "location", icon: "map-marker" as const, title: "Accurate Times", desc: "Calculates precise prayer moments based on your exact coordinates.", done: perms.locationGranted },
    { key: "battery", icon: "battery-charging-high" as const, title: "Reliable Alerts", desc: "Exempts Zenith from battery restrictions so you never miss an Adhan.", done: perms.batteryOptimized },
    { key: "overlay", icon: "layers-outline" as const, title: "Instant Adhan", desc: "Displays prayer reminders over other apps for immediate focus.", done: perms.overlayGranted },
  ];

  const actions: Record<string, () => void> = { location: handleLocation, battery: handleBattery, overlay: handleOverlay };
  const btnLabels: Record<string, string> = { location: "Grant Location", battery: "Optimize Battery", overlay: "Enable Overlay" };

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      {/* Decorative glow */}
      <View style={s.bgGlow} />

      <View style={s.header}>
        <View style={{ width: 24 }} />
        <Text style={s.headerTitle}>ZENITH</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={s.body}>
        <Text style={s.heroTitle}>Essential Permissions</Text>
        <Text style={s.heroSub}>To ensure your spiritual ritual remains uninterrupted and precise.</Text>

        <View style={s.cards}>
          {cards.map((c) => (
            <Pressable key={c.key} onPress={actions[c.key]} style={s.card}>
              <View style={s.cardIcon}>
                <MaterialCommunityIcons name={c.icon} size={24} color={Colors.primaryFixedDim} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.cardTitle}>{c.title}</Text>
                <Text style={s.cardDesc}>{c.desc}</Text>
              </View>
              {c.done && <MaterialCommunityIcons name="check-circle" size={20} color={Colors.secondary} />}
            </Pressable>
          ))}
        </View>

        <View style={s.buttons}>
          {cards.map((c) => (
            <Pressable key={c.key} onPress={actions[c.key]} disabled={loading === c.key || c.done}
              style={[s.actionBtn, c.done ? s.doneBtn : s.outlineBtn]}>
              <Text style={[s.actionText, c.done ? s.doneText : s.outlineText]}>
                {c.done ? `✓ ${btnLabels[c.key]}` : btnLabels[c.key]}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[s.footer, { paddingBottom: insets.bottom + 24 }]}>
        <Pressable onPress={handleContinue} style={s.continueBtn}>
          <Text style={s.continueText}>CONTINUE</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  bgGlow: { position: "absolute", top: "20%", left: "50%", width: 600, height: 600, borderRadius: 300, backgroundColor: "rgba(212,175,55,0.03)", transform: [{ translateX: -300 }, { translateY: -300 }] },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24, height: 56, borderBottomWidth: 0.5, borderBottomColor: "rgba(255,255,255,0.06)" },
  headerTitle: { fontFamily: "NotoSerif_600SemiBold", fontSize: 20, color: Colors.primaryContainer, letterSpacing: 4 },
  body: { flex: 1, paddingHorizontal: 24, paddingTop: 32 },
  heroTitle: { fontFamily: "NotoSerif_600SemiBold", fontSize: 32, color: Colors.onSurface, textAlign: "center", marginBottom: 8 },
  heroSub: { fontFamily: "Inter_400Regular", fontSize: 15, color: "rgba(255,255,255,0.4)", textAlign: "center", maxWidth: 280, alignSelf: "center", marginBottom: 32 },
  cards: { gap: 12, marginBottom: 32 },
  card: { flexDirection: "row", alignItems: "flex-start", gap: 16, padding: 20, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.02)", borderWidth: 0.5, borderColor: "rgba(255,255,255,0.06)" },
  cardIcon: { backgroundColor: "rgba(212,175,55,0.06)", padding: 10, borderRadius: 10 },
  cardTitle: { fontFamily: "NotoSerif_500Medium", fontSize: 18, color: "rgba(224,227,229,0.9)", marginBottom: 4 },
  cardDesc: { fontFamily: "Inter_400Regular", fontSize: 13, color: "rgba(255,255,255,0.4)", lineHeight: 20 },
  buttons: { gap: 8 },
  actionBtn: { paddingVertical: 14, borderRadius: 999, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  outlineBtn: { backgroundColor: "rgba(212,175,55,0.05)", borderWidth: 0.5, borderColor: "rgba(212,175,55,0.2)" },
  doneBtn: { backgroundColor: "rgba(255,255,255,0.02)", borderWidth: 0.5, borderColor: "rgba(255,255,255,0.05)" },
  actionText: { fontFamily: "Inter_500Medium", fontSize: 13, letterSpacing: 1 },
  outlineText: { color: Colors.primaryFixedDim },
  doneText: { color: "rgba(255,255,255,0.3)" },
  footer: { paddingHorizontal: 24 },
  continueBtn: { backgroundColor: Colors.primaryContainer, paddingVertical: 18, borderRadius: 999, alignItems: "center" },
  continueText: { fontFamily: "Inter_600SemiBold", fontSize: 13, letterSpacing: 2, color: Colors.background, textTransform: "uppercase" },
});
