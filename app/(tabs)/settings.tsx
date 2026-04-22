/**
 * Settings Screen - Calculation method, madhab, location, permissions
 */
import React from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors, CALCULATION_METHODS } from "@/constants/Theme";
import { GlassCard } from "@/components/ui/GlassCard";
import { usePrayerSettingsStore, useLocationStore } from "@/stores";

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { calculationMethod, madhab, setCalculationMethod, setMadhab } = usePrayerSettingsStore();
  const { cityName, countryName } = useLocationStore();

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <View style={s.header}>
        <View style={{ width: 24 }} />
        <Text style={s.title}>ZENITH</Text>
        <MaterialCommunityIcons name="information-outline" size={24} color="rgba(255,255,255,0.4)" />
      </View>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Title */}
        <View style={s.hero}>
          <Text style={s.heroTitle}>Calculation Settings</Text>
          <Text style={s.heroSub}>Configure your local prayer time logic for precise results.</Text>
        </View>

        {/* Calculation Method */}
        <View style={s.section}>
          <View style={s.sectionHead}>
            <Text style={s.sectionLabel}>CALCULATION METHOD</Text>
            <MaterialCommunityIcons name="help-circle-outline" size={16} color={`${Colors.primaryContainer}99`} />
          </View>
          <GlassCard style={s.methodCard}>
            {CALCULATION_METHODS.map((m, i) => (
              <Pressable key={m.id} onPress={() => setCalculationMethod(m.id)}
                style={[s.methodRow, i < CALCULATION_METHODS.length - 1 && s.methodBorder, calculationMethod === m.id && s.methodActive]}>
                <View>
                  <Text style={[s.methodName, calculationMethod === m.id && { color: "#fff" }]}>{m.name}</Text>
                  <Text style={s.methodDesc}>{m.description}</Text>
                </View>
                <MaterialCommunityIcons
                  name={calculationMethod === m.id ? "check-circle" : "circle-outline"}
                  size={24}
                  color={calculationMethod === m.id ? Colors.primary : "rgba(255,255,255,0.1)"}
                />
              </Pressable>
            ))}
          </GlassCard>
        </View>

        {/* Madhab */}
        <View style={s.section}>
          <View style={s.sectionHead}>
            <Text style={s.sectionLabel}>MADHAB / ASR LOGIC</Text>
            <MaterialCommunityIcons name="help-circle-outline" size={16} color={`${Colors.primaryContainer}99`} />
          </View>
          <GlassCard style={s.toggleCard}>
            <Pressable onPress={() => setMadhab("standard")}
              style={[s.toggleBtn, madhab === "standard" && s.toggleActive]}>
              <Text style={[s.toggleText, madhab === "standard" && s.toggleActiveText]}>STANDARD</Text>
            </Pressable>
            <Pressable onPress={() => setMadhab("hanafi")}
              style={[s.toggleBtn, madhab === "hanafi" && s.toggleActive]}>
              <Text style={[s.toggleText, madhab === "hanafi" && s.toggleActiveText]}>HANAFI</Text>
            </Pressable>
          </GlassCard>
          <Text style={s.toggleHint}>
            Standard (Shafi'i, Maliki, Hanbali) uses 1x shadow length; Hanafi uses 2x shadow length.
          </Text>
        </View>

        {/* Location */}
        <View style={s.section}>
          <View style={s.sectionHead}>
            <Text style={s.sectionLabel}>LOCATION</Text>
          </View>
          <Pressable onPress={() => router.push("/location")}>
            <GlassCard style={s.locationCard}>
              <View>
                <Text style={s.locCity}>{cityName}</Text>
                <Text style={s.locCountry}>{countryName}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.primary} />
            </GlassCard>
          </Pressable>
        </View>

        {/* Adhan Gallery */}
        <View style={s.section}>
          <Pressable onPress={() => router.push("/gallery")}>
            <View style={s.promoCard}>
              <View style={s.promoGlow} />
              <View style={s.promoGlow2} />
              <View style={s.promoInner}>
                <View style={s.promoIconWrap}>
                  <MaterialCommunityIcons name="music-note-eighth" size={20} color={Colors.primaryContainer} />
                </View>
                <Text style={s.promoTitle}>Adhan Gallery</Text>
                <Text style={s.promoDesc}>Choose your preferred muezzin voice and volume for daily prayers.</Text>
                <View style={s.promoBtn}>
                  <Text style={s.promoBtnText}>OPEN GALLERY</Text>
                  <MaterialCommunityIcons name="arrow-right" size={16} color={Colors.background} />
                </View>
              </View>
            </View>
          </Pressable>
        </View>

        {/* Permissions */}
        <View style={s.section}>
          <Pressable onPress={() => router.push("/onboarding")}>
            <GlassCard style={s.permCard}>
              <MaterialCommunityIcons name="shield-check-outline" size={24} color={Colors.secondary} />
              <View style={{ flex: 1 }}>
                <Text style={s.permTitle}>Permissions & Battery</Text>
                <Text style={s.permSub}>Review location, overlay, and battery optimization settings</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="rgba(255,255,255,0.2)" />
            </GlassCard>
          </Pressable>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24, height: 56, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)" },
  title: { fontFamily: "NotoSerif_600SemiBold", fontSize: 20, color: Colors.primaryContainer, letterSpacing: 4 },
  scroll: { paddingHorizontal: 24, paddingTop: 32 },
  hero: { alignItems: "center", marginBottom: 48 },
  heroTitle: { fontFamily: "NotoSerif_600SemiBold", fontSize: 32, color: Colors.primary, marginBottom: 8 },
  heroSub: { fontFamily: "Inter_400Regular", fontSize: 16, color: "rgba(255,255,255,0.6)", textAlign: "center" },
  section: { marginBottom: 24 },
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8, paddingHorizontal: 8 },
  sectionLabel: { fontFamily: "Inter_600SemiBold", fontSize: 12, letterSpacing: 1.2, color: "rgba(255,255,255,0.4)" },
  methodCard: { borderRadius: 12, overflow: "hidden" },
  methodRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 },
  methodBorder: { borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)" },
  methodActive: { backgroundColor: "rgba(212,175,55,0.1)" },
  methodName: { fontFamily: "Inter_400Regular", fontSize: 16, color: "rgba(255,255,255,0.8)" },
  methodDesc: { fontFamily: "Inter_600SemiBold", fontSize: 10, color: "rgba(255,255,255,0.4)", letterSpacing: 1, marginTop: 4, textTransform: "uppercase" },
  toggleCard: { flexDirection: "row", padding: 8, gap: 8, borderRadius: 12 },
  toggleBtn: { flex: 1, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8, alignItems: "center" },
  toggleActive: { backgroundColor: Colors.primary, shadowColor: Colors.primary, shadowOpacity: 0.2, shadowRadius: 12, elevation: 4 },
  toggleText: { fontFamily: "Inter_600SemiBold", fontSize: 12, letterSpacing: 1.2, color: "rgba(255,255,255,0.4)" },
  toggleActiveText: { color: Colors.onPrimary },
  toggleHint: { fontFamily: "Inter_400Regular", fontSize: 12, color: "rgba(255,255,255,0.4)", fontStyle: "italic", marginTop: 12, paddingHorizontal: 8 },
  locationCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, borderRadius: 12 },
  locCity: { fontFamily: "Inter_400Regular", fontSize: 16, color: "#fff" },
  locCountry: { fontFamily: "Inter_400Regular", fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 2 },
  promoCard: { overflow: "hidden", borderRadius: 20, padding: 24, backgroundColor: "rgba(212,175,55,0.04)", borderWidth: 0.5, borderColor: "rgba(212,175,55,0.12)" },
  promoGlow: { position: "absolute", right: -40, top: -40, width: 120, height: 120, borderRadius: 60, backgroundColor: "rgba(212,175,55,0.08)" },
  promoGlow2: { position: "absolute", left: -30, bottom: -30, width: 80, height: 80, borderRadius: 40, backgroundColor: "rgba(212,175,55,0.05)" },
  promoInner: { position: "relative", zIndex: 1 },
  promoIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: "rgba(212,175,55,0.1)", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  promoTitle: { fontFamily: "NotoSerif_500Medium", fontSize: 22, color: "#fff", marginBottom: 6 },
  promoDesc: { fontFamily: "Inter_400Regular", fontSize: 14, color: "rgba(255,255,255,0.5)", lineHeight: 20, marginBottom: 20 },
  promoBtn: { backgroundColor: Colors.primaryContainer, paddingVertical: 14, paddingHorizontal: 24, borderRadius: 999, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  promoBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 12, letterSpacing: 1.5, color: Colors.background },
  permCard: { flexDirection: "row", alignItems: "center", gap: 16, padding: 16, borderRadius: 12 },
  permTitle: { fontFamily: "Inter_500Medium", fontSize: 16, color: "#fff" },
  permSub: { fontFamily: "Inter_400Regular", fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 2 },
});
