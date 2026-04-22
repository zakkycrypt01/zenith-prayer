/**
 * Dashboard / Home Screen
 * The main prayer times screen with countdown ring, prayer list, and daily verse
 */
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors } from "@/constants/Theme";
import { GlassCard } from "@/components/ui/GlassCard";
import { CountdownRing } from "@/components/ui/CountdownRing";
import { PrayerRow } from "@/components/ui/PrayerRow";
import {
  getPrayerTimesForDay,
  formatTimeRemaining,
  formatPrayerTime,
  calculateProgress,
} from "@/services/prayerService";
import { useLocationStore, usePrayerSettingsStore } from "@/stores";
import type { PrayerName } from "@/constants/Theme";

const HIJRI_MONTHS = [
  "Muharram",
  "Safar",
  "Rabi al-Awwal",
  "Rabi al-Thani",
  "Jumada al-Ula",
  "Jumada al-Thani",
  "Rajab",
  "Sha'ban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qi'dah",
  "Dhu al-Hijjah",
];

import { CURATED_VERSES } from "@/constants/Verses";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [now, setNow] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  const { latitude, longitude, cityName, countryName } = useLocationStore();
  const { calculationMethod, madhab, reminders } = usePrayerSettingsStore();

  const [dynamicVerse, setDynamicVerse] = useState(CURATED_VERSES[0]);

  // Update every second for countdown
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch a dynamic random verse on mount, and then every 2 minutes
  useEffect(() => {
    const fetchRandomVerse = async () => {
      try {
        const res = await fetch("https://api.alquran.cloud/v1/ayah/random/en.asad");
        const json = await res.json();
        if (json.code === 200 && json.data) {
          // If the ayah is extremely long, fallback to a curated one to save UI space
          if (json.data.text.length < 200) {
            setDynamicVerse({
              text: `"${json.data.text}"`,
              source: `${json.data.surah.englishName} ${json.data.surah.number}:${json.data.numberInSurah}`,
            });
            return;
          }
        }
      } catch (e) {
        console.warn("[Zenith] Could not fetch dynamic verse, using fallback");
      }
      
      // Fallback: pick a random curated verse
      const randomIdx = Math.floor(Math.random() * CURATED_VERSES.length);
      setDynamicVerse(CURATED_VERSES[randomIdx]);
    };

    fetchRandomVerse();
    
    // Refresh the verse every 2 minutes (120,000 ms)
    const verseInterval = setInterval(fetchRandomVerse, 120000);
    return () => clearInterval(verseInterval);
  }, []);

  const prayerData = getPrayerTimesForDay(
    now,
    latitude,
    longitude,
    calculationMethod,
    madhab
  );

  const progress = calculateProgress(
    prayerData.currentPrayer
      ? prayerData.prayers.find((p) => p.name === prayerData.currentPrayer)
          ?.time
      : undefined,
    prayerData.nextPrayerTime,
    now
  );

  const nextPrayerEntry = prayerData.prayers.find(
    (p) => p.name === prayerData.nextPrayer
  );

  // Format date
  const dayNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const dateStr = `${dayNames[now.getDay()]}, ${now.getDate()} ${
    monthNames[now.getMonth()]
  }`;

  // Simple Hijri date approximation
  const hijriDay = ((now.getDate() + 14) % 30) + 1;
  const hijriMonth = HIJRI_MONTHS[(now.getMonth() + 6) % 12];
  const hijriYear = 1447;
  const hijriStr = `${hijriDay} ${hijriMonth.toUpperCase()} ${hijriYear}`;

  // Dynamic verse is handled via state (dynamicVerse)

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setNow(new Date());
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ width: 24 }} />
        <Text style={styles.headerTitle}>ZENITH</Text>
        <Pressable
          style={styles.headerButton}
          onPress={() => router.push("/gallery")}
        >
          <MaterialCommunityIcons
            name="bell-ring-outline"
            size={24}
            color={Colors.primaryContainer}
          />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Date & Location */}
        <View style={styles.dateSection}>
          <View style={styles.locationRow}>
            <MaterialCommunityIcons
              name="map-marker"
              size={16}
              color={Colors.outline}
            />
            <Text style={styles.locationText}>
              {cityName.toUpperCase()}, {countryName.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.dateText}>{dateStr}</Text>
          <Text style={styles.hijriText}>{hijriStr}</Text>
        </View>

        {/* Hero Countdown */}
        <View style={styles.heroCard}>
          {/* Background glow decorations */}
          <View style={styles.heroGlow} />
          <View style={styles.heroGlow2} />

          <Text style={styles.nextPrayerLabel}>NEXT PRAYER</Text>
          <Text style={styles.nextPrayerName}>
            {nextPrayerEntry?.displayName ?? "—"}
          </Text>

          <View style={styles.countdownContainer}>
            <CountdownRing
              progress={progress}
              timeText={formatTimeRemaining(prayerData.timeRemainingMs)}
              label="REMAINING"
            />
          </View>

          {/* Adhan toggle chip */}
          <Pressable style={styles.adhanChip}>
            <View style={styles.adhanDot} />
            <Text style={styles.adhanChipText}>Adhan Active</Text>
          </Pressable>
        </View>

        {/* Prayer List */}
        <View style={styles.listSection}>
          <Text style={styles.sectionLabel}>TODAY'S SCHEDULE</Text>
          <View style={styles.prayerList}>
            {prayerData.prayers.map((prayer) => (
              <PrayerRow
                key={prayer.name}
                name={prayer.displayName}
                subtitle={prayer.subtitle}
                time={formatPrayerTime(prayer.time)}
                isActive={prayer.name === prayerData.nextPrayer}
                notificationEnabled={
                  reminders[prayer.name]?.enabled ?? true
                }
                onPress={() =>
                  router.push(`/reminder?prayer=${prayer.name}`)
                }
                onNotificationPress={() =>
                  router.push(`/reminder?prayer=${prayer.name}`)
                }
              />
            ))}
          </View>
        </View>

        {/* Dynamic Verse */}
        <GlassCard style={styles.verseCard}>
          <Text style={styles.verseText}>{dynamicVerse.text}</Text>
          <Text style={styles.verseSource}>{dynamicVerse.source}</Text>
        </GlassCard>

        {/* Bottom spacer for tab bar */}
        <View style={{ height: 80 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    height: 56,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
    backgroundColor: "rgba(5, 10, 15, 0.5)",
  },
  headerButton: {
    padding: 4,
  },
  headerTitle: {
    fontFamily: "NotoSerif_600SemiBold",
    fontSize: 20,
    color: Colors.primaryContainer,
    textTransform: "uppercase",
    letterSpacing: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  dateSection: {
    alignItems: "center",
    marginBottom: 48,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  locationText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 1.2,
    color: Colors.outline,
  },
  dateText: {
    fontFamily: "NotoSerif_500Medium",
    fontSize: 20,
    lineHeight: 28,
    color: Colors.onSurface,
  },
  hijriText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 1.2,
    color: `${Colors.primaryContainer}CC`,
    marginTop: 4,
  },
  heroCard: {
    padding: 32,
    paddingTop: 28,
    alignItems: "center",
    marginBottom: 32,
    overflow: "hidden",
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.02)",
    borderWidth: 0.5,
    borderColor: "rgba(212,175,55,0.08)",
  },
  heroGlow: {
    position: "absolute",
    top: -80,
    right: -80,
    width: 200,
    height: 200,
    backgroundColor: "rgba(212,175,55,0.04)",
    borderRadius: 999,
  },
  heroGlow2: {
    position: "absolute",
    bottom: -60,
    left: -60,
    width: 160,
    height: 160,
    backgroundColor: "rgba(212,175,55,0.02)",
    borderRadius: 999,
  },
  nextPrayerLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    letterSpacing: 2.5,
    color: "rgba(212,175,55,0.5)",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  nextPrayerName: {
    fontFamily: "NotoSerif_600SemiBold",
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.5,
    color: Colors.onSurface,
    marginBottom: 20,
  },
  countdownContainer: {
    marginBottom: 20,
  },
  adhanChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(212,175,55,0.06)",
  },
  adhanDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.secondary,
  },
  adhanChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    letterSpacing: 0.5,
    color: "rgba(212,175,55,0.7)",
  },
  listSection: {
    marginBottom: 32,
  },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1.5,
    color: "rgba(153,144,124,0.6)",
    textTransform: "uppercase",
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  prayerList: {
    gap: 8,
  },
  verseCard: {
    padding: 24,
    alignItems: "center",
    borderColor: `${Colors.primary}1A`,
  },
  verseText: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    lineHeight: 26,
    color: Colors.outline,
    textAlign: "center",
    fontStyle: "italic",
    opacity: 0.8,
  },
  verseSource: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    letterSpacing: 2,
    color: `${Colors.primary}66`,
    textTransform: "uppercase",
    marginTop: 16,
  },
});
