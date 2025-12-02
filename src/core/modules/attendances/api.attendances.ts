import { API } from "@core/network/supabase/api";
import { Attendance, AttendanceStatus, AttendanceWithDetails } from "./types.attendances";

/**
 * Student checks in for active lesson in classroom
 */
export const checkIn = async (
  lessonId: string,
  studentId: string
): Promise<Attendance> => {
  const { data, error } = await API
    .from("attendances")
    .update({
      check_in_time: new Date().toISOString(),
      status: "present",
    })
    .eq("lesson_id", lessonId)
    .eq("student_id", studentId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Student checks out
 */
export const checkOut = async (
  lessonId: string,
  studentId: string
): Promise<Attendance> => {
  const { data, error } = await API
    .from("attendances")
    .update({
      check_out_time: new Date().toISOString(),
    })
    .eq("lesson_id", lessonId)
    .eq("student_id", studentId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get all attendances for a lesson (for docent)
 */
export const getLessonAttendances = async (
  lessonId: string
): Promise<AttendanceWithDetails[]> => {
  const { data, error } = await API
    .from("attendances")
    .select(`
      *,
      student:profiles!attendances_student_id_fkey(id, first_name, last_name, full_name),
      lesson:lessons!attendances_lesson_id_fkey(
        id,
        start_time,
        end_time,
        classroom:classrooms!lessons_classroom_id_fkey(id, name),
        class_group:class_groups!lessons_class_group_id_fkey(id, name)
      )
    `)
    .eq("lesson_id", lessonId);

  if (error) throw error;
  return data as any;
};

/**
 * Get student's attendance for specific lesson
 */
export const getStudentAttendanceForLesson = async (
  lessonId: string,
  studentId: string
): Promise<Attendance | null> => {
  const { data, error } = await API
    .from("attendances")
    .select("*")
    .eq("lesson_id", lessonId)
    .eq("student_id", studentId)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }

  return data;
};

/**
 * Get all student's attendances (history)
 */
export const getStudentAttendances = async (
  studentId: string
): Promise<AttendanceWithDetails[]> => {
  const { data, error } = await API
    .from("attendances")
    .select(`
      *,
      lesson:lessons!attendances_lesson_id_fkey(
        id,
        start_time,
        end_time,
        classroom:classrooms!lessons_classroom_id_fkey(id, name),
        class_group:class_groups!lessons_class_group_id_fkey(id, name)
      )
    `)
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as any;
};

/**
 * Docent manually updates student status
 */
export const updateStudentStatus = async (
  attendanceId: string,
  status: AttendanceStatus
): Promise<Attendance> => {
  const updateData: any = { status };
  
  if (status === "absent") {
    updateData.check_in_time = null;
    updateData.check_out_time = null;
  }

  const { data, error } = await API
    .from("attendances")
    .update(updateData)
    .eq("id", attendanceId)
    .select()
    .single();

  if (error) throw error;
  return data;
};
