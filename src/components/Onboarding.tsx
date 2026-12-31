import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { Logo } from "@/components/Logo";
import { PrimaryButton, SecondaryButton } from "@/components/ui";
import { Brand, FontFamily } from "@/constants/brand";
import { CITIES, findCity } from "@/data/cities";
import type { LifeStage } from "@/data/types";
import { useAppState } from "@/state/AppState";

const STAGES: { value: LifeStage; label: string }[] = [
  { value: "student", label: "Student" },
  { value: "grad", label: "Recent grad" },
  { value: "family", label: "Family" },
  { value: "retiree", label: "Retiree" },
  { value: "all", label: "A little of everything" },
];

export function Onboarding() {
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
    <View style={styles.overlay} accessibilityViewIsModal>
      <ScrollView contentContainerStyle={styles.card}>
        <View style={styles.brand}>
          <Logo size={36} />
          <Text style={styles.kicker}>Optional · stored only on this device</Text>
        </View>
        {step === 0 ? (
          <>
            <Text style={styles.title}>What stage are you in?</Text>
            <Text style={styles.body}>
              This only changes which numbers show first. poppattern does not recommend where to live.
            </Text>
            {STAGES.map((item) => (
              <Pressable
                key={item.value}
                onPress={() => setStage(item.value)}
                style={[styles.choice, stage === item.value && styles.choiceOn]}
              >
                <Text style={[styles.choiceText, stage === item.value && styles.choiceTextOn]}>{item.label}</Text>
              </Pressable>
            ))}
            <PrimaryButton label="Continue" onPress={() => setStep(1)} />
          </>
        ) : (
          <>
            <Text style={styles.title}>Where&apos;s home now?</Text>
            <Text style={styles.body}>
              If your city is one of the 88 covered places, poppattern can fill in Home on Here vs. Home.
            </Text>
            <TextInput
              value={homeQuery}
              onChangeText={setHomeQuery}
              placeholder="City or state"
              placeholderTextColor={Brand.muted}
              style={styles.input}
              autoCorrect={false}
            />
            {homeQuery.trim() && !match ? (
              <Text style={styles.note}>That city is not covered yet. You can continue without it.</Text>
            ) : null}
            {suggestions.map((city) => (
              <Pressable key={city.id} onPress={() => setHomeQuery(city.label)} style={styles.choice}>
                <Text style={styles.choiceText}>{city.label}</Text>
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
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 40,
    backgroundColor: "rgba(15,23,42,0.92)",
    justifyContent: "center",
    padding: 16,
  },
  card: {
    backgroundColor: Brand.navyCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Brand.line,
    padding: 18,
    gap: 10,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  kicker: { flex: 1, fontFamily: FontFamily.medium, color: Brand.muted, fontSize: 12 },
  title: { fontFamily: FontFamily.bold, color: Brand.white, fontSize: 24, lineHeight: 30 },
  body: { fontFamily: FontFamily.regular, color: Brand.lightGray, fontSize: 15, lineHeight: 22 },
  choice: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Brand.line,
    backgroundColor: Brand.navyRaised,
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  choiceOn: { backgroundColor: Brand.cobaltDeep, borderColor: Brand.cobaltDeep },
  choiceText: { fontFamily: FontFamily.medium, color: Brand.lightGray, fontSize: 15 },
  choiceTextOn: { color: Brand.white },
  input: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Brand.line,
    backgroundColor: Brand.navyDeep,
    color: Brand.white,
    paddingHorizontal: 12,
    fontFamily: FontFamily.regular,
    fontSize: 16,
  },
  note: { fontFamily: FontFamily.medium, color: Brand.amber, fontSize: 13 },
  skip: { alignItems: "center", paddingVertical: 8 },
  skipText: { fontFamily: FontFamily.semibold, color: Brand.muted, fontSize: 15 },
});
