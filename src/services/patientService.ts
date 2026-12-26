import { api } from "./api";

export type Patient = { patientId: number; name: string; email: string; phone: string };
// POST /api/patients takes PatientRegistrationRequest and also creates the patient's login.
export type PatientInput = Omit<Patient, "patientId"> & { password: string };

export const getPatients = () => api.get<Patient[]>("/api/patients").then((r) => r.data);
export const getPatient = (id: number) => api.get<Patient>(`/api/patients/${id}`).then((r) => r.data);
export const createPatient = (p: PatientInput) => api.post<Patient>("/api/patients", p).then((r) => r.data);
export const deletePatient = (id: number) => api.delete(`/api/patients/${id}`);
export type PatientRegistrationRequest = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

export const registerPatient = (data: PatientRegistrationRequest) =>
  api.post("/api/patients", data).then((response) => response.data);