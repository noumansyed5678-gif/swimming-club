import type { Metadata } from "next";
import { KidsScreen } from "@/components/BookingFlow";

export const metadata: Metadata = { title: "Children · Swimming Club" };

export default function Page() {
  return <KidsScreen />;
}
