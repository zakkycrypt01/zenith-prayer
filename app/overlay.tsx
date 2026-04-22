/**
 * Adhan Overlay Screen - Full-screen prayer alert
 * Shows when an adhan alarm triggers, modal-like popup
 */
import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors, PRAYER_DISPLAY_NAMES } from "@/constants/Theme";
import type { PrayerName } from "@/constants/Theme";
import { useLocationStore } from "@/stores";
import { stopAdhan } from "@/services/audioService";

export default function OverlayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ prayer?: string }>();
  const { cityName } = useLocationStore();
  const [time, setTime] = useState(new Date());

  const prayerName = (params.prayer as PrayerName) ?? "maghrib";
  const displayName = PRAYER_DISPLAY_NAMES[prayerName] ?? "Prayer";

  useEffect(() => {
    const iv = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  const timeStr = `${time.getHours().toString().padStart(2, "0")}:${time.getMinutes().toString().padStart(2, "0")}`;

  const subtitles: Record<string, string> = {
    fajr: "The dawn is breaking",
    sunrise: "The sun has risen",
    dhuhr: "The sun has reached its zenith",
    asr: "The afternoon has arrived",
    maghrib: "Dusk is settling",
    isha: "The night has fallen",
  };

  const handleDismiss = async () => {
    await stopAdhan();
    router.back();
  };

  const handleSnooze = async () => {
    await stopAdhan();
    // In production: schedule a notification 5 min from now
    router.back();
  };

  return (
    <View style={[s.root, { paddingTop: insets.top + 64, paddingBottom: insets.bottom + 24 }]}>
      {/* Ambient background glow */}
      <View style={s.ambientGlow} />

      {/* Status badge */}
      <View style={s.badge}>
        <View style={s.badgeDot} />
        <Text style={s.badgeText}>CURRENT MOMENT</Text>
      </View>

      {/* Prayer name */}
      <Text style={s.prayerTitle}>Time for {displayName}</Text>
      <Text style={s.subtitle}>{subtitles[prayerName] ?? ""} in {cityName}</Text>

      {/* Time ring */}
      <View style={s.ringWrap}>
        <View style={s.ringOuter}>
          <View style={s.ringInner}>
            <Text style={s.timeText}>{timeStr}</Text>
            <Text style={s.liveLabel}>LIVE ADHAN</Text>
          </View>
        </View>
      </View>

      {/* Context card */}
      <View style={s.contextCard}>
        <View style={s.contextRow}>
          <MaterialCommunityIcons name="map-marker" size={18} color={Colors.primary} />
          <Text style={s.contextLabel}>{cityName.toUpperCase()}</Text>
        </View>
        <Text style={s.contextQuote}>"Prayer is better than sleep."</Text>
      </View>

      {/* Actions */}
      <View style={s.actions}>
        <Pressable onPress={handleDismiss} style={s.dismissBtn}>
          <Text style={s.dismissText}>DISMISS ADHAN</Text>
        </Pressable>
        <Pressable onPress={handleSnooze} style={s.snoozeBtn}>
          <MaterialCommunityIcons name="alarm-snooze" size={18} color={Colors.onSurface} />
          <Text style={s.snoozeText}>SNOOZE 5 MINS</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background, alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24 },
  ambientGlow: { position: "absolute", width: 400, height: 400, borderRadius: 200, backgroundColor: "rgba(212,175,55,0.04)", top: "30%", alignSelf: "center" },
  badge: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.02)", borderWidth: 0.5, borderColor: "rgba(255,255,255,0.06)" },
  badgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.primaryFixedDim },
  badgeText: { fontFamily: "Inter_500Medium", fontSize: 10, letterSpacing: 2, color: "rgba(255,255,255,0.5)", textTransform: "uppercase" },
  prayerTitle: { fontFamily: "NotoSerif_600SemiBold", fontSize: 36, color: Colors.onSurface, textAlign: "center", marginTop: 16 },
  subtitle: { fontFamily: "Inter_400Regular", fontSize: 15, color: "rgba(255,255,255,0.4)", textAlign: "center", marginTop: 8 },
  ringWrap: { alignItems: "center", justifyContent: "center" },
  ringOuter: { width: 280, height: 280, borderRadius: 140, borderWidth: 0.5, borderColor: "rgba(212,175,55,0.3)", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(212,175,55,0.02)" },
  ringInner: { alignItems: "center" },
  timeText: { fontFamily: "Inter_300Light", fontSize: 56, letterSpacing: -2, color: "rgba(255,255,255,0.9)" },
  liveLabel: { fontFamily: "Inter_500Medium", fontSize: 11, letterSpacing: 3, color: Colors.primaryFixedDim, textTransform: "uppercase", marginTop: 12 },
  contextCard: { width: "100%", backgroundColor: "rgba(255,255,255,0.02)", borderWidth: 0.5, borderColor: "rgba(255,255,255,0.05)", borderRadius: 20, padding: 20, alignItems: "center" },
  contextRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  contextLabel: { fontFamily: "Inter_500Medium", fontSize: 11, letterSpacing: 2, color: "rgba(255,255,255,0.5)" },
  contextQuote: { fontFamily: "Inter_400Regular", fontSize: 14, color: "rgba(255,255,255,0.6)", fontStyle: "italic", textAlign: "center" },
  actions: { width: "100%", gap: 12 },
  dismissBtn: { width: "100%", height: 56, borderRadius: 999, backgroundColor: Colors.primaryContainer, alignItems: "center", justifyContent: "center" },
  dismissText: { fontFamily: "Inter_600SemiBold", fontSize: 13, letterSpacing: 1.5, color: Colors.background, textTransform: "uppercase" },
  snoozeBtn: { width: "100%", height: 56, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.03)", borderWidth: 0.5, borderColor: "rgba(255,255,255,0.06)", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  snoozeText: { fontFamily: "Inter_500Medium", fontSize: 13, letterSpacing: 1.5, color: "rgba(255,255,255,0.6)", textTransform: "uppercase" },
});
