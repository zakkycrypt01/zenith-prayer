/**
 * GlassCard - The core glassmorphic container component
 * Matches the Sajdah design system's glass treatment
 */
import React from "react";
import { View, ViewStyle, StyleSheet } from "react-native";

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  className?: string;
  glow?: boolean;
  active?: boolean;
}

export function GlassCard({
  children,
  style,
  className = "",
  glow = false,
  active = false,
}: GlassCardProps) {
  return (
    <View
      style={[
        styles.card,
        glow && styles.glow,
        active && styles.active,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    borderWidth: 0.5,
    borderColor: "rgba(255, 255, 255, 0.06)",
    borderRadius: 16,
  },
  glow: {
    borderColor: "rgba(212, 175, 55, 0.12)",
    shadowColor: "#D4AF37",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 4,
  },
  active: {
    borderColor: "rgba(212, 175, 55, 0.15)",
    backgroundColor: "rgba(212, 175, 55, 0.04)",
    shadowColor: "#D4AF37",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
});
