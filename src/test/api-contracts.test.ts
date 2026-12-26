import { afterEach, beforeEach, expect, it } from "vitest";
import { AxiosHeaders, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { api } from "@/services/api";
import { bookAppointment, cancelMyAppointment, getMyAppointments } from "@/services/appointmentService";
import { createPatient } from "@/services/patientService";
import { getDoctors } from "@/services/doctorService";
import { getAvailability } from "@/services/availabilityService";
const original = api.defaults.adapter;
let requests: InternalAxiosRequestConfig[];
let result: unknown;
const adapter: AxiosAdapter = async (config) => { requests.push(config); return { config, status: 200, statusText: "OK", headers: new AxiosHeaders(), data: result }; };
beforeEach(() => { requests = []; result = {}; api.defaults.adapter = adapter; });
afterEach(() => { if (original) api.defaults.adapter = original; else delete api.defaults.adapter; });
it("preserves the backend's doctorTd identifier", async () => {
  result = [{ doctorTd: 7, name: "Test doctor", specialization: "General", qualification: "BDS", experience: 4 }];
  expect((await getDoctors())[0]?.doctorTd).toBe(7);
});
it("preserves availability_id and nested doctor_Id from Java entities", async () => {
  result = [{ availability_id: 12, doctor: { doctor_Id: 7 }, dayOfWeek: "MONDAY", startTime: "09:00", endTime: "12:00", slotDuration: 30 }];
  const slot = (await getAvailability())[0];
  expect(slot?.availability_id).toBe(12);
  expect(slot?.doctor?.doctor_Id).toBe(7);
});
it("patient registration includes the required password", async () => {
  await createPatient({ name: "Test patient", email: "patient@example.test", phone: "9876543210", password: "test-password" });
  expect(requests[0]?.url).toBe("/api/patients");
  expect(JSON.parse(String(requests[0]?.data))).toEqual({ name: "Test patient", email: "patient@example.test", phone: "9876543210", password: "test-password" });
});
it("booking keeps the original doctor/patient endpoint and request fields", async () => {
  const body = { appointmentDate: "2027-01-04", appointmentTime: "09:00", status: "SCHEDULED" };
  await bookAppointment(7, 3, body);
  expect(requests[0]?.url).toBe("/api/appointments/7/3");
  expect(JSON.parse(String(requests[0]?.data))).toEqual(body);
});
it("patients read their own appointment endpoint", async () => { await getMyAppointments(); expect(requests[0]?.url).toBe("/api/appointments/my-appointments"); });
it("patients cancel through the ownership-checked endpoint", async () => { await cancelMyAppointment(8); expect(requests[0]?.url).toBe("/api/appointments/8/my-cancel"); expect(requests[0]?.method).toBe("patch"); });
