/**
 * Reminder Settings Screen - Per-prayer offset & sound config
 * Presented as a modal bottom sheet
 */
import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, Switch } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { Colors, PRAYER_DISPLAY_NAMES } from "@/constants/Theme";
import type { PrayerName } from "@/constants/Theme";
import { usePrayerSettingsStore, useLocationStore } from "@/stores";
import { formatPrayerTime, getPrayerTimesForDay } from "@/services/prayerService";
import { ADHAN_CATALOG } from "@/services/audioService";

export default function ReminderScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ prayer?: string }>();
  const prayerName = (params.prayer as PrayerName) ?? "asr";
  const displayName = PRAYER_DISPLAY_NAMES[prayerName] ?? "Prayer";

  const { reminders, setReminder, calculationMethod, madhab } = usePrayerSettingsStore();
  const { latitude, longitude } = useLocationStore();
  const config = reminders[prayerName];

  const [enabled, setEnabled] = useState(config.enabled);
  const [offset, setOffset] = useState(config.offsetMinutes);
  const [soundId, setSoundId] = useState(config.soundId);
  const [showSoundList, setShowSoundList] = useState(false);

  // Get actual prayer time for display
  const prayerData = getPrayerTimesForDay(new Date(), latitude, longitude, calculationMethod, madhab);
  const prayerEntry = prayerData.prayers.find((p) => p.name === prayerName);
  const prayerTime = prayerEntry ? formatPrayerTime(prayerEntry.time) : "--:--";

  // Calculate alarm time (prayer time minus offset)
  const alarmDate = prayerEntry ? new Date(prayerEntry.time.getTime() - offset * 60000) : null;
  const alarmTime = alarmDate ? formatPrayerTime(alarmDate) : "--:--";

  const handleSave = () => {
    setReminder(prayerName, { enabled, offsetMinutes: offset, soundId });
    router.back();
  };

  const activeAdhan = ADHAN_CATALOG.find((a) => a.id === soundId) ?? ADHAN_CATALOG[0];

  return (
    <View style={[s.root, { paddingBottom: insets.bottom + 16 }]}>
      {/* Handle */}
      <View style={s.handle} />

      {/* Header */}
      <View style={s.header}>
        <View style={s.headerTop}>
          <View style={s.headerIcon}>
            <MaterialCommunityIcons name="bell-ring-outline" size={18} color="rgba(212,175,55,0.7)" />
          </View>
          <Switch
            value={enabled}
            onValueChange={setEnabled}
            trackColor={{ false: "rgba(255,255,255,0.08)", true: Colors.secondary }}
            thumbColor="#fff"
          />
        </View>
        <Text style={s.title}>{displayName}</Text>
        <Text style={s.subtitle}>Configure notification timing</Text>
      </View>

      {/* Time Comparison */}
      <View style={s.timeCard}>
        <View style={s.timeRow}>
          {/* Prayer Time */}
          <View style={s.timeCol}>
            <Text style={s.timeLabel}>PRAYER</Text>
            <Text style={s.timeValue}>{prayerTime}</Text>
          </View>

          {/* Arrow with offset badge */}
          <View style={s.arrowWrap}>
            <View style={s.arrowLine} />
            <View style={s.offsetBadge}>
              <Text style={s.offsetBadgeText}>-{offset}m</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={16} color="rgba(212,175,55,0.4)" />
          </View>

          {/* Alarm Time */}
          <View style={[s.timeCol, s.alarmCol]}>
            <Text style={[s.timeLabel, { color: "rgba(212,175,55,0.6)" }]}>ALARM</Text>
            <Text style={[s.timeValue, { color: Colors.primaryFixedDim }]}>{alarmTime}</Text>
          </View>
        </View>
      </View>

      {/* Offset Slider */}
      <View style={s.sliderSection}>
        <View style={s.sliderHeader}>
          <Text style={s.sliderTitle}>Reminder offset</Text>
          <View style={s.sliderValueBadge}>
            <Text style={s.sliderValueText}>
              {offset === 0 ? "On time" : `${offset} min before`}
            </Text>
          </View>
        </View>
        <Slider
          style={s.slider}
          minimumValue={0}
          maximumValue={60}
          step={5}
          value={offset}
          onValueChange={setOffset}
          minimumTrackTintColor={Colors.primaryContainer}
          maximumTrackTintColor="rgba(255,255,255,0.06)"
          thumbTintColor={Colors.primaryContainer}
        />
        <View style={s.sliderLabels}>
          <Text style={s.sliderLabel}>0m</Text>
          <Text style={s.sliderLabel}>15m</Text>
          <Text style={s.sliderLabel}>30m</Text>
          <Text style={s.sliderLabel}>45m</Text>
          <Text style={s.sliderLabel}>60m</Text>
        </View>
      </View>

      {/* Sound Selection Dropdown */}
      <View style={s.soundSection}>
        <Pressable onPress={() => setShowSoundList(!showSoundList)} style={s.soundCard}>
          <View style={s.soundLeft}>
            <View style={s.soundIcon}>
              <MaterialCommunityIcons name="music-note-eighth" size={16} color="rgba(212,175,55,0.6)" />
            </View>
            <View>
              <Text style={s.soundName}>{activeAdhan.name}</Text>
              <Text style={s.soundSub}>{activeAdhan.muezzin}</Text>
            </View>
          </View>
          <MaterialCommunityIcons name={showSoundList ? "chevron-up" : "chevron-down"} size={20} color="rgba(255,255,255,0.2)" />
        </Pressable>

        {showSoundList && (
          <View style={s.soundList}>
            {ADHAN_CATALOG.map((adhan) => {
              const isSelected = adhan.id === soundId;
              return (
                <Pressable
                  key={adhan.id}
                  style={[s.soundItem, isSelected && s.soundItemActive]}
                  onPress={() => {
                    setSoundId(adhan.id);
                    setShowSoundList(false);
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[s.soundItemName, isSelected && s.soundItemNameActive]}>{adhan.name}</Text>
                    <Text style={[s.soundItemSub, isSelected && s.soundItemSubActive]}>{adhan.muezzin}</Text>
                  </View>
                  {isSelected && <MaterialCommunityIcons name="check" size={18} color={Colors.primaryFixedDim} />}
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      {/* Spacer */}
      {/* Spacer / Scrollable Area Fix (since list can get tall) */}
      <View style={{ flex: showSoundList ? 0 : 1, minHeight: showSoundList ? 24 : 0 }} />

      {/* Actions */}
      <View style={s.actions}>
        <Pressable onPress={() => router.back()} style={s.dismissBtn}>
          <Text style={s.dismissText}>Cancel</Text>
        </Pressable>
        <Pressable onPress={handleSave} style={s.saveBtn}>
          <MaterialCommunityIcons name="check" size={18} color={Colors.background} />
          <Text style={s.saveText}>Save</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 28,
  },

  // Header
  header: {
    marginBottom: 28,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(212,175,55,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: "NotoSerif_600SemiBold",
    fontSize: 28,
    color: Colors.onSurface,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.35)",
  },

  // Time Card
  timeCard: {
    backgroundColor: "rgba(255,255,255,0.02)",
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.05)",
    borderRadius: 20,
    padding: 24,
    marginBottom: 28,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  timeCol: {
    alignItems: "center",
    flex: 1,
  },
  alarmCol: {
    backgroundColor: "rgba(212,175,55,0.04)",
    borderRadius: 14,
    paddingVertical: 14,
    marginLeft: 4,
  },
  timeLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 9,
    letterSpacing: 2,
    color: "rgba(255,255,255,0.3)",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  timeValue: {
    fontFamily: "Inter_400Regular",
    fontSize: 22,
    color: "rgba(255,255,255,0.6)",
  },
  arrowWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
  },
  arrowLine: {
    width: 20,
    height: 0.5,
    backgroundColor: "rgba(212,175,55,0.2)",
  },
  offsetBadge: {
    backgroundColor: "rgba(212,175,55,0.08)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  offsetBadgeText: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    color: "rgba(212,175,55,0.6)",
  },

  // Slider
  sliderSection: {
    marginBottom: 24,
  },
  sliderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sliderTitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: "rgba(255,255,255,0.6)",
  },
  sliderValueBadge: {
    backgroundColor: "rgba(212,175,55,0.08)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  sliderValueText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: Colors.primaryFixedDim,
  },
  slider: {
    width: "100%",
    height: 40,
  },
  sliderLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginTop: 4,
  },
  sliderLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    color: "rgba(255,255,255,0.15)",
  },

  // Sound Card
  soundSection: {
    marginBottom: 16,
  },
  soundCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.02)",
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.04)",
    borderRadius: 16,
    padding: 16,
  },
  soundLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  soundIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "rgba(212,175,55,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  soundName: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: "rgba(224,227,229,0.9)",
    marginBottom: 2,
  },
  soundSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.4)",
  },
  soundList: {
    marginTop: 8,
    backgroundColor: "rgba(255,255,255,0.015)",
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.04)",
    borderRadius: 16,
    padding: 8,
  },
  soundItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  soundItemActive: {
    backgroundColor: "rgba(212,175,55,0.05)",
  },
  soundItemName: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
  },
  soundItemNameActive: {
    color: Colors.primaryFixedDim,
  },
  soundItemSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.3)",
    marginTop: 2,
  },
  soundItemSubActive: {
    color: "rgba(212,175,55,0.5)",
  },

  // Actions
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  dismissBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
  },
  dismissText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: "rgba(255,255,255,0.5)",
  },
  saveBtn: {
    flex: 2,
    paddingVertical: 16,
    borderRadius: 999,
    backgroundColor: Colors.primaryContainer,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saveText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.background,
  },
});
