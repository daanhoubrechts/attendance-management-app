import Button from "@design/Button/Button";
import ThemedText from "@design/Typography/ThemedText";
import CenteredView from "@design/View/CenteredView";
import Icons from "@expo/vector-icons/Feather";
import QRScanner from "@functional/QRScanner/QRScanner";
import { Colors, Spacing } from "@style/theme";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

const ScanLayout = () => {
  const [showScanner, setShowScanner] = useState(false);

  const handleScan = () => {
    setShowScanner(true);
  };

  const handleCloseScanner = () => {
    setShowScanner(false);
  };

  if (showScanner) {
    return <QRScanner onClose={handleCloseScanner} />;
  }

  return (
    <CenteredView>
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <Icons name="camera" size={64} color={Colors.primary["500"]} />
        </View>

        <ThemedText type="title" style={styles.title}>
          Scan QR-code
        </ThemedText>

        <ThemedText style={styles.description}>
          Scan de QR-code in het lokaal om in of uit te checken
        </ThemedText>

        <ThemedText style={styles.info}>
          📍 Zorg dat je in of nabij het lokaal bent
        </ThemedText>

        <Button onPress={handleScan} style={styles.button}>
          Open Scanner
        </Button>
      </View>
    </CenteredView>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    padding: Spacing.xl,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.primary["50"],
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xl,
    borderWidth: 3,
    borderColor: Colors.primary["200"],
  },
  title: {
    marginBottom: Spacing.md,
    textAlign: "center",
  },
  description: {
    textAlign: "center",
    marginBottom: Spacing.lg,
    opacity: 0.7,
  },
  info: {
    textAlign: "center",
    marginBottom: Spacing.xl,
    opacity: 0.6,
    fontSize: 14,
  },
  button: {
    minWidth: 200,
  },
});

export default ScanLayout;
