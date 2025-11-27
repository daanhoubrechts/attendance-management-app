import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import { Spacing } from "@style/theme";
import { StyleSheet, View } from "react-native";

const HomeLayout = () => {
  return (
    <DefaultView>
      <View style={styles.container}>
        <ThemedText type="title" style={styles.title}>
          Welkom bij Aanwezigheidsapp
        </ThemedText>
        <ThemedText style={styles.description}>
          Scan de QR-code in het lokaal om in te checken.
        </ThemedText>
        <ThemedText style={styles.description}>
          Vergeet niet om uit te checken wanneer je het lokaal verlaat!
        </ThemedText>
      </View>
    </DefaultView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
  title: {
    marginBottom: Spacing.lg,
  },
  description: {
    marginBottom: Spacing.md,
    opacity: 0.8,
  },
});

export default HomeLayout;
