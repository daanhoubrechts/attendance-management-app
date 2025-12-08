import { getLessonById } from "@core/modules/lessons/api.lessons";
import { API } from "@core/network/supabase/api";
import {
  Attendance,
  AttendanceWithDetails,
  CreateAttendanceBody,
  UpdateAttendanceBody,
} from "./types.attendances";

// Helper function to enrich attendances with classroom data
const enrichAttendancesWithClassrooms = async (
  attendances: any[]
): Promise<AttendanceWithDetails[]> => {
  return Promise.all(
    attendances.map(async (attendance) => {
      try {
        const lesson = await getLessonById(attendance.lesson_id);
        return {
          ...attendance,
          lesson: {
            id: attendance.lesson_id,
            name: lesson.classroom?.name || `Lokaal onbekend`,
            classroom: {
              id: lesson.classroom_id,
              name: lesson.classroom?.name || `Lokaal onbekend`,
            },
          },
        };
      } catch {
        // Fallback if lesson not found
        return {
          ...attendance,
          lesson: {
            id: attendance.lesson_id,
            name: `Lokaal onbekend`,
            classroom: {
              id: "",
              name: `Lokaal onbekend`,
            },
          },
        };
      }
    })
  );
};

// Check-in: Create new attendance record
export const checkIn = async (
  body: CreateAttendanceBody
): Promise<Attendance> => {
  const { data, error } = await API.from("attendances")
    .insert({
      student_id: body.student_id,
      lesson_id: body.lesson_id,
      check_in_time: body.check_in_time || new Date().toISOString(),
      status: body.status || "present",
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

// Check-out: Update existing attendance record
// If lessonActive is true, student is leaving early (lesson not ended yet)
export const checkOut = async (
  attendanceId: string,
  lessonActive: boolean = false
): Promise<Attendance> => {
  const { data, error } = await API.from("attendances")
    .update({
      check_out_time: new Date().toISOString(),
      // If lesson is still active, mark as "left_early", otherwise keep as "present"
      status: lessonActive ? "left_early" : "present",
    })
    .eq("id", attendanceId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

// Get current active attendance (not checked out yet)
export const getCurrentAttendance = async (
  studentId: string
): Promise<Attendance | null> => {
  const { data, error } = await API.from("attendances")
    .select("*")
    .eq("student_id", studentId)
    .eq("status", "present")
    .is("check_out_time", null)
    .order("check_in_time", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
};

// Get all attendances for a student
export const getStudentAttendances = async (
  studentId: string
): Promise<AttendanceWithDetails[]> => {
  const { data, error } = await API.from("attendances")
    .select(
      `
      *,
      profile:profiles(first_name, last_name)
    `
    )
    .eq("student_id", studentId)
    .order("check_in_time", { ascending: false });

  if (error) {
    throw error;
  }

  return enrichAttendancesWithClassrooms(data);
};

// Get all attendances for a specific date (for docent)
export const getAttendancesByDate = async (
  date: string
): Promise<AttendanceWithDetails[]> => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const { data, error } = await API.from("attendances")
    .select(
      `
      *,
      profile:profiles(first_name, last_name),
      lesson:lessons(id, classroom:classrooms(id, name))
    `
    )
    .gte("check_in_time", startOfDay.toISOString())
    .lte("check_in_time", endOfDay.toISOString())
    .order("check_in_time", { ascending: false });

  if (error) {
    throw error;
  }

  // Map the data to match AttendanceWithDetails type
  return (data || []).map((att: any) => ({
    ...att,
    lesson: {
      id: att.lesson?.id || att.lesson_id,
      name: att.lesson?.classroom?.name || "Lokaal onbekend",
      classroom: {
        id: att.lesson?.classroom?.id || "",
        name: att.lesson?.classroom?.name || "Lokaal onbekend",
      },
    },
  }));
};

// Get all attendances for a classroom and date (for docent)
export const getAttendancesByClassroomAndDate = async (
  classroomId: string,
  date: string
): Promise<AttendanceWithDetails[]> => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  // Create lesson ID pattern for this classroom and date
  const lessonIdPattern = `${classroomId}-${date}`;

  const { data, error } = await API.from("attendances")
    .select(
      `
      *,
      profile:profiles(first_name, last_name)
    `
    )
    .eq("lesson_id", lessonIdPattern)
    .gte("check_in_time", startOfDay.toISOString())
    .lte("check_in_time", endOfDay.toISOString())
    .order("check_in_time", { ascending: false });

  if (error) {
    throw error;
  }

  return enrichAttendancesWithClassrooms(data);
};

// Mark student as absent (for docent)
export const markAsAbsent = async (
  attendanceId: string
): Promise<Attendance> => {
  const { data, error } = await API.from("attendances")
    .update({
      status: "absent",
    })
    .eq("id", attendanceId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

// Mark student as present (for docent)
export const markAsPresent = async (
  attendanceId: string
): Promise<Attendance> => {
  const { data, error } = await API.from("attendances")
    .update({
      status: "present",
    })
    .eq("id", attendanceId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

// Get attendances for a student on a specific date
export const getStudentAttendancesByDate = async (
  studentId: string,
  date: string
): Promise<AttendanceWithDetails[]> => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const { data, error } = await API.from("attendances")
    .select(
      `
      *,
      profile:profiles(first_name, last_name)
    `
    )
    .eq("student_id", studentId)
    .gte("check_in_time", startOfDay.toISOString())
    .lte("check_in_time", endOfDay.toISOString())
    .order("check_in_time", { ascending: true });

  if (error) {
    throw error;
  }

  return enrichAttendancesWithClassrooms(data);
};

// Update attendance (generic)
export const updateAttendance = async (
  attendanceId: string,
  body: UpdateAttendanceBody
): Promise<Attendance> => {
  const { data, error } = await API.from("attendances")
    .update(body)
    .eq("id", attendanceId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};
