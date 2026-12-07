import type { Metadata } from "next";
import { DoneScreen } from "@/components/BookingFlow";

export const metadata: Metadata = { title: "Booked · Swimming Club" };

export default function Page() {
  return <DoneScreen />;
}
