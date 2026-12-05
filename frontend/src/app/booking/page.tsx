import Link from "next/link";
import { Booking } from "@/components/Booking";

export const metadata = {
  title: "Schedule a Conversation | Poola Tejesh",
  description: "Request an interview or technical conversation with Poola Tejesh.",
};

export default function BookingPage() {
  return (
    <main className="min-h-screen bg-black pt-24 pb-16 text-white">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <Link href="/" className="mb-8 inline-flex text-xs font-mono uppercase tracking-widest text-gray-400 hover:text-white">
          ← Return to portfolio
        </Link>
        <Booking />
      </div>
    </main>
  );
}
