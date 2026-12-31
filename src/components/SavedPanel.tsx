import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { PrimaryButton, SecondaryButton } from "@/components/ui";
import { Brand, FontFamily } from "@/constants/brand";
import { cityById } from "@/data/cities";
import { useAppState } from "@/state/AppState";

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

  if (!savedOpen) return null;

  return (
    <Modal visible animationType="slide" onRequestClose={() => setSavedOpen(false)}>
      <View style={styles.modal}>
        <Text style={styles.title}>Saved cities</Text>
        <Text style={styles.body}>Saved on this device only. No account is required.</Text>
        <ScrollView contentContainerStyle={styles.list}>
          {savedIds.length === 0 ? <Text style={styles.body}>No cities saved yet. Use Save on a city snapshot or search result.</Text> : null}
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
                  <Text style={styles.name}>{city.label}</Text>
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
  modal: { flex: 1, backgroundColor: Brand.navy, padding: 16, paddingTop: 48, gap: 12 },
  title: { fontFamily: FontFamily.bold, color: Brand.white, fontSize: 24 },
  body: { fontFamily: FontFamily.regular, color: Brand.lightGray, fontSize: 15, lineHeight: 22 },
  list: { gap: 10, paddingBottom: 20 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: { fontFamily: FontFamily.semibold, color: Brand.white, fontSize: 16 },
});
