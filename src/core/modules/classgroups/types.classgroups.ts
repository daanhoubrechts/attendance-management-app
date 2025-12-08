import { Tables } from "@core/network/supabase/database.types";

export type ClassGroup = Tables<"class_groups">;
export type ClassGroupStudent = Tables<"class_group_students">;

export type ClassGroupWithStudentCount = ClassGroup & {
  student_count: number;
};
