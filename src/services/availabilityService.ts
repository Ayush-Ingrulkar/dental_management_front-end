import { api } from "./api";

// Matches the backend's DoctorAvailability entity JSON (snake_case ids come from the entity fields).
export type Availability = {
  availability_id: number;
  doctor?: { doctor_Id?: number; name?: string; specialization?: string } | null;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDuration: number;
};
export type AvailabilityInput = { dayOfWeek: string; startTime: string; endTime: string; slotDuration: number };

export const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];

export const getAvailability = () => api.get<Availability[]>("/api/availability").then((r) => r.data);
export const getDoctorAvailability = (doctorId: number) =>
  api.get<Availability[]>(`/api/availability/doctor/${doctorId}`).then((r) => r.data);
export const addAvailability = (doctorId: number, a: AvailabilityInput) =>
  api.post<Availability>(`/api/availability/${doctorId}`, a).then((r) => r.data);
export const deleteAvailability = (id: number) => api.delete(`/api/availability/${id}`);
