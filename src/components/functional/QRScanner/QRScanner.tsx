import {
  checkIn,
  checkOut,
  getCurrentAttendance,
} from "@core/modules/attendances/api.attendances";
import { CreateAttendanceBody } from "@core/modules/attendances/types.attendances";
import { getClassroomByQRCode } from "@core/modules/classrooms/api.classrooms";
import { getOrCreateLesson } from "@core/modules/lessons/api.lessons";
import { API } from "@core/network/supabase/api";
import Button from "@design/Button/Button";
import ThemedText from "@design/Typography/ThemedText";
import DefaultView from "@design/View/DefaultView";
import Icons from "@expo/vector-icons/Feather";
import useUser from "@functional/auth/useUser";
import { Colors, Spacing } from "@style/theme";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions,
} from "expo-camera";
import { useEffect, useState } from "react";
import { Alert, StyleSheet, TouchableOpacity, View } from "react-native";

interface QRScannerProps {
  onClose: () => void;
}

const QRScanner = ({ onClose }: QRScannerProps) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [processing, setProcessing] = useState(false);
  const user = useUser();

  // Automatically request permission when component mounts
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  // Get active attendance to check if user is already checked in
  const { data: activeAttendance } = useQuery({
    queryKey: ["active-attendance", user?.id],
    queryFn: () => getCurrentAttendance(user!.id),
    enabled: !!user,
  });

  const createAttendanceMutation = useMutation({
    mutationFn: (data: CreateAttendanceBody) => checkIn(data),
    onSuccess: () => {
      Alert.alert("Check-in succesvol", "Je bent succesvol ingecheckt!", [
        { text: "OK", onPress: onClose },
      ]);
    },
    onError: (error) => {
      Alert.alert("Fout", `Check-in mislukt: ${error.message}`);
      setScanned(false);
      setProcessing(false);
    },
  });

  const checkOutMutation = useMutation({
    mutationFn: (attendanceId: string) => checkOut(attendanceId),
    onSuccess: () => {
      Alert.alert("Check-out succesvol", "Je bent succesvol uitgecheckt!", [
        { text: "OK", onPress: onClose },
      ]);
    },
    onError: (error) => {
      Alert.alert("Fout", `Check-out mislukt: ${error.message}`);
      setScanned(false);
      setProcessing(false);
    },
  });

  // Combined mutation for checkout and then checkin
  const checkOutAndInMutation = useMutation({
    mutationFn: async ({
      attendanceId,
      newAttendance,
    }: {
      attendanceId: string;
      newAttendance: CreateAttendanceBody;
    }) => {
      // First checkout from previous location
      await checkOut(attendanceId);
      // Then checkin to new location
      return checkIn(newAttendance);
    },
    onSuccess: () => {
      Alert.alert(
        "Check-out en Check-in succesvol",
        "Je bent uitgecheckt uit het vorige lokaal en ingecheckt in het nieuwe lokaal!",
        [{ text: "OK", onPress: onClose }]
      );
    },
    onError: (error) => {
      Alert.alert("Fout", `Check-out/Check-in mislukt: ${error.message}`);
      setScanned(false);
      setProcessing(false);
    },
  });

  // If permission is denied and can't ask again, show error and close
  if (permission && !permission.granted && !permission.canAskAgain) {
    Alert.alert(
      "Camera toegang geweigerd",
      "Ga naar instellingen om camera toegang in te schakelen voor QR-code scanning.",
      [{ text: "OK", onPress: onClose }]
    );
    return null;
  }

  // Don't render camera until we have permission
  if (!permission?.granted) {
    return (
      <DefaultView>
        <View style={styles.permissionContainer}>
          <ThemedText>Camera toegang aanvragen...</ThemedText>
        </View>
      </DefaultView>
    );
  }

  const handleBarCodeScanned = async ({ data }: BarcodeScanningResult) => {
    if (scanned || processing) return;

    setScanned(true);
    setProcessing(true);

    try {
      // Find classroom by QR code
      const classroom = await getClassroomByQRCode(data);

      if (!classroom) {
        Alert.alert(
          "Ongeldige QR-code",
          "Deze QR-code wordt niet herkend als een geldige lokaal QR-code.",
          [
            {
              text: "OK",
              onPress: () => {
                setScanned(false);
                setProcessing(false);
              },
            },
          ]
        );
        return;
      }

      if (!user) {
        Alert.alert("Fout", "Gebruiker niet ingelogd");
        return;
      }

      // Get or create a lesson for this classroom and today's date
      const today = new Date().toISOString().split("T")[0];
      const lessonId = await getOrCreateLesson(classroom.id, today, user.id);

      // Get fresh attendance data to avoid stale cache
      const currentAttendance = await getCurrentAttendance(user.id);

      // Check if there's already an attendance record for this lesson today
      const { data: existingTodayAttendance } = await API.from("attendances")
        .select("*")
        .eq("student_id", user.id)
        .eq("lesson_id", lessonId)
        .gte("check_in_time", new Date(today).toISOString())
        .lt(
          "check_in_time",
          new Date(
            new Date(today).getTime() + 24 * 60 * 60 * 1000
          ).toISOString()
        )
        .maybeSingle();

      if (currentAttendance && currentAttendance.status === "present") {
        // Check if user is trying to scan the same location they're already in
        if (currentAttendance.lesson_id === lessonId) {
          // Same location - just check out
          checkOutMutation.mutate(currentAttendance.id);
        } else {
          // Different location - checkout from old and checkin to new
          checkOutAndInMutation.mutate({
            attendanceId: currentAttendance.id,
            newAttendance: {
              student_id: user.id,
              lesson_id: lessonId,
            },
          });
        }
      } else if (existingTodayAttendance) {
        // There's already an attendance record for this lesson today
        if (existingTodayAttendance.check_out_time) {
          // User was already checked out - update the record to check in again
          const { error } = await API.from("attendances")
            .update({
              check_in_time: new Date().toISOString(),
              check_out_time: null,
              status: "present",
            })
            .eq("id", existingTodayAttendance.id);

          if (error) {
            Alert.alert("Fout", `Check-in mislukt: ${error.message}`);
            setScanned(false);
            setProcessing(false);
          } else {
            Alert.alert("Check-in succesvol", "Je bent succesvol ingecheckt!", [
              { text: "OK", onPress: onClose },
            ]);
          }
        } else {
          // User is still checked in to this lesson - check out
          checkOutMutation.mutate(existingTodayAttendance.id);
        }
      } else {
        // User is not checked in anywhere and no existing record for today - create new
        createAttendanceMutation.mutate({
          student_id: user.id,
          lesson_id: lessonId,
        });
      }
    } catch {
      Alert.alert(
        "Fout",
        "Er is een fout opgetreden bij het verwerken van de QR-code"
      );
      setScanned(false);
      setProcessing(false);
    }
  };

  const resetScanner = () => {
    setScanned(false);
    setProcessing(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Icons name="x" size={24} color={Colors.white} />
        </TouchableOpacity>
        <ThemedText style={styles.headerText}>
          {activeAttendance?.status === "checked_in"
            ? "Scan om uit te checken"
            : "Scan QR-code"}
        </ThemedText>
      </View>

      <CameraView
        style={styles.camera}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.scanArea}>
            <View style={styles.corner} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>

          <View style={styles.instructionContainer}>
            <ThemedText style={styles.instruction}>
              {processing
                ? "Verwerken..."
                : activeAttendance?.status === "present"
                ? "Positioneer de QR-code in het kader om uit te checken"
                : "Positioneer de QR-code in het kader"}
            </ThemedText>

            {activeAttendance?.status === "present" && (
              <View style={styles.statusContainer}>
                <Icons
                  name="check-circle"
                  size={16}
                  color={Colors.primary["500"]}
                />
                <ThemedText style={styles.statusText}>
                  Momenteel ingecheckt
                </ThemedText>
              </View>
            )}
          </View>
        </View>
      </CameraView>

      {scanned && (
        <View style={styles.bottomContainer}>
          <Button onPress={resetScanner} style={styles.outlineButton}>
            Opnieuw scannen
          </Button>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.primary["50"],
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xl,
    borderWidth: 3,
    borderColor: Colors.primary["200"],
  },
  title: {
    textAlign: "center",
    marginBottom: Spacing.md,
  },
  description: {
    textAlign: "center",
    marginBottom: Spacing.xl,
    opacity: 0.7,
  },
  buttonContainer: {
    width: "100%",
    gap: Spacing.md,
  },
  button: {
    width: "100%",
  },
  outlineButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: Colors.primary["500"],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    backgroundColor: "rgba(0,0,0,0.8)",
  },
  closeButton: {
    padding: Spacing.sm,
    marginRight: Spacing.md,
  },
  headerText: {
    flex: 1,
    color: Colors.white,
    fontSize: 18,
    fontWeight: "600",
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  scanArea: {
    width: 250,
    height: 250,
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "transparent",
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: 30,
    height: 30,
    borderColor: Colors.white,
    borderWidth: 3,
    top: -2,
    left: -2,
    borderBottomColor: "transparent",
    borderRightColor: "transparent",
  },
  topRight: {
    right: -2,
    left: "auto",
    borderBottomColor: "transparent",
    borderLeftColor: "transparent",
  },
  bottomLeft: {
    bottom: -2,
    top: "auto",
    borderTopColor: "transparent",
    borderRightColor: "transparent",
  },
  bottomRight: {
    bottom: -2,
    right: -2,
    top: "auto",
    left: "auto",
    borderTopColor: "transparent",
    borderLeftColor: "transparent",
  },
  instructionContainer: {
    marginTop: Spacing.xl,
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  instruction: {
    color: Colors.white,
    textAlign: "center",
    fontSize: 16,
    marginBottom: Spacing.md,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    backgroundColor: "rgba(14, 165, 233, 0.2)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
  },
  statusText: {
    color: Colors.primary["500"],
    fontSize: 14,
    fontWeight: "600",
  },
  bottomContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.8)",
    padding: Spacing.xl,
  },
});

export default QRScanner;
