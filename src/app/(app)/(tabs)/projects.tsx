import { getStudentAttendances } from "@core/modules/attendances/api.attendances";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import Icons from "@expo/vector-icons/Feather";
import useUser from "@functional/auth/useUser";
import { Colors, Spacing } from "@style/theme";
import { useQuery } from "@tanstack/react-query";
import { ScrollView, StyleSheet, View } from "react-native";
import { Calendar } from "react-native-calendars";

const AttendanceLayout = () => {
  const user = useUser();

  const { data: attendances, isLoading } = useQuery({
    queryKey: ["student-attendances", user?.id],
    queryFn: () => getStudentAttendances(user!.id),
    enabled: !!user,
  });

  if (isLoading || !user) {
    return (
      <DefaultView>
        <LoadingIndicator />
      </DefaultView>
    );
  }

  const getStatusColor = (status: string) => 
    status === "present" ? Colors.success["500"] : Colors.error["500"];

  const getStatusLabel = (status: string) => 
    status === "present" ? "Aanwezig" : "Afwezig";

  const getStatusIcon = (status: string) => 
    status === "present" ? "check-circle" : "x-circle";

  // Group by date
  const groupedAttendances = (attendances || []).reduce((acc, attendance) => {
    const date = attendance.lesson?.start_time
      ? new Date(attendance.lesson.start_time).toLocaleDateString("nl-BE")
      : "Onbekend";
    if (!acc[date]) acc[date] = [];
    acc[date].push(attendance);
    return acc;
  }, {} as Record<string, typeof attendances>);

  const sortedDates = Object.keys(groupedAttendances).sort((a, b) => {
    if (a === "Onbekend") return 1;
    if (b === "Onbekend") return -1;
    return new Date(b.split("/").reverse().join("-")).getTime() - new Date(a.split("/").reverse().join("-")).getTime();
  });

  // Calculate statistics
  const totalPresent = attendances?.filter((a) => a.status === "present").length || 0;
  const totalAbsent = attendances?.filter((a) => a.status === "absent").length || 0;
  const total = attendances?.length || 0;

  // Get all dates with attendances for calendar marking
  const markedDates = (attendances || []).reduce((acc, att) => {
    if (!att.lesson?.start_time) return acc;
    const date = new Date(att.lesson.start_time).toISOString().split("T")[0];
    const isPresent = att.status === "present";
    acc[date] = {
      marked: true,
      dotColor: isPresent ? Colors.success["500"] : Colors.error["500"],
    };
    return acc;
  }, {} as Record<string, any>);

  return (
    <DefaultView>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <ThemedText type="title">Mijn Aanwezigheden</ThemedText>
          <ThemedText style={styles.subtitle}>
            Overzicht van al je aanwezigheden
          </ThemedText>
        </View>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: Colors.success["100"] }]}>
            <Icons name="check-circle" size={24} color={Colors.success["700"]} />
            <ThemedText style={[styles.statNumber, { color: Colors.success["700"] }]}>
              {totalPresent}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Aanwezig</ThemedText>
          </View>
          <View style={[styles.statCard, { backgroundColor: Colors.error["100"] }]}>
            <Icons name="x-circle" size={24} color={Colors.error["700"]} />
            <ThemedText style={[styles.statNumber, { color: Colors.error["700"] }]}>
              {totalAbsent}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Afwezig</ThemedText>
          </View>
        </View>

        {/* Calendar */}
        <View style={styles.calendarContainer}>
          <Calendar
            markedDates={markedDates}
            theme={{
              todayTextColor: Colors.primary["600"],
              arrowColor: Colors.primary["500"],
              textDayFontFamily: "fira-sans",
              textMonthFontFamily: "fira-sans-semi-bold",
              textDayHeaderFontFamily: "fira-sans-semi-bold",
            }}
          />
        </View>

        {/* Attendance List */}
        {sortedDates.length > 0 ? (
          sortedDates.map((date) => (
            <View key={date} style={styles.dateGroup}>
              <ThemedText type="subtitle" style={styles.dateHeader}>
                {date}
              </ThemedText>
              {groupedAttendances[date].map((attendance) => (
                <View key={attendance.id} style={styles.attendanceCard}>
                  <View style={styles.attendanceHeader}>
                    <View style={styles.lessonInfo}>
                      <ThemedText type="subtitle">
                        {attendance.lesson?.classroom?.name || "Onbekend lokaal"}
                      </ThemedText>
                      <ThemedText style={styles.lessonMeta}>
                        {attendance.lesson?.class_group?.name}
                      </ThemedText>
                      {attendance.lesson?.start_time && (
                        <ThemedText style={styles.lessonTime}>
                          {new Date(attendance.lesson.start_time).toLocaleTimeString("nl-BE", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {attendance.lesson.end_time &&
                            " - " +
                              new Date(attendance.lesson.end_time).toLocaleTimeString("nl-BE", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                        </ThemedText>
                      )}
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: getStatusColor(attendance.status) + "20" },
                      ]}
                    >
                      <Icons
                        name={getStatusIcon(attendance.status)}
                        size={20}
                        color={getStatusColor(attendance.status)}
                      />
                      <ThemedText
                        style={[styles.statusText, { color: getStatusColor(attendance.status) }]}
                      >
                        {getStatusLabel(attendance.status)}
                      </ThemedText>
                    </View>
                  </View>
                  {attendance.check_in_time && (
                    <View style={styles.checkTimes}>
                      <ThemedText style={styles.checkTime}>
                        ✓ In: {new Date(attendance.check_in_time).toLocaleTimeString("nl-BE")}
                      </ThemedText>
                      {attendance.check_out_time && (
                        <ThemedText style={styles.checkTime}>
                          ✓ Out: {new Date(attendance.check_out_time).toLocaleTimeString("nl-BE")}
                        </ThemedText>
                      )}
                    </View>
                  )}
                </View>
              ))}
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Icons name="calendar" size={64} color={Colors.gray["400"]} />
            <ThemedText type="subtitle" style={styles.emptyTitle}>
              Nog geen aanwezigheden
            </ThemedText>
            <ThemedText style={styles.emptyText}>
              Check in bij een les om je aanwezigheden te zien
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
  subtitle: {
    marginTop: Spacing.sm,
    opacity: 0.7,
    fontSize: 14,
  },
  statsContainer: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  calendarContainer: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gray["200"],
    padding: Spacing.sm,
    marginBottom: Spacing.xl,
    overflow: "hidden",
  },
  statCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: 12,
    alignItems: "center",
    gap: Spacing.xs,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
  },
  statLabel: {
    fontSize: 11,
    opacity: 0.8,
  },
  dateGroup: {
    marginBottom: Spacing.xl,
  },
  dateHeader: {
    marginBottom: Spacing.md,
    color: Colors.gray["700"],
  },
  attendanceCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.gray["200"],
    marginBottom: Spacing.md,
  },
  attendanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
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
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  checkTimes: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.gray["200"],
    gap: Spacing.xs,
  },
  checkTime: {
    fontSize: 12,
    color: Colors.gray["600"],
  },
  emptyState: {
    alignItems: "center",
    padding: Spacing.xl,
    marginTop: Spacing.xl,
  },
  emptyTitle: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    opacity: 0.7,
  },
  emptyText: {
    opacity: 0.5,
    textAlign: "center",
  },
});

export default AttendanceLayout;
