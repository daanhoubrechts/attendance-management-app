import { getAttendancesByDate } from "@core/modules/attendances/api.attendances";
import { AttendanceWithDetails } from "@core/modules/attendances/types.attendances";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import { Colors, Spacing } from "@style/theme";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Calendar } from "react-native-calendars";

const DashboardLayout = () => {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const { data: attendances, isLoading } = useQuery({
    queryKey: ["daily-attendances", selectedDate],
    queryFn: () => getAttendancesByDate(selectedDate),
  });

  const handleDayPress = (day: { dateString: string }) => {
    setSelectedDate(day.dateString);
  };

  // Count attendances per lesson/classroom
  const classroomStats = (attendances || []).reduce(
    (acc: Record<string, number>, att: AttendanceWithDetails) => {
      const lesson = att.lesson?.name || "Onbekend";
      acc[lesson] = (acc[lesson] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <DefaultView>
      <View style={styles.header}>
        <ThemedText type="title">Docent Dashboard</ThemedText>
        <ThemedText style={styles.subtitle}>
          Selecteer een dag om aanwezigheden te bekijken
        </ThemedText>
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
      ) : attendances && attendances.length > 0 ? (
        <ScrollView style={styles.classroomList}>
          {Object.entries(classroomStats).map(([classroom, count]) => (
            <View key={classroom} style={styles.classroomCard}>
              <ThemedText type="subtitle">{classroom}</ThemedText>
              <View style={styles.badge}>
                <ThemedText style={styles.badgeText}>
                  {count} studenten
                </ThemedText>
              </View>
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <ThemedText style={styles.emptyText}>
            Geen aanwezigheden op deze dag
          </ThemedText>
        </View>
      )}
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
  resultHeader: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  classroomList: {
    flex: 1,
  },
  classroomCard: {
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary["200"],
    marginBottom: Spacing.md,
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
