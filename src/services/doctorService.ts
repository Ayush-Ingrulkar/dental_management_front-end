import { api } from "./api";

// Field names match the backend DoctorDTO exactly (including "doctorTd").
export type Doctor = { doctorTd: number; name: string; specialization: string; qualification: string; experience: number };
export type DoctorInput = Omit<Doctor, "doctorTd">;

export const getDoctors = () => api.get<Doctor[]>("/api/doctors").then((r) => r.data);
export const getDoctor = (id: number) => api.get<Doctor>(`/api/doctors/${id}`).then((r) => r.data);
export const createDoctor = (d: DoctorInput) => api.post<Doctor>("/api/doctors", d).then((r) => r.data);
export const deleteDoctor = (id: number) => api.delete(`/api/doctors/${id}`);
