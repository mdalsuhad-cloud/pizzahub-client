
  "use client";

  import { useEffect, useState } from "react";
  import Link from "next/link";
  import { useRouter } from "next/navigation";
  import {
    UserCircle,
    ShoppingBag,
    LayoutDashboard,
    Sparkles,
    LogOut,
    ArrowRight,
    Pizza,
    Clock3,
    CheckCircle2,
    XCircle,
    AlertCircle,
    RefreshCw,
  } from "lucide-react";

  import { authClient } from "../../lib/auth-client";

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const navigation = [
    {
      label: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Orders",
      href: "/dashboard/orders",
      icon: ShoppingBag,
    },
  ];

  export default function CustomerDashboard() {
    const router = useRouter();

    const { data: session, isPending: sessionLoading } =
      authClient.useSession();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // CUSTOMER AUTHENTICATION
    useEffect(() => {
      if (sessionLoading) return;

      if (!session?.user) {
        router.replace("/login");
        return;
      }

      if (session.user.role !== "customer") {
        router.replace(
          session.user.role === "vendor" ? "/vendor" : "/admin"
        );
      }
    }, [session, sessionLoading, router]);

    // LOAD CUSTOMER ORDERS
    useEffect(() => {
      if (
        sessionLoading ||
        session?.user?.role !== "customer"
      ) {
        return;
      }

      let cancelled = false;

      async function loadOrders() {
        try {
          setLoading(true);
          setError("");

          const response = await fetch(
            `${API_URL}/api/orders/mine`,
            {
              method: "GET",
              credentials: "include",
              cache: "no-store",
            }
          );

          const result = await response.json();

          if (!response.ok || !result.success) {
            throw new Error(
              result.message || "Could not load your orders."
            );
          }

          if (!cancelled) {
            setOrders(
              Array.isArray(result.data) ? result.data : []
            );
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

      loadOrders();

      return () => {
        cancelled = true;
      };
    }, [session, sessionLoading]);

    // AUTH LOADING
    if (
      sessionLoading ||
      !session?.user ||
      session.user.role !== "customer"
    ) {
      return (
        <main className="flex min-h-[65vh] items-center justify-center bg-[#FBF9F5]">
          <div className="text-center">
            <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-[#B34732] border-t-transparent" />

            <p className="text-sm text-stone-500">
              Checking customer access...
            </p>
          </div>
        </main>
      );
    }

    // ORDER STATISTICS
    const pending = orders.filter(
      (order) => order.status === "pending"
    ).length;

    const accepted = orders.filter(
      (order) => order.status === "accepted"
    ).length;

    const rejectedCancelled = orders.filter(
      (order) =>
        order.status === "rejected" ||
        order.status === "cancelled"
    ).length;

    const firstName =
      session.user.name?.split(" ")[0] || "Customer";

    const stats = [
      {
        label: "Total orders",
        value: orders.length,
        description: "Your pizza history",
        icon: ShoppingBag,
        color: "bg-[#F8EEE5] text-[#A94A35]",
      },
      {
        label: "Pending",
        value: pending,
        description: "Awaiting confirmation",
        icon: Clock3,
        color: "bg-[#FBF3DF] text-[#B18430]",
      },
      {
        label: "Accepted",
        value: accepted,
        description: "Your pizzeria is on it",
        icon: CheckCircle2,
        color: "bg-[#EDF4EA] text-[#54804D]",
      },
      {
        label: "Rejected / Cancelled",
        value: rejectedCancelled,
        description: "Order history",
        icon: XCircle,
        color: "bg-[#FCECE9] text-[#B64C3C]",
      },
    ];

    // STATUS STYLE
    const getStatusStyle = (status) => {
      switch (status) {
        case "accepted":
          return "bg-green-50 text-green-700";

        case "rejected":
          return "bg-red-50 text-red-700";

        case "cancelled":
          return "bg-stone-100 text-stone-600";

        default:
          return "bg-amber-50 text-amber-700";
      }
    };

    // DATE FORMAT
    const formatDate = (date) => {
      if (!date) return "Date unavailable";

      const parsed = new Date(date);

      if (Number.isNaN(parsed.getTime())) {
        return "Date unavailable";
      }

      return parsed.toLocaleDateString("en-CA");
    };

    // SIGN OUT
    async function handleSignOut() {
      try {
        await authClient.signOut();
        router.replace("/login");
      } catch (err) {
        setError("Could not sign out. Please try again.");
      }
    }

    return (
      <main className="min-h-screen bg-[#FBF9F5] text-[#292D35]">

        <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)]">

          {/* =====================================
              CUSTOMER SIDEBAR
          ===================================== */}

          <aside className="border-b border-[#EAE4DC] bg-white px-5 py-6 lg:min-h-[calc(100vh-90px)] lg:border-b-0 lg:border-r lg:px-6">

            {/* PROFILE */}
            <div className="mb-7 flex items-center gap-3 border-b border-[#EEEAE4] pb-6">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F3DFCA] text-lg font-bold text-[#A94A35]">

                {session.user.image ? (
                  <img
                    src={session.user.image}
                    alt={session.user.name || "Customer"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  firstName.charAt(0).toLowerCase()
                )}

              </div>

              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold">
                  {session.user.name || "Customer"}
                </h2>

                <p className="mt-1 text-xs text-stone-500">
                  Customer account
                </p>
              </div>

            </div>

            {/* WORKSPACE */}
            <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[2px] text-stone-400">
              Workspace
            </p>

            {/* NAVIGATION */}
            <nav className="space-y-2">

              {navigation.map(
                ({ label, href, icon: Icon }) => {

                  const active = href === "/dashboard";

                  return (
                    <Link
                      key={href}
                      href={href}
                      className={`flex items-center gap-3 rounded-xl px-3 py-4 text-sm font-semibold transition ${
                        active
                          ? "bg-[#F8EEE5] text-[#A44834]"
                          : "text-stone-600 hover:bg-[#FBF6F0] hover:text-[#A44834]"
                      }`}
                    >
                      <Icon
                        size={20}
                        strokeWidth={1.8}
                      />

                      {label}
                    </Link>
                  );
                }
              )}

            </nav>


            {/* BOTTOM LINKS */}
            <div className="mt-6 border-t border-[#EEEAE4] pt-5">

              <Link
                href="/dashboard/profile"
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-stone-600 hover:bg-stone-50"
              >
                <UserCircle size={19} />
                Profile settings
              </Link>

              <button
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-stone-600 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut size={19} />
                Sign out
              </button>

            </div>

          </aside>

          {/* =====================================
              MAIN DASHBOARD
          ===================================== */}

          <section className="min-w-0 px-4 py-7 sm:px-8 lg:px-12 lg:py-10">

            {/* HEADER */}
            <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[2px] text-[#A94A35]">
                  Your Pizza Nights
                </p>

                <h1 className="font-serif text-3xl font-bold tracking-tight text-[#292D35] sm:text-[38px]">
                  Good {firstName}, here’s the scoop.
                </h1>

                <p className="mt-2 text-sm text-stone-500">
                  Your orders and all the good stuff in one place.
                </p>
              </div>

              <Link
                href="/profile"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D9D0C5] bg-white px-5 py-3 text-sm font-semibold text-[#46382F] transition hover:border-[#B34732] hover:bg-[#F8EEE5]"
              >
                <UserCircle size={19} />
                Edit profile
              </Link>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

                <AlertCircle size={20} />

                <span>{error}</span>

                <button
                  onClick={() => window.location.reload()}
                  className="ml-auto inline-flex items-center gap-2 font-semibold"
                >
                  <RefreshCw size={15} />
                  Retry
                </button>

              </div>
            )}

            {/* =====================================
                ORDER STATISTICS
            ===================================== */}

            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              {stats.map(
                ({
                  label,
                  value,
                  description,
                  icon: Icon,
                  color,
                }) => (

                  <div
                    key={label}
                    className="rounded-xl border border-[#EAE5DE] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
                  >

                    <div className="flex items-center justify-between gap-2">

                      <p className="text-sm text-stone-500">
                        {label}
                      </p>

                      <span className={`rounded-xl p-3 ${color}`}>
                        <Icon
                          size={21}
                          strokeWidth={1.8}
                        />
                      </span>

                    </div>

                    <p className="mt-3 text-3xl font-bold text-[#292D35]">
                      {loading ? "—" : value}
                    </p>

                    <p className="mt-2 text-xs text-stone-400">
                      {description}
                    </p>

                  </div>
                )
              )}

            </div>

            {/* =====================================
                RECENT ORDERS
            ===================================== */}

            <div className="max-w-[900px] rounded-xl border border-[#EAE5DE] bg-white p-5 sm:p-6">

              {/* SECTION HEADER */}
              <div className="mb-5 flex items-center justify-between gap-3">

                <div>
                  <h2 className="font-serif text-xl font-bold text-[#292D35]">
                    Your recent orders
                  </h2>

                  <p className="mt-1 text-xs text-stone-500">
                    A quick look at what’s happening.
                  </p>
                </div>

                <Link
                  href="/dashboard/orders"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#A94A35] hover:underline"
                >
                  View all
                  <ArrowRight size={16} />
                </Link>

              </div>

              <div className="border-t border-[#EEEAE4]" />

              {/* LOADING */}
              {loading ? (

                <div className="py-14 text-center text-sm text-stone-400">
                  Loading your orders...
                </div>

              ) : orders.length === 0 ? (

                /* EMPTY STATE */
                <div className="flex flex-col items-center justify-center py-14 text-center">

                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F8EEE5] text-[#B34732]">
                    <Pizza size={27} />
                  </div>

                  <h3 className="font-serif text-lg font-bold">
                    Nothing on the table just yet.
                  </h3>

                  <p className="mt-2 max-w-xs text-xs leading-5 text-stone-500">
                    Your pizza orders will appear here.
                    Find your favorite pizza and place your first order.
                  </p>

                  <Link
                    href="/menu"
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#B34732] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#963A29]"
                  >
                    <Pizza size={17} />
                    Explore pizzas
                  </Link>

                </div>

              ) : (

                /* ORDER LIST */
                <div className="divide-y divide-[#F0ECE7]">

                  {orders.slice(0, 5).map((order) => (

                    <div
                      key={order._id}
                      className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                    >

                      {/* PIZZA DETAILS */}
                      <div className="flex min-w-0 items-center gap-3">

                        <img
                          src={
                            order.itemImage ||
                            "/images/pizza-placeholder.png"
                          }
                          alt={order.itemName || "Pizza"}
                          className="h-12 w-12 shrink-0 rounded-lg object-cover"
                        />

                        <div className="min-w-0">

                          <h3 className="truncate text-sm font-bold text-[#292D35]">
                            {order.itemName || "Pizza order"}
                          </h3>

                          <p className="mt-1 text-xs text-stone-500">
                            Delivery: {formatDate(order.deliveryDate)}
                          </p>

                          <p className="mt-1 text-xs font-semibold text-stone-600">
                            ৳{Number(order.price || 0).toFixed(2)}
                          </p>

                        </div>

                      </div>

                      {/* ORDER STATUS */}
                      <span
                        className={`w-fit shrink-0 rounded-full px-3 py-2 text-[11px] font-bold capitalize ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status || "pending"}
                      </span>

                    </div>

                  ))}

                </div>

              )}

            </div>

          </section>

        </div>

      </main>
    );
  }
