
"use client";

import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

export default function PremiumSuccessPage() {
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setChecking(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="grid min-h-screen place-items-center bg-[#fffaf4] px-5">
      <div className="w-full max-w-md rounded-2xl border border-[#eadbcd] bg-white p-8 text-center shadow-sm">

        {checking ? (
          <>
            <Loader2
              size={48}
              className="mx-auto animate-spin text-[#c94634]"
            />
            <h1 className="mt-5 text-2xl font-bold">
              Processing your subscription
            </h1>
            <p className="mt-3 text-sm text-[#7c6f68]">
              Please wait while we confirm your payment.
            </p>
          </>
        ) : (
          <>
            <CheckCircle2
              size={55}
              className="mx-auto text-green-600"
            />
            <h1 className="mt-5 text-2xl font-bold">
              Thank you!
            </h1>
            <p className="mt-3 text-sm text-[#7c6f68]">
              Your checkout is complete. Premium access will appear
              after Stripe confirms your subscription.
            </p>

            <Link
              href="/vendor/subscription"
              className="mt-7 inline-flex rounded-lg bg-[#c94634] px-6 py-3 text-sm font-bold text-white"
            >
              Return to Subscription
            </Link>
          </>
        )}

      </div>
    </main>
  );
}
