import { BookingSchedule } from "@/components/booking/booking-schedule";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  alternates: { canonical: null, languages: {} },
};

export default function SchedulePage() {
  return <BookingSchedule />;
}
