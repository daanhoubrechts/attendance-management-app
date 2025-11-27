import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import EmptyView from "@design/View/EmptyView";
import Icons from "@expo/vector-icons/Feather";
import { Colors, Spacing } from "@style/theme";
import { StyleSheet, View } from "react-native";

const AttendanceLayout = () => {
  // TODO: Fetch actual attendance data from database
  const attendances = [];

  if (attendances.length === 0) {
    return (
      <EmptyView
        title="Geen aanwezigheden"
        description="Je hebt nog geen lokalen gescand. Scan een QR-code om aan te melden."
        icon="calendar"
      />
    );
  }

  return (
    <DefaultView>
      <View style={styles.header}>
        <ThemedText type="title">Mijn Aanwezigheden</ThemedText>
        <ThemedText style={styles.subtitle}>
          Overzicht van je ingescande lokalen
        </ThemedText>
      </View>
      
      {/* TODO: Add FlatList with attendance records */}
      <View style={styles.placeholder}>
        <Icons name="clock" size={32} color={Colors.gray["400"]} />
        <ThemedText style={styles.placeholderText}>
          Aanwezigheidsgeschiedenis komt hier
        </ThemedText>
      </View>
    </DefaultView>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: Spacing.xl,
  },
  subtitle: {
    marginTop: Spacing.sm,
    opacity: 0.7,
  },
  placeholder: {
    alignItems: "center",
    padding: Spacing.xl,
  },
  placeholderText: {
    marginTop: Spacing.md,
    opacity: 0.6,
  },
});

export default AttendanceLayout;