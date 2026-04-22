/**
 * Adhan Gallery Screen - Muezzin voice selection & volume control
 * Now uses real adhan audio files from the catalog
 */
import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { Colors } from "@/constants/Theme";
import { usePrayerSettingsStore } from "@/stores";
import { ADHAN_CATALOG, playAdhan, stopAdhan, setAdhanVolume as setVolume } from "@/services/audioService";

export default function GalleryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { adhanVolume, setAdhanVolume, selectedAdhan, setSelectedAdhan } = usePrayerSettingsStore();
  const [playing, setPlaying] = useState<string | null>(null);

  // Stop playback when leaving screen
  useEffect(() => {
    return () => {
      stopAdhan();
    };
  }, []);

  const togglePlay = async (id: string) => {
    if (playing === id) {
      await stopAdhan();
      setPlaying(null);
    } else {
      setPlaying(id);
      await playAdhan(id);
      // Auto-clear playing state after a delay (adhan will stop on its own)
      setTimeout(() => setPlaying(null), 60000);
    }
  };

  const selectAdhan = (id: string) => {
    setSelectedAdhan(id);
  };

  const activeEntry = ADHAN_CATALOG.find((a) => a.id === selectedAdhan) ?? ADHAN_CATALOG[0];

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <View style={s.header}>
        <View style={s.headerLeft}>
          <Pressable onPress={() => { stopAdhan(); router.back(); }}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.primaryContainer} />
          </Pressable>
          <Text style={s.headerTitle}>ZENITH</Text>
        </View>
        <MaterialCommunityIcons name="bell-outline" size={24} color={Colors.primaryContainer} />
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Title */}
        <Text style={s.title}>Adhan Gallery</Text>
        <Text style={s.subtitle}>Choose a voice for your daily calls to prayer.</Text>

        {/* Currently Active - Featured Card */}
        <View style={s.featured}>
          <View style={s.featuredGlow} />
          <View style={s.featuredContent}>
            <View style={{ flex: 1 }}>
              <Text style={s.featuredLabel}>CURRENTLY ACTIVE</Text>
              <Text style={s.featuredName}>{activeEntry.name}</Text>
              <Text style={s.featuredSub}>{activeEntry.muezzin} · {activeEntry.origin}</Text>
            </View>
            <Pressable onPress={() => togglePlay(activeEntry.id)} style={s.playBtn}>
              <MaterialCommunityIcons
                name={playing === activeEntry.id ? "pause" : "play"}
                size={24}
                color={Colors.background}
              />
            </Pressable>
          </View>
          {/* Progress bar */}
          <View style={s.progressTrack}>
            <View style={[s.progressFill, { width: playing === activeEntry.id ? "33%" : "0%" }]} />
          </View>
        </View>

        {/* Sound List */}
        <View style={s.list}>
          {ADHAN_CATALOG.filter((a) => a.id !== selectedAdhan).map((sound) => (
            <Pressable
              key={sound.id}
              onPress={() => selectAdhan(sound.id)}
              style={s.soundRow}
            >
              <View style={s.soundLeft}>
                <View style={s.soundIcon}>
                  <MaterialCommunityIcons name="mosque" size={18} color="rgba(212,175,55,0.5)" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.soundName}>{sound.name}</Text>
                  <Text style={s.soundSub}>{sound.muezzin} · {sound.origin}</Text>
                </View>
              </View>
              <Pressable onPress={() => togglePlay(sound.id)} hitSlop={8}>
                <MaterialCommunityIcons
                  name={playing === sound.id ? "pause-circle" : "play-circle-outline"}
                  size={28}
                  color={playing === sound.id ? Colors.primaryFixedDim : "rgba(255,255,255,0.25)"}
                />
              </Pressable>
            </Pressable>
          ))}
        </View>

        {/* Volume Control */}
        <View style={s.volumeCard}>
          <View style={s.volumeHeader}>
            <View style={s.volumeLeft}>
              <MaterialCommunityIcons name="volume-high" size={20} color={Colors.primaryContainer} />
              <Text style={s.volumeLabel}>MAIN ADHAN VOLUME</Text>
            </View>
            <Text style={s.volumeValue}>{adhanVolume}%</Text>
          </View>
          <Slider
            style={s.volumeSlider}
            minimumValue={0}
            maximumValue={100}
            step={5}
            value={adhanVolume}
            onValueChange={(val: number) => {
              setAdhanVolume(val);
              setVolume(val);
            }}
            minimumTrackTintColor={Colors.primaryContainer}
            maximumTrackTintColor="rgba(255,255,255,0.1)"
            thumbTintColor={Colors.primaryContainer}
          />
          <Text style={s.volumeHint}>INDEPENDENT OF DEVICE SYSTEM VOLUME</Text>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24, height: 56, borderBottomWidth: 0.5, borderBottomColor: "rgba(255,255,255,0.06)" },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 16 },
  headerTitle: { fontFamily: "NotoSerif_600SemiBold", fontSize: 20, color: Colors.primaryContainer, letterSpacing: 4 },
  scroll: { paddingHorizontal: 24, paddingTop: 32 },
  title: { fontFamily: "NotoSerif_600SemiBold", fontSize: 28, color: Colors.onSurface, marginBottom: 8 },
  subtitle: { fontFamily: "Inter_400Regular", fontSize: 15, color: "rgba(255,255,255,0.45)", marginBottom: 32 },
  featured: { backgroundColor: "rgba(212,175,55,0.04)", borderWidth: 0.5, borderColor: "rgba(212,175,55,0.12)", borderRadius: 20, padding: 20, marginBottom: 24, overflow: "hidden" },
  featuredGlow: { position: "absolute", top: -40, right: -40, width: 120, height: 120, borderRadius: 60, backgroundColor: "rgba(212,175,55,0.06)" },
  featuredContent: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  featuredLabel: { fontFamily: "Inter_500Medium", fontSize: 10, letterSpacing: 2, color: "rgba(212,175,55,0.6)", marginBottom: 6 },
  featuredName: { fontFamily: "NotoSerif_500Medium", fontSize: 22, color: Colors.onSurface },
  featuredSub: { fontFamily: "Inter_400Regular", fontSize: 13, color: "rgba(255,255,255,0.4)", marginTop: 4 },
  playBtn: { width: 48, height: 48, borderRadius: 999, backgroundColor: Colors.primaryContainer, alignItems: "center", justifyContent: "center" },
  progressTrack: { height: 3, backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 2, overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: Colors.primaryContainer, borderRadius: 2 },
  list: { gap: 6, marginBottom: 32 },
  soundRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, paddingHorizontal: 16, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.02)", borderWidth: 0.5, borderColor: "rgba(255,255,255,0.04)" },
  soundLeft: { flexDirection: "row", alignItems: "center", gap: 14, flex: 1 },
  soundIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: "rgba(212,175,55,0.06)", alignItems: "center", justifyContent: "center" },
  soundName: { fontFamily: "NotoSerif_500Medium", fontSize: 16, color: "rgba(224,227,229,0.85)" },
  soundSub: { fontFamily: "Inter_400Regular", fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 2 },
  volumeCard: { backgroundColor: "rgba(255,255,255,0.02)", borderWidth: 0.5, borderColor: "rgba(255,255,255,0.05)", borderRadius: 16, padding: 20 },
  volumeHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  volumeLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  volumeLabel: { fontFamily: "Inter_500Medium", fontSize: 11, letterSpacing: 1.5, color: "rgba(255,255,255,0.6)" },
  volumeValue: { fontFamily: "Inter_500Medium", fontSize: 18, color: Colors.primaryFixedDim },
  volumeSlider: { width: "100%", height: 4 },
  volumeHint: { fontFamily: "Inter_400Regular", fontSize: 10, letterSpacing: 2, color: "rgba(255,255,255,0.2)", textAlign: "center", marginTop: 16, textTransform: "uppercase" },
});
