import { Tables } from "@core/network/supabase/database.types";

export type UserRole = "student" | "docent";

export type Profile = Tables<"profiles">;

export const isDocent = (profile: Profile | null): boolean => {
  return profile?.role === "docent";
};

export const isStudent = (profile: Profile | null): boolean => {
  return profile?.role === "student";
};

export const getRoleLabel = (role: UserRole): string => {
  return role === "docent" ? "Docent" : "Student";
};
