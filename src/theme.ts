import { StyleSheet } from "react-native";

export const colors = {
  blue: "#0038C9",
  blueDark: "#002AA8",
  blueSoft: "#EAF0FF",
  ink: "#09142E",
  muted: "#66708A",
  line: "#E5EAF4",
  surface: "#FFFFFF",
  page: "#F6F8FC",
  danger: "#F04438",
  success: "#17B26A",
  warning: "#F79009",
  slate: "#26324D"
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  round: 999
};

export const shadow = StyleSheet.create({
  soft: {
    shadowColor: "#0A1D48",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 6
  }
});

