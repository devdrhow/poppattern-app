import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { Logo } from "@/components/Logo";
import { PrimaryButton, SecondaryButton } from "@/components/ui";
import { FontFamily } from "@/constants/brand";
import { CITIES, findCity } from "@/data/cities";
import type { LifeStage } from "@/data/types";
import { useAppState } from "@/state/AppState";
import { useColors } from "@/state/Theme";

const STAGES: { value: LifeStage; label: string }[] = [
  { value: "student", label: "Student" },
  { value: "grad", label: "Recent grad" },
  { value: "family", label: "Family" },
  { value: "retiree", label: "Retiree" },
  { value: "all", label: "A little of everything" },
];

export function Onboarding() {
  const colors = useColors();
  const { onboardingOpen, completeOnboarding, skipOnboarding } = useAppState();
  const [step, setStep] = useState<0 | 1>(0);
  const [stage, setStage] = useState<LifeStage>("all");
  const [homeQuery, setHomeQuery] = useState("");
  const match = useMemo(() => findCity(homeQuery), [homeQuery]);
  const suggestions = useMemo(() => {
    const q = homeQuery.trim().toLowerCase();
    if (!q) return [];
    return CITIES.filter((city) => city.label.toLowerCase().includes(q)).slice(0, 6);
  }, [homeQuery]);

  if (!onboardingOpen) return null;

  return (
    <View style={[styles.overlay, { backgroundColor: colors.overlay }]} accessibilityViewIsModal>
      <ScrollView contentContainerStyle={[styles.card, { backgroundColor: colors.card, borderColor: colors.line }]}>
        <View style={styles.brand}>
          <Logo size={36} />
          <Text style={[styles.kicker, { color: colors.muted }]}>Optional · stored only on this device</Text>
        </View>
        {step === 0 ? (
          <>
            <Text style={[styles.title, { color: colors.text }]}>What stage are you in?</Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>
              This only changes which numbers show first. poppattern does not recommend where to live.
            </Text>
            {STAGES.map((item) => (
              <Pressable
                key={item.value}
                onPress={() => setStage(item.value)}
                style={[
                  styles.choice,
                  { borderColor: colors.line, backgroundColor: colors.raised },
                  stage === item.value && { backgroundColor: colors.cobaltDeep, borderColor: colors.cobaltDeep },
                ]}
              >
                <Text style={[styles.choiceText, { color: stage === item.value ? colors.onAccent : colors.textSecondary }]}>{item.label}</Text>
              </Pressable>
            ))}
            <PrimaryButton label="Continue" onPress={() => setStep(1)} />
          </>
        ) : (
          <>
            <Text style={[styles.title, { color: colors.text }]}>Where&apos;s home now?</Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>
              If your city is one of the 88 covered places, poppattern can fill in Home on Here vs. Home.
            </Text>
            <TextInput
              value={homeQuery}
              onChangeText={setHomeQuery}
              placeholder="City or state"
              placeholderTextColor={colors.muted}
              style={[styles.input, { borderColor: colors.line, backgroundColor: colors.bgDeep, color: colors.text }]}
              autoCorrect={false}
            />
            {homeQuery.trim() && !match ? (
              <Text style={[styles.note, { color: colors.amberText }]}>That city is not covered yet. You can continue without it.</Text>
            ) : null}
            {suggestions.map((city) => (
              <Pressable key={city.id} onPress={() => setHomeQuery(city.label)} style={[styles.choice, { borderColor: colors.line, backgroundColor: colors.raised }]}>
                <Text style={[styles.choiceText, { color: colors.textSecondary }]}>{city.label}</Text>
              </Pressable>
            ))}
            <PrimaryButton
              label={match ? "Save and continue" : "Continue without a home city"}
              onPress={() => completeOnboarding(stage, match?.id ?? null)}
            />
            <SecondaryButton label="Back" onPress={() => setStep(0)} />
          </>
        )}
        <Pressable onPress={skipOnboarding} style={styles.skip}>
          <Text style={[styles.skipText, { color: colors.muted }]}>Skip</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 40,
    backgroundColor: "transparent",
    justifyContent: "center",
    padding: 16,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  kicker: { flex: 1, fontFamily: FontFamily.medium, fontSize: 12 },
  title: { fontFamily: FontFamily.bold, fontSize: 24, lineHeight: 30 },
  body: { fontFamily: FontFamily.regular, fontSize: 15, lineHeight: 22 },
  choice: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  choiceText: { fontFamily: FontFamily.medium, fontSize: 15 },
  input: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontFamily: FontFamily.regular,
    fontSize: 16,
  },
  note: { fontFamily: FontFamily.medium, fontSize: 13 },
  skip: { alignItems: "center", paddingVertical: 8 },
  skipText: { fontFamily: FontFamily.semibold, fontSize: 15 },
});
