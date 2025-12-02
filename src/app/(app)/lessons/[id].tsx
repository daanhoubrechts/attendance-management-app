import { getLessonAttendances, updateStudentStatus } from "@core/modules/attendances/api.attendances";
import type { AttendanceStatus } from "@core/modules/attendances/types.attendances";
import { getLessonById } from "@core/modules/lessons/api.lessons";
import Button from "@design/Button/Button";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import Icons from "@expo/vector-icons/Feather";
import { Colors, Spacing } from "@style/theme";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";

const LessonDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: lesson, isLoading: lessonLoading } = useQuery({
    queryKey: ["lesson", id],
    queryFn: () => getLessonById(id!),
    enabled: !!id,
  });

  const { data: attendances, isLoading: attendancesLoading } = useQuery({
    queryKey: ["lesson-attendances", id],
    queryFn: () => getLessonAttendances(id!),
    enabled: !!id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ attendanceId, status }: { attendanceId: string; status: AttendanceStatus }) =>
      updateStudentStatus(attendanceId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lesson-attendances", id] });
    },
    onError: (error: any) => {
      Alert.alert("Fout", error.message || "Kon status niet aanpassen");
    },
  });

  const handleStatusChange = (attendanceId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "present" ? "absent" : "present";
    updateStatusMutation.mutate({
      attendanceId,
      status: nextStatus as AttendanceStatus,
    });
  };

  const getStatusColor = (status: string) => 
    status === "present" ? Colors.success["500"] : Colors.error["500"];

  const getStatusLabel = (status: string) => 
    status === "present" ? "Aanwezig" : "Afwezig";

  if (lessonLoading || attendancesLoading) {
    return (
      <DefaultView>
        <LoadingIndicator />
      </DefaultView>
    );
  }

  if (!lesson) {
    return (
      <DefaultView>
        <ThemedText>Les niet gevonden</ThemedText>
      </DefaultView>
    );
  }

  const presentCount = attendances?.filter((a) => a.status === "present").length || 0;
  const absentCount = attendances?.filter((a) => a.status === "absent").length || 0;
  const totalCount = attendances?.length || 0;

  return (
    <DefaultView>
      <ScrollView>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Icons name="arrow-left" size={20} color={Colors.primary["700"]} />
          </Pressable>
          <ThemedText type="title">{lesson.classroom?.name}</ThemedText>
          <ThemedText style={styles.subtitle}>{lesson.class_group?.name}</ThemedText>
          <ThemedText style={styles.time}>
            {new Date(lesson.start_time).toLocaleString("nl-BE")}
          </ThemedText>
        </View>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: Colors.success["100"] }]}>
            <ThemedText style={[styles.statNumber, { color: Colors.success["700"] }]}>
              {presentCount}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Aanwezig</ThemedText>
          </View>
          <View style={[styles.statCard, { backgroundColor: Colors.error["100"] }]}>
            <ThemedText style={[styles.statNumber, { color: Colors.error["700"] }]}>
              {absentCount}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Afwezig</ThemedText>
          </View>
        </View>

        {/* Attendance List */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Studenten ({totalCount})
          </ThemedText>

          {attendances && attendances.length > 0 ? (
            attendances.map((attendance) => (
              <View key={attendance.id} style={styles.attendanceCard}>
                <View style={styles.studentInfo}>
                  <ThemedText type="subtitle">
                    {attendance.student?.full_name || "Onbekend"}
                  </ThemedText>
                  {attendance.check_in_time && (
                    <ThemedText style={styles.checkInTime}>
                      Check-in: {new Date(attendance.check_in_time).toLocaleTimeString("nl-BE")}
                    </ThemedText>
                  )}
                  {attendance.check_out_time && (
                    <ThemedText style={styles.checkOutTime}>
                      Check-out: {new Date(attendance.check_out_time).toLocaleTimeString("nl-BE")}
                    </ThemedText>
                  )}
                </View>
                <Button
                  onPress={() => handleStatusChange(attendance.id, attendance.status as AttendanceStatus)}
                  disabled={updateStatusMutation.isPending}
                  style={[styles.statusButton, { backgroundColor: getStatusColor(attendance.status as AttendanceStatus) }]}
                >
                  {getStatusLabel(attendance.status as AttendanceStatus)}
                </Button>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Icons name="users" size={48} color={Colors.gray["400"]} />
              <ThemedText style={styles.emptyText}>Geen studenten in deze les</ThemedText>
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
  backButton: {
    marginBottom: Spacing.md,
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.md,
    minWidth: 40,
  },
  subtitle: {
    marginTop: Spacing.xs,
    opacity: 0.7,
    fontSize: 16,
  },
  time: {
    marginTop: Spacing.xs,
    fontSize: 14,
    color: Colors.gray["600"],
  },
  statsContainer: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: 12,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 28,
    fontWeight: "bold",
  },
  statLabel: {
    marginTop: Spacing.xs,
    fontSize: 12,
    opacity: 0.7,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  attendanceCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.gray["200"],
    marginBottom: Spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  studentInfo: {
    flex: 1,
  },
  checkInTime: {
    marginTop: Spacing.xs,
    fontSize: 12,
    color: Colors.success["600"],
  },
  checkOutTime: {
    marginTop: Spacing.xs,
    fontSize: 12,
    color: Colors.gray["600"],
  },
  statusButton: {
    paddingHorizontal: Spacing.md,
    minWidth: 100,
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

export default LessonDetailScreen;
