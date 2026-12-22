
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Pizza,
  Plus,
  ClipboardList,
  Sparkles,
  UserCircle,
  LogOut,
  Search,
  RefreshCw,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MapPin,
  CalendarDays,
  MessageSquare,
  ShoppingBag,
  ArrowLeft,
  Filter,
  UtensilsCrossed,
  Loader2,
  Eye,
  Phone,
} from "lucide-react";
import { authClient } from "../../../lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const menuLinks = [
  { label: "Overview", href: "/vendor", icon: LayoutDashboard },
  { label: "My Menu Items", href: "/vendor/menu", icon: Pizza },
  { label: "Add Menu Item", href: "/vendor/menu/add", icon: Plus },
  { label: "Customer Orders", href: "/vendor/orders", icon: ClipboardList },
  { label: "Subscription", href: "/vendor/subscription", icon: Sparkles },
];

const statusConfig = {
  pending: {
    label: "Pending",
    icon: Clock3,
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  accepted: {
    label: "Accepted",
    icon: CheckCircle2,
    className: "bg-green-50 text-green-700 border-green-200",
    dot: "bg-green-500",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    className: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    className: "bg-stone-100 text-stone-600 border-stone-200",
    dot: "bg-stone-400",
  },
};

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getOrderId(order) {
  return String(order._id || order.id || "");
}

function getCustomerLabel(order) {
  return (
    order.customerName ||
    order.customer?.name ||
    (order.customerId
      ? `Customer ${String(order.customerId).slice(-6)}`
      : "Customer")
  );
}

function getStatusInfo(status) {
  return statusConfig[status] || statusConfig.pending;
}

export default function VendorOrdersPage() {
  const router = useRouter();

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (sessionLoading) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "vendor") {
      router.replace(
        session.user.role === "admin" ? "/admin" : "/dashboard"
      );
    }
  }, [session, sessionLoading, router]);

  const loadOrders = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/api/orders/vendor/mine`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Could not load customer orders."
        );
      }

      setOrders(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (sessionLoading || session?.user?.role !== "vendor") return;

    loadOrders();
  }, [session, sessionLoading, loadOrders]);

  const updateOrderStatus = async (orderId, status) => {
    if (!orderId || updatingId) return;

    const action = status === "accepted" ? "accept" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this order?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(orderId);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/api/orders/${orderId}/vendor-status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || `Could not ${action} order.`
        );
      }

      setOrders((previous) =>
        previous.map((order) =>
          getOrderId(order) === orderId
            ? { ...order, status }
            : order
        )
      );

      setSuccess(
        status === "accepted"
          ? "Order accepted successfully."
          : "Order rejected successfully."
      );
    } catch (err) {
      setError(err.message || "Could not update order.");
    } finally {
      setUpdatingId("");
    }
  };

  const stats = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((order) => order.status === "pending").length,
      accepted: orders.filter((order) => order.status === "accepted").length,
      rejected: orders.filter((order) => order.status === "rejected").length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        filter === "all" || order.status === filter;

      const searchableText = [
        order.itemName,
        order.customerName,
        order.customerId,
        order.deliveryAddress,
        getOrderId(order),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [orders, search, filter]);

  if (
    sessionLoading ||
    !session?.user ||
    session.user.role !== "vendor"
  ) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#FBF9F5]">
        <div className="text-center">
          <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-[#B34732] border-t-transparent" />
          <p className="text-sm text-stone-500">
            Checking vendor access...
          </p>
        </div>
      </main>
    );
  }

  const firstName = session.user.name?.split(" ")[0] || "Vendor";

  const statCards = [
    {
      label: "Total Orders",
      value: stats.total,
      icon: ShoppingBag,
      color: "bg-[#F8EEE5] text-[#A94A35]",
      description: "All customer orders",
    },
    {
      label: "Pending Orders",
      value: stats.pending,
      icon: Clock3,
      color: "bg-[#FBF3DF] text-[#B18430]",
      description: "Waiting for your response",
    },
    {
      label: "Accepted Orders",
      value: stats.accepted,
      icon: CheckCircle2,
      color: "bg-[#EDF4EA] text-[#54804D]",
      description: "Orders you accepted",
    },
    {
      label: "Rejected Orders",
      value: stats.rejected,
      icon: XCircle,
      color: "bg-[#FCECE9] text-[#B64C3C]",
      description: "Orders you rejected",
    },
  ];

  return (
    <main className="min-h-screen bg-[#FBF9F5] text-[#292D35]">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">

        {/* SIDEBAR */}
        <aside className="border-b border-[#EAE4DC] bg-white px-5 py-6 lg:min-h-[calc(100vh-90px)] lg:border-b-0 lg:border-r lg:px-6">
          <div className="mb-7 flex items-center gap-3 border-b border-[#EEEAE4] pb-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F3DFCA] text-lg font-bold text-[#A94A35]">
              {session.user.image ? (
                <img
                  src={session.user.image}
                  alt={session.user.name || "Vendor"}
                  className="h-full w-full object-cover"
                />
              ) : (
                firstName.charAt(0).toUpperCase()
              )}
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold">
                {session.user.name || "Vendor"}
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                Vendor Account
              </p>
            </div>
          </div>

          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[2px] text-stone-400">
            Workspace
          </p>

          <nav className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {menuLinks.map(({ label, href, icon: Icon }) => {
              const isActive = href === "/vendor/orders";

              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-[#F8EEE5] text-[#A44834]"
                      : "text-stone-600 hover:bg-[#FBF6F0] hover:text-[#A44834]"
                  }`}
                >
                  <Icon size={19} strokeWidth={1.8} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 border-t border-[#EEEAE4] pt-5">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-stone-600 hover:bg-stone-50"
            >
              <UserCircle size={19} />
              Profile settings
            </Link>

            <button
              onClick={async () => {
                await authClient.signOut();
                router.replace("/login");
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-stone-600 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={19} />
              Sign out
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <section className="min-w-0 px-4 py-7 sm:px-7 lg:px-10 lg:py-10">

          {/* HEADER */}
          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[2px] text-[#A94A35]">
                Order Management
              </p>

              <h1 className="font-serif text-2xl font-bold leading-tight sm:text-3xl">
                Customer Orders
              </h1>

              <p className="mt-2 text-sm text-stone-500">
                Hello {firstName}, manage your customer pizza orders here.
              </p>
            </div>

            <button
              onClick={() => loadOrders(true)}
              disabled={refreshing || loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D9D0C5] bg-white px-5 py-3 text-sm font-semibold text-[#46382F] transition hover:border-[#B34732] hover:bg-[#F8EEE5] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh Orders
            </button>
          </div>

          {/* ALERTS */}
          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={20} className="mt-0.5 shrink-0" />
              <span className="flex-1">{error}</span>
              <button
                onClick={() => loadOrders(true)}
                className="font-bold underline"
              >
                Retry
              </button>
            </div>
          )}

          {success && (
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              <CheckCircle2 size={19} />
              {success}
              <button
                onClick={() => setSuccess("")}
                className="ml-auto font-bold"
                aria-label="Dismiss message"
              >
                ×
              </button>
            </div>
          )}

          {/* STATISTICS */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map(({ label, value, icon: Icon, color, description }) => (
              <div
                key={label}
                className="rounded-xl border border-[#EAE5DE] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm text-stone-500">{label}</p>
                  <span className={`rounded-xl p-3 ${color}`}>
                    <Icon size={21} strokeWidth={1.8} />
                  </span>
                </div>

                <p className="mt-3 text-3xl font-bold">
                  {loading ? "—" : value}
                </p>

                <p className="mt-2 text-xs text-stone-400">
                  {description}
                </p>
              </div>
            ))}
          </div>

          {/* ORDER LIST */}
          <div className="overflow-hidden rounded-xl border border-[#EAE5DE] bg-white">

            {/* TOOLBAR */}
            <div className="border-b border-[#EEEAE4] p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div>
                  <h2 className="font-serif text-xl font-bold">
                    All Customer Orders
                  </h2>
                  <p className="mt-1 text-xs text-stone-500">
                    Review incoming orders and manage their status.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative min-w-0 sm:w-64">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search orders..."
                      className="w-full rounded-xl border border-[#EAE5DE] bg-[#FBF9F5] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#B34732] focus:ring-2 focus:ring-[#B34732]/10"
                    />
                  </div>

                  <div className="relative sm:w-44">
                    <Filter
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <select
                      value={filter}
                      onChange={(event) => setFilter(event.target.value)}
                      className="w-full appearance-none rounded-xl border border-[#EAE5DE] bg-[#FBF9F5] py-3 pl-9 pr-3 text-sm outline-none focus:border-[#B34732]"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Rejected</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* CONTENT */}
            <div className="p-5 sm:p-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <Loader2 size={35} className="animate-spin text-[#B34732]" />
                  <p className="mt-4 text-sm text-stone-500">
                    Loading customer orders...
                  </p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F8EEE5] text-[#B34732]">
                    <ShoppingBag size={29} />
                  </div>

                  <h3 className="font-serif text-xl font-bold">
                    {orders.length === 0
                      ? "No orders yet"
                      : "No matching orders"}
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-stone-500">
                    {orders.length === 0
                      ? "When customers order your pizzas, their orders will appear here."
                      : "Try changing your search keyword or order status filter."}
                  </p>

                  {(search || filter !== "all") && (
                    <button
                      onClick={() => {
                        setSearch("");
                        setFilter("all");
                      }}
                      className="mt-5 rounded-lg bg-[#B34732] px-5 py-3 text-sm font-semibold text-white hover:bg-[#963A29]"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  {filteredOrders.map((order) => {
                    const orderId = getOrderId(order);
                    const status = getStatusInfo(order.status);
                    const StatusIcon = status.icon;
                    const isPending = order.status === "pending";
                    const isUpdating = updatingId === orderId;

                    return (
                      <article
                        key={orderId}
                        className="overflow-hidden rounded-xl border border-[#EEEAE4] bg-white transition hover:border-[#DCCFC2] hover:shadow-sm"
                      >
                        {/* ORDER HEADER */}
                        <div className="flex flex-col justify-between gap-3 border-b border-[#F0ECE6] bg-[#FFFCF8] px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8EEE5] text-[#A94A35]">
                              <ClipboardList size={20} />
                            </div>

                            <div className="min-w-0">
                              <p className="text-sm font-bold">
                                Order #{orderId.slice(-8).toUpperCase()}
                              </p>
                              <p className="mt-1 text-xs text-stone-400">
                                Placed: {formatDateTime(order.createdAt)}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${status.className}`}
                          >
                            <span className={`h-2 w-2 rounded-full ${status.dot}`} />
                            {status.label}
                          </span>
                        </div>

                        {/* ORDER BODY */}
                        <div className="grid grid-cols-1 gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(250px,0.8fr)]">

                          {/* PIZZA DETAILS */}
                          <div className="min-w-0">
                            <div className="flex items-center gap-4">
                              <img
                                src={
                                  order.itemImage ||
                                  "/images/pizza-placeholder.png"
                                }
                                alt={order.itemName || "Pizza"}
                                className="h-20 w-20 shrink-0 rounded-xl border border-[#EEEAE4] object-cover"
                              />

                              <div className="min-w-0">
                                <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                                  Ordered Pizza
                                </p>

                                <h3 className="mt-1 break-words font-serif text-lg font-bold">
                                  {order.itemName || "Pizza Item"}
                                </h3>

                                <p className="mt-2 text-lg font-bold text-[#A44834]">
                                  ৳{Number(order.price || 0).toFixed(2)}
                                </p>
                              </div>
                            </div>

                            <div className="mt-5 rounded-xl bg-[#FBF9F5] p-4">
                              <div className="flex items-center gap-2 text-sm font-semibold text-[#46382F]">
                                <UserCircle size={17} className="text-[#A94A35]" />
                                {getCustomerLabel(order)}
                              </div>

                              <p className="mt-2 break-all text-xs text-stone-400">
                                Customer ID: {order.customerId || "Not available"}
                              </p>
                            </div>

                            {order.message && (
                              <div className="mt-4 rounded-xl border border-[#EEEAE4] p-4">
                                <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-400">
                                  <MessageSquare size={15} />
                                  Customer Message
                                </div>

                                <p className="break-words text-sm leading-6 text-stone-600">
                                  {order.message}
                                </p>
                              </div>
                            )}
                          </div>

                          {/* DELIVERY DETAILS */}
                          <div className="rounded-xl border border-[#EEEAE4] p-4">
                            <h4 className="mb-4 text-sm font-bold">
                              Delivery Information
                            </h4>

                            <div className="space-y-4">
                              <div className="flex items-start gap-3">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F8EEE5] text-[#A94A35]">
                                  <CalendarDays size={17} />
                                </span>

                                <div className="min-w-0">
                                  <p className="text-xs text-stone-400">
                                    Delivery Date
                                  </p>
                                  <p className="mt-1 text-sm font-semibold">
                                    {formatDate(order.deliveryDate)}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-start gap-3">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F8EEE5] text-[#A94A35]">
                                  <MapPin size={17} />
                                </span>

                                <div className="min-w-0">
                                  <p className="text-xs text-stone-400">
                                    Delivery Address
                                  </p>
                                  <p className="mt-1 break-words text-sm font-medium leading-6 text-stone-700">
                                    {order.deliveryAddress || "Not provided"}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* ACTION BUTTONS */}
                            {isPending ? (
                              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <button
                                  onClick={() =>
                                    updateOrderStatus(orderId, "accepted")
                                  }
                                  disabled={isUpdating || !orderId}
                                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#287A45] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#206438] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {isUpdating ? (
                                    <Loader2 size={17} className="animate-spin" />
                                  ) : (
                                    <CheckCircle2 size={17} />
                                  )}
                                  Accept
                                </button>

                                <button
                                  onClick={() =>
                                    updateOrderStatus(orderId, "rejected")
                                  }
                                  disabled={isUpdating || !orderId}
                                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  <XCircle size={17} />
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <div className="mt-6 rounded-lg bg-[#FBF9F5] px-4 py-3 text-center text-xs font-medium text-stone-500">
                                {order.status === "cancelled"
                                  ? "This order was cancelled by the customer."
                                  : `Order ${order.status || "updated"}. No further action available.`}
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* FOOTER */}
            {!loading && filteredOrders.length > 0 && (
              <div className="border-t border-[#EEEAE4] bg-[#FFFCF8] px-5 py-4">
                <p className="text-xs text-stone-500">
                  Showing <strong>{filteredOrders.length}</strong> of{" "}
                  <strong>{orders.length}</strong> orders
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
