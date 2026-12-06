import { ManageAppointments } from "@/components/booking/manage-appointments";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Appointments",
  robots: { index: false, follow: false },
  alternates: { canonical: null, languages: {} },
};

export default function AppointmentsPage() {
  return <ManageAppointments />;
}
