import { AttendanceWithDetails } from "@core/modules/attendances/types.attendances";
import ThemedText from "@design/Typography/ThemedText";
import Icons from "@expo/vector-icons/Feather";
import { Colors, Spacing } from "@style/theme";
import { StyleSheet, View } from "react-native";

type Props = {
  attendances: AttendanceWithDetails[];
  selectedDate: string;
};

const DailyAttendanceDetails = ({ attendances, selectedDate }: Props) => {
  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString("nl-BE", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("nl-BE", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (attendances.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Icons name="calendar" size={20} color={Colors.gray["500"]} />
          <ThemedText type="subtitle" style={styles.title}>
            {formatDate(selectedDate)}
          </ThemedText>
        </View>
        <View style={styles.emptyContainer}>
          <Icons name="x-circle" size={24} color={Colors.gray["400"]} />
          <ThemedText style={styles.emptyText}>
            Geen aanwezigheden op deze datum
          </ThemedText>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Icons name="calendar" size={20} color={Colors.primary["500"]} />
        <ThemedText type="subtitle" style={styles.title}>
          {formatDate(selectedDate)}
        </ThemedText>
      </View>

      <View style={styles.attendanceList}>
        {attendances.map((attendance, index) => (
          <View key={attendance.id} style={styles.attendanceItem}>
            <View style={styles.classroomHeader}>
              <Icons name="map-pin" size={16} color={Colors.primary["500"]} />
              <ThemedText style={styles.classroomName}>
                {attendance.classroom.name}
              </ThemedText>
            </View>

            <View style={styles.timeContainer}>
              <View style={styles.timeRow}>
                <View style={styles.timeInfo}>
                  <Icons
                    name="log-in"
                    size={14}
                    color={Colors.primary["600"]}
                  />
                  <ThemedText style={styles.timeText}>
                    {formatTime(attendance.check_in_time)}
                  </ThemedText>
                </View>

                <ThemedText style={styles.separator}>-</ThemedText>

                <View style={styles.timeInfo}>
                  <Icons
                    name="log-out"
                    size={14}
                    color={
                      attendance.check_out_time
                        ? Colors.error["600"]
                        : Colors.gray["400"]
                    }
                  />
                  <ThemedText
                    style={[
                      styles.timeText,
                      !attendance.check_out_time && styles.notCheckedOut,
                    ]}
                  >
                    {attendance.check_out_time
                      ? formatTime(attendance.check_out_time)
                      : "nog niet uitgecheckt"}
                  </ThemedText>
                </View>
              </View>
            </View>

            {index < attendances.length - 1 && <View style={styles.divider} />}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.gray["200"],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray["200"],
  },
  title: {
    marginLeft: Spacing.sm,
    color: Colors.gray["700"],
    textTransform: "capitalize",
  },
  emptyContainer: {
    alignItems: "center",
    padding: Spacing.xl,
  },
  emptyText: {
    marginTop: Spacing.sm,
    opacity: 0.6,
    textAlign: "center",
  },
  attendanceList: {
    gap: Spacing.md,
  },
  attendanceItem: {
    paddingVertical: Spacing.sm,
  },
  classroomHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  classroomName: {
    marginLeft: Spacing.xs,
    fontWeight: "600",
    color: Colors.gray["800"],
  },
  timeContainer: {
    marginLeft: Spacing.lg,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  timeInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  timeText: {
    fontSize: 14,
    color: Colors.gray["700"],
  },
  notCheckedOut: {
    color: Colors.error["500"],
    fontStyle: "italic",
  },
  separator: {
    color: Colors.gray["400"],
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.gray["200"],
    marginTop: Spacing.md,
  },
});

export default DailyAttendanceDetails;
