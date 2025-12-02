import { Database } from "@core/network/supabase/database.types";

export type Attendance = Database["public"]["Tables"]["attendances"]["Row"];
export type AttendanceInsert = Database["public"]["Tables"]["attendances"]["Insert"];
export type AttendanceUpdate = Database["public"]["Tables"]["attendances"]["Update"];

export type AttendanceStatus = "present" | "absent";

// Extended type with student and lesson info
export type AttendanceWithDetails = Attendance & {
  student?: {
    id: string;
    first_name: string;
    last_name: string;
    full_name: string;
  };
  lesson?: {
    id: string;
    start_time: string;
    end_time: string | null;
    classroom?: {
      id: string;
      name: string;
    };
    class_group?: {
      id: string;
      name: string;
    };
  };
};
