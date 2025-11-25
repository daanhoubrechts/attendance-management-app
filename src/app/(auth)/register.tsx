import { registerUser } from "@core/modules/auth/api.auth";
import Button from "@design/Button/Button";
import TextButton from "@design/Button/TextButton";
import InputField from "@design/Form/InputField";
import Logo from "@design/Logo/Logo";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import { useRouter } from "expo-router";
import { Spacing } from "@style/theme";
import { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Register = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    try {
      setIsLoading(true);
      await registerUser({
        email,
        password,
        first_name: firstName,
        last_name: lastName,
      });
      router.replace("/(auth)/login");
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView keyboardShouldPersistTaps="always">
        <DefaultView>
          <Logo style={styles.logo} />

          <ThemedText type="title" style={styles.title}>
            Account aanmaken
          </ThemedText>

          <ThemedText style={styles.subtitle}>
            Registreer om je aanwezigheid bij te houden
          </ThemedText>

          <InputField
            label="Voornaam"
            name="first_name"
            placeholder="Jarne"
            autoComplete="given-name"
            onChangeText={setFirstName}
            value={firstName}
            disabled={isLoading}
          />

          <InputField
            label="Achternaam"
            name="last_name"
            placeholder="Tekin"
            autoComplete="family-name"
            onChangeText={setLastName}
            value={lastName}
            disabled={isLoading}
          />

          <InputField
            label="Email"
            name="email"
            placeholder="john@doe.com"
            autoComplete="email"
            keyboardType="email-address"
            onChangeText={setEmail}
            value={email}
            disabled={isLoading}
          />

          <InputField
            label="Wachtwoord"
            name="password"
            secureTextEntry
            onChangeText={setPassword}
            value={password}
            disabled={isLoading}
          />

          <Button disabled={isLoading} style={styles.button} onPress={handleRegister}>
            Registreer
          </Button>

          <TextButton disabled={isLoading} href="/(auth)/login">
            Terug naar login
          </TextButton>
        </DefaultView>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  title: {
    marginBottom: Spacing.md,
    textAlign: "center",
  },
  subtitle: {
    marginBottom: Spacing["2xl"],
    textAlign: "center",
    opacity: 0.7,
  },
  button: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  logo: {
    marginHorizontal: "auto",
    marginTop: Spacing["5xl"],
    marginBottom: Spacing["2xl"],
  },
});

export default Register;