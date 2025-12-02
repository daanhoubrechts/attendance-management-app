import { API } from "@core/network/supabase/api";
import { ClassGroup, ClassGroupStudent, ClassGroupWithStudents } from "./types.class-groups";

/**
 * Get all class groups
 */
export const getClassGroups = async (): Promise<ClassGroup[]> => {
  const { data, error } = await API
    .from("class_groups")
    .select("*")
    .order("name");

  if (error) throw error;
  return data;
};

/**
 * Get a single class group by ID
 */
export const getClassGroupById = async (id: string): Promise<ClassGroup> => {
  const { data, error } = await API
    .from("class_groups")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get class group with all its students
 */
export const getClassGroupWithStudents = async (
  groupId: string
): Promise<ClassGroupWithStudents> => {
  const { data: group, error: groupError } = await API
    .from("class_groups")
    .select("*")
    .eq("id", groupId)
    .single();

  if (groupError) throw groupError;

  const { data: students, error: studentsError } = await API
    .from("class_group_students")
    .select(`
      student_id,
      profiles!class_group_students_student_id_fkey (
        id,
        first_name,
        last_name
      )
    `)
    .eq("class_group_id", groupId);

  if (studentsError) throw studentsError;

  return {
    ...group,
    students: students.map((s: any) => s.profiles),
  };
};

/**
 * Get students in a class group
 */
export const getStudentsInGroup = async (groupId: string) => {
  const { data, error } = await API
    .from("class_group_students")
    .select(`
      id,
      profiles!class_group_students_student_id_fkey (
        id,
        first_name,
        last_name,
        role
      )
    `)
    .eq("class_group_id", groupId);

  if (error) throw error;
  return data.map((item: any) => item.profiles);
};

/**
 * Get which class group a student belongs to
 */
export const getStudentClassGroup = async (
  studentId: string
): Promise<{ class_group_id: string; class_group: ClassGroup } | null> => {
  const { data, error } = await API
    .from("class_group_students")
    .select(`
      class_group_id,
      class_group:class_groups!class_group_students_class_group_id_fkey (
        id,
        name,
        created_at
      )
    `)
    .eq("student_id", studentId)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null; // No rows
    throw error;
  }

  return data as any;
};

/**
 * Add student to class group (docent only)
 */
export const addStudentToGroup = async (
  groupId: string,
  studentId: string
): Promise<ClassGroupStudent> => {
  const { data, error } = await API
    .from("class_group_students")
    .insert({ class_group_id: groupId, student_id: studentId })
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Remove student from class group (docent only)
 */
export const removeStudentFromGroup = async (
  groupId: string,
  studentId: string
): Promise<void> => {
  const { error } = await API
    .from("class_group_students")
    .delete()
    .eq("class_group_id", groupId)
    .eq("student_id", studentId);

  if (error) throw error;
};
