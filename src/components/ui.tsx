import { type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { Brand, FontFamily } from "@/constants/brand";

export function Screen({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Heading({ children }: { children: ReactNode }) {
  return <Text style={styles.heading}>{children}</Text>;
}

export function Body({ children, muted }: { children: ReactNode; muted?: boolean }) {
  return <Text style={[styles.body, muted && styles.muted]}>{children}</Text>;
}

export function Label({ children }: { children: ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.primary, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
      <Text style={styles.secondaryText}>{label}</Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipOn]}>
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.field}>
      <Label>{label}</Label>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={Brand.muted}
        style={styles.input}
        autoCorrect={false}
        autoCapitalize="none"
      />
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

export function KV({ label, value }: { label: string; value: ReactNode }) {
  return (
    <View style={styles.kv}>
      <Text style={styles.kvLabel}>{label}</Text>
      {typeof value === "string" || typeof value === "number" ? (
        <Text style={styles.kvValue}>{value}</Text>
      ) : (
        value
      )}
    </View>
  );
}

export function textStyle(extra?: TextStyle): TextStyle {
  return { fontFamily: FontFamily.regular, color: Brand.lightGray, ...extra };
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Brand.navy,
  },
  card: {
    backgroundColor: Brand.navyCard,
    borderColor: Brand.line,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  heading: {
    fontFamily: FontFamily.semibold,
    color: Brand.white,
    fontSize: 20,
    lineHeight: 26,
  },
  body: {
    fontFamily: FontFamily.regular,
    color: Brand.lightGray,
    fontSize: 15,
    lineHeight: 22,
  },
  muted: {
    color: Brand.muted,
  },
  label: {
    fontFamily: FontFamily.medium,
    color: Brand.muted,
    fontSize: 12,
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  primary: {
    backgroundColor: Brand.cobaltDeep,
    borderRadius: 12,
    minHeight: 44,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    fontFamily: FontFamily.semibold,
    color: Brand.white,
    fontSize: 15,
  },
  secondary: {
    backgroundColor: Brand.navyRaised,
    borderColor: Brand.line,
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 44,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: {
    fontFamily: FontFamily.semibold,
    color: Brand.white,
    fontSize: 15,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Brand.line,
    backgroundColor: Brand.navyRaised,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipOn: {
    backgroundColor: Brand.cobaltDeep,
    borderColor: Brand.cobaltDeep,
  },
  chipText: {
    fontFamily: FontFamily.medium,
    color: Brand.lightGray,
    fontSize: 13,
  },
  chipTextOn: {
    color: Brand.white,
  },
  field: {
    gap: 6,
    flexGrow: 1,
  },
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
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
  },
  kv: {
    gap: 2,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Brand.line,
  },
  kvLabel: {
    fontFamily: FontFamily.medium,
    color: Brand.muted,
    fontSize: 12,
  },
  kvValue: {
    fontFamily: FontFamily.semibold,
    color: Brand.white,
    fontSize: 15,
    lineHeight: 21,
  },
  pressed: {
    opacity: 0.82,
  },
  disabled: {
    opacity: 0.45,
  },
});
