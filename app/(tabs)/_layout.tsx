import { Tabs } from "expo-router";
import { View, Text, StyleSheet, Platform } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/Theme";

function TabIcon({
  name,
  label,
  focused,
}: {
  name: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  focused: boolean;
}) {
  return (
    <View style={styles.tabItem}>
      <MaterialCommunityIcons
        name={name}
        size={22}
        color={focused ? Colors.primaryContainer : "rgba(255,255,255,0.35)"}
      />
      <Text
        style={[
          styles.tabLabel,
          focused && styles.activeLabel,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
        tabBarActiveTintColor: Colors.primaryContainer,
        tabBarInactiveTintColor: "rgba(255,255,255,0.35)",
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={focused ? "home" : "home-outline"}
              label="HOME"
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="qibla"
        options={{
          title: "Qibla",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={focused ? "compass" : "compass-outline"}
              label="QIBLA"
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={focused ? "cog" : "cog-outline"}
              label="SETTINGS"
              focused={focused}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "rgba(16, 20, 21, 0.95)",
    borderTopWidth: 0.5,
    borderTopColor: "rgba(255,255,255,0.06)",
    height: Platform.OS === "android" ? 64 : 84,
    paddingTop: 8,
    paddingBottom: Platform.OS === "android" ? 8 : 28,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 0,
    shadowOpacity: 0,
  },
  tabBarItem: {
    paddingTop: 0,
    paddingBottom: 0,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    minWidth: 60,
  },
  tabLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    color: "rgba(255,255,255,0.35)",
  },
  activeLabel: {
    color: Colors.primaryContainer,
  },
});
