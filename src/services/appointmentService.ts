import { api } from "./api";

// Appointment types
export type AppointmentStatus =
  | "SCHEDULED"
  | "COMPLETED"
  | "CANCELLED"
  | string;

export type Appointment = {
  appointmentId: number;
  doctorId: number;
  patientId: number;
  appointmentDate: string;
  appointmentTime: string;
  status: AppointmentStatus;
};

export type AppointmentRequest = {
  appointmentDate: string;
  appointmentTime: string;
  status: string;
};

// Get all appointments (Admin)
export const getAppointments = () =>
  api.get<Appointment[]>("/api/appointments").then((r) => r.data);

// Get appointment by ID (Admin)
export const getAppointment = (id: number) =>
  api.get<Appointment>(`/api/appointments/${id}`).then((r) => r.data);

// Get appointments by patient ID (Admin)
export const getPatientAppointments = (patientId: number) =>
  api
    .get<Appointment[]>(`/api/appointments/patient/${patientId}`)
    .then((r) => r.data);

// Book appointment
export const bookAppointment = (
  doctorId: number,
  patientId: number,
  body: AppointmentRequest
) =>
  
  api
    .post<Appointment>(
      `/api/appointments/${doctorId}/${patientId}`,
      body
    )
    .then((r) => r.data);

    // Patient: Book an appointment for the logged-in patient
// Patient: Book appointment for the logged-in patient
export const bookMyAppointment = (
  doctorId: number,
  body: AppointmentRequest
) =>
  api
    .post<Appointment>(
      `/api/appointments/my-appointment/${doctorId}`,
      body
    )
    .then((r) => r.data);

// Cancel appointment (Admin)
export const cancelAppointment = (id: number) =>
  api
    .patch<Appointment>(`/api/appointments/${id}/cancel`)
    .then((r) => r.data);

// Complete appointment (Admin)
export const completeAppointment = (id: number) =>
  api
    .patch<Appointment>(`/api/appointments/${id}/complete`)
    .then((r) => r.data);

// Delete appointment (Admin)
export const deleteAppointment = (id: number) =>
  api.delete(`/api/appointments/${id}`);

// Get logged-in patient's appointments
export const getMyAppointments = () =>
  api
    .get<Appointment[]>("/api/appointments/my-appointments")
    .then((r) => r.data);

// Cancel logged-in patient's own appointment
export const cancelMyAppointment = (id: number) =>
  api
    .patch<Appointment>(`/api/appointments/${id}/my-cancel`)
    .then((r) => r.data);