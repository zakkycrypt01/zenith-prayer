/**
 * Manual Location Override Screen - City search & GPS lock
 */
import React, { useState } from "react";
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/Theme";
import { GlassCard } from "@/components/ui/GlassCard";
import { useLocationStore } from "@/stores";
import { getCurrentLocation } from "@/services/permissionService";

const RECENT_CITIES = [
  { name: "London", country: "United Kingdom", lat: 51.5074, lng: -0.1278 },
  { name: "Dubai", country: "United Arab Emirates", lat: 25.2048, lng: 55.2708 },
];

const SUGGESTED = ["New York", "Istanbul", "Medina", "Mecca", "Singapore", "Cairo"];

const CITY_COORDS: Record<string, { lat: number; lng: number; country: string }> = {
  "New York": { lat: 40.7128, lng: -74.006, country: "United States" },
  Istanbul: { lat: 41.0082, lng: 28.9784, country: "Turkey" },
  Medina: { lat: 24.4539, lng: 39.6142, country: "Saudi Arabia" },
  Mecca: { lat: 21.4225, lng: 39.8262, country: "Saudi Arabia" },
  Singapore: { lat: 1.3521, lng: 103.8198, country: "Singapore" },
  Cairo: { lat: 30.0444, lng: 31.2357, country: "Egypt" },
};

export default function LocationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const setLocation = useLocationStore((s) => s.setLocation);
  const [search, setSearch] = useState("");

  const handleGPS = async () => {
    const loc = await getCurrentLocation();
    if (loc) {
      setLocation({ ...loc, isManual: false });
      router.back();
    }
  };

  const selectCity = (name: string, country: string, lat: number, lng: number) => {
    setLocation({ latitude: lat, longitude: lng, cityName: name, countryName: country, isManual: true });
    router.back();
  };

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      {/* Background decorative glows */}
      <View style={s.bgGlow1} />
      <View style={s.bgGlow2} />

      <View style={s.header}>
        <View style={s.headerLeft}>
          <Pressable onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.primaryContainer} />
          </Pressable>
          <Text style={s.headerTitle}>ZENITH</Text>
        </View>
        <MaterialCommunityIcons name="dots-vertical" size={24} color="rgba(255,255,255,0.4)" />
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Search */}
        <View style={s.searchWrap}>
          <MaterialCommunityIcons name="magnify" size={20} color="rgba(255,255,255,0.3)" style={s.searchIcon} />
          <TextInput
            style={s.searchInput}
            placeholder="Search city..."
            placeholderTextColor="rgba(255,255,255,0.2)"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* GPS Lock */}
        <Pressable onPress={handleGPS} style={s.gpsBtn}>
          <View style={s.gpsLeft}>
            <MaterialCommunityIcons name="map-marker" size={20} color={Colors.primaryContainer} />
            <Text style={s.gpsText}>Lock current location</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="rgba(255,255,255,0.2)" />
        </Pressable>

        {/* Recently Searched */}
        <View style={s.section}>
          <View style={s.sectionHead}>
            <Text style={s.sectionLabel}>RECENTLY SEARCHED</Text>
            <Pressable><Text style={s.clearBtn}>CLEAR</Text></Pressable>
          </View>
          {RECENT_CITIES.map((city) => (
            <Pressable
              key={city.name}
              onPress={() => selectCity(city.name, city.country, city.lat, city.lng)}
            >
              <GlassCard style={s.cityCard}>
                <View>
                  <Text style={s.cityName}>{city.name}</Text>
                  <Text style={s.cityCountry}>{city.country}</Text>
                </View>
                <MaterialCommunityIcons name="history" size={20} color="rgba(255,255,255,0.2)" />
              </GlassCard>
            </Pressable>
          ))}
        </View>

        {/* Suggested Cities */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>SUGGESTED CITIES</Text>
          <View style={s.chips}>
            {SUGGESTED.map((city) => (
              <Pressable
                key={city}
                onPress={() => {
                  const c = CITY_COORDS[city];
                  if (c) selectCity(city, c.country, c.lat, c.lng);
                }}
                style={s.chip}
              >
                <Text style={s.chipText}>{city}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Divider */}
        <View style={s.divider} />
        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  bgGlow1: { position: "absolute", top: "-25%", right: "-25%", width: 600, height: 600, borderRadius: 300, backgroundColor: `${Colors.primaryContainer}0D`, zIndex: -1 },
  bgGlow2: { position: "absolute", bottom: "-25%", left: "-25%", width: 500, height: 500, borderRadius: 250, backgroundColor: "rgba(0,165,114,0.05)", zIndex: -1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24, height: 56, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)" },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 16 },
  headerTitle: { fontFamily: "NotoSerif_600SemiBold", fontSize: 20, color: Colors.primaryContainer, letterSpacing: 4 },
  scroll: { paddingHorizontal: 24, paddingTop: 24 },
  searchWrap: { position: "relative", marginBottom: 16 },
  searchIcon: { position: "absolute", left: 16, top: 18, zIndex: 1 },
  searchInput: { backgroundColor: Colors.surfaceContainerLow, borderWidth: 1, borderColor: "rgba(255,255,255,0.05)", borderRadius: 999, paddingVertical: 16, paddingLeft: 48, paddingRight: 24, fontFamily: "Inter_400Regular", fontSize: 16, color: Colors.onSurface },
  gpsBtn: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 16, paddingHorizontal: 24, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.03)", borderWidth: 1, borderColor: "rgba(255,255,255,0.05)", marginBottom: 32 },
  gpsLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  gpsText: { fontFamily: "Inter_400Regular", fontSize: 16, color: Colors.onSurface },
  section: { marginBottom: 48 },
  sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24, paddingHorizontal: 8 },
  sectionLabel: { fontFamily: "Inter_600SemiBold", fontSize: 12, letterSpacing: 2, color: "rgba(255,255,255,0.4)", textTransform: "uppercase" },
  clearBtn: { fontFamily: "Inter_600SemiBold", fontSize: 10, letterSpacing: 2, color: Colors.primaryContainer, textTransform: "uppercase" },
  cityCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, borderRadius: 12, marginBottom: 8 },
  cityName: { fontFamily: "NotoSerif_500Medium", fontSize: 20, color: Colors.onSurface },
  cityCountry: { fontFamily: "Inter_400Regular", fontSize: 12, color: "rgba(255,255,255,0.3)", letterSpacing: 1, textTransform: "uppercase", marginTop: 2 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 8 },
  chip: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  chipText: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.onSurface },
  divider: { width: 64, height: 2, backgroundColor: "rgba(212,175,55,0.2)", borderRadius: 1, alignSelf: "center", marginTop: 48 },
});
