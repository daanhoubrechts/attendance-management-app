import { getStudentClassGroup } from "@core/modules/class-groups/api.class-groups";
import { formatName } from "@core/modules/profiles/utils.profiles";
import { getRoleLabel } from "@core/modules/profiles/utils.roles";
import Button from "@design/Button/Button";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import Icons from "@expo/vector-icons/Feather";
import useAuth from "@functional/auth/useAuth";
import useRole from "@functional/auth/useRole";
import useUser from "@functional/auth/useUser";
import { Colors, Spacing } from "@style/theme";
import { useQuery } from "@tanstack/react-query";
import { StyleSheet, View } from "react-native";

const SettingsLayout = () => {
  const user = useUser();
  const role = useRole();
  const { logout } = useAuth();
  
  const { data: studentClassGroup, isLoading: classGroupLoading } = useQuery({
    queryKey: ["student-class-group", user?.id],
    queryFn: () => getStudentClassGroup(user!.id),
    enabled: !!user && role === "student",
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
      <View style={styles.section}>
        <View style={styles.profileContainer}>
          <View style={styles.avatar}>
            <Icons name="user" size={40} color={Colors.primary["500"]} />
          </View>
          <ThemedText type="subtitle" style={styles.name}>
            {formatName(user)}
          </ThemedText>
          <ThemedText style={styles.email}>
            {user.email}
          </ThemedText>
          {role && (
            <View style={styles.roleBadge}>
              <ThemedText style={styles.roleText}>
                {getRoleLabel(role)}
              </ThemedText>
            </View>
          )}
          {classGroupLoading ? (
            <View style={[styles.roleBadge, { marginTop: Spacing.sm }]}>
              <ThemedText style={styles.roleText}>Laden...</ThemedText>
            </View>
          ) : studentClassGroup ? (
            <View style={[styles.roleBadge, styles.classGroupBadge]}>
              <Icons name="users" size={14} color={Colors.primary["700"]} />
              <ThemedText style={styles.roleText}>
                {studentClassGroup.class_group?.name}
              </ThemedText>
            </View>
          ) : role === "student" ? (
            <View style={[styles.roleBadge, { marginTop: Spacing.sm, backgroundColor: Colors.warning["100"], borderColor: Colors.warning["300"] }]}>
              <ThemedText style={[styles.roleText, { color: Colors.warning["700"] }]}>
                Geen klasgroep
              </ThemedText>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Account
        </ThemedText>
        <Button onPress={logout} style={styles.button}>
          Uitloggen
        </Button>
      </View>
    </DefaultView>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: Spacing.xl,
  },
  profileContainer: {
    alignItems: "center",
    padding: Spacing.lg,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary["50"],
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.primary["200"],
  },
  name: {
    marginBottom: Spacing.xs,
  },
  email: {
    opacity: 0.7,
  },
  roleBadge: {
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.primary["100"],
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.primary["300"],
  },
  classGroupBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  roleText: {
    color: Colors.primary["700"],
    fontSize: 12,
    fontWeight: "600",
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  button: {
    marginTop: Spacing.sm,
  },
});

export default SettingsLayout;
