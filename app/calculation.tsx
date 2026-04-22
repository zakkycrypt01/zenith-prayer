/**
 * Calculation Settings - Standalone route (redirects to settings tab)
 */
import { Redirect } from "expo-router";

export default function CalculationScreen() {
  return <Redirect href="/(tabs)/settings" />;
}
