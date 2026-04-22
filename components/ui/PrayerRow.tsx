/**
 * PrayerRow - Individual prayer time entry in the daily schedule list
 * Features active state with gold accent bar
 */
import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/Theme";

interface PrayerRowProps {
  name: string;
  subtitle: string;
  time: string;
  isActive?: boolean;
  notificationEnabled?: boolean;
  onPress?: () => void;
  onNotificationPress?: () => void;
}

export function PrayerRow({
  name,
  subtitle,
  time,
  isActive = false,
  notificationEnabled = true,
  onPress,
  onNotificationPress,
}: PrayerRowProps) {
  return (
    <Pressable onPress={onPress}>
      <View style={[styles.card, isActive && styles.activeCard]}>
        {/* Active indicator bar */}
        {isActive && <View style={styles.activeBar} />}

        <View style={styles.content}>
          <View style={styles.left}>
            <View>
              <Text
                style={[
                  styles.name,
                  isActive && { color: Colors.primaryFixedDim },
                ]}
              >
                {name}
              </Text>
              <Text
                style={[
                  styles.subtitle,
                  isActive && { color: "rgba(212,175,55,0.5)" },
                ]}
              >
                {subtitle}
              </Text>
            </View>
          </View>

          <View style={styles.right}>
            <Text
              style={[
                styles.time,
                isActive && { color: Colors.onSurface },
              ]}
            >
              {time}
            </Text>
            <Pressable
              onPress={onNotificationPress}
              hitSlop={12}
            >
              <MaterialCommunityIcons
                name={
                  notificationEnabled
                    ? isActive
                      ? "bell-ring"
                      : "bell-outline"
                    : "bell-off-outline"
                }
                size={18}
                color={
                  isActive
                    ? Colors.primaryFixedDim
                    : notificationEnabled
                    ? "rgba(153,144,124,0.4)"
                    : "rgba(153,144,124,0.25)"
                }
              />
            </Pressable>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.02)",
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.04)",
  },
  activeCard: {
    backgroundColor: "rgba(212,175,55,0.05)",
    borderColor: "rgba(212,175,55,0.12)",
    paddingLeft: 28,
  },
  activeBar: {
    position: "absolute",
    left: 0,
    top: "50%",
    width: 4,
    height: 32,
    backgroundColor: Colors.primaryFixedDim,
    borderTopRightRadius: 999,
    borderBottomRightRadius: 999,
    transform: [{ translateY: -16 }],
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  name: {
    fontFamily: "NotoSerif_500Medium",
    fontSize: 18,
    lineHeight: 24,
    color: "rgba(224,227,229,0.7)",
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    letterSpacing: 0.8,
    color: "rgba(153,144,124,0.5)",
    marginTop: 2,
  },
  time: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: "rgba(224,227,229,0.5)",
  },
});
