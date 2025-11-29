import { getStudentAttendances } from "@core/modules/attendances/api.attendances";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import useUser from "@functional/auth/useUser";
import { Colors, Spacing } from "@style/theme";
import { useQuery } from "@tanstack/react-query";
import { StyleSheet, View } from "react-native";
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

  // Convert attendances to marked dates (green dots on calendar)
  const markedDates = (attendances || []).reduce((acc, attendance) => {
    const date = attendance.check_in_time.split("T")[0]; // Format: "2025-11-29"
    acc[date] = {
      marked: true,
      dotColor: Colors.primary["500"],
      selected: false,
    };
    return acc;
  }, {} as any);

  return (
    <DefaultView>
      <View style={styles.header}>
        <ThemedText type="title">Mijn Aanwezigheden</ThemedText>
        <ThemedText style={styles.subtitle}>
          Dagen met een bolletje = aanwezig geweest
        </ThemedText>
      </View>

      <Calendar
        markedDates={markedDates}
        theme={{
          selectedDayBackgroundColor: Colors.primary["500"],
          todayTextColor: Colors.primary["600"],
          arrowColor: Colors.primary["500"],
          dotColor: Colors.primary["500"],
          textDayFontFamily: "fira-sans",
          textMonthFontFamily: "fira-sans-semi-bold",
          textDayHeaderFontFamily: "fira-sans-semi-bold",
        }}
      />

      <View style={styles.stats}>
        <View style={styles.statCard}>
          <ThemedText type="subtitle" style={styles.statNumber}>
            {attendances?.length || 0}
          </ThemedText>
          <ThemedText style={styles.statLabel}>Totaal Check-ins</ThemedText>
        </View>
      </View>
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
  stats: {
    marginTop: Spacing.xl,
    alignItems: "center",
  },
  statCard: {
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary["200"],
    alignItems: "center",
    minWidth: 150,
  },
  statNumber: {
    fontSize: 32,
    color: Colors.primary["600"],
  },
  statLabel: {
    marginTop: Spacing.xs,
    opacity: 0.7,
    fontSize: 14,
  },
});

export default AttendanceLayout;