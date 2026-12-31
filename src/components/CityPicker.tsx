import { useMemo, useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Brand, FontFamily } from "@/constants/brand";
import { CITY_OPTIONS, cityById } from "@/data/cities";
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
      <Pressable onPress={() => setOpen(true)} style={styles.button}>
        <Text style={styles.buttonText}>{selected.label}</Text>
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>{label}</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search city or state"
            placeholderTextColor={Brand.muted}
            style={styles.search}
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
                style={[styles.option, item.value === value && styles.optionOn]}
              >
                <Text style={styles.optionText}>{item.label}</Text>
              </Pressable>
            )}
          />
          <Pressable onPress={() => setOpen(false)} style={styles.close}>
            <Text style={styles.closeText}>Close</Text>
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
    borderColor: Brand.line,
    backgroundColor: Brand.navyDeep,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  buttonText: {
    fontFamily: FontFamily.semibold,
    color: Brand.white,
    fontSize: 15,
  },
  modal: {
    flex: 1,
    backgroundColor: Brand.navy,
    paddingTop: 56,
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  modalTitle: {
    fontFamily: FontFamily.semibold,
    color: Brand.white,
    fontSize: 22,
  },
  search: {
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
  option: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Brand.line,
  },
  optionOn: {
    backgroundColor: Brand.navyCard,
  },
  optionText: {
    fontFamily: FontFamily.medium,
    color: Brand.lightGray,
    fontSize: 16,
  },
  close: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    fontFamily: FontFamily.semibold,
    color: Brand.cobalt,
    fontSize: 16,
  },
});
