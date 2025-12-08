import { API } from "@core/network/supabase/api";
import { ClassGroup } from "./types.classgroups";

/**
 * Get all class groups
 */
export const getClassGroups = async (): Promise<ClassGroup[]> => {
  const { data, error } = await API.from("class_groups")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw error;
  }

  return data || [];
};

/**
 * Get a class group by ID
 */
export const getClassGroupById = async (id: string): Promise<ClassGroup | null> => {
  const { data, error } = await API.from("class_groups")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Get all class groups that a student belongs to
 */
export const getStudentClassGroups = async (studentId: string): Promise<ClassGroup[]> => {
  const { data, error } = await API.from("class_group_students")
    .select(`
      class_group:class_groups(*)
    `)
    .eq("student_id", studentId);

  if (error) {
    throw error;
  }

  // Extract the class_group from each row
  return (data || [])
    .map((row: any) => row.class_group)
    .filter((cg: ClassGroup | null): cg is ClassGroup => cg !== null);
};

/**
 * Check if a student belongs to a specific class group
 */
export const isStudentInClassGroup = async (
  studentId: string,
  classGroupId: string
): Promise<boolean> => {
  const { data, error } = await API.from("class_group_students")
    .select("id")
    .eq("student_id", studentId)
    .eq("class_group_id", classGroupId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data !== null;
};

/**
 * Student with profile info for class group
 */
export type ClassGroupStudentWithProfile = {
  id: string;
  student_id: string;
  profile: {
    id: string;
    first_name: string;
    last_name: string;
  };
};

/**
 * Get all students in a class group with their profile info
 */
export const getClassGroupStudents = async (
  classGroupId: string
): Promise<ClassGroupStudentWithProfile[]> => {
  const { data, error } = await API.from("class_group_students")
    .select(`
      id,
      student_id,
      profile:profiles(id, first_name, last_name)
    `)
    .eq("class_group_id", classGroupId);

  if (error) {
    throw error;
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    student_id: row.student_id,
    profile: row.profile,
  }));
};
