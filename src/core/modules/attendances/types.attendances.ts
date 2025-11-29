import { Tables } from "@core/network/supabase/database.types";

export type Attendance = Tables<"attendances">;

export type AttendanceStatus = "checked_in" | "checked_out" | "absent";

export type CreateAttendanceBody = {
  student_id: string;
  classroom_id: string;
  check_in_time?: string;
  status?: AttendanceStatus;
};

export type UpdateAttendanceBody = {
  check_out_time?: string;
  status?: AttendanceStatus;
};

export type AttendanceWithDetails = Attendance & {
  classroom: {
    name: string;
  };
  profile: {
    first_name: string;
    last_name: string;
  };
};
