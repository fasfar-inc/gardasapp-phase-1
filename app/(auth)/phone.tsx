import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { ChevronDown } from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { AppButton } from "@/components/AppButton";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { TextField } from "@/components/TextField";
import { countries } from "@/data/countries";
import { sendOtp } from "@/services/auth";
import { colors, radius, spacing } from "@/theme";

export default function PhoneScreen() {
  const params = useLocalSearchParams<{ country?: string }>();
  const selected = countries.find((country) => country.code === params.country) ?? countries[0];
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const destination = `${selected.dialCode}${phone.replace(/\D/g, "")}`;

  async function handleSend() {
    if (phone.replace(/\D/g, "").length < 7) {
      Alert.alert("Phone number needed", "Enter a valid phone number to receive a verification code.");
      return;
    }

    setLoading(true);
    const { error } = await sendOtp("phone", destination);
    setLoading(false);
    if (error) {
      Alert.alert("Could not send code", error.message);
      return;
    }
    router.push({ pathname: "/(auth)/verify", params: { channel: "phone", destination } });
  }

  return (
    <Screen>
      <Header title="" />
      <View style={styles.content}>
        <View style={styles.copy}>
          <Text style={styles.title}>Enter your phone number</Text>
          <Text style={styles.subtitle}>We will send you a verification code</Text>
        </View>
        <View style={styles.form}>
          <Text style={styles.label}>Country</Text>
          <Pressable style={styles.country} onPress={() => router.push({ pathname: "/(auth)/country-select", params: { selected: selected.code } })}>
            <Text style={styles.countryText}>
              {selected.flag} {selected.name} ({selected.dialCode})
            </Text>
            <ChevronDown color={colors.ink} size={20} />
          </Pressable>
          <TextField label="Phone number" placeholder="5XX XXX XX XX" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
        </View>
        <AppButton title="Send Code" loading={loading} onPress={handleSend} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: 28,
    gap: spacing.xl
  },
  copy: {
    gap: spacing.sm
  },
  title: {
    color: colors.ink,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "900",
    maxWidth: 270
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600"
  },
  form: {
    gap: spacing.md
  },
  label: {
    color: colors.slate,
    fontSize: 13,
    fontWeight: "700"
  },
  country: {
    height: 54,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  countryText: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "700"
  }
});

