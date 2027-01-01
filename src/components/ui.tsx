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

import { FontFamily } from "@/constants/brand";
import type { ThemeColors } from "@/constants/theme";
import { useColors } from "@/state/Theme";

export function Screen({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const colors = useColors();
  return <View style={[{ flex: 1, backgroundColor: colors.bg }, style]}>{children}</View>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const colors = useColors();
  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderColor: colors.line,
          borderWidth: 1,
          borderRadius: 16,
          padding: 16,
          gap: 10,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  const colors = useColors();
  return <Text style={{ fontFamily: FontFamily.semibold, color: colors.text, fontSize: 20, lineHeight: 26 }}>{children}</Text>;
}

export function Body({ children, muted }: { children: ReactNode; muted?: boolean }) {
  const colors = useColors();
  return (
    <Text style={{ fontFamily: FontFamily.regular, color: muted ? colors.muted : colors.textSecondary, fontSize: 15, lineHeight: 22 }}>
      {children}
    </Text>
  );
}

export function Label({ children }: { children: ReactNode }) {
  const colors = useColors();
  return (
    <Text style={{ fontFamily: FontFamily.medium, color: colors.muted, fontSize: 12, letterSpacing: 0.3, textTransform: "uppercase" }}>
      {children}
    </Text>
  );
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
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          backgroundColor: colors.cobaltDeep,
          borderRadius: 12,
          minHeight: 44,
          paddingHorizontal: 16,
          alignItems: "center",
          justifyContent: "center",
        },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={{ fontFamily: FontFamily.semibold, color: colors.onAccent, fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: colors.raised,
          borderColor: colors.line,
          borderWidth: 1,
          borderRadius: 12,
          minHeight: 44,
          paddingHorizontal: 16,
          alignItems: "center",
          justifyContent: "center",
        },
        pressed && styles.pressed,
      ]}
    >
      <Text style={{ fontFamily: FontFamily.semibold, color: colors.text, fontSize: 15 }}>{label}</Text>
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
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={{
        borderRadius: 999,
        borderWidth: 1,
        borderColor: selected ? colors.cobaltDeep : colors.line,
        backgroundColor: selected ? colors.cobaltDeep : colors.raised,
        paddingHorizontal: 12,
        paddingVertical: 8,
      }}
    >
      <Text style={{ fontFamily: FontFamily.medium, color: selected ? colors.onAccent : colors.textSecondary, fontSize: 13 }}>{label}</Text>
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
  const colors = useColors();
  return (
    <View style={styles.field}>
      <Label>{label}</Label>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={{
          minHeight: 44,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.line,
          backgroundColor: colors.bgDeep,
          color: colors.text,
          paddingHorizontal: 12,
          fontFamily: FontFamily.regular,
          fontSize: 16,
        }}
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
  const colors = useColors();
  return (
    <View style={{ gap: 2, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line }}>
      <Text style={{ fontFamily: FontFamily.medium, color: colors.muted, fontSize: 12 }}>{label}</Text>
      {typeof value === "string" || typeof value === "number" ? (
        <Text style={{ fontFamily: FontFamily.semibold, color: colors.text, fontSize: 15, lineHeight: 21 }}>{value}</Text>
      ) : (
        value
      )}
    </View>
  );
}

export function textStyle(colors: ThemeColors, extra?: TextStyle): TextStyle {
  return { fontFamily: FontFamily.regular, color: colors.textSecondary, ...extra };
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
    flexGrow: 1,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
  },
  pressed: {
    opacity: 0.82,
  },
  disabled: {
    opacity: 0.45,
  },
});
