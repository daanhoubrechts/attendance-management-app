import { Database } from "@core/network/supabase/database.types";

export type ClassGroup = Database["public"]["Tables"]["class_groups"]["Row"];
export type ClassGroupInsert = Database["public"]["Tables"]["class_groups"]["Insert"];
export type ClassGroupUpdate = Database["public"]["Tables"]["class_groups"]["Update"];

export type ClassGroupStudent = Database["public"]["Tables"]["class_group_students"]["Row"];
export type ClassGroupStudentInsert = Database["public"]["Tables"]["class_group_students"]["Insert"];

// Extended type with student profile info
export type ClassGroupWithStudents = ClassGroup & {
  students?: Array<{
    id: string;
    first_name: string;
    last_name: string;
  }>;
};
