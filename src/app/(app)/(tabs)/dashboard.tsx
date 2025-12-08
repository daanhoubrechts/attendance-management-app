import {
  checkIn,
  markAsAbsent,
  markAsPresent,
} from "@core/modules/attendances/api.attendances";
import { CreateAttendanceBody } from "@core/modules/attendances/types.attendances";
import { getLessonsByDate, getStudentsForLesson, LessonWithDetails, StudentAttendanceInfo } from "@core/modules/lessons/api.lessons";
import { API } from "@core/network/supabase/api";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import Icons from "@expo/vector-icons/Feather";
import useUser from "@functional/auth/useUser";
import { Colors, Spacing } from "@style/theme";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { Calendar } from "react-native-calendars";

// Type voor student met attendance info (komt uit getStudentsForLesson)
// StudentAttendanceInfo wordt geïmporteerd uit api.lessons.ts

const DashboardLayout = () => {
  const user = useUser(); // Get current docent
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [expandedLesson, setExpandedLesson] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Fetch alleen lessen van DEZE docent voor de geselecteerde datum
  const {
    data: lessons,
    isLoading: isLoadingLessons,
    isFetching,
  } = useQuery({
    queryKey: ["daily-lessons", selectedDate, user?.id],
    queryFn: () => getLessonsByDate(selectedDate, user!.id),
    enabled: !!user, // Alleen fetchen als user ingelogd is
    refetchInterval: 10000,
  });

  // Realtime subscription voor lessen
  useEffect(() => {
    const attendanceChannel = API.channel("attendances-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "attendances" },
        () => {
          // Invalidate lesson-students queries om studenten te herladen
          queryClient.invalidateQueries({
            queryKey: ["lesson-students"],
          });
        }
      )
      .subscribe();

    const lessonChannel = API.channel("lessons-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lessons" },
        () => {
          queryClient.invalidateQueries({
            queryKey: ["daily-lessons", selectedDate],
          });
        }
      )
      .subscribe();

    return () => {
      attendanceChannel.unsubscribe();
      lessonChannel.unsubscribe();
    };
  }, [selectedDate, queryClient]);

  const markAbsentMutation = useMutation({
    mutationFn: markAsAbsent,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["daily-attendances", selectedDate],
      });
    },
  });

  const markPresentMutation = useMutation({
    mutationFn: markAsPresent,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["daily-attendances", selectedDate],
      });
    },
  });

  // Mutation to create attendance record for student not yet checked in
  const createAttendanceMutation = useMutation({
    mutationFn: (data: CreateAttendanceBody) => checkIn(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["daily-attendances", selectedDate],
      });
    },
  });

  const handleDayPress = (day: { dateString: string }) => {
    setSelectedDate(day.dateString);
    setExpandedLesson(null);
  };

  const handleToggleStatus = (student: StudentAttendanceInfo, lessonId: string) => {
    const studentName = `${student.first_name} ${student.last_name}`.trim();
    
    // Als student nog geen attendance record heeft, maak er één aan
    if (!student.attendance_id) {
      Alert.alert(
        "Student markeren",
        `Wil je ${studentName || "deze student"} als aanwezig of afwezig markeren?`,
        [
          { text: "Annuleren", style: "cancel" },
          {
            text: "Markeer aanwezig",
            onPress: () => {
              createAttendanceMutation.mutate({
                student_id: student.student_id,
                lesson_id: lessonId,
                check_in_time: new Date().toISOString(),
                status: "present",
              });
            },
          },
          {
            text: "Markeer afwezig",
            style: "destructive",
            onPress: () => {
              createAttendanceMutation.mutate({
                student_id: student.student_id,
                lesson_id: lessonId,
                status: "absent",
              });
            },
          },
        ]
      );
      return;
    }

    const currentStatus = student.status;

    // For left_early students, show both options
    if (currentStatus === "left_early") {
      Alert.alert(
        "Status wijzigen",
        `${studentName || "Deze student"} heeft de les te vroeg verlaten. Wat wil je doen?`,
        [
          { text: "Annuleren", style: "cancel" },
          {
            text: "Markeer aanwezig",
            onPress: () => markPresentMutation.mutate(student.attendance_id!),
          },
          {
            text: "Markeer afwezig",
            style: "destructive",
            onPress: () => markAbsentMutation.mutate(student.attendance_id!),
          },
        ]
      );
      return;
    }

    // For present/absent students, toggle between the two
    const isPresent = currentStatus === "present";

    Alert.alert(
      isPresent ? "Markeer als afwezig" : "Markeer als aanwezig",
      `Weet je zeker dat je ${
        studentName || "deze student"
      } als ${isPresent ? "afwezig" : "aanwezig"} wilt markeren?`,
      [
        { text: "Annuleren", style: "cancel" },
        {
          text: isPresent ? "Markeer afwezig" : "Markeer aanwezig",
          style: isPresent ? "destructive" : "default",
          onPress: () => {
            if (isPresent) {
              markAbsentMutation.mutate(student.attendance_id!);
            } else {
              markPresentMutation.mutate(student.attendance_id!);
            }
          },
        },
      ]
    );
  };

  const isLoading = isLoadingLessons;

  // Helper function to get lesson display name
  const getLessonDisplayName = (lesson: LessonWithDetails): string => {
    if (lesson.name) {
      return lesson.name;
    }
    return `${lesson.class_group?.name || "Klas"} - ${new Date(lesson.start_time).toLocaleTimeString("nl-BE", {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  };

  return (
    <DefaultView>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <ThemedText type="title">Docent Dashboard</ThemedText>
            <View style={styles.liveIndicator}>
              {isFetching && (
                <ActivityIndicator size="small" color={Colors.primary["500"]} />
              )}
              <Icons
                name="radio"
                size={16}
                color={Colors.primary["500"]}
                style={styles.liveIcon}
              />
              <ThemedText style={styles.liveText}>Live</ThemedText>
            </View>
          </View>
        </View>

        <Calendar
          onDayPress={handleDayPress}
          markedDates={{
            [selectedDate]: { selected: true, selectedColor: Colors.primary["600"] },
          }}
          theme={{
            todayTextColor: Colors.primary["600"],
            selectedDayBackgroundColor: Colors.primary["600"],
            arrowColor: Colors.primary["600"],
            textMonthFontFamily: "fira-sans-semi-bold",
            textDayHeaderFontFamily: "fira-sans-semi-bold",
          }}
        />

        <View style={styles.resultHeader}>
          <ThemedText type="subtitle">
            {new Date(selectedDate).toLocaleDateString("nl-BE", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </ThemedText>
        </View>

        {isLoading ? (
          <LoadingIndicator />
        ) : lessons && lessons.length > 0 ? (
          <View style={styles.classroomList}>
            {lessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                expanded={expandedLesson === lesson.id}
                onToggleExpand={() =>
                  setExpandedLesson(expandedLesson === lesson.id ? null : lesson.id)
                }
                onToggleStatus={(student) => handleToggleStatus(student, lesson.id)}
                getLessonDisplayName={getLessonDisplayName}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <ThemedText style={styles.emptyText}>
              Geen lessen op deze dag
            </ThemedText>
          </View>
        )}
      </ScrollView>
    </DefaultView>
  );
};

// ============================================================
// COMPONENT: LessonCard - Toont één les met alle studenten
// ============================================================
type LessonCardProps = {
  lesson: LessonWithDetails;
  expanded: boolean;
  onToggleExpand: () => void;
  onToggleStatus: (student: StudentAttendanceInfo) => void;
  getLessonDisplayName: (lesson: LessonWithDetails) => string;
};

const LessonCard = ({
  lesson,
  expanded,
  onToggleExpand,
  onToggleStatus,
  getLessonDisplayName,
}: LessonCardProps) => {
  // SIMPEL: Gebruik getStudentsForLesson om alle studenten + status op te halen
  // Deze functie combineert automatisch studenten met hun aanwezigheid
  // Haal altijd studenten op zodat de teller in de header up-to-date is
  // refetchInterval: elke 10 seconden automatisch verversen
  const { data: students, isLoading: isLoadingStudents } = useQuery({
    queryKey: ["lesson-students", lesson.id],
    queryFn: () => getStudentsForLesson(lesson.id),
    refetchInterval: 10000, // Ververs elke 10 seconden voor live updates
  });

  // Tel studenten per status voor de badges
  const presentCount = (students || []).filter((s) => s.status === "present").length;
  const absentCount = (students || []).filter((s) => s.status === "absent").length;
  const leftEarlyCount = (students || []).filter((s) => s.status === "left_early").length;

  return (
    <View style={styles.classroomCard}>
      <Pressable style={styles.classroomHeader} onPress={onToggleExpand}>
        <View style={styles.lessonInfo}>
          <ThemedText type="subtitle">{getLessonDisplayName(lesson)}</ThemedText>
          <ThemedText style={styles.lessonMeta}>
            {lesson.classroom?.name} • {lesson.class_group?.name}
          </ThemedText>
        </View>
        <View style={styles.badgeContainer}>
          <View style={[styles.badge, styles.presentBadgeSmall]}>
            <ThemedText style={styles.badgeTextSmall}>{presentCount}</ThemedText>
          </View>
          {leftEarlyCount > 0 && (
            <View style={[styles.badge, styles.leftEarlyBadgeSmall]}>
              <ThemedText style={styles.badgeTextSmall}>{leftEarlyCount}</ThemedText>
            </View>
          )}
          <View style={[styles.badge, styles.absentBadgeSmall]}>
            <ThemedText style={styles.badgeTextSmall}>{absentCount}</ThemedText>
          </View>
        </View>
      </Pressable>

      {expanded && (
        <View style={styles.studentList}>
          {isLoadingStudents ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={Colors.primary["500"]} />
            </View>
          ) : students && students.length > 0 ? (
            students.map((student) => (
              <View key={student.student_id} style={styles.studentRow}>
                <View style={styles.studentInfo}>
                  <ThemedText style={styles.studentName}>
                    {student.first_name} {student.last_name}
                  </ThemedText>
                  <ThemedText style={styles.studentTime}>
                    {student.check_in_time
                      ? `In: ${new Date(student.check_in_time).toLocaleTimeString("nl-BE", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}`
                      : "Niet ingecheckt"}
                    {student.check_out_time
                      ? ` • Uit: ${new Date(student.check_out_time).toLocaleTimeString("nl-BE", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}`
                      : ""}
                  </ThemedText>
                </View>

                <View style={styles.studentActions}>
                  <Pressable
                    style={
                      student.status === "absent"
                        ? styles.absentBadge
                        : student.status === "left_early"
                        ? styles.leftEarlyBadge
                        : styles.presentBadge
                    }
                    onPress={() => onToggleStatus(student)}
                  >
                    <ThemedText
                      style={
                        student.status === "absent"
                          ? styles.absentText
                          : student.status === "left_early"
                          ? styles.leftEarlyText
                          : styles.presentText
                      }
                    >
                      {student.status === "absent"
                        ? "Afwezig"
                        : student.status === "left_early"
                        ? "Te vroeg"
                        : "Aanwezig"}
                    </ThemedText>
                  </Pressable>
                </View>
              </View>
            ))
          ) : (
            <ThemedText style={styles.noStudents}>
              Geen studenten in deze klas
            </ThemedText>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: Spacing.md,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary["50"],
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
    gap: 4,
  },
  liveIcon: {
    marginLeft: 4,
  },
  liveText: {
    color: Colors.primary["600"],
    fontSize: 12,
    fontWeight: "500",
  },
  resultHeader: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  classroomList: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  classroomCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary["200"],
    overflow: "hidden",
  },
  classroomHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.md,
  },
  lessonInfo: {
    flex: 1,
  },
  lessonMeta: {
    fontSize: 13,
    color: Colors.gray["500"],
    marginTop: 2,
  },
  badgeContainer: {
    flexDirection: "row",
    gap: 4,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 10,
  },
  presentBadgeSmall: {
    backgroundColor: "#DCFCE7",
  },
  leftEarlyBadgeSmall: {
    backgroundColor: "#FEF3C7",
  },
  absentBadgeSmall: {
    backgroundColor: "#FEE2E2",
  },
  badgeTextSmall: {
    fontSize: 12,
    fontWeight: "600",
  },
  studentList: {
    borderTopWidth: 1,
    borderTopColor: Colors.primary["100"],
  },
  studentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.primary["100"],
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 15,
    fontWeight: "500",
  },
  studentTime: {
    fontSize: 12,
    color: Colors.gray["500"],
    marginTop: 2,
  },
  studentActions: {
    marginLeft: Spacing.md,
  },
  absentBadge: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 8,
  },
  absentText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "500",
  },
  presentBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 8,
  },
  presentText: {
    color: "#16A34A",
    fontSize: 13,
    fontWeight: "500",
  },
  leftEarlyBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 8,
  },
  leftEarlyText: {
    color: "#D97706",
    fontSize: 13,
    fontWeight: "500",
  },
  emptyState: {
    padding: Spacing.xl,
    alignItems: "center",
  },
  emptyText: {
    opacity: 0.6,
    textAlign: "center",
  },
  loadingContainer: {
    padding: Spacing.lg,
    alignItems: "center",
  },
  noStudents: {
    padding: Spacing.md,
    textAlign: "center",
    opacity: 0.6,
  },
});

export default DashboardLayout;
