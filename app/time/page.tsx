import type { Metadata } from "next";
import { TimeScreen } from "@/components/BookingFlow";

export const metadata: Metadata = { title: "Pick a time · Swimming Club" };

export default function Page() {
  return <TimeScreen />;
}
