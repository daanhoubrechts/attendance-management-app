import { Tables } from "@core/network/supabase/database.types";

export type Attendance = Tables<"attendances">;

export type AttendanceStatus = "present" | "absent" | "left_early";

export type CreateAttendanceBody = {
  student_id: string;
  lesson_id: string;
  check_in_time?: string;
  status?: AttendanceStatus;
};

export type UpdateAttendanceBody = {
  check_out_time?: string;
  status?: AttendanceStatus;
};

export type AttendanceWithDetails = Attendance & {
  lesson: {
    id: string;
    name: string;
    classroom: {
      id: string;
      name: string;
    };
  };
  profile: {
    first_name: string;
    last_name: string;
  };
};
