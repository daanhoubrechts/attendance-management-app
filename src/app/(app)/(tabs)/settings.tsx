import { formatName } from "@core/modules/profiles/utils.profiles";
import Button from "@design/Button/Button";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import Icons from "@expo/vector-icons/Feather";
import useAuth from "@functional/auth/useAuth";
import useUser from "@functional/auth/useUser";
import { Colors, Spacing } from "@style/theme";
import { StyleSheet, View } from "react-native";

const SettingsLayout = () => {
  const user = useUser();
  const { logout } = useAuth();
  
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
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  button: {
    marginTop: Spacing.sm,
  },
});

export default SettingsLayout;
