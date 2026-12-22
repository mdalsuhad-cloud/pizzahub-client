
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  CircleUserRound,
  Pizza,
  Plus,
  ShoppingBag,
  Sparkles,
  Users,
  X,
  Loader2,
  LogOut,
  LayoutDashboard,
} from "lucide-react";

import { authClient } from "../../../lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const menu = [
  { label: "Overview", href: "/vendor", icon: LayoutDashboard },
  { label: "My Menu Items", href: "/vendor/menu", icon: ShoppingBag },
  { label: "Add Menu Item", href: "/vendor/menu", icon: Plus },
  { label: "Customer Orders", href: "/vendor/orders", icon: Users },
  {
    label: "Subscription",
    href: "/vendor/subscription",
    icon: Sparkles,
    active: true,
  },
];

const plans = [
  {
    tag: "The starter",
    name: "Free",
    price: "$0",
    period: "/ forever",
    desc: "For the neighborhood shop getting started.",
    features: [
      "Up to 3 active menu items",
      "Vendor dashboard",
      "Customer order management",
      "Basic vendor profile",
    ],
  },
  {
    tag: "The full oven",
    name: "Premium",
    price: "$19",
    period: "/ month",
    desc: "For the shop ready to serve a little more.",
    features: [
      "Unlimited active menu items",
      "Premium vendor badge",
      "Featured menu placement",
      "Priority visibility",
      "Everything in Free",
    ],
    premium: true,
  },
];

const serif = {
  fontFamily: "Georgia, 'Times New Roman', serif",
};

const eyebrow =
  "text-[11px] font-extrabold uppercase tracking-[0.2em]";

