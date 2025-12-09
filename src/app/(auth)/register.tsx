import { registerUser } from "@core/modules/auth/api.auth";
import { CreateUserBody } from "@core/modules/auth/types.auth";
import ErrorMessage from "@design/Alert/ErrorMessage";
import Button from "@design/Button/Button";
import TextButton from "@design/Button/TextButton";
import InputField from "@design/Form/InputField";
import Logo from "@design/Logo/Logo";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import { yupResolver } from "@hookform/resolvers/yup";
import { Colors, Spacing } from "@style/theme";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as yup from "yup";

const schema = yup.object().shape({
  first_name: yup.string().required("Voornaam is verplicht"),
  last_name: yup.string().required("Achternaam is verplicht"),
  email: yup.string().email("Ongeldig email adres").required("Email is verplicht"),
  password: yup.string().min(6, "Wachtwoord moet minimaal 6 karakters zijn").required("Wachtwoord is verplicht"),
});

const Register = () => {
  const router = useRouter();

  const { mutate, error, isPending } = useMutation({
    mutationFn: registerUser,
    onSuccess: () => {
      router.replace("/(auth)/login");
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      password: "",
    },
    resolver: yupResolver(schema),
  });

  const handleRegister = (data: CreateUserBody) => {
    mutate(data);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView keyboardShouldPersistTaps="always" contentContainerStyle={styles.container}>
        <DefaultView>
          <Logo style={styles.logo} />

          <ThemedText type="title" style={styles.title}>
            Account aanmaken
          </ThemedText>

          <ThemedText style={styles.subtitle}>
            Maak een account om lokalen te kunnen scannen
          </ThemedText>

          {!!error && <ErrorMessage error={error} />}

          <Controller
            control={control}
            name="first_name"
            render={({ field: { onChange, value, onBlur } }) => (
              <InputField
                label="Voornaam"
                name="first_name"
                placeholder="Jarne"
                autoComplete="given-name"
                onChangeText={onChange}
                onBlur={onBlur}
                value={value}
                disabled={isPending}
                error={errors.first_name?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="last_name"
            render={({ field: { onChange, value, onBlur } }) => (
              <InputField
                label="Achternaam"
                name="last_name"
                placeholder="Tekin"
                autoComplete="family-name"
                onChangeText={onChange}
                onBlur={onBlur}
                value={value}
                disabled={isPending}
                error={errors.last_name?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value, onBlur } }) => (
              <InputField
                label="Email"
                name="email"
                placeholder="leon.smits@student.arteveldehs.be"
                autoComplete="email"
                keyboardType="email-address"
                onChangeText={onChange}
                onBlur={onBlur}
                value={value}
                disabled={isPending}
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value, onBlur } }) => (
              <InputField
                label="Wachtwoord"
                name="password"
                secureTextEntry
                onChangeText={onChange}
                onBlur={onBlur}
                value={value}
                disabled={isPending}
                error={errors.password?.message}
              />
            )}
          />

          <Button disabled={isPending} style={styles.button} onPress={handleSubmit(handleRegister)}>
            Registreer
          </Button>

          <TextButton disabled={isPending} href="/(auth)/login">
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
    backgroundColor: Colors.white,
  },
  container: {
    padding: Spacing.xl,
  },
  title: {
    marginBottom: Spacing.sm,
    textAlign: "center",
    color: Colors.text,
  },
  subtitle: {
    marginBottom: Spacing["3xl"],
    textAlign: "center",
    color: Colors.gray["500"],
    fontSize: 16,
  },
  button: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  logo: {
    marginHorizontal: "auto",
    marginTop: Spacing["4xl"],
    marginBottom: Spacing.xl,
    width: 80,
    height: 80,
  },
});

export default Register;