import { API } from "@core/network/supabase/api";
import { Classroom } from "./types.classrooms";

export const getClassrooms = async (): Promise<Classroom[]> => {
  const { data, error } = await API.from("classrooms")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw error;
  }

  return data || [];
};

export const getClassroomByQRCode = async (qrCode: string): Promise<Classroom | null> => {
  const { data, error } = await API.from("classrooms")
    .select("*")
    .eq("qr_code", qrCode)
    .single();

  if (error) {
    throw error;
  }

  return data;
};

export const getClassroomById = async (id: string): Promise<Classroom | null> => {
  const { data, error } = await API.from("classrooms")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw error;
  }

  return data;
};