export default function SubscriptionPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [subscriptionPlan, setSubscriptionPlan] = useState("free");
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const user = session?.user;
  const vendorName = user?.name || "Vendor";
  const initial = vendorName.charAt(0).toUpperCase();

  // Authentication and role check
  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (user?.role === "customer") {
      router.replace("/dashboard");
      return;
    }

    if (user?.role === "admin") {
      router.replace("/admin");
      return;
    }

    if (user?.role && user.role !== "vendor") {
      router.replace("/login");
    }
  }, [session, isPending, user, router]);

  // Read subscription status
  useEffect(() => {
    if (!user) return;

    setSubscriptionPlan(
      user.subscriptionPlan === "premium" ? "premium" : "free"
    );
  }, [user]);

  // Start Stripe Checkout
  async function handleUpgrade() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/stripe/premium/checkout`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success || !result.url) {
        throw new Error(
          result.message || "Unable to start checkout."
        );
      }

      window.location.assign(result.url);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setLoading(false);
    }
  }

  // Sign out
  async function handleSignOut() {
    try {
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError("Unable to sign out. Please try again.");
    }
  }

  if (isPending || !session || user?.role !== "vendor") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#fffaf4]">
        <div className="text-center">
          <Loader2
            className="mx-auto animate-spin text-[#c94634]"
            size={32}
          />
          <p className="mt-3 text-sm text-[#7c6f68]">
            Loading your subscription...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf4] font-sans text-[#2b1a14]">

      {/* SIDEBAR + MAIN CONTENT */}
      <div className="mx-auto flex max-w-[1500px] flex-col md:flex-row">

        {/* SIDEBAR */}
        <aside className="shrink-0 border-b border-[#eee4da] bg-white p-5 md:min-h-screen md:w-[270px] md:border-b-0 md:border-r">

          {/* Vendor Profile */}
          <div className="flex items-center gap-3 border-b border-[#f1e6dc] pb-6">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#f2d9c2] font-bold text-[#94412f]">
              {initial}
            </span>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold">
                {vendorName}
              </p>
              <p className="truncate text-[11px] text-[#7c6f68]">
                Vendor account
              </p>
            </div>
          </div>

          <p className={`${eyebrow} mb-3 mt-7 px-2 text-[#9b8f87]`}>
            Workspace
          </p>

          {/* Navigation */}
          <nav className="space-y-1">
            {menu.map(({ label, href, icon: Icon, active }) => (
              <Link
                key={label}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-[#f9eee4] text-[#a94332]"
                    : "text-[#5d4f48] hover:bg-[#fbf5ef]"
                }`}
              >
                <Icon size={17} />
                {label}
              </Link>
            ))}
          </nav>

          {/* Sidebar Message */}
          <div className="mt-10 rounded-lg bg-[#f9eee4] p-4">
            <Sparkles size={18} className="text-[#a94332]" />

            <p className="mt-3 text-[11px] font-bold">
              Made for the neighborhood.
            </p>

            <p className="mt-2 text-[10px] text-[#7c6f68]">
              Thanks for being part of PizzaHub.
            </p>
          </div>

          {/* Sidebar Actions */}
          <div className="mt-8 space-y-5 px-3 text-xs font-semibold text-[#5d4f48]">
            <Link
              href="/vendor"
              className="flex items-center gap-3"
            >
              <CircleUserRound size={16} />
              Profile settings
            </Link>

            <button
              onClick={handleSignOut}
              className="flex items-center gap-3 text-red-600"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1 bg-[#fcf8f3] px-5 py-8 md:px-11">

          <div className="mx-auto max-w-[1157px]">

            {/* Page Heading */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className={`${eyebrow} text-[#a94332]`}>
                  Your pizzeria
                </p>

                <h1
                  style={serif}
                  className="mt-3 text-4xl"
                >
                  Subscription
                </h1>

                <p className="mt-2 text-xs text-[#7c6f68]">
                  Manage your PizzaHub vendor membership.
                </p>
              </div>

              <Link
                href="/vendor"
                className="mt-2 flex items-center gap-2 rounded-lg border border-[#dfcfc0] px-4 py-3 text-[11px] font-bold transition hover:bg-white"
              >
                <CircleUserRound size={15} />
                Vendor Dashboard
              </Link>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Current Subscription */}
            <section className="mt-8 rounded-xl border border-[#eadbcd] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                  <p className={`${eyebrow} text-[#a94332]`}>
                    Your current plan
                  </p>

                  <div className="mt-2 flex items-center gap-3">
                    <h2 style={serif} className="text-2xl">
                      {subscriptionPlan === "premium"
                        ? "Premium"
                        : "Free"}
                    </h2>

                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                        subscriptionPlan === "premium"
                          ? "bg-[#e7f4e9] text-[#397348]"
                          : "bg-[#f9eee4] text-[#a94332]"
                      }`}
                    >
                      {subscriptionPlan === "premium"
                        ? "ACTIVE"
                        : "CURRENT"}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-[#7c6f68]">
                    {subscriptionPlan === "premium"
                      ? "You have access to Premium features."
                      : "Upgrade to unlock unlimited menu items."}
                  </p>
                </div>

                <Sparkles
                  size={35}
                  className="text-[#c94634]"
                />
              </div>
            </section>

            {/* Pricing Section */}
            <section className="mt-12">

              <div className="text-center">
                <p className={`${eyebrow} text-[#a94332]`}>
                  Plans that rise with you
                </p>

                <h2
                  style={serif}
                  className="mt-4 text-4xl md:text-[42px]"
                >
                  Make room for{" "}
                  <em className="text-[#b04a37]">more.</em>
                </h2>

                <p className="mt-3 text-xs text-[#7c6f68]">
                  Choose a plan that fits your shop.
                </p>
              </div>

              {/* Plan Cards */}
              <div className="mx-auto mt-8 grid max-w-[934px] gap-[17px] lg:grid-cols-2">

                {plans.map((plan) => {
                  const isPremium = plan.premium;
                  const isCurrent =
                    subscriptionPlan === plan.name.toLowerCase();

                  return (
                    <article
                      key={plan.name}
                      className={`relative flex flex-col rounded-xl border p-7 ${
                        isPremium
                          ? "border-[#a94332] bg-[#a94332] text-[#fff5e9]"
                          : "border-[#e8ddd3] bg-white"
                      }`}
                    >

                      {/* Popular Badge */}
                      {isPremium && (
                        <span className="absolute right-5 top-4 flex items-center gap-2 rounded-xl bg-[#f4c19f] px-3 py-3 text-[10px] font-extrabold uppercase text-[#6e2a1e]">
                          <Sparkles size={13} />
                          Most popular
                        </span>
                      )}

                      <p
                        className={`${eyebrow} ${
                          isPremium
                            ? "mt-2 text-[#f4cdb4]"
                            : "text-[#a94332]"
                        }`}
                      >
                        {plan.tag}
                      </p>

                      <h3 style={serif} className="mt-4 text-3xl">
                        {plan.name}
                      </h3>

                      <p className="mt-2 flex items-baseline gap-2">
                        <span style={serif} className="text-4xl">
                          {plan.price}
                        </span>

                        <span className="text-xs opacity-70">
                          {plan.period}
                        </span>
                      </p>

                      <p className="mt-2 text-xs opacity-80">
                        {plan.desc}
                      </p>

                      <ul className="mt-5 space-y-5 text-[11px]">
                        {plan.features.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-center gap-3"
                          >
                            <Check
                              size={14}
                              className={
                                isPremium
                                  ? "text-[#f4c19f]"
                                  : "text-[#4f8a62]"
                              }
                            />
                            {feature}
                          </li>
                        ))}
                      </ul>

                      {/* Plan Action */}
                      {isCurrent ? (
                        <button
                          disabled
                          className="mt-7 w-full rounded-lg border border-current py-3.5 text-xs font-bold opacity-60"
                        >
                          Current plan
                        </button>
                      ) : isPremium ? (
                        <button
                          onClick={handleUpgrade}
                          disabled={loading}
                          className="mt-7 flex w-full items-center justify-center gap-3 rounded-lg bg-[#fff1df] py-3.5 text-xs font-bold text-[#2b1a14] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {loading ? (
                            <>
                              <Loader2
                                size={16}
                                className="animate-spin"
                              />
                              Connecting to Stripe...
                            </>
                          ) : (
                            <>
                              Upgrade to Premium
                              <ArrowRight size={15} />
                            </>
                          )}
                        </button>
                      ) : (
                        <button
                          disabled
                          className="mt-7 w-full rounded-lg border border-[#e8ddd3] py-3.5 text-xs font-bold text-[#9b918b]"
                        >
                          Current plan
                        </button>
                      )}

                      {isPremium && (
                        <p className="mt-3 text-center text-[10px] opacity-80">
                          Secure payment powered by Stripe.
                        </p>
                      )}
                    </article>
                  );
                })}

              </div>
            </section>

            {/* Footer Note */}
            <div className="mt-12 border-t border-[#eadbcd] py-6 text-center">
              <p className="text-[11px] text-[#8d7d73]">
                Questions about your subscription? Contact PizzaHub support.
              </p>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
