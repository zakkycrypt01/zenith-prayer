/**
 * CountdownRing - SVG circular progress ring for prayer countdown
 * Clean, modern design with thin elegant stroke
 */
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Stop } from "react-native-svg";
import { Colors } from "@/constants/Theme";

interface CountdownRingProps {
  size?: number;
  strokeWidth?: number;
  progress: number; // 0 to 1
  timeText: string;
  label: string;
}

export function CountdownRing({
  size = 180,
  strokeWidth = 1.5,
  progress,
  timeText,
  label,
}: CountdownRingProps) {
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg
        width={size}
        height={size}
        style={{ transform: [{ rotate: "-90deg" }] }}
      >
        <Defs>
          <LinearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={Colors.primaryFixedDim} stopOpacity="1" />
            <Stop offset="1" stopColor={Colors.primaryContainer} stopOpacity="0.4" />
          </LinearGradient>
        </Defs>
        {/* Background track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255, 255, 255, 0.04)"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress arc with gradient */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#ringGrad)"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </Svg>
      <View style={styles.inner}>
        <Text style={styles.timeText}>{timeText}</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  inner: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  timeText: {
    fontFamily: "Inter_300Light",
    fontSize: 44,
    lineHeight: 44,
    letterSpacing: -2,
    color: "rgba(224,227,229,0.9)",
  },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    letterSpacing: 2,
    color: "rgba(153,144,124,0.5)",
    textTransform: "uppercase",
    marginTop: 8,
  },
});
