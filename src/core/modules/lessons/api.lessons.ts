import { getStudentClassGroups } from "@core/modules/classgroups/api.classgroups";
import { API } from "@core/network/supabase/api";
import { Tables } from "@core/network/supabase/database.types";

export type Lesson = Tables<"lessons">;

export type LessonWithDetails = Lesson & {
  classroom: {
    id: string;
    name: string;
  };
  class_group: {
    id: string;
    name: string;
  };
};

/**
 * Get a lesson by ID with classroom information
 */
export async function getLessonById(lessonId: string) {
  const { data: lesson, error } = await API.from("lessons")
    .select(
      `
      *,
      classroom:classrooms(id, name)
    `
    )
    .eq("id", lessonId)
    .single();

  if (error) {
    throw new Error(`Error fetching lesson: ${error.message}`);
  }

  return lesson;
}

/**
 * Start a new lesson for a class group in a classroom
 */
export async function startLesson(
  classGroupId: string,
  classroomId: string,
  startedBy: string,
  name?: string
): Promise<Lesson> {
  // First check if docent already has an active lesson
  const activeLesson = await getActiveLesson(startedBy);
  if (activeLesson) {
    throw new Error("Je hebt al een actieve les. Stop eerst de huidige les.");
  }

  const { data, error } = await API.from("lessons")
    .insert({
      class_group_id: classGroupId,
      classroom_id: classroomId,
      started_by: startedBy,
      start_time: new Date().toISOString(),
      name: name || null,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Error starting lesson: ${error.message}`);
  }

  return data;
}

/**
 * Stop (end) a lesson by setting its end_time
 */
export async function stopLesson(lessonId: string): Promise<Lesson> {
  const { data, error } = await API.from("lessons")
    .update({
      end_time: new Date().toISOString(),
    })
    .eq("id", lessonId)
    .select()
    .single();

  if (error) {
    throw new Error(`Error stopping lesson: ${error.message}`);
  }

  return data;
}

/**
 * Get the currently active lesson for a docent (no end_time set)
 */
export async function getActiveLesson(docentId: string): Promise<LessonWithDetails | null> {
  const { data, error } = await API.from("lessons")
    .select(
      `
      *,
      classroom:classrooms(id, name),
      class_group:class_groups(id, name)
    `
    )
    .eq("started_by", docentId)
    .is("end_time", null)
    .order("start_time", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Error fetching active lesson: ${error.message}`);
  }

  return data;
}

/**
 * Get an active lesson for a specific classroom that matches one of the student's class groups
 * Returns the lesson if the student can check in, or null if no matching active lesson
 */
