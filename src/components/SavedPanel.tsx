import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { PrimaryButton, SecondaryButton } from "@/components/ui";
import { FontFamily } from "@/constants/brand";
import { cityById } from "@/data/cities";
import { useAppState } from "@/state/AppState";
import { useColors } from "@/state/Theme";

export function SavedPanel() {
  const {
    savedOpen,
    setSavedOpen,
    savedIds,
    setExSelected,
    removeSaved,
    undoRemove,
    lastRemoved,
    setHereId,
    setHomeId,
    openTab,
    setShareCityId,
  } = useAppState();

  const colors = useColors();

  if (!savedOpen) return null;

  return (
    <Modal visible animationType="slide" onRequestClose={() => setSavedOpen(false)}>
      <View style={[styles.modal, { backgroundColor: colors.bg }]}>
        <Text style={[styles.title, { color: colors.text }]}>Saved cities</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>Saved on this device only. No account is required.</Text>
        <ScrollView contentContainerStyle={styles.list}>
          {savedIds.length === 0 ? <Text style={[styles.body, { color: colors.textSecondary }]}>No cities saved yet. Use Save on a city snapshot or search result.</Text> : null}
          {savedIds.map((id) => {
            const city = cityById(id);
            return (
              <View key={id} style={styles.row}>
                <Pressable
                  style={{ flex: 1 }}
                  onPress={() => {
                    setExSelected(id);
                    setSavedOpen(false);
                    openTab("explore");
                  }}
                >
                  <Text style={[styles.name, { color: colors.text }]}>{city.label}</Text>
                </Pressable>
                <SecondaryButton label="Share" onPress={() => setShareCityId(id)} />
                <SecondaryButton label="Remove" onPress={() => removeSaved(id)} />
              </View>
            );
          })}
        </ScrollView>
        {lastRemoved ? (
          <SecondaryButton label={"Undo remove " + lastRemoved} onPress={undoRemove} />
        ) : null}
        {savedIds.length >= 2 ? (
          <PrimaryButton
            label="Compare two saved cities"
            onPress={() => {
              setHereId(savedIds[0]);
              setHomeId(savedIds[1]);
              setSavedOpen(false);
              openTab("compare");
            }}
          />
        ) : null}
        <SecondaryButton label="Close" onPress={() => setSavedOpen(false)} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: { flex: 1, padding: 16, paddingTop: 48, gap: 12 },
  title: { fontFamily: FontFamily.bold, fontSize: 24 },
  body: { fontFamily: FontFamily.regular, fontSize: 15, lineHeight: 22 },
  list: { gap: 10, paddingBottom: 20 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: { fontFamily: FontFamily.semibold, fontSize: 16 },
});
