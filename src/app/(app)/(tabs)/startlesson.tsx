import { getClassGroups } from "@core/modules/classgroups/api.classgroups";
import { ClassGroup } from "@core/modules/classgroups/types.classgroups";
import { getClassrooms } from "@core/modules/classrooms/api.classrooms";
import { Classroom } from "@core/modules/classrooms/types.classrooms";
import {
    getActiveLesson,
    startLesson,
    stopLesson
} from "@core/modules/lessons/api.lessons";
import Button from "@design/Button/Button";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import Icons from "@expo/vector-icons/Feather";
import useUser from "@functional/auth/useUser";
import { Colors, Spacing } from "@style/theme";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    TextInput,
    View,
} from "react-native";

const StartLessonLayout = () => {
  const user = useUser();
  const queryClient = useQueryClient();
  const [selectedClassGroup, setSelectedClassGroup] = useState<string | null>(null);
  const [selectedClassroom, setSelectedClassroom] = useState<string | null>(null);
  const [lessonName, setLessonName] = useState("");
  const [showClassGroupPicker, setShowClassGroupPicker] = useState(false);
  const [showClassroomPicker, setShowClassroomPicker] = useState(false);

  // Fetch class groups
  const { data: classGroups, isLoading: isLoadingClassGroups } = useQuery({
    queryKey: ["class-groups"],
    queryFn: getClassGroups,
  });

  // Fetch classrooms
  const { data: classrooms, isLoading: isLoadingClassrooms } = useQuery({
    queryKey: ["classrooms"],
    queryFn: getClassrooms,
  });

  // Fetch active lesson for current docent
  const { data: activeLesson, isLoading: isLoadingActiveLesson } = useQuery({
    queryKey: ["active-lesson", user?.id],
    queryFn: () => getActiveLesson(user!.id),
    enabled: !!user,
    refetchInterval: 5000, // Poll every 5 seconds
  });

  // Start lesson mutation
  const startLessonMutation = useMutation({
    mutationFn: () =>
      startLesson(selectedClassGroup!, selectedClassroom!, user!.id, lessonName || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["active-lesson", user?.id] });
      setSelectedClassGroup(null);
      setSelectedClassroom(null);
      setLessonName("");
      Alert.alert("Les gestart", "De les is succesvol gestart. Studenten kunnen nu inchecken.");
    },
    onError: (error) => {
      Alert.alert("Fout", error.message);
    },
  });

  // Stop lesson mutation
  const stopLessonMutation = useMutation({
    mutationFn: (lessonId: string) => stopLesson(lessonId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["active-lesson", user?.id] });
      Alert.alert("Les gestopt", "De les is beëindigd. Studenten kunnen nu uitchecken.");
    },
    onError: (error) => {
      Alert.alert("Fout", error.message);
    },
  });

  if (!user || isLoadingClassGroups || isLoadingClassrooms || isLoadingActiveLesson) {
    return (
      <DefaultView>
        <LoadingIndicator />
      </DefaultView>
    );
  }

  const selectedClassGroupData = classGroups?.find((cg) => cg.id === selectedClassGroup);
  const selectedClassroomData = classrooms?.find((cr) => cr.id === selectedClassroom);

  const handleStartLesson = () => {
    if (!selectedClassGroup || !selectedClassroom) {
      Alert.alert("Selecteer", "Selecteer eerst een klas en een lokaal.");
      return;
    }
    startLessonMutation.mutate();
  };

  const handleStopLesson = () => {
    if (!activeLesson) return;
    
    Alert.alert(
      "Les stoppen",
      "Weet je zeker dat je de les wilt stoppen? Studenten kunnen daarna uitchecken.",
      [
        { text: "Annuleren", style: "cancel" },
        {
          text: "Stop Les",
          style: "destructive",
          onPress: () => stopLessonMutation.mutate(activeLesson.id),
        },
      ]
    );
  };

  // Button text as typed strings
  const stopButtonText: string = stopLessonMutation.isPending ? "Bezig..." : "Stop Les";
  const startButtonText: string = startLessonMutation.isPending ? "Bezig..." : "Start Les";

  // If there's an active lesson, show the active lesson view
  if (activeLesson) {
    return (
      <DefaultView>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <ThemedText type="title">Actieve Les</ThemedText>
            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <ThemedText style={styles.activeBadgeText}>Live</ThemedText>
            </View>
          </View>

          <View style={styles.activeCard}>
            <View style={styles.activeCardRow}>
              <Icons name="users" size={20} color={Colors.primary["600"]} />
              <ThemedText style={styles.activeCardLabel}>Klas:</ThemedText>
              <ThemedText style={styles.activeCardValue}>
                {activeLesson.class_group?.name || "Onbekend"}
              </ThemedText>
            </View>
            <View style={styles.activeCardRow}>
              <Icons name="map-pin" size={20} color={Colors.primary["600"]} />
              <ThemedText style={styles.activeCardLabel}>Lokaal:</ThemedText>
              <ThemedText style={styles.activeCardValue}>
                {activeLesson.classroom?.name || "Onbekend"}
              </ThemedText>
            </View>
            <View style={styles.activeCardRow}>
              <Icons name="clock" size={20} color={Colors.primary["600"]} />
              <ThemedText style={styles.activeCardLabel}>Gestart:</ThemedText>
              <ThemedText style={styles.activeCardValue}>
                {new Date(activeLesson.start_time).toLocaleTimeString("nl-BE", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </ThemedText>
            </View>
          </View>

          <View style={styles.infoBox}>
            <Icons name="info" size={20} color={Colors.primary["600"]} />
            <ThemedText style={styles.infoText}>
              Studenten van {activeLesson.class_group?.name || "deze klas"} kunnen nu de QR-code scannen om in te checken.
            </ThemedText>
          </View>

          <Button
            onPress={handleStopLesson}
            style={styles.stopButton}
            disabled={stopLessonMutation.isPending}
          >
            {stopButtonText}
          </Button>
        </ScrollView>
      </DefaultView>
    );
  }

  // Show start lesson form
  return (
    <DefaultView>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <ThemedText type="title">Les Starten</ThemedText>
          <ThemedText style={styles.subtitle}>
            Selecteer een klas en lokaal om de les te starten
          </ThemedText>
        </View>

        {/* Lesson Name Input */}
        <View style={styles.pickerContainer}>
          <ThemedText style={styles.label}>Naam van de les (optioneel)</ThemedText>
          <TextInput
            style={styles.textInput}
            placeholder="Bijv. Programming 6"
            placeholderTextColor={Colors.gray["400"]}
            value={lessonName}
            onChangeText={setLessonName}
          />
        </View>

        {/* Class Group Picker */}
        <View style={styles.pickerContainer}>
          <ThemedText style={styles.label}>Klas</ThemedText>
          <Pressable
            style={styles.picker}
            onPress={() => setShowClassGroupPicker(!showClassGroupPicker)}
          >
            <ThemedText style={selectedClassGroupData ? styles.pickerText : styles.pickerPlaceholder}>
              {selectedClassGroupData?.name || "Selecteer een klas..."}
            </ThemedText>
            <Icons
              name={showClassGroupPicker ? "chevron-up" : "chevron-down"}
              size={20}
              color={Colors.gray["500"]}
            />
          </Pressable>
          
          {showClassGroupPicker && (
            <View style={styles.pickerOptions}>
              {classGroups?.map((cg: ClassGroup) => (
                <Pressable
                  key={cg.id}
                  style={[
                    styles.pickerOption,
                    selectedClassGroup === cg.id && styles.pickerOptionSelected,
                  ]}
                  onPress={() => {
                    setSelectedClassGroup(cg.id);
                    setShowClassGroupPicker(false);
                  }}
                >
                  <ThemedText
                    style={[
                      styles.pickerOptionText,
                      selectedClassGroup === cg.id && styles.pickerOptionTextSelected,
                    ]}
                  >
                    {cg.name}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Classroom Picker */}
        <View style={styles.pickerContainer}>
          <ThemedText style={styles.label}>Lokaal</ThemedText>
          <Pressable
            style={styles.picker}
            onPress={() => setShowClassroomPicker(!showClassroomPicker)}
          >
            <ThemedText style={selectedClassroomData ? styles.pickerText : styles.pickerPlaceholder}>
              {selectedClassroomData?.name || "Selecteer een lokaal..."}
            </ThemedText>
            <Icons
              name={showClassroomPicker ? "chevron-up" : "chevron-down"}
              size={20}
              color={Colors.gray["500"]}
            />
          </Pressable>
          
          {showClassroomPicker && (
            <View style={styles.pickerOptions}>
              {classrooms?.map((cr: Classroom) => (
                <Pressable
                  key={cr.id}
                  style={[
                    styles.pickerOption,
                    selectedClassroom === cr.id && styles.pickerOptionSelected,
                  ]}
                  onPress={() => {
                    setSelectedClassroom(cr.id);
                    setShowClassroomPicker(false);
                  }}
                >
                  <ThemedText
                    style={[
                      styles.pickerOptionText,
                      selectedClassroom === cr.id && styles.pickerOptionTextSelected,
                    ]}
                  >
                    {cr.name}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <Button
          onPress={handleStartLesson}
          disabled={!selectedClassGroup || !selectedClassroom || startLessonMutation.isPending}
        >
          {startButtonText}
        </Button>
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
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: Spacing.xs,
    color: Colors.gray["700"],
  },
  pickerContainer: {
    marginBottom: Spacing.lg,
  },
  textInput: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.primary["200"],
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: 16,
    color: Colors.text,
  },
  picker: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.primary["200"],
    borderRadius: 8,
    padding: Spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pickerText: {
    fontSize: 16,
    color: Colors.text,
  },
  pickerPlaceholder: {
    fontSize: 16,
    color: Colors.gray["400"],
  },
  pickerOptions: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.primary["200"],
    borderRadius: 8,
    marginTop: Spacing.xs,
    overflow: "hidden",
  },
  pickerOption: {
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.primary["100"],
  },
  pickerOptionSelected: {
    backgroundColor: Colors.primary["50"],
  },
  pickerOptionText: {
    fontSize: 16,
  },
  pickerOptionTextSelected: {
    color: Colors.primary["700"],
    fontWeight: "600",
  },
  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DCFCE7",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 20,
    marginTop: Spacing.sm,
    alignSelf: "flex-start",
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#16A34A",
    marginRight: Spacing.xs,
  },
  activeBadgeText: {
    color: "#16A34A",
    fontSize: 14,
    fontWeight: "600",
  },
  activeCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.primary["200"],
    marginBottom: Spacing.lg,
  },
  activeCardRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  activeCardLabel: {
    marginLeft: Spacing.sm,
    color: Colors.gray["600"],
    fontSize: 14,
    width: 60,
  },
  activeCardValue: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 8,
    backgroundColor: Colors.primary["50"],
    borderWidth: 1,
    borderColor: Colors.primary["300"],
    marginBottom: Spacing.xl,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: Colors.primary["700"],
  },
  stopButton: {
    backgroundColor: "#DC2626",
  },
});

export default StartLessonLayout;
