
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Pizza,
  Plus,
  ClipboardList,
  Crown,
  CheckCircle2,
  Clock3,
  XCircle,
  Store,
  RefreshCw,
  AlertCircle,
  ArrowRight,
  Sparkles,
  UserCircle,
  LogOut,
  Settings,
} from "lucide-react";

import { authClient } from "../../lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const menuLinks = [
  {
    label: "Overview",
    href: "/vendor",
    icon: LayoutDashboard,
  },
  {
    label: "My Menu Items",
    href: "/vendor/menu",
    icon: Pizza,
  },
  {
    label: "Add Menu Item",
    href: "/vendor/menu/add",
    icon: Plus,
  },
  {
    label: "Customer Orders",
    href: "/vendor/orders",
    icon: ClipboardList,
  },
  {
    label: "Subscription",
    href: "/vendor/subscription",
    icon: Sparkles,
  },
];

const statusConfig = {
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    className: "bg-green-50 text-green-700",
  },
  pending: {
    label: "Pending",
    icon: Clock3,
    className: "bg-amber-50 text-amber-700",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    className: "bg-red-50 text-red-700",
  },
};

export default function VendorDashboard() {
  const router = useRouter();
  const pathname = usePathname();

  const { data: session, isPending } = authClient.useSession();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = session?.user;

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "vendor") {
      router.replace("/dashboard");
    }
  }, [isPending, user, router]);

  useEffect(() => {
    if (!user || user.role !== "vendor") return;

    let cancelled = false;

    async function loadMenuItems() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/menu/vendor/mine`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load menu items."
          );
        }

        if (!cancelled) {
          const items = Array.isArray(result.data)
            ? result.data
            : Array.isArray(result)
              ? result
              : [];

          setMenuItems(items);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.message || "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMenuItems();

    return () => {
      cancelled = true;
    };
  }, [user]);

  async function handleLogout() {
    try {
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  }

  if (isPending || !user || user.role !== "vendor") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF9F5]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#F1DED1] border-t-[#A94A35]" />
          <p className="mt-4 text-sm font-medium text-stone-600">
            Loading vendor dashboard...
          </p>
        </div>
      </main>
    );
  }

  const activeHref = [...menuLinks]
    .filter(({ href }) =>
      href === "/vendor"
        ? pathname === href
        : pathname === href ||
          pathname.startsWith(`${href}/`)
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  const totalItems = menuItems.length;

  const approvedItems = menuItems.filter(
    (item) => item.status === "approved"
  ).length;

  const pendingItems = menuItems.filter(
    (item) => item.status === "pending"
  ).length;

  const rejectedItems = menuItems.filter(
    (item) => item.status === "rejected"
  ).length;

  const recentItems = [...menuItems]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  const isPremium =
    user.subscriptionPlan === "premium";

  return (
    <main className="">
      <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">

        {/* Sidebar */}
        <aside className="border-b border-[#EAE4DC] bg-white px-5 py-6 lg:min-h-[calc(100vh-90px)] lg:border-b-0 lg:border-r lg:px-6">
          <Link
            href="/"
            className="mb-6 flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#A94A35] text-white">
              <Pizza size={24} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                PizzaHub
              </h1>
              <p className="text-xs font-medium text-stone-500">
                Vendor Workspace
              </p>
            </div>
          </Link>

          {/* Vendor Profile */}
          <div className="mb-7 rounded-2xl border border-[#F0E3D8] bg-[#FBF6F0] p-4">
            <div className="flex items-center gap-3">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name || "Vendor"}
                  className="h-11 w-11 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F1DED1] text-[#A94A35]">
                  <UserCircle size={25} />
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate text-sm font-bold">
                  {user.name || "Vendor"}
                </p>
                <p className="truncate text-xs text-stone-500">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold capitalize text-[#A94A35]">
                {user.role}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  isPremium
                    ? "bg-amber-100 text-amber-800"
                    : "bg-stone-200 text-stone-700"
                }`}
              >
                {isPremium ? "Premium" : "Free Plan"}
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <p className="mb-3 px-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-stone-400">
              Workspace
            </p>

            <nav className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {menuLinks.map(
                ({ label, href, icon: Icon }) => {
                  const isActive = href === activeHref;

                  return (
                    <Link
                      key={href}
                      href={href}
                      aria-current={
                        isActive ? "page" : undefined
                      }
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all ${
                        isActive
                          ? "bg-[#F8EEE5] text-[#A44834] shadow-sm"
                          : "text-stone-600 hover:bg-[#FBF6F0] hover:text-[#A44834]"
                      }`}
                    >
                      <Icon
                        size={19}
                        strokeWidth={1.8}
                      />
                      <span>{label}</span>
                      {isActive && (
                        <span className="ml-auto h-2 w-2 rounded-full bg-[#A94A35]" />
                      )}
                    </Link>
                  );
                }
              )}
            </nav>
          </div>

          {/* Account */}
          <div className="mt-8 border-t border-[#EEE2D5] pt-5">
            <p className="mb-3 px-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-stone-400">
              Account
            </p>

            <Link
              href="/dashboard"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-stone-600 transition hover:bg-[#FBF6F0] hover:text-[#A94A35]"
            >
              <Settings size={19} />
              Profile Settings
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={19} />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <section className="min-w-0 flex-1 p-5 sm:p-7 lg:p-10">
          {/* Header */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-semibold text-[#A94A35]">
                Vendor Dashboard
              </p>

              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Welcome back, {user.name?.split(" ")[0] || "Vendor"}!
              </h2>

              <p className="mt-2 text-sm text-stone-500">
                Manage your menu, orders and restaurant business.
              </p>
            </div>

            <Link
              href="/vendor/profile"
              className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm "
            >
              <UserCircle size={18} />
              Edit Profile
            </Link>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0"
              />
              <div>
                <p className="font-bold">
                  Could not load menu items
                </p>
                <p className="mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Menu Items"
              value={loading ? "..." : totalItems}
              icon={Pizza}
              description="All your menu listings"
              iconClass="bg-orange-50 text-orange-600"
            />

            <StatCard
              title="Approved Items"
              value={loading ? "..." : approvedItems}
              icon={CheckCircle2}
              description="Visible to customers"
              iconClass="bg-green-50 text-green-600"
            />

            <StatCard
              title="Pending Review"
              value={loading ? "..." : pendingItems}
              icon={Clock3}
              description="Waiting for admin approval"
              iconClass="bg-amber-50 text-amber-600"
            />

            <StatCard
              title="Rejected Items"
              value={loading ? "..." : rejectedItems}
              icon={XCircle}
              description="Need your attention"
              iconClass="bg-red-50 text-red-600"
            />
          </div>

          {/* Premium Banner */}
          <div className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-[#A94A35] to-[#D56B37] p-6 text-red shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <div className="mb-3 flex items-center gap-2">
                  <Crown size={21} />
                  <span className="text-xs font-extrabold uppercase tracking-widest text-white/80">
                    Vendor Membership
                  </span>
                </div>

                <h3 className="text-xl font-extrabold sm:text-2xl">
                  {isPremium
                    ? "You are a Premium Vendor!"
                    : "Take Your Restaurant to the Next Level"}
                </h3>

                <p className="mt-2 text-sm leading-6 text-white/85">
                  {isPremium
                    ? "Enjoy your Premium benefits and manage your growing business."
                    : "Upgrade your plan to unlock more menu listings and grow your restaurant."}
                </p>
              </div>

              <Link
                href="/vendor/subscription"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#A94A35] transition hover:bg-orange-50"
              >
                {isPremium
                  ? "View Subscription"
                  : "Upgrade to Premium"}
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>

          {/* Recent Menu Items */}
          <div className="overflow-hidden rounded-2xl border border-[#EEE2D5] bg-white">
            <div className="flex flex-col justify-between gap-3 border-b border-[#EEE2D5] p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <h3 className="text-lg font-extrabold">
                  Recent Menu Items
                </h3>
                <p className="mt-1 text-sm text-stone-500">
                  Your latest submitted menu listings.
                </p>
              </div>

              <Link
                href="/vendor/menu"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#A94A35] hover:underline"
              >
                View All <ArrowRight size={16} />
              </Link>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <RefreshCw
                  size={22}
                  className="animate-spin text-[#A94A35]"
                />
                <span className="ml-3 text-sm text-stone-500">
                  Loading menu items...
                </span>
              </div>
            ) : recentItems.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FBF1E8] text-[#A94A35]">
                  <Store size={27} />
                </div>

                <h4 className="font-bold">
                  No menu items yet
                </h4>

                <p className="mx-auto mt-2 max-w-sm text-sm text-stone-500">
                  Start by adding your first pizza or food
                  item to your restaurant menu.
                </p>

                <Link
                  href="/vendor/menu/add"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#A94A35] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#8F3C2B]"
                >
                  <Plus size={17} />
                  Add Your First Item
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#F1E9E1]">
                {recentItems.map((item) => {
                  const status =
                    statusConfig[item.status] ||
                    statusConfig.pending;

                  const StatusIcon = status.icon;

                  return (
                    <div
                      key={item._id}
                      className="flex flex-col gap-4 p-5 transition hover:bg-[#FFFCF8] sm:flex-row sm:items-center sm:justify-between sm:p-6"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        {item.images?.[0] ? (
                          <img
                            src={item.images[0]}
                            alt={item.itemName || "Menu item"}
                            className="h-16 w-16 shrink-0 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#FBF1E8] text-[#A94A35]">
                            <Pizza size={25} />
                          </div>
                        )}

                        <div className="min-w-0">
                          <h4 className="truncate font-bold">
                            {item.itemName || "Untitled Item"}
                          </h4>

                          <p className="mt-1 text-xs capitalize text-stone-500">
                            {item.category || "Food"}
                          </p>

                          <p className="mt-1 text-sm font-bold text-[#A94A35]">
                            ৳{Number(item.price || 0).toLocaleString("en-BD")}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${status.className}`}
                        >
                          <StatusIcon size={14} />
                          {status.label}
                        </span>

                        <Link
                          href="/vendor/menu"
                          className="rounded-lg border border-[#EEE2D5] p-2 text-stone-500 transition hover:border-[#A94A35] hover:text-[#A94A35]"
                          aria-label={`View ${item.itemName || "menu item"}`}
                        >
                          <ArrowRight size={17} />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          </section>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  iconClass,
}) {
  return (
    <div className="rounded-2xl border border-[#EEE2D5] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-stone-500">
            {title}
          </p>

          <p className="mt-3 text-3xl font-extrabold tracking-tight">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon size={22} />
        </div>
      </div>

      <p className="mt-3 text-xs text-stone-400">
        {description}
      </p>
    </div>
  );
}
