import { API } from "@core/network/supabase/api";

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
 * Get an existing lesson UUID for a classroom, or use the first available lesson
 * Since we need a real UUID for lesson_id, we'll use existing lessons from the database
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
