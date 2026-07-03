import { createElement, FormEvent, useState, type CSSProperties } from "react";
import { Alert, Platform, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { AppButton } from "@/components/AppButton";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { TextField } from "@/components/TextField";
import { sendOtp } from "@/services/auth";
import { colors, spacing } from "@/theme";

export default function EmailScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  async function handleSend(nextEmail = email) {
    const destination = nextEmail.trim();
    setNotice("");

    if (!destination.includes("@")) {
      setNotice("Enter a valid email address.");
      Alert.alert("Email needed", "Enter a valid email address to receive a verification code.");
      return;
    }

    setLoading(true);
    const { error } = await sendOtp("email", destination);
    setLoading(false);
    if (error) {
      setNotice(error.message);
      Alert.alert("Could not send code", error.message);
      return;
    }
    router.push({ pathname: "/(auth)/verify", params: { channel: "email", destination } });
  }

  if (Platform.OS === "web") {
    function handleWebSubmit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();
      const form = event.currentTarget;
      const formEmail = new FormData(form).get("email");
      void handleSend(String(formEmail ?? ""));
    }

    return (
      <Screen>
        <Header title="" />
        <View style={styles.content}>
          <View style={styles.copy}>
            <Text style={styles.title}>Enter your email address</Text>
            <Text style={styles.subtitle}>We will send you a verification code</Text>
          </View>
          {createElement(
            "form",
            { onSubmit: handleWebSubmit, style: webStyles.form },
            createElement("label", { style: webStyles.label, htmlFor: "gardas-email" }, "Email"),
            createElement("input", {
              autoCapitalize: "none",
              autoComplete: "email",
              id: "gardas-email",
              name: "email",
              onChange: (event) => setEmail(event.currentTarget.value),
              placeholder: "example@gardas.app",
              style: webStyles.input,
              type: "email",
              value: email
            }),
            notice ? createElement("p", { style: webStyles.notice }, notice) : null,
            createElement("button", { disabled: loading, style: webStyles.button, type: "submit" }, loading ? "Sending..." : "Send Code")
          )}
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <Header title="" />
      <View style={styles.content}>
        <View style={styles.copy}>
          <Text style={styles.title}>Enter your email address</Text>
          <Text style={styles.subtitle}>We will send you a verification code</Text>
        </View>
        <TextField label="Email" placeholder="example@gardas.app" keyboardType="email-address" value={email} onChangeText={setEmail} />
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
        <AppButton title="Send Code" loading={loading} onPress={handleSend} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: 54,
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
  notice: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: "700"
  }
});

const webStyles: Record<string, CSSProperties> = {
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 12
  },
  label: {
    color: colors.slate,
    fontSize: 13,
    fontWeight: 700
  },
  input: {
    width: "100%",
    height: 54,
    border: `1px solid ${colors.line}`,
    borderRadius: 8,
    color: colors.ink,
    fontSize: 15,
    fontWeight: 600,
    padding: "0 16px",
    outlineColor: colors.blue
  },
  notice: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: 700,
    margin: 0
  },
  button: {
    width: "100%",
    height: 56,
    border: 0,
    borderRadius: 8,
    backgroundColor: colors.blue,
    color: colors.surface,
    cursor: "pointer",
    fontSize: 15,
    fontWeight: 700
  }
};
