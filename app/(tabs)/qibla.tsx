/**
 * Qibla Finder Screen
 * Compass-based Qibla direction with distance to Makkah
 */
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Animated, Easing } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Magnetometer } from "expo-sensors";
import { Colors } from "@/constants/Theme";
import { GlassCard } from "@/components/ui/GlassCard";
import { getQiblaDirection, getDistanceToMakkah } from "@/services/prayerService";
import { useLocationStore } from "@/stores";

export default function QiblaScreen() {
  const insets = useSafeAreaInsets();
  const { latitude, longitude } = useLocationStore();
  const [heading, setHeading] = useState(0);
  const qiblaAngle = getQiblaDirection(latitude, longitude);
  const distanceKm = getDistanceToMakkah(latitude, longitude);

  useEffect(() => {
    let sub: any;
    (async () => {
      const ok = await Magnetometer.isAvailableAsync();
      if (ok) {
        Magnetometer.setUpdateInterval(100);
        sub = Magnetometer.addListener((d) => {
          let a = Math.atan2(d.y, d.x) * (180 / Math.PI);
          if (a < 0) a += 360;
          setHeading(Math.round(a));
        });
      }
    })();
    return () => sub?.remove();
  }, []);

  const needleRotation = qiblaAngle - heading + 15;

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <View style={s.header}>
        <View style={{ width: 24 }} />
        <Text style={s.title}>ZENITH</Text>
        <View style={{ width: 24 }} />
      </View>
      <View style={s.body}>
        <View style={s.compassWrap}>
          <View style={s.glow} />
          <View style={s.ring}>
            <Text style={[s.dir, { top: 14 }]}>N</Text>
            <Text style={[s.dir, { bottom: 14 }]}>S</Text>
            <Text style={[s.dir, { right: 14 }]}>E</Text>
            <Text style={[s.dir, { left: 14 }]}>W</Text>
            <View style={[s.needleWrap, { transform: [{ rotate: `${needleRotation}deg` }] }]}>
              <View style={s.needle}>
                <View style={s.arrow} />
                <View style={s.mosque}>
                  <MaterialCommunityIcons name="mosque" size={24} color={Colors.primaryContainer} />
                </View>
              </View>
            </View>
            <View style={s.inner}>
              <Text style={s.qLabel}>QIBLA</Text>
              <Text style={s.qDeg}>{qiblaAngle}°</Text>
            </View>
          </View>
        </View>
        <GlassCard style={s.card}>
          <View style={s.cardRow}>
            <View>
              <Text style={s.mTitle}>Makkah, KSA</Text>
              <Text style={s.mDist}>{distanceKm.toLocaleString()} km away</Text>
            </View>
            <View style={s.cIcon}>
              <MaterialCommunityIcons name="compass" size={24} color={Colors.secondary} />
            </View>
          </View>
          <View style={s.sep} />
          <View style={s.coords}>
            <MaterialCommunityIcons name="map-marker" size={16} color="rgba(208,197,175,0.4)" />
            <Text style={s.coordTxt}>
              {latitude.toFixed(4)}° {latitude >= 0 ? "N" : "S"},{" "}
              {Math.abs(longitude).toFixed(4)}° {longitude >= 0 ? "E" : "W"}
            </Text>
          </View>
        </GlassCard>
        <View style={s.hint}>
          <MaterialCommunityIcons name="infinity" size={28} color={Colors.primaryContainer} />
          <View style={{ flex: 1 }}>
            <Text style={s.hintTitle}>Calibration Hint</Text>
            <Text style={s.hintBody}>Move your phone in a figure-8 to calibrate sensors.</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24, height: 56, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)" },
  title: { fontFamily: "NotoSerif_600SemiBold", fontSize: 20, color: Colors.primaryContainer, letterSpacing: 4 },
  body: { flex: 1, paddingHorizontal: 24, paddingTop: 24, alignItems: "center" },
  compassWrap: { width: 300, height: 300, alignItems: "center", justifyContent: "center", marginBottom: 48 },
  glow: { position: "absolute", width: 300, height: 300, borderRadius: 150, backgroundColor: Colors.primaryContainer, opacity: 0.04 },
  ring: { width: 280, height: 280, borderRadius: 140, borderWidth: 10, borderColor: "rgba(255,255,255,0.05)", backgroundColor: "rgba(255,255,255,0.02)", alignItems: "center", justifyContent: "center" },
  dir: { position: "absolute", fontFamily: "Inter_600SemiBold", fontSize: 12, letterSpacing: 1.2, color: "rgba(208,197,175,0.4)" },
  needleWrap: { position: "absolute", width: 280, height: 280, alignItems: "center", justifyContent: "center" },
  needle: { width: 6, height: 180, backgroundColor: Colors.primaryContainer, borderRadius: 3, alignItems: "center", shadowColor: Colors.primaryContainer, shadowOpacity: 0.4, shadowRadius: 20, elevation: 8 },
  arrow: { position: "absolute", top: -10, borderLeftWidth: 10, borderRightWidth: 10, borderBottomWidth: 22, borderLeftColor: "transparent", borderRightColor: "transparent", borderBottomColor: Colors.primaryContainer },
  mosque: { position: "absolute", top: -44 },
  inner: { width: "60%", height: "60%", borderRadius: 999, borderWidth: 1, borderColor: "rgba(255,255,255,0.05)", backgroundColor: "rgba(255,255,255,0.02)", alignItems: "center", justifyContent: "center" },
  qLabel: { fontFamily: "Inter_600SemiBold", fontSize: 12, letterSpacing: 1.2, color: "rgba(208,197,175,0.6)", marginBottom: 4 },
  qDeg: { fontFamily: "Inter_300Light", fontSize: 48, letterSpacing: -1.92, color: Colors.primaryContainer },
  card: { width: "100%", padding: 24, marginBottom: 24 },
  cardRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  mTitle: { fontFamily: "NotoSerif_500Medium", fontSize: 20, color: Colors.onSurface },
  mDist: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.onSurfaceVariant, marginTop: 4 },
  cIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: "rgba(0,165,114,0.2)", alignItems: "center", justifyContent: "center" },
  sep: { height: 1, backgroundColor: "rgba(255,255,255,0.05)", marginBottom: 16 },
  coords: { flexDirection: "row", alignItems: "center", gap: 10 },
  coordTxt: { fontFamily: "Inter_600SemiBold", fontSize: 10, letterSpacing: 1, color: Colors.onSurfaceVariant },
  hint: { width: "100%", flexDirection: "row", alignItems: "center", gap: 16, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: "rgba(255,255,255,0.05)", backgroundColor: Colors.surfaceContainerLow },
  hintTitle: { fontFamily: "Inter_600SemiBold", fontSize: 12, color: Colors.onSurface, marginBottom: 4 },
  hintBody: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 18, color: Colors.onSurfaceVariant },
});
