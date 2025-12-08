import {
    checkIn,
    checkOut,
    getCurrentAttendance,
} from "@core/modules/attendances/api.attendances";
import { CreateAttendanceBody } from "@core/modules/attendances/types.attendances";
import { getClassroomByQRCode } from "@core/modules/classrooms/api.classrooms";
import { getActiveLessonForStudent } from "@core/modules/lessons/api.lessons";
import { API } from "@core/network/supabase/api";
import { isOnCampus } from "@core/utils/location";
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
import * as Location from "expo-location";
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

  // Automatically request camera and location permissions when component mounts
  useEffect(() => {
    const requestPermissions = async () => {
      // Request camera permission
      if (permission && !permission.granted && permission.canAskAgain) {
        requestPermission();
      }
      
      // Request location permission
      await Location.requestForegroundPermissionsAsync();
    };
    
    requestPermissions();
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
    mutationFn: ({ attendanceId, lessonActive }: { attendanceId: string; lessonActive: boolean }) =>
      checkOut(attendanceId, lessonActive),
    onSuccess: (_, variables) => {
      const message = variables.lessonActive
        ? "Je bent uitgecheckt, maar de les is nog bezig. Je status is 'te vroeg verlaten'."
        : "Je bent succesvol uitgecheckt!";
      Alert.alert("Check-out succesvol", message, [
        { text: "OK", onPress: onClose },
      ]);
    },
    onError: (error) => {
      Alert.alert("Fout", `Check-out mislukt: ${error.message}`);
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
      const classroom = await getClassroomByQRCode(data);

      if (!classroom) {
        Alert.alert(
          "Ongeldige QR-code",
          "Deze QR-code wordt niet herkend als een geldige lokaal QR-code.",
          [{ text: "OK", onPress: () => { setScanned(false); setProcessing(false); } }]
        );
        return;
      }

      if (!user) {
        Alert.alert("Fout", "Gebruiker niet ingelogd");
        return;
      }

      // Locatiecheck: Is student op campus?
      try {
        const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        
        if (!isOnCampus(location.coords.latitude, location.coords.longitude)) {
          Alert.alert(
            "Niet op campus",
            "Je moet op de campus zijn om in te checken.",
            [{ text: "OK", onPress: () => { setScanned(false); setProcessing(false); } }]
          );
          return;
        }
      } catch {
        Alert.alert(
          "Locatie fout",
          "Kon je locatie niet ophalen. Zorg dat locatieservices zijn ingeschakeld.",
          [{ text: "OK", onPress: () => { setScanned(false); setProcessing(false); } }]
        );
        return;
      }

      // Get fresh attendance data to avoid stale cache
      const currentAttendance = await getCurrentAttendance(user.id);

      // If student is already checked in, handle check-out flow
      if (currentAttendance && currentAttendance.status === "present") {
        // Allow check-out regardless of lesson status
        // Check if this is the same classroom they're checked into
        const lessonForCheckout = await API.from("lessons")
          .select("classroom_id")
          .eq("id", currentAttendance.lesson_id)
          .single();
        
        if (lessonForCheckout.data?.classroom_id === classroom.id) {
          // Same location - check if lesson is still active
          const lessonStatus = await API.from("lessons")
            .select("end_time")
            .eq("id", currentAttendance.lesson_id)
            .single();
          
          const lessonActive = lessonStatus.data?.end_time === null;
          checkOutMutation.mutate({ attendanceId: currentAttendance.id, lessonActive });
          return;
        } else {
          // Different location - show error
          Alert.alert(
            "Je bent al ingecheckt",
            "Je bent momenteel ingecheckt in een ander lokaal. Check eerst uit bij je vorige lokaal voordat je ergens anders kunt inchecken.",
            [{ text: "OK", onPress: () => { setScanned(false); setProcessing(false); } }]
          );
          return;
        }
      }

      // Check for active lesson for this student in this classroom
      const activeLesson = await getActiveLessonForStudent(user.id, classroom.id);
      
      if (!activeLesson) {
        Alert.alert(
          "Geen actieve les",
          "Er is geen actieve les voor jouw klas in dit lokaal. Wacht tot de docent de les start.",
          [{ text: "OK", onPress: () => { setScanned(false); setProcessing(false); } }]
        );
        return;
      }

      const lessonId = activeLesson.id;
      const today = new Date().toISOString().split("T")[0];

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

      if (existingTodayAttendance) {
        // Check if student was marked absent by docent
        if (existingTodayAttendance.status === "absent") {
          Alert.alert(
            "Afwezig gemarkeerd",
            "Je bent door de docent als afwezig gemarkeerd. Neem contact op met je docent als dit niet klopt.",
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
          // Lesson is still active since we found it via getActiveLessonForStudent
          checkOutMutation.mutate({ attendanceId: existingTodayAttendance.id, lessonActive: true });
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
