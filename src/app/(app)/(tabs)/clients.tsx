import { getStudentClassGroup } from "@core/modules/class-groups/api.class-groups";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import Icons from "@expo/vector-icons/Feather";
import useUser from "@functional/auth/useUser";
import { Colors, Spacing } from "@style/theme";
import { useQuery } from "@tanstack/react-query";
import { StyleSheet, View } from "react-native";

const ScanLayout = () => {
  const user = useUser();

  const { data: studentClassGroup } = useQuery({
    queryKey: ["student-class-group", user?.id],
    queryFn: () => getStudentClassGroup(user!.id),
    enabled: !!user,
  });

  if (!user) {
    return (
      <DefaultView>
        <LoadingIndicator />
      </DefaultView>
    );
  }

  return (
    <DefaultView>
      <View style={styles.container}>
        <View style={styles.qrPlaceholder}>
          <Icons name="maximize" size={80} color={Colors.primary["300"]} />
          <ThemedText type="title" style={styles.title}>
            QR Scanner
          </ThemedText>
          <ThemedText style={styles.description}>
            Scan de QR-code in het lokaal om in te checken
          </ThemedText>
          
          {studentClassGroup && (
            <View style={styles.classGroupCard}>
              <Icons name="users" size={20} color={Colors.primary["600"]} />
              <View style={styles.classGroupInfo}>
                <ThemedText style={styles.classGroupLabel}>Jouw Klasgroep</ThemedText>
                <ThemedText type="subtitle" style={styles.classGroupName}>
                  {studentClassGroup.class_group?.name}
                </ThemedText>
              </View>
            </View>
          )}

          <View style={styles.infoCard}>
            <Icons name="info" size={20} color={Colors.primary["500"]} />
            <ThemedText style={styles.infoText}>
              QR code functionaliteit wordt binnenkort toegevoegd
            </ThemedText>
          </View>
        </View>
      </View>
    </DefaultView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  qrPlaceholder: {
    alignItems: "center",
    padding: Spacing.xl,
  },
  title: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
    textAlign: "center",
  },
  description: {
    textAlign: "center",
    opacity: 0.7,
    marginBottom: Spacing.xl,
  },
  classGroupCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.primary["200"],
    marginBottom: Spacing.lg,
    minWidth: 280,
  },
  classGroupInfo: {
    flex: 1,
  },
  classGroupLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: Spacing.xs,
  },
  classGroupName: {
    color: Colors.primary["700"],
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.primary["50"],
    padding: Spacing.md,
    borderRadius: 8,
    marginTop: Spacing.md,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: Colors.primary["700"],
  },
});

export default ScanLayout;