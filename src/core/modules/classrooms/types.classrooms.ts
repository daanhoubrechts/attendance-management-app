import { Tables } from "@core/network/supabase/database.types";

export type Classroom = Tables<"classrooms">;

export type CreateClassroomBody = {
  name: string;
  qr_code: string;
  location_lat?: number;
  location_lng?: number;
};
