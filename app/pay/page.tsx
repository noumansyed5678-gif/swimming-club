import type { Metadata } from "next";
import { PayScreen } from "@/components/BookingFlow";

export const metadata: Metadata = { title: "Review and pay · Swimming Club" };

export default function Page() {
  return <PayScreen />;
}
