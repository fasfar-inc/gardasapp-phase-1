import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Check } from "lucide-react-native";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { TextField } from "@/components/TextField";
import { countries } from "@/data/countries";
import { colors, spacing } from "@/theme";

export default function CountrySelectScreen() {
  const params = useLocalSearchParams<{ selected?: string }>();
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return countries.filter((country) => `${country.name} ${country.dialCode}`.toLowerCase().includes(normalized));
  }, [query]);

  return (
    <Screen>
      <Header title="Select country" />
      <TextField placeholder="Search country" value={query} onChangeText={setQuery} />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.code}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() => router.replace({ pathname: "/(auth)/phone", params: { country: item.code } })}
          >
            <Text style={styles.flag}>{item.flag}</Text>
            <View style={styles.body}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.code}>{item.dialCode}</Text>
            </View>
            {params.selected === item.code ? <Check color={colors.blue} size={20} /> : null}
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingTop: spacing.md
  },
  row: {
    height: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line
  },
  flag: {
    fontSize: 24
  },
  body: {
    flex: 1
  },
  name: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "800"
  },
  code: {
    color: colors.muted,
    marginTop: 2,
    fontWeight: "700"
  }
});

