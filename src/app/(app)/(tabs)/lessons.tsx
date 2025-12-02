import { getClassGroups } from "@core/modules/class-groups/api.class-groups";
import { getClassrooms } from "@core/modules/classrooms/api.classrooms";
import { getActiveLessons, startLesson, stopLesson } from "@core/modules/lessons/api.lessons";
import Button from "@design/Button/Button";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import Icons from "@expo/vector-icons/Feather";
import useUser from "@functional/auth/useUser";
import { Picker } from "@react-native-picker/picker";
import { Colors, Spacing } from "@style/theme";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";

const LessonsScreen = () => {
  const user = useUser();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedClassroom, setSelectedClassroom] = useState<string>("");
  const [selectedClassGroup, setSelectedClassGroup] = useState<string>("");

  const { data: classrooms } = useQuery({
    queryKey: ["classrooms"],
    queryFn: getClassrooms,
  });

  const { data: classGroups } = useQuery({
    queryKey: ["class-groups"],
    queryFn: getClassGroups,
  });

  const { data: activeLessons, isLoading } = useQuery({
    queryKey: ["active-lessons"],
    queryFn: getActiveLessons,
  });

  const startMutation = useMutation({
    mutationFn: () => startLesson(selectedClassroom, selectedClassGroup, user!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["active-lessons"] });
      setSelectedClassroom("");
      setSelectedClassGroup("");
      Alert.alert("Succes", "Les is gestart!");
    },
    onError: (error: any) => {
      Alert.alert("Fout", error.message || "Kon les niet starten");
    },
  });

  const stopMutation = useMutation({
    mutationFn: (lessonId: string) => stopLesson(lessonId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["active-lessons"] });
      Alert.alert("Succes", "Les is gestopt!");
    },
  });

  const handleStartLesson = () => {
    if (!selectedClassroom || !selectedClassGroup) {
      Alert.alert("Fout", "Selecteer een lokaal en klasgroep");
      return;
    }
    startMutation.mutate();
  };

  const handleStopLesson = (lessonId: string) => {
    Alert.alert("Les stoppen?", "Weet je zeker dat je deze les wilt stoppen?", [
      { text: "Annuleren", style: "cancel" },
      { text: "Stoppen", onPress: () => stopMutation.mutate(lessonId), style: "destructive" },
    ]);
  };

  if (isLoading || !user) {
    return (
      <DefaultView>
        <LoadingIndicator />
      </DefaultView>
    );
  }

  return (
    <DefaultView>
      <ScrollView>
        <View style={styles.header}>
          <ThemedText type="title">Les Beheer</ThemedText>
          <ThemedText style={styles.subtitle}>Start en stop lessen</ThemedText>
        </View>

        {/* Start Lesson Form */}
        <View style={styles.card}>
          <ThemedText type="subtitle" style={styles.cardTitle}>
            Nieuwe Les Starten
          </ThemedText>

          <View style={styles.formGroup}>
            <ThemedText style={styles.label}>Lokaal</ThemedText>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedClassroom}
                onValueChange={setSelectedClassroom}
                style={styles.picker}
              >
                <Picker.Item label="Selecteer lokaal..." value="" />
                {classrooms?.map((c) => (
                  <Picker.Item key={c.id} label={c.name} value={c.id} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.formGroup}>
            <ThemedText style={styles.label}>Klasgroep</ThemedText>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedClassGroup}
                onValueChange={setSelectedClassGroup}
                style={styles.picker}
              >
                <Picker.Item label="Selecteer klasgroep..." value="" />
                {classGroups?.map((g) => (
                  <Picker.Item key={g.id} label={g.name} value={g.id} />
                ))}
              </Picker>
            </View>
          </View>

          <Button
            onPress={handleStartLesson}
            disabled={!selectedClassroom || !selectedClassGroup || startMutation.isPending}
            style={styles.startButton}
          >
            {startMutation.isPending ? "Bezig..." : "Start Les"}
          </Button>
        </View>

        {/* Active Lessons */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Actieve Lessen ({activeLessons?.length || 0})
          </ThemedText>

          {activeLessons && activeLessons.length > 0 ? (
            activeLessons.map((lesson) => (
              <View key={lesson.id} style={styles.lessonCard}>
                <View style={styles.lessonHeader}>
                  <View style={styles.lessonInfo}>
                    <ThemedText type="subtitle">{lesson.classroom?.name}</ThemedText>
                    <ThemedText style={styles.lessonMeta}>
                      {lesson.class_group?.name}
                    </ThemedText>
                    <ThemedText style={styles.lessonTime}>
                      Gestart: {new Date(lesson.start_time).toLocaleTimeString("nl-BE")}
                    </ThemedText>
                  </View>
                  <View style={styles.lessonActions}>
                    <Pressable
                      onPress={() => router.push(`/lessons/${lesson.id}` as any)}
                      style={styles.viewButton}
                    >
                      <Icons name="users" size={16} color={Colors.white} />
                    </Pressable>
                    <Button
                      onPress={() => handleStopLesson(lesson.id)}
                      disabled={stopMutation.isPending}
                      style={styles.stopButton}
                    >
                      Stop
                    </Button>
                  </View>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Icons name="calendar" size={48} color={Colors.gray["400"]} />
              <ThemedText style={styles.emptyText}>Geen actieve lessen</ThemedText>
            </View>
          )}
        </View>
      </ScrollView>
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
    fontSize: 14,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.primary["200"],
    marginBottom: Spacing.lg,
  },
  cardTitle: {
    marginBottom: Spacing.md,
  },
  formGroup: {
    marginBottom: Spacing.md,
  },
  label: {
    marginBottom: Spacing.xs,
    fontWeight: "600",
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: Colors.gray["300"],
    borderRadius: 8,
    backgroundColor: Colors.white,
  },
  picker: {
    height: 50,
  },
  startButton: {
    marginTop: Spacing.sm,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  lessonCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.primary["200"],
    marginBottom: Spacing.md,
  },
  lessonHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  lessonInfo: {
    flex: 1,
  },
  lessonMeta: {
    marginTop: Spacing.xs,
    opacity: 0.7,
    fontSize: 14,
  },
  lessonTime: {
    marginTop: Spacing.xs,
    fontSize: 12,
    color: Colors.gray["600"],
  },
  lessonActions: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  viewButton: {
    paddingHorizontal: Spacing.md,
    minWidth: 40,
  },
  stopButton: {
    backgroundColor: Colors.error["500"],
  },
  emptyState: {
    alignItems: "center",
    padding: Spacing.xl,
  },
  emptyText: {
    marginTop: Spacing.md,
    opacity: 0.6,
  },
});

export default LessonsScreen;
