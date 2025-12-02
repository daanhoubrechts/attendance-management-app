import { registerUser } from "@core/modules/auth/api.auth";
import { CreateUserBody } from "@core/modules/auth/types.auth";
import { addStudentToGroup, getClassGroups } from "@core/modules/class-groups/api.class-groups";
import ErrorMessage from "@design/Alert/ErrorMessage";
import Button from "@design/Button/Button";
import TextButton from "@design/Button/TextButton";
import InputField from "@design/Form/InputField";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import Logo from "@design/Logo/Logo";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import { yupResolver } from "@hookform/resolvers/yup";
import { Picker } from "@react-native-picker/picker";
import { Colors, Spacing } from "@style/theme";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as yup from "yup";

const schema = yup.object().shape({
  first_name: yup.string().required("Voornaam is verplicht"),
  last_name: yup.string().required("Achternaam is verplicht"),
  email: yup.string().email("Ongeldig email adres").required("Email is verplicht"),
  password: yup.string().min(6, "Wachtwoord moet minimaal 6 karakters zijn").required("Wachtwoord is verplicht"),
  class_group_id: yup.string().required("Klasgroep is verplicht"),
});

const Register = () => {
  const router = useRouter();

  const { data: classGroups, isLoading: classGroupsLoading } = useQuery({
    queryKey: ["class-groups"],
    queryFn: getClassGroups,
  });

  const { mutate, error, isPending } = useMutation({
    mutationFn: async (data: CreateUserBody & { class_group_id: string }) => {
      const authResponse = await registerUser(data);
      // Add student to selected class group
      await addStudentToGroup(data.class_group_id, authResponse.user!.id);
      return authResponse;
    },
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
      class_group_id: "",
    },
    resolver: yupResolver(schema),
  });

  const handleRegister = (data: CreateUserBody & { class_group_id: string }) => {
    mutate(data);
  };

  if (classGroupsLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <DefaultView>
          <LoadingIndicator />
        </DefaultView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView keyboardShouldPersistTaps="always">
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
                placeholder="john@doe.com"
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
            name="class_group_id"
            render={({ field: { onChange, value } }) => (
              <View style={styles.pickerWrapper}>
                <ThemedText style={styles.label}>Klasgroep</ThemedText>
                <View style={[styles.pickerContainer, errors.class_group_id && styles.pickerError]}>
                  <Picker
                    selectedValue={value}
                    onValueChange={onChange}
                    enabled={!isPending}
                    style={styles.picker}
                  >
                    <Picker.Item label="Selecteer je klasgroep..." value="" />
                    {classGroups?.map((group) => (
                      <Picker.Item key={group.id} label={group.name} value={group.id} />
                    ))}
                  </Picker>
                </View>
                {errors.class_group_id && (
                  <ThemedText style={styles.errorText}>{errors.class_group_id.message}</ThemedText>
                )}
              </View>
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
  pickerWrapper: {
    marginBottom: Spacing.lg,
  },
  label: {
    marginBottom: Spacing.xs,
    fontWeight: "600",
    fontSize: 14,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: Colors.gray["300"],
    borderRadius: 8,
    backgroundColor: Colors.white,
  },
  pickerError: {
    borderColor: Colors.error["500"],
  },
  picker: {
    height: 50,
  },
  errorText: {
    marginTop: Spacing.xs,
    fontSize: 12,
    color: Colors.error["500"],
  },
});

export default Register;