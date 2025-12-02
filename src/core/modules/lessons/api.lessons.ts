import { API } from "@core/network/supabase/api";
import { Lesson, LessonWithDetails } from "./types.lessons";

/**
 * Start a new lesson (docent only)
 * Automatically creates attendance records for all students in the class group
 */
export const startLesson = async (
  classroomId: string,
  classGroupId: string,
  docentId: string
): Promise<Lesson> => {
  // Create lesson
  const { data: lesson, error: lessonError } = await API
    .from("lessons")
    .insert({
      classroom_id: classroomId,
      class_group_id: classGroupId,
      started_by: docentId,
    })
    .select()
    .single();

  if (lessonError) throw lessonError;

  // Get all students in this class group
  const { data: students, error: studentsError } = await API
    .from("class_group_students")
    .select("student_id")
    .eq("class_group_id", classGroupId);

  if (studentsError) throw studentsError;

  // Create attendance records for all students (default: absent)
  if (students.length > 0) {
    const attendances = students.map((s) => ({
      lesson_id: lesson.id,
      student_id: s.student_id,
      status: "absent" as const,
    }));

    const { error: attendanceError } = await API
      .from("attendances")
      .insert(attendances);

    if (attendanceError) throw attendanceError;
  }

  return lesson;
};

/**
 * Stop a lesson (set end_time)
 */
export const stopLesson = async (lessonId: string): Promise<Lesson> => {
  const { data, error } = await API
    .from("lessons")
    .update({ end_time: new Date().toISOString() })
    .eq("id", lessonId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get active lesson in a classroom (end_time = null)
 */
export const getActiveLessonInClassroom = async (
  classroomId: string
): Promise<LessonWithDetails | null> => {
  const { data, error } = await API
    .from("lessons")
    .select(`
      *,
      classroom:classrooms!lessons_classroom_id_fkey(id, name, qr_code),
      class_group:class_groups!lessons_class_group_id_fkey(id, name),
      teacher:profiles!lessons_started_by_fkey(id, first_name, last_name)
    `)
    .eq("classroom_id", classroomId)
    .is("end_time", null)
    .order("start_time", { ascending: false })
    .limit(1)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null; // No rows
    throw error;
  }

  return data as any;
};

/**
 * Get lesson by ID with details
 */
export const getLessonById = async (lessonId: string): Promise<LessonWithDetails> => {
  const { data, error } = await API
    .from("lessons")
    .select(`
      *,
      classroom:classrooms!lessons_classroom_id_fkey(id, name, qr_code),
      class_group:class_groups!lessons_class_group_id_fkey(id, name),
      teacher:profiles!lessons_started_by_fkey(id, first_name, last_name)
    `)
    .eq("id", lessonId)
    .single();

  if (error) throw error;
  return data as any;
};

/**
 * Get all lessons for a class group
 */
export const getLessonsForClassGroup = async (
  classGroupId: string
): Promise<LessonWithDetails[]> => {
  const { data, error } = await API
    .from("lessons")
    .select(`
      *,
      classroom:classrooms!lessons_classroom_id_fkey(id, name, qr_code),
      class_group:class_groups!lessons_class_group_id_fkey(id, name),
      teacher:profiles!lessons_started_by_fkey(id, first_name, last_name)
    `)
    .eq("class_group_id", classGroupId)
    .order("start_time", { ascending: false });

  if (error) throw error;
  return data as any;
};

/**
 * Get all active lessons (for docent dashboard)
 */
export const getActiveLessons = async (): Promise<LessonWithDetails[]> => {
  const { data, error } = await API
    .from("lessons")
    .select(`
      *,
      classroom:classrooms!lessons_classroom_id_fkey(id, name, qr_code),
      class_group:class_groups!lessons_class_group_id_fkey(id, name),
      teacher:profiles!lessons_started_by_fkey(id, first_name, last_name)
    `)
    .is("end_time", null)
    .order("start_time", { ascending: false });

  if (error) throw error;
  return data as any;
};

/**
 * Get all lessons for a specific date (for docent dashboard)
 */
export const getLessonsByDate = async (date: string): Promise<LessonWithDetails[]> => {
  // Convert date string to start and end of day
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const { data, error } = await API
    .from("lessons")
    .select(`
      *,
      classroom:classrooms!lessons_classroom_id_fkey(id, name, qr_code),
      class_group:class_groups!lessons_class_group_id_fkey(id, name),
      teacher:profiles!lessons_started_by_fkey(id, first_name, last_name)
    `)
    .gte("start_time", startOfDay.toISOString())
    .lte("start_time", endOfDay.toISOString())
    .order("start_time", { ascending: true });

  if (error) throw error;
  return data as any;
};
