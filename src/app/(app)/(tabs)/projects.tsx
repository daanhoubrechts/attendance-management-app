import {
  getStudentAttendances,
  getStudentAttendancesByDate,
} from "@core/modules/attendances/api.attendances";
import DailyAttendanceDetails from "@design/Calendar/DailyAttendanceDetails";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import useUser from "@functional/auth/useUser";
import { Colors, Spacing } from "@style/theme";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Calendar } from "react-native-calendars";

const AttendanceLayout = () => {
  const user = useUser();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const { data: attendances, isLoading } = useQuery({
    queryKey: ["student-attendances", user?.id],
    queryFn: () => getStudentAttendances(user!.id),
    enabled: !!user,
  });

  const { data: dailyAttendances, isLoading: isDailyLoading } = useQuery({
    queryKey: ["student-daily-attendances", user?.id, selectedDate],
    queryFn: () => getStudentAttendancesByDate(user!.id, selectedDate!),
    enabled: !!user && !!selectedDate,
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
      dotColor: Colors.primary["800"],
      selected: selectedDate === date,
      selectedColor: selectedDate === date ? Colors.primary["500"] : undefined,
    };
    return acc;
  }, {} as any);

  // Always highlight the selected date, even if it has no attendances
  if (selectedDate && !markedDates[selectedDate]) {
    markedDates[selectedDate] = {
      selected: true,
      selectedColor: Colors.primary["500"],
    };
  }

  const handleDayPress = (day: { dateString: string }) => {
    setSelectedDate(day.dateString);
  };

  return (
    <DefaultView>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <ThemedText type="title">Mijn Aanwezigheden</ThemedText>
          <ThemedText style={styles.subtitle}>
            Klik op een dag voor details
          </ThemedText>
        </View>

        <Calendar
          markedDates={markedDates}
          onDayPress={handleDayPress}
          firstDay={1}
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

        {selectedDate && (
          <>
            {isDailyLoading ? (
              <View style={styles.loadingContainer}>
                <LoadingIndicator />
              </View>
            ) : (
              <DailyAttendanceDetails
                attendances={dailyAttendances || []}
                selectedDate={selectedDate}
              />
            )}
          </>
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
  loadingContainer: {
    marginTop: Spacing.xl,
    alignItems: "center",
    padding: Spacing.xl,
  },
});

export default AttendanceLayout;
