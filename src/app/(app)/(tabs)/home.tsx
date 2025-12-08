import LoadingIndicator from "@design/Loading/LoadingIndicator";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import Icons from "@expo/vector-icons/Feather";
import useRole from "@functional/auth/useRole";
import useUser from "@functional/auth/useUser";
import { Colors, Spacing } from "@style/theme";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

const HomeLayout = () => {
  const role = useRole();
  const user = useUser();
  const router = useRouter();

  if (!role || !user) {
    return (
      <DefaultView>
        <LoadingIndicator />
      </DefaultView>
    );
  }

  const isDocent = role === "docent";

  return (
    <DefaultView>
      <View style={styles.container}>
        <View style={styles.greeting}>
          <ThemedText type="title" style={styles.title}>
            Welkom, {user.first_name}! 👋
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            {isDocent ? "Docent Dashboard" : "Student Aanwezigheid"}
          </ThemedText>
        </View>

        {isDocent ? (
          // Docent home screen
          <View style={styles.cards}>
            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.pressedCard]}
              onPress={() => router.push("/(app)/(tabs)/dashboard")}
            >
              <View style={styles.cardIcon}>
                <Icons name="users" size={32} color={Colors.primary["500"]} />
              </View>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                Studenten Beheren
              </ThemedText>
              <ThemedText style={styles.cardDescription}>
                Bekijk realtime aanwezigheden per lokaal en dag
              </ThemedText>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.pressedCard]}
              onPress={() => router.push("/(app)/(tabs)/dashboard")}
            >
              <View style={styles.cardIcon}>
                <Icons name="calendar" size={32} color={Colors.primary["500"]} />
              </View>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                Dashboard
              </ThemedText>
              <ThemedText style={styles.cardDescription}>
                Overzicht van alle check-ins vandaag
              </ThemedText>
            </Pressable>
          </View>
        ) : (
          // Student home screen
          <View style={styles.cards}>
            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.pressedCard]}
              onPress={() => router.push("/(app)/(tabs)/clients")}
            >
              <View style={styles.cardIcon}>
                <Icons name="camera" size={32} color={Colors.primary["500"]} />
              </View>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                QR Code Scannen
              </ThemedText>
              <ThemedText style={styles.cardDescription}>
                Scan de QR-code in het lokaal om in of uit te checken
              </ThemedText>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.pressedCard]}
              onPress={() => router.push("/(app)/(tabs)/attendance")}
            >
              <View style={styles.cardIcon}>
                <Icons name="calendar" size={32} color={Colors.primary["500"]} />
              </View>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                Mijn Aanwezigheden
              </ThemedText>
              <ThemedText style={styles.cardDescription}>
                Bekijk je volledige aanwezigheidsgeschiedenis
              </ThemedText>
            </Pressable>

            <View style={[styles.infoBox, styles.warningBox]}>
              <Icons name="alert-circle" size={20} color={Colors.primary["600"]} />
              <ThemedText style={styles.infoText}>
                Vergeet niet uit te checken wanneer je het lokaal verlaat!
              </ThemedText>
            </View>
          </View>
        )}
      </View>
    </DefaultView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
  greeting: {
    marginBottom: Spacing.xl,
  },
  title: {
    marginBottom: Spacing.xs,
  },
  subtitle: {
    opacity: 0.7,
    fontSize: 16,
  },
  cards: {
    gap: Spacing.lg,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.primary["200"],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pressedCard: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  cardIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary["50"],
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  cardTitle: {
    marginBottom: Spacing.xs,
  },
  cardDescription: {
    opacity: 0.7,
    fontSize: 14,
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 8,
    borderWidth: 1,
  },
  warningBox: {
    backgroundColor: Colors.primary["50"],
    borderColor: Colors.primary["300"],
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: Colors.primary["700"],
  },
});

export default HomeLayout;
