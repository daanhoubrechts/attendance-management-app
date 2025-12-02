import { Database } from "@core/network/supabase/database.types";

export type Lesson = Database["public"]["Tables"]["lessons"]["Row"];
export type LessonInsert = Database["public"]["Tables"]["lessons"]["Insert"];
export type LessonUpdate = Database["public"]["Tables"]["lessons"]["Update"];

// Extended types with related data
export type LessonWithDetails = Lesson & {
  classroom?: {
    id: string;
    name: string;
    qr_code: string;
  };
  class_group?: {
    id: string;
    name: string;
  };
  teacher?: {
    id: string;
    first_name: string;
    last_name: string;
  };
};

export type ActiveLesson = LessonWithDetails & {
  student_count: number;
  checked_in_count: number;
};
