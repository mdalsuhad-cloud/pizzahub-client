
"use client";

import Link from "next/link";
import { ArrowLeft, XCircle } from "lucide-react";

export default function PremiumCancelPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#fffaf4] px-5">
      <div className="w-full max-w-md rounded-2xl border border-[#eadbcd] bg-white p-8 text-center">

        <XCircle
          size={55}
          className="mx-auto text-[#c94634]"
        />

        <h1 className="mt-5 text-2xl font-bold">
          Checkout cancelled
        </h1>

        <p className="mt-3 text-sm text-[#7c6f68]">
          Your payment was not completed. Your current subscription
          plan remains unchanged.
        </p>

        <Link
          href="/vendor/subscription"
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#c94634] px-6 py-3 text-sm font-bold text-white"
        >
          <ArrowLeft size={16} />
          Back to Subscription
        </Link>

      </div>
    </main>
  );
}
