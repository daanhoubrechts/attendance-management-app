import { getLessonsByDate } from "@core/modules/lessons/api.lessons";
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

  const { data: lessons, isLoading } = useQuery({
    queryKey: ["daily-lessons", selectedDate],
    queryFn: () => getLessonsByDate(selectedDate),
  });

  const handleDayPress = (day: { dateString: string }) => {
    setSelectedDate(day.dateString);
  };

  // Count lessons per classroom
  const classroomStats = (lessons || []).reduce(
    (acc: Record<string, { count: number; classGroups: string[] }>, lesson: any) => {
      const classroom = lesson.classroom?.name || "Onbekend";
      if (!acc[classroom]) {
        acc[classroom] = { count: 0, classGroups: [] };
      }
      acc[classroom].count += 1;
      if (lesson.class_group?.name && !acc[classroom].classGroups.includes(lesson.class_group.name)) {
        acc[classroom].classGroups.push(lesson.class_group.name);
      }
      return acc;
    },
    {} as Record<string, { count: number; classGroups: string[] }>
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
      ) : lessons && lessons.length > 0 ? (
        <ScrollView style={styles.classroomList}>
          {Object.entries(classroomStats).map(([classroom, { count, classGroups }]) => (
            <View key={classroom} style={styles.classroomCard}>
              <View style={styles.classroomInfo}>
                <ThemedText type="subtitle">{classroom}</ThemedText>
                <ThemedText style={styles.classGroupText}>
                  {classGroups.join(", ")}
                </ThemedText>
              </View>
              <View style={styles.badge}>
                <ThemedText style={styles.badgeText}>{count} {count === 1 ? "les" : "lessen"}</ThemedText>
              </View>
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <ThemedText style={styles.emptyText}>
            Geen lessen op deze dag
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
  classroomInfo: {
    flex: 1,
  },
  classGroupText: {
    marginTop: Spacing.xs,
    fontSize: 12,
    color: Colors.gray["600"],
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
