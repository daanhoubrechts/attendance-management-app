import { API } from "@core/network/supabase/api";
import {
  Attendance,
  AttendanceWithDetails,
  CreateAttendanceBody,
  UpdateAttendanceBody,
} from "./types.attendances";

// Check-in: Create new attendance record
export const checkIn = async (
  body: CreateAttendanceBody
): Promise<Attendance> => {
  const { data, error } = await API.from("attendances")
    .insert({
      student_id: body.student_id,
      classroom_id: body.classroom_id,
      check_in_time: body.check_in_time || new Date().toISOString(),
      status: body.status || "checked_in",
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

// Check-out: Update existing attendance record
export const checkOut = async (attendanceId: string): Promise<Attendance> => {
  const { data, error } = await API.from("attendances")
    .update({
      check_out_time: new Date().toISOString(),
      status: "checked_out",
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
    .eq("status", "checked_in")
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
      classroom:classrooms(name),
      profile:profiles(first_name, last_name)
    `
    )
    .eq("student_id", studentId)
    .order("check_in_time", { ascending: false });

  if (error) {
    throw error;
  }

  return data as AttendanceWithDetails[];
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
      classroom:classrooms(name),
      profile:profiles(first_name, last_name)
    `
    )
    .gte("check_in_time", startOfDay.toISOString())
    .lte("check_in_time", endOfDay.toISOString())
    .order("check_in_time", { ascending: false });

  if (error) {
    throw error;
  }

  return data as AttendanceWithDetails[];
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

  const { data, error } = await API.from("attendances")
    .select(
      `
      *,
      classroom:classrooms(name),
      profile:profiles(first_name, last_name)
    `
    )
    .eq("classroom_id", classroomId)
    .gte("check_in_time", startOfDay.toISOString())
    .lte("check_in_time", endOfDay.toISOString())
    .order("check_in_time", { ascending: false });

  if (error) {
    throw error;
  }

  return data as AttendanceWithDetails[];
};

// Mark student as absent (for docent)
export const markAsAbsent = async (
  attendanceId: string
): Promise<Attendance> => {
  const { data, error } = await API.from("attendances")
    .update({
      status: "absent",
      check_out_time: new Date().toISOString(),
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
      classroom:classrooms(name),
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

  return data as AttendanceWithDetails[];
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