export async function getActiveLessonForStudent(
  studentId: string,
  classroomId: string
): Promise<LessonWithDetails | null> {
  // Get all class groups the student belongs to
  const studentClassGroups = await getStudentClassGroups(studentId);
  
  if (studentClassGroups.length === 0) {
    return null;
  }

  const classGroupIds = studentClassGroups.map(cg => cg.id);

  // Find an active lesson in this classroom for any of the student's class groups
  const { data, error } = await API.from("lessons")
    .select(
      `
      *,
      classroom:classrooms(id, name),
      class_group:class_groups(id, name)
    `
    )
    .eq("classroom_id", classroomId)
    .in("class_group_id", classGroupIds)
    .is("end_time", null)
    .order("start_time", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Error fetching active lesson for student: ${error.message}`);
  }

  return data;
}

/**
 * Check if a lesson is still active (not ended yet)
 */
export async function isLessonActive(lessonId: string): Promise<boolean> {
  const { data, error } = await API.from("lessons")
    .select("end_time")
    .eq("id", lessonId)
    .single();

  if (error) {
    throw new Error(`Error checking lesson status: ${error.message}`);
  }

  return data.end_time === null;
}

/**
 * Get an existing lesson UUID for a classroom, or use the first available lesson
 * Since we need a real UUID for lesson_id, we'll use existing lessons from the database
 * @deprecated Use startLesson instead for new lesson creation
 */
export async function getOrCreateLesson(
  classroomId: string,
  date: string,
  userId: string
): Promise<string> {
  // First check if there's any lesson for this classroom
  const { data: classroomLessons, error: classroomError } = await API.from(
    "lessons"
  )
    .select("id")
    .eq("classroom_id", classroomId)
    .limit(1);

  if (classroomError) {
    throw new Error(
      `Error searching for classroom lessons: ${classroomError.message}`
    );
  }

  if (classroomLessons && classroomLessons.length > 0) {
    return classroomLessons[0].id;
  }

  // If no lessons exist for this classroom, get the first available lesson from any classroom
  const { data: anyLesson, error: anyLessonError } = await API.from("lessons")
    .select("id")
    .limit(1);

  if (anyLessonError) {
    throw new Error(
      `Error searching for any lesson: ${anyLessonError.message}`
    );
  }

  if (anyLesson && anyLesson.length > 0) {
    return anyLesson[0].id;
  }

  throw new Error("No lessons available in the system");
}

/**
 * Get all lessons for a specific date created by a specific docent
 * Docenten zien alleen hun eigen lessen
 */
export async function getLessonsByDate(date: string, docentId: string): Promise<LessonWithDetails[]> {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const { data, error } = await API.from("lessons")
    .select(`
      *,
      classroom:classrooms(id, name),
      class_group:class_groups(id, name)
    `)
    .eq("started_by", docentId) // Filter: alleen lessen van deze docent
    .gte("start_time", startOfDay.toISOString())
    .lte("start_time", endOfDay.toISOString())
    .order("start_time", { ascending: false });

  if (error) {
    throw new Error(`Error fetching lessons: ${error.message}`);
  }

  return data || [];
}

/**
 * =============================================================
 * BELANGRIJKE FUNCTIE: Haalt alle studenten van een les op
 * =============================================================
 * 
 * Deze functie doet 3 dingen:
 * 1. Haalt alle studenten van de class group op
 * 2. Haalt alle check-ins (attendances) van deze les op
 * 3. Combineert ze: student zonder check-in = afwezig
 * 
 * UITLEG VOOR PRESENTATIE:
 * "Als een docent een les start, hoort daar een klas bij.
 *  We halen alle studenten van die klas op.
 *  Dan kijken we welke studenten ingecheckt zijn.
 *  Studenten die niet ingecheckt zijn, staan automatisch op afwezig."
 */
export type StudentAttendanceInfo = {
  student_id: string;
  first_name: string;
  last_name: string;
  status: "present" | "absent" | "left_early";
  check_in_time: string | null;
  check_out_time: string | null;
  attendance_id: string | null;  // null = nog niet ingecheckt
};

export async function getStudentsForLesson(lessonId: string): Promise<StudentAttendanceInfo[]> {
  
  // STAP 1: Haal de les op om te weten welke klas (class_group) erbij hoort
  const { data: lesson, error: lessonError } = await API.from("lessons")
    .select("class_group_id")
    .eq("id", lessonId)
    .single();

  if (lessonError || !lesson) {
    throw new Error("Les niet gevonden");
  }

  // STAP 2: Haal alle studenten van deze klas op
  const { data: students, error: studentsError } = await API.from("class_group_students")
    .select(`
      student_id,
      profile:profiles(first_name, last_name)
    `)
    .eq("class_group_id", lesson.class_group_id);

  if (studentsError) {
    throw new Error("Kon studenten niet ophalen");
  }

  // STAP 3: Haal alle check-ins (attendances) voor deze les op
  const { data: attendances, error: attendancesError } = await API.from("attendances")
    .select("*")
    .eq("lesson_id", lessonId);

  if (attendancesError) {
    throw new Error("Kon aanwezigheden niet ophalen");
  }

  // STAP 4: Combineer studenten met hun aanwezigheid
  // Als een student GEEN attendance record heeft = AFWEZIG
  const result: StudentAttendanceInfo[] = (students || []).map((student: any) => {
    // Zoek of deze student een attendance record heeft
    const attendance = (attendances || []).find(
      (a: any) => a.student_id === student.student_id
    );

    // Bepaal de status (type-safe)
    let status: "present" | "absent" | "left_early" = "absent";
    if (attendance) {
      status = attendance.status as "present" | "absent" | "left_early";
    }

    // Return de gecombineerde info
    return {
      student_id: student.student_id,
      first_name: student.profile?.first_name || "",
      last_name: student.profile?.last_name || "",
      status,
      check_in_time: attendance?.check_in_time || null,
      check_out_time: attendance?.check_out_time || null,
      attendance_id: attendance?.id || null,
    };
  });

  // Sorteer: aanwezig eerst, dan te vroeg verlaten, dan afwezig
  return result.sort((a, b) => {
    const order = { present: 0, left_early: 1, absent: 2 };
    return order[a.status] - order[b.status];
  });
}
