import { useMemo, useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { FontFamily } from "@/constants/brand";
import { CITY_OPTIONS, cityById } from "@/data/cities";
import { useColors } from "@/state/Theme";
import { Label } from "./ui";

export function CityPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (id: string) => void;
}) {
  const colors = useColors();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = cityById(value);
  const options = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CITY_OPTIONS;
    return CITY_OPTIONS.filter((option) => option.label.toLowerCase().includes(q));
  }, [query]);

  return (
    <View style={styles.wrap}>
      <Label>{label}</Label>
      <Pressable onPress={() => setOpen(true)} style={[styles.button, { borderColor: colors.line, backgroundColor: colors.bgDeep }]}>
        <Text style={[styles.buttonText, { color: colors.text }]}>{selected.label}</Text>
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={[styles.modal, { backgroundColor: colors.bg }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>{label}</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search city or state"
            placeholderTextColor={colors.muted}
            style={[styles.search, { borderColor: colors.line, backgroundColor: colors.bgDeep, color: colors.text }]}
            autoFocus
          />
          <FlatList
            data={options}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onChange(item.value);
                  setOpen(false);
                  setQuery("");
                }}
                style={[styles.option, { borderBottomColor: colors.line }, item.value === value && { backgroundColor: colors.card }]}
              >
                <Text style={[styles.optionText, { color: colors.textSecondary }]}>{item.label}</Text>
              </Pressable>
            )}
          />
          <Pressable onPress={() => setOpen(false)} style={styles.close}>
            <Text style={[styles.closeText, { color: colors.cobalt }]}>Close</Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6, flexGrow: 1, minWidth: 160 },
  button: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  buttonText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
  },
  modal: {
    flex: 1,
    paddingTop: 56,
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  modalTitle: {
    fontFamily: FontFamily.semibold,
    fontSize: 22,
  },
  search: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontFamily: FontFamily.regular,
    fontSize: 16,
  },
  option: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionText: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
  },
  close: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    fontFamily: FontFamily.semibold,
    fontSize: 16,
  },
});
