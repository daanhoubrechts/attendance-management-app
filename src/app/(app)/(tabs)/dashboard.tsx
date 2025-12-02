import {
  getAttendancesByDate,
  markAsAbsent,
  markAsPresent,
} from "@core/modules/attendances/api.attendances";
import { AttendanceWithDetails } from "@core/modules/attendances/types.attendances";
import { API } from "@core/network/supabase/api";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import Icons from "@expo/vector-icons/Feather";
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

const DashboardLayout = () => {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [expandedClassroom, setExpandedClassroom] = useState<string | null>(
    null
  );
  const queryClient = useQueryClient();

  const {
    data: attendances,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["daily-attendances", selectedDate],
    queryFn: () => getAttendancesByDate(selectedDate),
    refetchInterval: 10000, // Automatisch refetch elke 10 seconden als backup
  });

  // Realtime subscription voor attendances
  useEffect(() => {
    const channel = API.channel("attendances-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "attendances" },
        () => {
          // Refetch data wanneer er wijzigingen zijn
          queryClient.invalidateQueries({
            queryKey: ["daily-attendances", selectedDate],
          });
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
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

  const handleDayPress = (day: { dateString: string }) => {
    setSelectedDate(day.dateString);
    setExpandedClassroom(null);
  };

  const handleToggleStatus = (attendance: AttendanceWithDetails) => {
    const studentName = `${attendance.profile?.first_name || ""} ${
      attendance.profile?.last_name || ""
    }`.trim();
    const isPresent = attendance.status === "present";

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
              markAbsentMutation.mutate(attendance.id);
            } else {
              markPresentMutation.mutate(attendance.id);
            }
          },
        },
      ]
    );
  };

  // Groepeer attendances per lokaal
  const attendancesByClassroom = (attendances || []).reduce(
    (
      acc: Record<string, AttendanceWithDetails[]>,
      att: AttendanceWithDetails
    ) => {
      const classroomName = att.lesson?.classroom?.name || "Onbekend lokaal";
      if (!acc[classroomName]) {
        acc[classroomName] = [];
      }
      acc[classroomName].push(att);
      return acc;
    },
    {}
  );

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
            [selectedDate]: {
              selected: true,
              selectedColor: Colors.primary["500"],
            },
          }}
          theme={{
            selectedDayBackgroundColor: Colors.primary["500"],
            todayTextColor: Colors.primary["600"],
            arrowColor: Colors.primary["500"],
            textDayFontFamily: "fira-sans",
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
        ) : Object.keys(attendancesByClassroom).length > 0 ? (
          <View style={styles.classroomList}>
            {Object.entries(attendancesByClassroom).map(
              ([classroom, students]) => (
                <View key={classroom} style={styles.classroomCard}>
                  <Pressable
                    style={styles.classroomHeader}
                    onPress={() =>
                      setExpandedClassroom(
                        expandedClassroom === classroom ? null : classroom
                      )
                    }
                  >
                    <ThemedText type="subtitle">{classroom}</ThemedText>
                    <View style={styles.badge}>
                      <ThemedText style={styles.badgeText}>
                        {students.length} student
                        {students.length !== 1 ? "en" : ""}
                      </ThemedText>
                    </View>
                  </Pressable>

                  {expandedClassroom === classroom && (
                    <View style={styles.studentList}>
                      {students.map((student) => (
                        <View key={student.id} style={styles.studentRow}>
                          <View style={styles.studentInfo}>
                            <ThemedText style={styles.studentName}>
                              {student.profile?.first_name}{" "}
                              {student.profile?.last_name}
                            </ThemedText>
                            <ThemedText style={styles.studentTime}>
                              In:{" "}
                              {student.check_in_time
                                ? new Date(
                                    student.check_in_time
                                  ).toLocaleTimeString("nl-BE", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })
                                : "-"}
                              {student.check_out_time
                                ? ` • Uit: ${new Date(
                                    student.check_out_time
                                  ).toLocaleTimeString("nl-BE", {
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
                                  : styles.presentBadge
                              }
                              onPress={() => handleToggleStatus(student)}
                            >
                              <ThemedText
                                style={
                                  student.status === "absent"
                                    ? styles.absentText
                                    : styles.presentText
                                }
                              >
                                {student.status === "absent"
                                  ? "Afwezig"
                                  : "Aanwezig"}
                              </ThemedText>
                            </Pressable>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )
            )}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <ThemedText style={styles.emptyText}>
              Geen aanwezigheden op deze dag
            </ThemedText>
          </View>
        )}
      </ScrollView>
    </DefaultView>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: Spacing.xl,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary["50"],
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing["2xs"],
    borderRadius: 12,
    gap: 4,
  },
  liveIcon: {
    marginLeft: 4,
  },
  liveText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.primary["700"],
  },
  subtitle: {
    marginTop: Spacing.sm,
    opacity: 0.7,
    fontSize: 14,
  },
  resultHeader: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  classroomList: {
    gap: Spacing.md,
  },
  classroomCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary["200"],
    overflow: "hidden",
  },
  classroomHeader: {
    padding: Spacing.lg,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badge: {
    backgroundColor: Colors.primary["50"],
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 20,
  },
  badgeText: {
    color: Colors.primary["700"],
    fontSize: 14,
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
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.primary["50"],
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 15,
    fontWeight: "500",
  },
  studentTime: {
    fontSize: 13,
    opacity: 0.6,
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
  emptyState: {
    padding: Spacing.xl,
    alignItems: "center",
  },
  emptyText: {
    opacity: 0.6,
    textAlign: "center",
  },
});

export default DashboardLayout;
